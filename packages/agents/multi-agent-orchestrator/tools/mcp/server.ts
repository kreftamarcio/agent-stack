#!/usr/bin/env tsx
/**
 * MCP server over stdio.
 *
 * Implements the Model Context Protocol transport that agents consume: JSON-RPC
 * 2.0 framed as line-delimited JSON on stdin/stdout.
 *
 * Design constraints, each with a reason:
 *
 * - stdout is the protocol channel. Logging goes to stderr, enforced by
 *   rebinding console methods at startup. One stray console.log corrupts the
 *   stream, and that failure is confusing enough to make structurally impossible
 *   rather than document.
 *
 * - Tool arguments are validated against the declared schema BEFORE dispatch.
 *   A model produced them, so they are untrusted input.
 *
 * - The permission gate is deny-by-default. A registered tool is not callable
 *   until it appears in the allow-list. The inverse default means adding a tool
 *   silently expands agent authority.
 *
 * - The gate is a POLICY boundary, not a security boundary. Handlers execute real
 *   code with this process's privileges. Argument validation stops accidents and
 *   injected misuse of legitimate tools; it does not contain a malicious handler.
 *   Real isolation requires a separate process.
 */

import { createInterface } from 'node:readline';
import { z } from 'zod';

// ---------------------------------------------------------------------------
// stdout protection
// ---------------------------------------------------------------------------

function emit(level: string, msg: string, meta?: unknown): void {
  const line =
    meta === undefined ? `[${level}] ${msg}` : `[${level}] ${msg} ${JSON.stringify(meta)}`;
  process.stderr.write(`${line}\n`);
}

const log = {
  debug: (msg: string, meta?: unknown) => emit('DEBUG', msg, meta),
  info: (msg: string, meta?: unknown) => emit('INFO', msg, meta),
  warn: (msg: string, meta?: unknown) => emit('WARN', msg, meta),
  error: (msg: string, meta?: unknown) => emit('ERROR', msg, meta),
};

// Anything reaching for console now lands on stderr. Without this, one forgotten
// log inside a handler silently breaks JSON-RPC framing.
console.log = (...args: unknown[]) => log.info(args.map(String).join(' '));
console.info = console.log;
console.warn = (...args: unknown[]) => log.warn(args.map(String).join(' '));
console.error = (...args: unknown[]) => log.error(args.map(String).join(' '));

// ---------------------------------------------------------------------------
// JSON-RPC
// ---------------------------------------------------------------------------

interface JsonRpcRequest {
  jsonrpc: '2.0';
  id?: string | number | null;
  method: string;
  params?: Record<string, unknown>;
}

interface JsonRpcError {
  code: number;
  message: string;
  data?: unknown;
}

const RpcCode = {
  PARSE_ERROR: -32700,
  INVALID_REQUEST: -32600,
  METHOD_NOT_FOUND: -32601,
  INVALID_PARAMS: -32602,
  INTERNAL_ERROR: -32603,
  UNAUTHORIZED: -32001,
  RATE_LIMITED: -32029,
} as const;

// ---------------------------------------------------------------------------
// Tool definition
// ---------------------------------------------------------------------------

interface ToolContext {
  requestId: string;
  logger: typeof log;
  signal: AbortSignal;
}

interface ToolResult {
  content: Array<{ type: 'text'; text: string }>;
  isError?: boolean;
}

interface ToolDefinition<TSchema extends z.ZodTypeAny = z.ZodTypeAny> {
  name: string;
  description: string;
  input: TSchema;
  handler: (args: z.infer<TSchema>, ctx: ToolContext) => Promise<ToolResult>;
  /** Surfaced to clients so a UI can require confirmation. */
  destructive?: boolean;
  timeoutMs?: number;
}

/** Preserves the schema's inferred type through to the handler signature. */
function defineTool<TSchema extends z.ZodTypeAny>(
  definition: ToolDefinition<TSchema>,
): ToolDefinition<TSchema> {
  return definition;
}

// ---------------------------------------------------------------------------
// Zod to JSON Schema
// ---------------------------------------------------------------------------

