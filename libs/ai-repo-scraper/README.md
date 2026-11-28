# ai-repo-scraper

Transforma um repositorio inteiro em um unico Markdown denso, pronto para virar contexto de LLM. Filtra so os arquivos que carregam instrucao (SKILL.md, prompt, AGENTS.md, README, tools), descarta boilerplate e corta pelo limite de tokens.

## API publica

```python
from ai_repo_scraper import RepoTokenCompressor

result = RepoTokenCompressor.compress_directory("/caminho/do/repo", max_tokens=50_000)
print(result.savings_percentage, result.target_files_found)
open("contexto.md", "w").write(result.output_markdown)
```

`CompressedRepoResult` devolve `total_files_scanned`, `target_files_found`, `original_estimated_tokens`, `compressed_estimated_tokens`, `savings_percentage` e `output_markdown`.

## Como escolhe arquivo

- **Inclui** por regex: `skill.md`, `skills.yaml`, `system_prompt`, `prompt*.md`, `.cursorrules`, `claude.md`, `gemini.md`, `agents.md`, `readme.md`, `tools.py`, `functions.json`.
- **Ignora** por regex: `node_modules`, `.git`, `dist`, `build`, `tests`, `benchmarks`, `fixtures`, `.venv`, `vendor`, lockfiles.
- Descarta bloco com entropia de Shannon abaixo de 2.0 e remove cabecalho de licenca.
- Ordena os arquivos por densidade de informacao antes de cortar no limite.

## Dependencias

Apenas `pydantic`. Sem rede, sem browser, sem banco.

## Testes

```bash
python -m unittest discover -s tests -v
```

A suite cobre o contrato de API (AST) e o comportamento de `mask_key` de outra lib. O compressor em si ainda nao tem teste de unidade: `compress_directory` precisa de um diretorio fixture.

## Limites conhecidos

- `estimate_tokens` e heuristica de `len // 4`, nao tokenizador real. O numero de economia e estimativa, nao contagem de tokens do modelo.
- `compute_shannon_entropy` e por caractere, nao por palavra: texto muito repetitivo mas util pode cair no filtro de 2.0.

## Status L9

Modulos parseiam, API declarada em `__all__` existe, pyproject legivel. Sem stub e sem segredo. Falta teste funcional do compressor.
