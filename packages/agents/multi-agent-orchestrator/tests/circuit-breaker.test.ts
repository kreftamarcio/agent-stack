import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { CircuitBreaker } from '../src/core/circuit-breaker.js';

describe('CircuitBreaker', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-08-16T12:00:00Z'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('construction', () => {
    it('rejects a threshold below 1', () => {
      expect(() => new CircuitBreaker({ threshold: 0, resetTimeout: 1000 })).toThrow(
        /threshold must be at least 1/,
      );
    });

    it('rejects a non-positive resetTimeout', () => {
      expect(() => new CircuitBreaker({ threshold: 3, resetTimeout: 0 })).toThrow(
        /resetTimeout must be positive/,
      );
    });

    it('rejects a monitorWindow shorter than resetTimeout', () => {
      // Otherwise every failure ages out before the probe, so threshold becomes
      // meaningless and the breaker degrades to single-failure tripping.
      expect(
        () => new CircuitBreaker({ threshold: 3, resetTimeout: 30_000, monitorWindow: 5_000 }),
      ).toThrow(/shorter than resetTimeout/);
    });

    it('starts closed', () => {
      const breaker = new CircuitBreaker({ threshold: 3, resetTimeout: 1000 });
      expect(breaker.currentState).toBe('closed');
      expect(breaker.isOpen).toBe(false);
      expect(breaker.failures).toBe(0);
    });
  });

  describe('rolling window', () => {
    it('opens when threshold failures occur inside the window', () => {
      const breaker = new CircuitBreaker({
        threshold: 3,
        resetTimeout: 10_000,
        monitorWindow: 60_000,
      });

      breaker.recordFailure();
      breaker.recordFailure();
      expect(breaker.currentState).toBe('closed');

      breaker.recordFailure();
      expect(breaker.currentState).toBe('open');
      expect(breaker.isOpen).toBe(true);
    });

    it('does not open when failures fall outside the window', () => {
      // The defining test for ADR-003. The previous consecutive-counter
      // implementation would open here, because it never pruned by time.
      const breaker = new CircuitBreaker({
        threshold: 3,
        resetTimeout: 10_000,
        monitorWindow: 60_000,
      });

      breaker.recordFailure();
      breaker.recordFailure();

      // Advance past the window so both failures expire.
      vi.advanceTimersByTime(61_000);

      expect(breaker.failures).toBe(0);

      breaker.recordFailure();
      expect(breaker.currentState).toBe('closed');
      expect(breaker.failures).toBe(1);
    });

    it('prunes only the expired prefix, keeping recent failures', () => {
      const breaker = new CircuitBreaker({
        threshold: 5,
        resetTimeout: 10_000,
        monitorWindow: 60_000,
      });

      breaker.recordFailure();
      breaker.recordFailure();

      vi.advanceTimersByTime(40_000);

      breaker.recordFailure();
      breaker.recordFailure();

      // 25s later: the first two are at 65s (expired), the last two at 25s (live).
      vi.advanceTimersByTime(25_000);

      expect(breaker.failures).toBe(2);
      expect(breaker.currentState).toBe('closed');
    });

    it('trips on an intermittent pattern because success does not clear the window', () => {
      // The second defining test. Under consecutive counting, alternating
      // success and failure never accumulates, so a 50% error rate looks healthy.
      const breaker = new CircuitBreaker({
        threshold: 3,
        resetTimeout: 10_000,
        monitorWindow: 60_000,
      });

      breaker.recordFailure();
      breaker.recordSuccess();
      breaker.recordFailure();
      breaker.recordSuccess();
      expect(breaker.currentState).toBe('closed');
      expect(breaker.failures).toBe(2);

      breaker.recordFailure();
      expect(breaker.currentState).toBe('open');
    });
  });

  describe('recovery', () => {
    it('moves to half-open after resetTimeout', () => {
      const breaker = new CircuitBreaker({
        threshold: 2,
        resetTimeout: 10_000,
        monitorWindow: 60_000,
      });

      breaker.recordFailure();
      breaker.recordFailure();
      expect(breaker.currentState).toBe('open');

      vi.advanceTimersByTime(10_001);

      expect(breaker.currentState).toBe('half-open');
      // Half-open admits probe traffic, so isOpen must be false here.
      expect(breaker.isOpen).toBe(false);
    });

    it('closes and clears the window when a probe succeeds', () => {
      const breaker = new CircuitBreaker({
        threshold: 2,
        resetTimeout: 10_000,
        monitorWindow: 60_000,
      });

      breaker.recordFailure();
      breaker.recordFailure();
      vi.advanceTimersByTime(10_001);
      expect(breaker.currentState).toBe('half-open');

      breaker.recordSuccess();

      expect(breaker.currentState).toBe('closed');
      expect(breaker.failures).toBe(0);
    });

    it('reopens on a single probe failure by default', () => {
      const breaker = new CircuitBreaker({
        threshold: 2,
        resetTimeout: 10_000,
        monitorWindow: 60_000,
      });

      breaker.recordFailure();
      breaker.recordFailure();
      vi.advanceTimersByTime(10_001);
      expect(breaker.currentState).toBe('half-open');

      breaker.recordFailure();
      expect(breaker.currentState).toBe('open');
    });

    it('honours halfOpenMaxAttempts above 1', () => {
      const breaker = new CircuitBreaker({
        threshold: 2,
        resetTimeout: 10_000,
        monitorWindow: 60_000,
        halfOpenMaxAttempts: 2,
      });

      breaker.recordFailure();
      breaker.recordFailure();
      vi.advanceTimersByTime(10_001);

      breaker.recordFailure();
      expect(breaker.currentState).toBe('half-open');

      breaker.recordFailure();
      expect(breaker.currentState).toBe('open');
    });

    it('reports retryAfterMs while open and zero otherwise', () => {
      const breaker = new CircuitBreaker({
        threshold: 1,
        resetTimeout: 10_000,
        monitorWindow: 60_000,
      });

      expect(breaker.retryAfterMs).toBe(0);

      breaker.recordFailure();
      expect(breaker.retryAfterMs).toBe(10_000);

      vi.advanceTimersByTime(4_000);
      expect(breaker.retryAfterMs).toBe(6_000);
    });
  });

  describe('callbacks', () => {
    it('fires onTrip only when opening, never on recovery', () => {
      // A-07 regression test. The old implementation fired onTrip for every
      // transition, so anyone paging on it was paged during recovery.
      const onTrip = vi.fn();
      const onReset = vi.fn();
      const onHalfOpen = vi.fn();

      const breaker = new CircuitBreaker({
        threshold: 2,
        resetTimeout: 10_000,
        monitorWindow: 60_000,
        onTrip,
        onReset,
        onHalfOpen,
      });

      breaker.recordFailure();
      breaker.recordFailure();
      expect(onTrip).toHaveBeenCalledTimes(1);
      expect(onTrip).toHaveBeenCalledWith({ failures: 2, windowMs: 60_000 });

      vi.advanceTimersByTime(10_001);
      expect(breaker.currentState).toBe('half-open');
      expect(onHalfOpen).toHaveBeenCalledTimes(1);

      breaker.recordSuccess();
      expect(onReset).toHaveBeenCalledTimes(1);

      // The critical assertion: recovery must not look like a trip.
      expect(onTrip).toHaveBeenCalledTimes(1);
    });

    it('does not fire onReset for a success while already closed', () => {
      const onReset = vi.fn();
      const breaker = new CircuitBreaker({
        threshold: 3,
        resetTimeout: 10_000,
        monitorWindow: 60_000,
        onReset,
      });

      breaker.recordSuccess();
      breaker.recordSuccess();

      expect(onReset).not.toHaveBeenCalled();
    });
  });

  describe('observability', () => {
    it('exposes a snapshot suitable for a health endpoint', () => {
      const breaker = new CircuitBreaker({
        threshold: 3,
        resetTimeout: 10_000,
        monitorWindow: 60_000,
      });

      breaker.recordFailure();

      expect(breaker.snapshot()).toEqual({
        state: 'closed',
        failuresInWindow: 1,
        threshold: 3,
        monitorWindowMs: 60_000,
        retryAfterMs: 0,
      });
    });

    it('reset() returns the breaker to its initial state', () => {
      const breaker = new CircuitBreaker({
        threshold: 1,
        resetTimeout: 10_000,
        monitorWindow: 60_000,
      });

      breaker.recordFailure();
      expect(breaker.currentState).toBe('open');

      breaker.reset();

      expect(breaker.currentState).toBe('closed');
      expect(breaker.failures).toBe(0);
      expect(breaker.retryAfterMs).toBe(0);
    });
  });
});