/**
 * Minimal Zod to JSON Schema conversion.
 *
 * Implemented here rather than pulled from a dependency: MCP needs object schemas
 * with primitive, enum, array, and optional fields, and that subset is short. A
 * dependency for it adds supply-chain surface without adding capability.
 *
 * Unsupported constructs throw at registration time rather than producing a
 * silently wrong schema. A wrong advertised schema makes the model send wrong
 * arguments indefinitely, which is far worse than a startup failure.
 */
function toJsonSchema(schema: z.ZodTypeAny): Record<string, unknown> {
  const def = schema._def as { typeName?: string; [key: string]: unknown };

  switch (def.typeName) {
    case 'ZodString': {
      const out: Record<string, unknown> = { type: 'string' };
      const checks = (def.checks ?? []) as Array<{ kind: string; value?: number }>;
      for (const check of checks) {
        if (check.kind === 'min') out.minLength = check.value;
        if (check.kind === 'max') out.maxLength = check.value;
        if (check.kind === 'uuid') out.format = 'uuid';
        if (check.kind === 'email') out.format = 'email';
      }
      return out;
    }

    case 'ZodNumber': {
      const checks = (def.checks ?? []) as Array<{ kind: string; value?: number }>;
      const isInt = checks.some((c) => c.kind === 'int');
      const out: Record<string, unknown> = { type: isInt ? 'integer' : 'number' };
      for (const check of checks) {
        if (check.kind === 'min') out.minimum = check.value;
        if (check.kind === 'max') out.maximum = check.value;
      }
      return out;
    }

    case 'ZodBoolean':
      return { type: 'boolean' };

    case 'ZodEnum':
      return { type: 'string', enum: def.values as string[] };

    case 'ZodArray':
      return { type: 'array', items: toJsonSchema(def.type as z.ZodTypeAny) };

    case 'ZodObject': {
      const shape = (schema as unknown as z.ZodObject<z.ZodRawShape>).shape;
      const properties: Record<string, unknown> = {};
      const required: string[] = [];

      for (const [key, value] of Object.entries(shape)) {
        const field = value as z.ZodTypeAny;
        properties[key] = toJsonSchema(field);

        // A field with a default is not required: the model may omit it.
        const typeName = (field._def as { typeName?: string }).typeName;
        if (typeName !== 'ZodOptional' && typeName !== 'ZodDefault') {
          required.push(key);
        }
      }

      return {
        type: 'object',
        properties,
        ...(required.length > 0 ? { required } : {}),
        additionalProperties: false,
      };
    }

    case 'ZodOptional':
    case 'ZodDefault':
      return toJsonSchema(def.innerType as z.ZodTypeAny);

    case 'ZodNullable': {
      const inner = toJsonSchema(def.innerType as z.ZodTypeAny);
      return { ...inner, nullable: true };
    }

    default:
      throw new Error(
        `Cannot convert Zod type "${def.typeName}" to JSON Schema. Supported: string, ` +
          'number, boolean, enum, array, object, optional, default, nullable. Rather ' +
          'than advertise a wrong schema, registration fails here.',
      );
  }
}

// ---------------------------------------------------------------------------
// Permission gate
// ---------------------------------------------------------------------------

interface PermissionConfig {
  /** Deny-by-default: only these names are callable. */
  allow: string[];
  /** Evaluated first, so an explicit deny always wins. */
  deny?: string[];
}

class PermissionGate {
  private readonly allow: Set<string>;
  private readonly deny: Set<string>;

  constructor(config: PermissionConfig) {
    this.allow = new Set(config.allow);
    this.deny = new Set(config.deny ?? []);

    // A name in both lists is a config contradiction. Resolving it silently in
    // either direction hides an operator mistake about what is callable.
    const conflicts = [...this.allow].filter((name) => this.deny.has(name));
    if (conflicts.length > 0) {
      throw new Error(
        `Tool(s) [${conflicts.join(', ')}] appear in both allow and deny. Resolve the ` +
          'contradiction explicitly rather than relying on precedence.',
      );
    }
  }

  check(toolName: string): { permitted: boolean; reason?: string } {
    if (this.deny.has(toolName)) {
      return { permitted: false, reason: `Tool "${toolName}" is explicitly denied` };
    }
    if (!this.allow.has(toolName)) {
      return {
        permitted: false,
        reason:
          `Tool "${toolName}" is not in the allow-list. Access is deny-by-default, so a ` +
          'registered tool must be explicitly permitted before it is callable.',
      };
    }
    return { permitted: true };
  }
}

