export type CircuitState = 'closed' | 'open' | 'half-open';

export interface CircuitBreakerConfig {
  /** Failures within `monitorWindow` required to open the circuit. */
  threshold: number;
  /** Milliseconds the circuit stays open before allowing a probe. */
  resetTimeout: number;
  /**
   * Rolling window, in milliseconds, over which failures are counted.
   * Defaults to 60000.
   *
   * This exists because a monotonic counter never resets: a provider that failed
   * twice an hour ago and once just now would trip a threshold of three despite
   * being healthy right now. The window makes only recent evidence count.
   */
  monitorWindow?: number;
  /** Probe failures tolerated in half-open before reopening. Defaults to 1. */
  halfOpenMaxAttempts?: number;
  /** Fired when the circuit OPENS. Not fired on recovery. */
  onTrip?: (context: { failures: number; windowMs: number }) => void;
  /** Fired when the circuit CLOSES after a successful probe. */
  onReset?: () => void;
  /** Fired when the circuit enters half-open and begins probing. */
  onHalfOpen?: () => void;
}

/**
 * Circuit breaker with rolling-window failure counting.
 *
 * States:
 *   CLOSED     Normal operation. Failure timestamps accumulate in a window.
 *   OPEN       Requests are rejected without being issued.
 *   HALF-OPEN  A bounded number of probe requests test recovery.
 *
 * Transitions:
 *   CLOSED    -> OPEN       failures within monitorWindow >= threshold
 *   OPEN      -> HALF-OPEN  resetTimeout has elapsed since opening
 *   HALF-OPEN -> CLOSED     a probe succeeds
 *   HALF-OPEN -> OPEN       halfOpenMaxAttempts probe failures
 *
 * Why a rolling window rather than consecutive failures: consecutive counting
 * weights a failure from an hour ago exactly like one from a second ago, so a
 * long-resolved incident keeps influencing routing. Pruning by timestamp means
 * the breaker reflects current health.
 *
 * Why any probe failure reopens by default: half-open exists to test recovery. A
 * failed probe means the dependency is still unhealthy, and admitting more traffic
 * only produces more user-facing errors.
 */
export class CircuitBreaker {
  private state: CircuitState = 'closed';

  /** Failure timestamps, ascending. Pruned to `monitorWindow` on every read. */
  private failureTimestamps: number[] = [];

  private openedAt = 0;
  private halfOpenAttempts = 0;

  private readonly threshold: number;
  private readonly resetTimeout: number;
  private readonly monitorWindow: number;
  private readonly halfOpenMaxAttempts: number;
  private readonly onTrip?: ((context: { failures: number; windowMs: number }) => void) | undefined;
  private readonly onReset?: (() => void) | undefined;
  private readonly onHalfOpen?: (() => void) | undefined;

  constructor(config: CircuitBreakerConfig) {
    if (config.threshold < 1) {
      throw new Error(
        `threshold must be at least 1, received ${config.threshold}. ` +
          'A threshold below 1 would open the circuit before any failure occurred.',
      );
    }
    if (config.resetTimeout <= 0) {
      throw new Error(
        `resetTimeout must be positive, received ${config.resetTimeout}. ` +
          'Without it the circuit could never attempt recovery.',
      );
    }

    const monitorWindow = config.monitorWindow ?? 60_000;

    // A window shorter than the reset timeout means every failure has aged out of
    // the window by the time the circuit probes, so the breaker can never see the
    // pattern that opened it and effectively degrades to single-failure tripping.
    if (monitorWindow < config.resetTimeout) {
      throw new Error(
        `monitorWindow (${monitorWindow}ms) is shorter than resetTimeout ` +
          `(${config.resetTimeout}ms). Failures would age out before recovery is ` +
          'attempted, making threshold meaningless. Set monitorWindow at least as ' +
          'long as resetTimeout.',
      );
    }

    this.threshold = config.threshold;
    this.resetTimeout = config.resetTimeout;
    this.monitorWindow = monitorWindow;
    this.halfOpenMaxAttempts = config.halfOpenMaxAttempts ?? 1;
    this.onTrip = config.onTrip;
    this.onReset = config.onReset;
    this.onHalfOpen = config.onHalfOpen;
  }

