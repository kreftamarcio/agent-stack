import { z } from 'zod';

/**
 * Schema Gate
 *
 * The boundary that separates untrusted model output from application state.
 *
 * Architectural role (see ARCHITECTURE.md §4): hallucination is treated as a
 * boundary-crossing problem, not a prompting problem. No model output is allowed
 * to become application state, feed another agent, or reach persistence until it
 * has parsed successfully against a declared schema.
 *
 * On failure the gate does not blindly retry. An identical retry produces an
 * identical failure because the model received no new information. Instead it
 * constructs a repair prompt carrying the exact field paths and expected types,
 * which is the information required to correct the output.
 *
 * Repair budget is tracked separately from transport retry budget. Malformed
 * output and a 503 fail for unrelated reasons, and a shared budget lets a flaky
 * API consume the attempts that argument repair needed.
 */

export type GateOutcome<T> =
  | { ok: true; value: T; repairAttempts: number; coerced: boolean }
  | { ok: false; failure: SchemaFailure };

export interface SchemaFailure {
  code: 'SCHEMA_INVALID';
  message: string;
  /** Field-level errors from the final failed attempt. */
  issues: FieldIssue[];
  repairAttempts: number;
  /** Raw output of the last attempt, retained for tracing. Never returned to a caller. */
  lastRawOutput: string;
}

export interface FieldIssue {
  /** Dot path to the offending field, e.g. "items.0.quantity". */
  path: string;
  expected: string;
  received: string;
  message: string;
  /** Closest known key, when the issue looks like a typo. */
  suggestion?: string;
}

export interface SchemaGateConfig {
  /** Repair attempts after the initial parse. 0 disables repair. */
  maxRepairAttempts: number;
  /** Attempt safe coercion ("20" -> 20) before spending a repair attempt. */
  coerceTypes: boolean;
  /** Offer typo suggestions for unrecognized keys. */
  suggestTypos: boolean;
  /** Strip keys absent from the schema instead of rejecting them. */
  stripUnknown: boolean;
}

export const DEFAULT_GATE_CONFIG: SchemaGateConfig = {
  maxRepairAttempts: 2,
  coerceTypes: true,
  suggestTypos: true,
  stripUnknown: false,
};

/** Supplied by the orchestrator. Returns corrected raw output for one agent. */
export type RepairFn = (repairPrompt: string) => Promise<string>;

export interface GateTraceHooks {
  onAttempt?: (attempt: number, issues: FieldIssue[]) => void;
  onCoercion?: (path: string, from: string, to: string) => void;
}

export class SchemaGate<TSchema extends z.ZodTypeAny> {
  private readonly config: SchemaGateConfig;

  constructor(
    private readonly schema: TSchema,
    config: Partial<SchemaGateConfig> = {},
    private readonly hooks: GateTraceHooks = {},
  ) {
    this.config = { ...DEFAULT_GATE_CONFIG, ...config };

    if (this.config.maxRepairAttempts < 0) {
      throw new Error('maxRepairAttempts cannot be negative');
    }
  }

  /**
   * Validate raw model output, repairing up to the configured budget.
   *
   * Returns a discriminated union rather than throwing, because a failed gate is
   * an expected operational state and callers must handle it explicitly.
   */
  async validate(rawOutput: string, repair?: RepairFn): Promise<GateOutcome<z.infer<TSchema>>> {
    let current = rawOutput;
    let coerced = false;
    let lastIssues: FieldIssue[] = [];

    for (let attempt = 0; attempt <= this.config.maxRepairAttempts; attempt++) {
      const parsed = this.tryParse(current);

      if (parsed.ok) {
        return {
          ok: true,
          value: parsed.value,
          repairAttempts: attempt,
          coerced,
        };
      }

      lastIssues = parsed.issues;
      this.hooks.onAttempt?.(attempt, parsed.issues);

      // Coercion is attempted once, before spending a repair attempt.
      // A model returning "20" for a number field is a formatting artifact,
      // not a reasoning error, and does not warrant a round trip.
      if (this.config.coerceTypes && !coerced) {
        const coercedResult = this.tryCoerce(current, parsed.issues);
        if (coercedResult !== null) {
          current = coercedResult;
          coerced = true;
          continue;
        }
      }

      // Budget exhausted, or no repair function available.
      if (attempt >= this.config.maxRepairAttempts || !repair) {
        break;
      }

      current = await repair(this.buildRepairPrompt(parsed.issues));
    }

    return {
      ok: false,
      failure: {
        code: 'SCHEMA_INVALID',
        message:
          `Output failed schema validation after ${this.config.maxRepairAttempts} repair ` +
          `attempt(s). ${lastIssues.length} field issue(s) remained.`,
        issues: lastIssues,
        repairAttempts: this.config.maxRepairAttempts,
        lastRawOutput: current,
      },
    };
  }