// ---------------------------------------------------------------------------
// Server
// ---------------------------------------------------------------------------

interface ToolStats {
  calls: number;
  errors: number;
  denied: number;
  totalLatencyMs: number;
}

class MCPServer {
  private readonly tools = new Map<
    string,
    { definition: ToolDefinition; jsonSchema: Record<string, unknown>; stats: ToolStats }
  >();

  private readonly gate: PermissionGate;
  private initialized = false;

  constructor(
    private readonly info: { name: string; version: string },
    permissions: PermissionConfig,
  ) {
    this.gate = new PermissionGate(permissions);
  }

  register<TSchema extends z.ZodTypeAny>(definition: ToolDefinition<TSchema>): void {
    if (!/^[a-zA-Z0-9_-]{1,64}$/.test(definition.name)) {
      throw new Error(
        `Invalid tool name "${definition.name}". Clients address tools by name, so only ` +
          'letters, digits, underscore and hyphen are allowed (max 64 chars).',
      );
    }

    if (this.tools.has(definition.name)) {
      throw new Error(`Tool "${definition.name}" is already registered`);
    }

    if (!definition.description.trim()) {
      throw new Error(
        `Tool "${definition.name}" has an empty description. The description is how a ` +
          'model decides whether to call the tool, so an empty one makes it unusable.',
      );
    }

    // Derived once at registration. Doing it per tools/list call repeats identical
    // work, and failing here surfaces an unconvertible schema at startup rather
    // than mid-conversation.
    const jsonSchema = toJsonSchema(definition.input);

    this.tools.set(definition.name, {
      definition: definition as unknown as ToolDefinition,
      jsonSchema,
      stats: { calls: 0, errors: 0, denied: 0, totalLatencyMs: 0 },
    });

    const gateStatus = this.gate.check(definition.name).permitted ? 'allowed' : 'DENIED';
    log.info(`registered tool "${definition.name}" (${gateStatus})`);
  }

  async handle(request: JsonRpcRequest): Promise<unknown> {
    switch (request.method) {
      case 'initialize':
        return this.onInitialize();

      case 'notifications/initialized':
        this.initialized = true;
        return undefined;

      case 'tools/list':
        return this.onToolsList();

      case 'tools/call':
        return this.onToolsCall(request);

      case 'ping':
        return {};

      default:
        throw this.rpcError(
          RpcCode.METHOD_NOT_FOUND,
          `Method "${request.method}" is not supported by this server`,
        );
    }
  }

  private onInitialize(): unknown {
    return {
      protocolVersion: '2024-11-05',
      capabilities: { tools: { listChanged: false } },
      serverInfo: this.info,
    };
  }

  /**
   * Only permitted tools are advertised.
   *
   * Listing a denied tool would let the model plan around a capability it cannot
   * use, then fail at call time. Hiding it makes denial a planning-time fact
   * instead of a runtime surprise.
   */
  private onToolsList(): unknown {
    const tools = [...this.tools.values()]
      .filter((entry) => this.gate.check(entry.definition.name).permitted)
      .map((entry) => ({
        name: entry.definition.name,
        description: entry.definition.description,
        inputSchema: entry.jsonSchema,
        ...(entry.definition.destructive ? { annotations: { destructiveHint: true } } : {}),
      }));

    return { tools };
  }