  /**
   * True when requests must not be issued.
   *
   * Calling this may transition OPEN to HALF-OPEN if the reset timeout elapsed.
   * That transition is a genuine state change driven by the clock, not a side
   * effect of observation: without it, recovery would depend on a background timer.
   */
  get isOpen(): boolean {
    this.evaluateTransitions();
    return this.state === 'open';
  }

  get currentState(): CircuitState {
    this.evaluateTransitions();
    return this.state;
  }

  /** Failures currently inside the rolling window. */
  get failures(): number {
    this.pruneExpiredFailures();
    return this.failureTimestamps.length;
  }

  /** Milliseconds until a probe is permitted, or 0 when not open. */
  get retryAfterMs(): number {
    if (this.state !== 'open') return 0;
    return Math.max(0, this.resetTimeout - (Date.now() - this.openedAt));
  }

  recordSuccess(): void {
    this.evaluateTransitions();

    if (this.state === 'half-open') {
      // A successful probe means the dependency recovered.
      this.transitionTo('closed');
      return;
    }

    // In CLOSED, a success does not erase the window. Deleting history on every
    // success is what made the old consecutive counter unable to see an
    // intermittent failure pattern: alternating success and failure never
    // accumulated, so a 50% error rate looked perfectly healthy.
    this.pruneExpiredFailures();
  }

  recordFailure(): void {
    this.evaluateTransitions();

    const now = Date.now();

    if (this.state === 'half-open') {
      this.halfOpenAttempts++;
      if (this.halfOpenAttempts >= this.halfOpenMaxAttempts) {
        this.failureTimestamps.push(now);
        this.transitionTo('open');
      }
      return;
    }

    if (this.state === 'open') {
      // Already open. Record for observability, but no transition to make.
      this.failureTimestamps.push(now);
      return;
    }

    this.failureTimestamps.push(now);
    this.pruneExpiredFailures();

    if (this.failureTimestamps.length >= this.threshold) {
      this.transitionTo('open');
    }
  }

  reset(): void {
    this.state = 'closed';
    this.failureTimestamps = [];
    this.halfOpenAttempts = 0;
    this.openedAt = 0;
  }

  /** Snapshot for health endpoints and traces. */
  snapshot(): {
    state: CircuitState;
    failuresInWindow: number;
    threshold: number;
    monitorWindowMs: number;
    retryAfterMs: number;
  } {
    this.evaluateTransitions();
    this.pruneExpiredFailures();

    return {
      state: this.state,
      failuresInWindow: this.failureTimestamps.length,
      threshold: this.threshold,
      monitorWindowMs: this.monitorWindow,
      retryAfterMs: this.retryAfterMs,
    };
  }

  /**
   * Clock-driven transitions. Called by every public read and write so recovery
   * does not depend on a background timer, which would keep the process alive and
   * complicate shutdown.
   */
  private evaluateTransitions(): void {
    if (this.state === 'open' && Date.now() - this.openedAt >= this.resetTimeout) {
      this.transitionTo('half-open');
    }
  }

  /**
   * Drop failures older than the window.
   *
   * Timestamps are appended in ascending order, so the expired entries are always
   * a prefix. Finding the first live index and slicing once is O(k) in the number
   * expired, rather than O(n) filtering the whole array on every call.
   */
  private pruneExpiredFailures(): void {
    if (this.failureTimestamps.length === 0) return;

    const cutoff = Date.now() - this.monitorWindow;

    let firstLive = 0;
    while (
      firstLive < this.failureTimestamps.length &&
      this.failureTimestamps[firstLive]! <= cutoff
    ) {
      firstLive++;
    }

    if (firstLive > 0) {
      this.failureTimestamps = this.failureTimestamps.slice(firstLive);
    }
  }

  private transitionTo(newState: CircuitState): void {
    const previousState = this.state;
    if (previousState === newState) return;

    this.state = newState;

    switch (newState) {
      case 'open':
        this.openedAt = Date.now();
        this.halfOpenAttempts = 0;
        // Fired only on opening. Previously this fired for every transition,
        // including into 'closed', so anyone paging on it was paged on recovery.
        this.onTrip?.({
          failures: this.failureTimestamps.length,
          windowMs: this.monitorWindow,
        });
        break;

      case 'half-open':
        this.halfOpenAttempts = 0;
        this.onHalfOpen?.();
        break;

      case 'closed':
        this.failureTimestamps = [];
        this.halfOpenAttempts = 0;
        this.openedAt = 0;
        this.onReset?.();
        break;
    }
  }
}
