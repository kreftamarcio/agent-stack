# Test Report

Commit: 89d6b54d3d87a5314cac4027125abb85dfeee0bb
Runner: Node v22.23.2, npm 10.9.8

| Step | Exit |
|---|---:|
| install | 0 |
| typecheck | 0 |
| test | 0 |
| build | 0 |

```text
## install

added 55 packages, and audited 56 packages in 13s

16 packages are looking for funding
  run `npm fund` for details

found 0 vulnerabilities
exit=0
## typecheck

> agent-supply-chain-firewall@0.1.0 typecheck
> tsc --noEmit

exit=0
## test

> agent-supply-chain-firewall@0.1.0 test
> vitest run


[1m[46m RUN [49m[22m [36mv3.2.7 [39m[90m/home/runner/work/agent-supply-chain-firewall/agent-supply-chain-firewall[39m

 [32m✓[39m tests/adversarial.test.ts [2m([22m[2m8 tests[22m[2m)[22m[32m 11[2mms[22m[39m

[2m Test Files [22m [1m[32m1 passed[39m[22m[90m (1)[39m
[2m      Tests [22m [1m[32m8 passed[39m[22m[90m (8)[39m
[2m   Start at [22m 17:32:46
[2m   Duration [22m 464ms[2m (transform 120ms, setup 0ms, collect 193ms, tests 11ms, environment 0ms, prepare 95ms)[22m

exit=0
## build

> agent-supply-chain-firewall@0.1.0 build
> tsc

exit=0
```