  private async onToolsCall(request: JsonRpcRequest): Promise<unknown> {
    const params = request.params ?? {};
    const name = params.name;

    if (typeof name !== 'string') {
      throw this.rpcError(RpcCode.INVALID_PARAMS, 'params.name must be a string');
    }

    const entry = this.tools.get(name);
    if (!entry) {
      throw this.rpcError(RpcCode.METHOD_NOT_FOUND, `Unknown tool "${name}"`);
    }

    const permission = this.gate.check(name);
    if (!permission.permitted) {
      entry.stats.denied += 1;
      log.warn('tool call denied', { tool: name, reason: permission.reason });
      throw this.rpcError(RpcCode.UNAUTHORIZED, permission.reason!);
    }

    // The model produced these arguments. Validate before dispatch.
    const parsed = entry.definition.input.safeParse(params.arguments ?? {});
    if (!parsed.success) {
      entry.stats.errors += 1;

      // Field paths and expected types are exactly what the model needs to
      // correct itself. "Invalid params" alone produces an identical retry.
      const issues = parsed.error.issues.map((issue) => ({
        path: issue.path.join('.') || '(root)',
        message: issue.message,
        code: issue.code,
      }));

      throw this.rpcError(
        RpcCode.INVALID_PARAMS,
        `Arguments failed validation for "${name}"`,
        { issues },
      );
    }

    const controller = new AbortController();
    const timeoutMs = entry.definition.timeoutMs ?? 30_000;
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    const startedAt = performance.now();

    try {
      const result = await entry.definition.handler(parsed.data, {
        requestId: String(request.id ?? 'unknown'),
        logger: log,
        signal: controller.signal,
      });

      entry.stats.calls += 1;
      entry.stats.totalLatencyMs += performance.now() - startedAt;
      return result;
    } catch (error) {
      entry.stats.errors += 1;
      const aborted = controller.signal.aborted;

      log.error('tool handler failed', {
        tool: name,
        aborted,
        // Full detail stays in the log, never in the client response.
        detail: error instanceof Error ? error.message : String(error),
      });

      // Sanitized. A stack trace or DB error string leaks file paths, schema
      // names, and occasionally credentials.
      throw this.rpcError(
        RpcCode.INTERNAL_ERROR,
        aborted
          ? `Tool "${name}" exceeded its ${timeoutMs}ms timeout`
          : `Tool "${name}" failed during execution`,
      );
    } finally {
      clearTimeout(timer);
    }
  }

  /**
   * Per-tool error rate is the signal that matters: a tool failing every call is
   * invisible in aggregate request counts.
   */
  health(): Record<string, unknown> {
    return {
      server: this.info,
      initialized: this.initialized,
      tools: [...this.tools.values()].map((entry) => ({
        name: entry.definition.name,
        permitted: this.gate.check(entry.definition.name).permitted,
        calls: entry.stats.calls,
        errors: entry.stats.errors,
        denied: entry.stats.denied,
        errorRate: entry.stats.calls > 0 ? entry.stats.errors / entry.stats.calls : 0,
        avgLatencyMs:
          entry.stats.calls > 0
            ? Math.round(entry.stats.totalLatencyMs / entry.stats.calls)
            : 0,
      })),
    };
  }

  private rpcError(code: number, message: string, data?: unknown): JsonRpcError {
    return data === undefined ? { code, message } : { code, message, data };
  }
}

// ---------------------------------------------------------------------------
// Tools
// ---------------------------------------------------------------------------

/**
 * Fixed in-memory data, deliberately not a generative fake.
 *
 * A tool that invents plausible records on demand teaches the agent that lookups
 * always succeed, which is the opposite of the behaviour a not-found path needs to
 * be tested against.
 */
const USERS = new Map<string, { id: string; email: string; plan: string; seats: number }>([
  [
    '11111111-1111-4111-8111-111111111111',
    {
      id: '11111111-1111-4111-8111-111111111111',
      email: 'ana@example.com',
      plan: 'team',
      seats: 42,
    },
  ],
]);

const searchContacts = defineTool({
  name: 'search_contacts',
  description:
    'Search contacts by email substring. Returns matching records with plan and ' +
    'seat count. Read-only.',
  input: z.object({
    query: z.string().min(1).max(200),
    limit: z.number().int().min(1).max(100).default(20),
    includeArchived: z.boolean().default(false),
  }),
  timeoutMs: 5_000,
  handler: async (args, ctx) => {
    ctx.logger.debug('search_contacts', { query: args.query, limit: args.limit });

    const matches = [...USERS.values()]
      .filter((u) => u.email.includes(args.query.toLowerCase()))
      .slice(0, args.limit);

    if (matches.length === 0) {
      // An explicit empty result, not an error. "No matches" is a valid answer and
      // the agent must be able to report it without fabricating.
      return { content: [{ type: 'text', text: `No contacts matched "${args.query}".` }] };
    }

    return {
      content: [
        {
          type: 'text',
          text: matches.map((u) => `${u.email} | plan=${u.plan} | seats=${u.seats}`).join('\n'),
        },
      ],
    };
  },
});

