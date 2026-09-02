import { describe, it, expect } from 'vitest';
import { topologicalSort, computeCriticalPath } from '../../src/strategies/dag.js';
import { Agent } from '../../src/core/agent.js';

function mockAgent(name: string, dependsOn: string[] = []): Agent {
  return new Agent({
    name,
    model: 'test/mock',
    role: `Test agent: ${name}`,
    dependsOn,
  });
}

describe('topologicalSort', () => {
  it('should sort independent agents into a single layer', () => {
    const agents = [
      mockAgent('a'),
      mockAgent('b'),
      mockAgent('c'),
    ];

    const layers = topologicalSort(agents);

    expect(layers).toHaveLength(1);
    expect(layers[0].agents).toHaveLength(3);
  });

  it('should create sequential layers for linear dependencies', () => {
    const agents = [
      mockAgent('classifier'),
      mockAgent('executor', ['classifier']),
      mockAgent('validator', ['executor']),
    ];

    const layers = topologicalSort(agents);

    expect(layers).toHaveLength(3);
    expect(layers[0].agents[0].name).toBe('classifier');
    expect(layers[1].agents[0].name).toBe('executor');
    expect(layers[2].agents[0].name).toBe('validator');
  });

  it('should parallelize independent branches', () => {
    // Diamond pattern: A -> B, C -> D
    const agents = [
      mockAgent('input'),
      mockAgent('branch-a', ['input']),
      mockAgent('branch-b', ['input']),
      mockAgent('merge', ['branch-a', 'branch-b']),
    ];

    const layers = topologicalSort(agents);

    expect(layers).toHaveLength(3);
    expect(layers[0].agents[0].name).toBe('input');
    expect(layers[1].agents).toHaveLength(2); // branch-a and branch-b in parallel
    expect(layers[2].agents[0].name).toBe('merge');
  });

  it('should detect cycles and throw', () => {
    const agents = [
      mockAgent('a', ['c']),
      mockAgent('b', ['a']),
      mockAgent('c', ['b']),
    ];

    expect(() => topologicalSort(agents)).toThrow('Cycle detected');
  });

  it('should throw on missing dependency', () => {
    const agents = [
      mockAgent('a', ['nonexistent']),
    ];

    expect(() => topologicalSort(agents)).toThrow('doesn\'t exist');
  });

  it('should handle complex multi-path DAG', () => {
    //     A
    //    / \\
    //   B   C
    //   |   |
    //   D   E
    //    \ /
    //     F
    const agents = [
      mockAgent('A'),
      mockAgent('B', ['A']),
      mockAgent('C', ['A']),
      mockAgent('D', ['B']),
      mockAgent('E', ['C']),
      mockAgent('F', ['D', 'E']),
    ];

    const layers = topologicalSort(agents);

    expect(layers).toHaveLength(4);
    expect(layers[0].agents.map((a) => a.name)).toEqual(['A']);
    expect(layers[1].agents.map((a) => a.name).sort()).toEqual(['B', 'C']);
    expect(layers[2].agents.map((a) => a.name).sort()).toEqual(['D', 'E']);
    expect(layers[3].agents.map((a) => a.name)).toEqual(['F']);
  });
});

describe('computeCriticalPath', () => {
  it('should return single agent for no dependencies', () => {
    const agents = [mockAgent('solo')];
    const path = computeCriticalPath(agents);
    expect(path).toEqual(['solo']);
  });

  it('should return full chain for linear dependencies', () => {
    const agents = [
      mockAgent('a'),
      mockAgent('b', ['a']),
      mockAgent('c', ['b']),
    ];

    const path = computeCriticalPath(agents);
    expect(path).toEqual(['a', 'b', 'c']);
  });

  it('should return the longest path in a diamond', () => {
    // A -> B (short) -> D
    // A -> C (long path through E) -> D
    const agents = [
      mockAgent('A'),
      mockAgent('B', ['A']),
      mockAgent('C', ['A']),
      mockAgent('E', ['C']),  // extra step makes C path longer
      mockAgent('D', ['B', 'E']),
    ];

    const path = computeCriticalPath(agents);
    expect(path).toEqual(['A', 'C', 'E', 'D']);
  });
});
