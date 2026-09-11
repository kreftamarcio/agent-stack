/**
 * Execution Tracer
 *
 * Design decision: Traces are structured as a span tree (similar to OpenTelemetry)
 * but without the OTel dependency. This keeps the library lightweight while
 * providing a clear upgrade path to OTel when needed.
 *
 * Each orchestrator run creates a root span, with child spans for each agent.
 * Spans capture: timing, token usage, success/failure, retry count, and
 * arbitrary metadata.
 *
 * Export formats: JSON (default), OpenTelemetry-compatible, and human-readable.
 */

export interface Span {
  id: string;
  parentId: string | null;
  name: string;
  startTime: number;
  endTime: number;
  duration: number;
  status: 'ok' | 'error';
  attributes: Record<string, string | number | boolean>;
  events: SpanEvent[];
  children: Span[];
}

export interface SpanEvent {
  name: string;
  timestamp: number;
  attributes?: Record<string, string | number | boolean>;
}

export interface TraceExport {
  traceId: string;
  rootSpan: Span;
  totalDuration: number;
  totalTokens: { input: number; output: number; total: number };
  agentCount: number;
  successRate: number;
  totalRetries: number;
}

export class Tracer {
  private spans: Map<string, Span> = new Map();
  private activeSpans: Map<string, number> = new Map(); // spanId -> startTime
  private traceId: string;

  constructor() {
    this.traceId = this.generateId();
  }

  startSpan(
    name: string,
    parentId: string | null = null,
    attributes: Record<string, string | number | boolean> = {}
  ): string {
    const id = this.generateId();
    const now = performance.now();

    this.activeSpans.set(id, now);

    const span: Span = {
      id,
      parentId,
      name,
      startTime: now,
      endTime: 0,
      duration: 0,
      status: 'ok',
      attributes,
      events: [],
      children: [],
    };

    this.spans.set(id, span);

    // Add as child to parent
    if (parentId) {
      const parent = this.spans.get(parentId);
      if (parent) {
        parent.children.push(span);
      }
    }

    return id;
  }

  endSpan(
    spanId: string,
    status: 'ok' | 'error' = 'ok',
    attributes?: Record<string, string | number | boolean>
  ): void {
    const span = this.spans.get(spanId);
    if (!span) return;

    const now = performance.now();
    span.endTime = now;
    span.duration = now - span.startTime;
    span.status = status;

    if (attributes) {
      Object.assign(span.attributes, attributes);
    }

    this.activeSpans.delete(spanId);
  }

  addEvent(
    spanId: string,
    name: string,
    attributes?: Record<string, string | number | boolean>
  ): void {
    const span = this.spans.get(spanId);
    if (!span) return;

    span.events.push({
      name,
      timestamp: performance.now(),
      ...(attributes !== undefined ? { attributes } : {}),
    });
  }

  export(): TraceExport {
    // Find root span (no parent)
    let rootSpan: Span | undefined;
    for (const span of this.spans.values()) {
      if (span.parentId === null) {
        rootSpan = span;
        break;
      }
    }

    if (!rootSpan) {
      throw new Error('No root span found in trace');
    }

    let totalInputTokens = 0;
    let totalOutputTokens = 0;
    let successCount = 0;
    let totalRetries = 0;
    let agentCount = 0;

    for (const span of this.spans.values()) {
      if (span.parentId !== null) {
        agentCount++;
        totalInputTokens += (span.attributes['tokens.input'] as number) ?? 0;
        totalOutputTokens += (span.attributes['tokens.output'] as number) ?? 0;
        totalRetries += (span.attributes['retries'] as number) ?? 0;

        if (span.status === 'ok') {
          successCount++;
        }
      }
    }

    return {
      traceId: this.traceId,
      rootSpan,
      totalDuration: rootSpan.duration,
      totalTokens: {
        input: totalInputTokens,
        output: totalOutputTokens,
        total: totalInputTokens + totalOutputTokens,
      },
      agentCount,
      successRate: agentCount > 0 ? successCount / agentCount : 1,
      totalRetries,
    };
  }

  toJSON(): string {
    return JSON.stringify(this.export(), null, 2);
  }

  toHumanReadable(): string {
    const trace = this.export();
    const lines: string[] = [
      `Trace: ${trace.traceId}`,
      `Duration: ${trace.totalDuration.toFixed(0)}ms`,
      `Tokens: ${trace.totalTokens.total} (in: ${trace.totalTokens.input}, out: ${trace.totalTokens.output})`,
      `Agents: ${trace.agentCount} | Success: ${(trace.successRate * 100).toFixed(0)}% | Retries: ${trace.totalRetries}`,
      '',
      'Timeline:',
    ];

    this.renderSpanTree(trace.rootSpan, lines, 0);

    return lines.join('\n');
  }

  private renderSpanTree(span: Span, lines: string[], depth: number): void {
    const indent = '  '.repeat(depth);
    const status = span.status === 'ok' ? '\u2713' : '\u2717';
    lines.push(
      `${indent}${status} ${span.name} (${span.duration.toFixed(0)}ms)`
    );

    for (const child of span.children) {
      this.renderSpanTree(child, lines, depth + 1);
    }
  }

  private generateId(): string {
    return Array.from(crypto.getRandomValues(new Uint8Array(16)))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }

  reset(): void {
    this.spans.clear();
    this.activeSpans.clear();
    this.traceId = this.generateId();
  }
}