const getUser = defineTool({
  name: 'get_user',
  description: 'Fetch a single user record by UUID. Read-only.',
  input: z.object({ userId: z.string().uuid() }),
  timeoutMs: 3_000,
  handler: async (args, ctx) => {
    const user = USERS.get(args.userId);

    if (!user) {
      ctx.logger.info('get_user not found', { userId: args.userId });
      // isError with a factual message. Throwing would be classified as an
      // internal failure, when "this user does not exist" is a legitimate answer
      // the agent should relay rather than work around.
      return {
        content: [{ type: 'text', text: `No user exists with id ${args.userId}.` }],
        isError: true,
      };
    }

    return { content: [{ type: 'text', text: JSON.stringify(user, null, 2) }] };
  },
});

const deleteContact = defineTool({
  name: 'delete_contact',
  description: 'Permanently delete a contact record. Destructive and irreversible.',
  input: z.object({
    userId: z.string().uuid(),
    confirm: z.boolean(),
  }),
  destructive: true,
  timeoutMs: 5_000,
  handler: async (args) => {
    if (!args.confirm) {
      return {
        content: [{ type: 'text', text: 'Deletion requires confirm: true.' }],
        isError: true,
      };
    }
    // Registered but denied in the config below, so this is unreachable without an
    // explicit operator decision. It exists to prove the gate blocks a genuinely
    // destructive tool rather than a harmless one.
    throw new Error('delete_contact is registered for gate testing and is not wired');
  },
});

// ---------------------------------------------------------------------------
// Entrypoint
// ---------------------------------------------------------------------------

function respond(id: string | number | null, result?: unknown, error?: JsonRpcError): void {
  const payload =
    error !== undefined
      ? { jsonrpc: '2.0' as const, id, error }
      : { jsonrpc: '2.0' as const, id, result };

  // The one place in this file permitted to write to stdout.
  process.stdout.write(`${JSON.stringify(payload)}\n`);
}

function main(): void {
  const server = new MCPServer(
    { name: 'orchestrator-tools', version: '0.1.0' },
    {
      // Deny-by-default. delete_contact is registered and deliberately excluded.
      allow: ['search_contacts', 'get_user'],
      deny: ['delete_contact'],
    },
  );

  server.register(searchContacts);
  server.register(getUser);
  server.register(deleteContact);

  log.info('MCP server ready on stdio', { protocol: '2024-11-05' });

  const reader = createInterface({ input: process.stdin, terminal: false });

  reader.on('line', (line) => {
    const trimmed = line.trim();
    if (trimmed.length === 0) return;

    void (async () => {
      let request: JsonRpcRequest;

      try {
        request = JSON.parse(trimmed) as JsonRpcRequest;
      } catch {
        // No id available, so this cannot be correlated. Per JSON-RPC, id is null
        // for parse errors.
        respond(null, undefined, { code: RpcCode.PARSE_ERROR, message: 'Invalid JSON' });
        return;
      }

      if (request.jsonrpc !== '2.0' || typeof request.method !== 'string') {
        respond(request.id ?? null, undefined, {
          code: RpcCode.INVALID_REQUEST,
          message: 'Expected jsonrpc "2.0" and a string method',
        });
        return;
      }

      try {
        const result = await server.handle(request);

        // Notifications have no id and must not receive a response.
        if (request.id === undefined || request.id === null) return;

        respond(request.id, result);
      } catch (error) {
        const rpcError =
          typeof error === 'object' && error !== null && 'code' in error
            ? (error as JsonRpcError)
            : { code: RpcCode.INTERNAL_ERROR, message: 'Internal server error' };

        if (request.id === undefined || request.id === null) return;
        respond(request.id, undefined, rpcError);
      }
    })();
  });

  reader.on('close', () => {
    log.info('stdin closed, shutting down', server.health());
    process.exit(0);
  });

  // Health snapshot on SIGUSR2, so an operator can inspect a running server
  // without a side channel. Goes to stderr, never stdout.
  process.on('SIGUSR2', () => log.info('health', server.health()));
}

main();
