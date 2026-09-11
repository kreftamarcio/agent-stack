Faz o job de segurança reprovar o pipeline e remove o fallback que torna o lockfile opcional.

## O que mudou

| Local | Antes | Depois |
|---|---|---|
| `audit_security` | `allow_failure: true` | removido — o job passa a reprovar o pipeline |
| Linha 38 (`.node_job`) | `npm ci … \|\| npm install …` | `npm ci --prefer-offline --no-audit` |
| Linha 73 (`auto_update_job`) | `npm ci … \|\| npm install …` | `npm ci --prefer-offline --no-audit` |

Com `allow_failure: true`, uma vulnerabilidade de severidade alta era reportada e ignorada. Com o fallback `|| npm install`, uma divergência entre `package.json` e `package-lock.json` era resolvida silenciosamente reescrevendo a árvore em vez de falhar.

## Como verificar

O estado atual das dependências foi medido antes de propor a mudança:

```bash
npm audit --audit-level=high
# found 0 vulnerabilities   (exit code 0)

npm audit --json | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>console.log(JSON.stringify(JSON.parse(s).metadata.vulnerabilities)))'
# {"info":0,"low":0,"moderate":0,"high":0,"critical":0,"total":0}
# 785 dependências auditadas: prod 331, dev 454, optional 80, peer 11
```

Ou seja: o pipeline **não fica vermelho** com esta mudança no estado atual da árvore. Ele passa a ficar vermelho quando aparecer uma vulnerabilidade alta — que é o comportamento pretendido.

Para confirmar que `npm ci` sozinho funciona:

```bash
rm -rf node_modules && npm ci --prefer-offline --no-audit && echo OK
```

## Limitações

- A medição de `npm audit` reflete o estado das dependências na data deste PR. Um advisory novo publicado depois inverte o resultado.
- Este PR não altera os jobs vindos dos templates `Jobs/SAST`, `Jobs/Secret-Detection` e `Jobs/Dependency-Scanning`, que são resolvidos pela plataforma e podem ter `allow_failure` próprio.

## Não implementado neste PR

- Justificativa versionada para exceções futuras de `allow_failure` (por exemplo, um `ci/allow-failure-justifications.json`).
- Revisão do comportamento dos jobs de template.
