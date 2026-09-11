import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    include: ['tests/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'lcov'],

      // Scoped to modules that are deterministic and provider-free, so coverage
      // measures something achievable. Agent and the provider adapters need live
      // credentials to exercise, and counting them drags the number down without
      // telling anyone anything actionable.
      include: [
        'src/core/circuit-breaker.ts',
        'src/core/schema-gate.ts',
        'src/strategies/**/*.ts',
        'routers/**/*.ts',
        'observability/cost-attribution.ts',
      ],

      exclude: [
        'src/index.ts',        // re-exports only
        '**/*.test.ts',
        'evals/cli/**',        // CLI entrypoints, exercised end-to-end not by unit tests
        'tools/mcp/server.ts', // process entrypoint
      ],

      // A floor, not an aspiration. A threshold that always fails trains everyone
      // to ignore the signal, which is worse than a lower one that is enforced.
      thresholds: {
        branches: 60,
        functions: 60,
        lines: 60,
        statements: 60,
      },
    },
    testTimeout: 10_000,
  },
});
