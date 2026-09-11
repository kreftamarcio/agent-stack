## O que mudou

Alinha as referências de licença e de repositório ao que o repositório de fato é. Hoje há três afirmações diferentes convivendo:

- `LICENSE` na raiz é **MIT**.
- `README.md` declara **AGPL-3.0**, e quatro instaladores repetem `Licensed under AGPL-3.0` no cabeçalho.
- `package.json` não declara licença nenhuma.

Além disso, o `README.md` do repositório GitHub abre com um badge de pipeline do GitLab e apresenta o GitLab como sendo *o* repositório.

Diff por arquivo — seis arquivos, alteração mínima em cada:

| Arquivo | Mudança |
|---|---|
| `package.json` | Adiciona `"license": "MIT"` |
| `install.sh` | Cabeçalho: `Licensed under AGPL-3.0` → `Licensed under MIT` |
| `scripts/install-ecc.sh` | idem |
| `scripts/install-loop-harness.sh` | idem |
| `scripts/install-vercel.sh` | idem |
| `README.md` | Remove o badge de pipeline do GitLab; separa `Repositório` (GitHub) de `Espelho GitLab`; troca `Licença: AGPL-3.0` por `Licença: MIT — ver LICENSE` |

O `NOTICE` **não foi alterado**: ele já declara MIT e já aponta para a URL do GitHub.

## Decisão que este PR não toma

O PR separa as duas URLs em vez de eleger uma como canônica, porque os dois repositórios existem e o do GitLab é quem hospeda o pipeline hoje. Se a intenção for consolidar em um só, a linha `Espelho GitLab` sai — mas essa é uma decisão de projeto, não de correção de inconsistência.

O badge foi removido, não substituído. Um badge de GitHub Actions só faz sentido depois que houver um workflow de verificação na `main`; adicioná-lo antes disso mostraria um selo sem lastro.

## Contexto

O PR #11 propôs essa mesma normalização em 01/09 e foi fechado sem merge. Ele ficou obsoleto porque `install-vercel.sh`, `install-ecc.sh` e `install-loop-harness.sh` migraram da raiz para `scripts/` depois que aquele PR foi aberto. Este PR trabalha sobre os caminhos atuais.

## Como verificar

```bash
grep -rn "AGPL" README.md install.sh scripts/install-*.sh   # deve retornar vazio
grep -n '"license"' package.json                             # deve mostrar "MIT"
head -1 LICENSE                                              # deve mostrar "MIT License"
```

## Limitações

- Não altera contagens, afirmações de arquitetura nem a seção de CI/CD do `README.md`. Essas divergências são de outra natureza e ficam para um PR separado.
- Não varre licenças de terceiros dentro de `packages/*`; o escopo aqui é a licença do projeto.