  /**
   * Synchronous validation with no repair. For call sites that cannot afford
   * another inference, such as a streaming hot path.
   */
  validateStrict(rawOutput: string): GateOutcome<z.infer<TSchema>> {
    const parsed = this.tryParse(rawOutput);

    if (parsed.ok) {
      return { ok: true, value: parsed.value, repairAttempts: 0, coerced: false };
    }

    return {
      ok: false,
      failure: {
        code: 'SCHEMA_INVALID',
        message: `Output failed schema validation. ${parsed.issues.length} field issue(s).`,
        issues: parsed.issues,
        repairAttempts: 0,
        lastRawOutput: rawOutput,
      },
    };
  }

  private tryParse(
    raw: string,
  ): { ok: true; value: z.infer<TSchema> } | { ok: false; issues: FieldIssue[] } {
    let candidate: unknown;

    try {
      candidate = JSON.parse(this.extractJson(raw));
    } catch {
      return {
        ok: false,
        issues: [
          {
            path: '(root)',
            expected: 'valid JSON object',
            received: 'unparseable text',
            message:
              'Output is not valid JSON. Return only the JSON object, with no ' +
              'prose, explanation, or markdown fence around it.',
          },
        ],
      };
    }

    const schema = this.config.stripUnknown && this.isObjectSchema(this.schema)
      ? (this.schema as unknown as z.ZodObject<z.ZodRawShape>).strip()
      : this.schema;

    const result = schema.safeParse(candidate);

    if (result.success) {
      return { ok: true, value: result.data as z.infer<TSchema> };
    }

    return { ok: false, issues: this.toFieldIssues(result.error, candidate) };
  }

  /**
   * Models routinely wrap JSON in a markdown fence or add a sentence before it,
   * despite instructions. Extracting rather than rejecting avoids burning a
   * repair attempt on a purely cosmetic problem.
   */
  private extractJson(raw: string): string {
    const trimmed = raw.trim();

    const fenced = /```(?:json)?\s*\n([\s\S]*?)\n```/.exec(trimmed);
    if (fenced?.[1]) return fenced[1].trim();

    // Fall back to the outermost brace or bracket pair.
    const firstBrace = trimmed.search(/[{[]/);
    if (firstBrace === -1) return trimmed;

    const opening = trimmed[firstBrace]!;
    const closing = opening === '{' ? '}' : ']';
    const lastClosing = trimmed.lastIndexOf(closing);

    if (lastClosing > firstBrace) {
      return trimmed.slice(firstBrace, lastClosing + 1);
    }

    return trimmed;
  }

  private toFieldIssues(error: z.ZodError, candidate: unknown): FieldIssue[] {
    const knownKeys = this.collectSchemaKeys();

    return error.issues.map((issue) => {
      const path = issue.path.length > 0 ? issue.path.join('.') : '(root)';

      const base: FieldIssue = {
        path,
        expected: this.describeExpected(issue),
        received: this.describeReceived(issue, candidate, issue.path),
        message: issue.message,
      };

      // "Unrecognized key" alone often makes a model drop the field rather than
      // fix the spelling. A concrete suggestion makes correction reliable.
      if (this.config.suggestTypos && issue.code === 'unrecognized_keys') {
        const unrecognized = (issue as z.ZodIssue & { keys?: string[] }).keys ?? [];
        const suggestion = this.closestKey(unrecognized[0] ?? '', knownKeys);
        if (suggestion) base.suggestion = suggestion;
      }

      return base;
    });
  }

  private describeExpected(issue: z.ZodIssue): string {
    if (issue.code === 'invalid_type') return issue.expected;
    if (issue.code === 'invalid_enum_value') {
      return `one of: ${(issue as z.ZodIssue & { options?: unknown[] }).options?.join(', ')}`;
    }
    if (issue.code === 'too_small' || issue.code === 'too_big') {
      return issue.message;
    }
    return issue.code;
  }

  private describeReceived(issue: z.ZodIssue, candidate: unknown, path: (string | number)[]): string {
    if (issue.code === 'invalid_type') return issue.received;

    const actual = this.valueAtPath(candidate, path);
    if (actual === undefined) return 'undefined';
    if (actual === null) return 'null';

    const serialized = typeof actual === 'string' ? `"${actual}"` : JSON.stringify(actual);
    return serialized.length > 60 ? `${serialized.slice(0, 57)}...` : serialized;
  }

  /**
   * Build the corrective prompt.
   *
   * Deliberately specific. "Your output was invalid" gives the model nothing to
   * act on. Field path plus expected type plus received value is enough for
   * reliable correction, and asking for JSON only prevents a fresh round of
   * prose wrapping.
   */
  private buildRepairPrompt(issues: FieldIssue[]): string {
    const lines = ['Your previous output failed schema validation.', '', 'Issues:'];

    for (const issue of issues) {
      let line = `  - ${issue.path}: expected ${issue.expected}, received ${issue.received}`;
      if (issue.suggestion) line += ` (did you mean "${issue.suggestion}"?)`;
      lines.push(line);
    }

    lines.push(
      '',
      'Required schema:',
      JSON.stringify(this.schemaShapeSummary(), null, 2),
      '',
      'Return the corrected JSON object only. No prose, no markdown fence.',
    );

    return lines.join('\n');
  }

  /**
   * Safe coercion for formatting artifacts only.
   *
   * Restricted to string->number and string->boolean where the string is an
   * unambiguous representation. Anything looser risks silently accepting wrong
   * data, which is worse than a visible validation failure.
   */
  private tryCoerce(raw: string, issues: FieldIssue[]): string | null {
    let candidate: unknown;
    try {
      candidate = JSON.parse(this.extractJson(raw));
    } catch {
      return null;
    }

    if (candidate === null || typeof candidate !== 'object') return null;

    let changed = false;
    const clone = structuredClone(candidate) as Record<string, unknown>;

    for (const issue of issues) {
      if (issue.path === '(root)') continue;

      const segments = issue.path.split('.');
      const currentValue = this.valueAtPath(clone, segments);
      if (typeof currentValue !== 'string') continue;

      if (issue.expected === 'number') {
        const asNumber = Number(currentValue);
        // Number('') is 0, which would silently invent data.
        if (currentValue.trim() !== '' && Number.isFinite(asNumber)) {
          this.setAtPath(clone, segments, asNumber);
          this.hooks.onCoercion?.(issue.path, `"${currentValue}"`, String(asNumber));
          changed = true;
        }
      } else if (issue.expected === 'boolean') {
        const normalized = currentValue.trim().toLowerCase();
        if (normalized === 'true' || normalized === 'false') {
          this.setAtPath(clone, segments, normalized === 'true');
          this.hooks.onCoercion?.(issue.path, `"${currentValue}"`, normalized);
          changed = true;
        }
      }
    }

    return changed ? JSON.stringify(clone) : null;
  }

  private schemaShapeSummary(): Record<string, string> {
    if (!this.isObjectSchema(this.schema)) {
      return { '(root)': this.schema._def.typeName ?? 'unknown' };
    }

    const shape = (this.schema as unknown as z.ZodObject<z.ZodRawShape>).shape;
    const summary: Record<string, string> = {};

    for (const [key, value] of Object.entries(shape)) {
      summary[key] = this.describeZodType(value as z.ZodTypeAny);
    }

    return summary;
  }

  private describeZodType(schema: z.ZodTypeAny): string {
    const typeName = schema._def?.typeName as string | undefined;

    switch (typeName) {
      case 'ZodString': return 'string';
      case 'ZodNumber': return 'number';
      case 'ZodBoolean': return 'boolean';
      case 'ZodArray': return 'array';
      case 'ZodObject': return 'object';
      case 'ZodEnum': {
        const values = (schema._def as { values?: string[] }).values ?? [];
        return `enum(${values.join(' | ')})`;
      }
      case 'ZodOptional':
        return `${this.describeZodType((schema._def as { innerType: z.ZodTypeAny }).innerType)} (optional)`;
      case 'ZodNullable':
        return `${this.describeZodType((schema._def as { innerType: z.ZodTypeAny }).innerType)} | null`;
      case 'ZodDefault':
        return `${this.describeZodType((schema._def as { innerType: z.ZodTypeAny }).innerType)} (has default)`;
      default:
        return typeName?.replace(/^Zod/, '').toLowerCase() ?? 'unknown';
    }
  }

  private collectSchemaKeys(): string[] {
    if (!this.isObjectSchema(this.schema)) return [];
    return Object.keys((this.schema as unknown as z.ZodObject<z.ZodRawShape>).shape);
  }

  private isObjectSchema(schema: z.ZodTypeAny): boolean {
    return schema._def?.typeName === 'ZodObject';
  }

  /** Levenshtein-based nearest key, gated on a similarity floor. */
  private closestKey(input: string, candidates: string[]): string | undefined {
    if (!input || candidates.length === 0) return undefined;

    let best: string | undefined;
    let bestDistance = Infinity;

    for (const candidate of candidates) {
      const distance = this.levenshtein(input.toLowerCase(), candidate.toLowerCase());
      if (distance < bestDistance) {
        bestDistance = distance;
        best = candidate;
      }
    }

    // Require genuine similarity. Suggesting an unrelated key is worse than
    // offering no suggestion, because the model will take it.
    const threshold = Math.max(2, Math.floor(input.length * 0.4));
    return bestDistance <= threshold ? best : undefined;
  }

  private levenshtein(a: string, b: string): number {
    if (a === b) return 0;
    if (a.length === 0) return b.length;
    if (b.length === 0) return a.length;

    // Two-row rolling buffer: O(min(a,b)) space instead of a full matrix.
    let previous = Array.from({ length: b.length + 1 }, (_, i) => i);
    let current = new Array<number>(b.length + 1);

    for (let i = 1; i <= a.length; i++) {
      current[0] = i;
      for (let j = 1; j <= b.length; j++) {
        const substitutionCost = a[i - 1] === b[j - 1] ? 0 : 1;
        current[j] = Math.min(
          current[j - 1]! + 1,              // insertion
          previous[j]! + 1,                 // deletion
          previous[j - 1]! + substitutionCost, // substitution
        );
      }
      [previous, current] = [current, previous];
    }

    return previous[b.length]!;
  }

  private valueAtPath(source: unknown, path: (string | number)[]): unknown {
    let current: unknown = source;

    for (const segment of path) {
      if (current === null || current === undefined) return undefined;
      if (typeof current !== 'object') return undefined;
      current = (current as Record<string, unknown>)[String(segment)];
    }

    return current;
  }

  private setAtPath(target: Record<string, unknown>, path: string[], value: unknown): void {
    if (path.length === 0) return;

    let current: Record<string, unknown> = target;
    for (let i = 0; i < path.length - 1; i++) {
      const key = path[i]!;
      const next = current[key];
      if (next === null || typeof next !== 'object') return; // Do not fabricate structure
      current = next as Record<string, unknown>;
    }

    current[path[path.length - 1]!] = value;
  }
}
