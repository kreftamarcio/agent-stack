import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { z } from "zod";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, "../..");

const Sha = z.string().regex(/^[0-9a-f]{40}$/);

export const LoteAquisicao = z
  .object({
    geradoEm: z.string().datetime(),
    headSha: Sha,
    baseline: z.object({
      arquivos: z.number().int(),
      capacidades: z.number().int(),
      validadas: z.number().int(),
      criterio: z.string(),
      reproduzido: z.boolean(),
    }),
    meta: z.object({
      validadasAlvo: z.number().int(),
      atingido: z.boolean(),
    }),
    varridos: z.number().int(),
    itens: z.array(
      z.object({
        origem: z.string().url(),
        procedencia: z.string(), // owner/repo@sha:path
        licenca: z.object({
          spdx: z.string(),
          veredito: z.enum(["COMPATIVEL", "INCOMPATIVEL", "INDETERMINADO"]),
          atribuicaoExigida: z.boolean(),
          textoConferido: z.string(),
        }),
        hash: z.string().regex(/^[0-9a-f]{64}$/),
        dedup: z.enum([
          "NOVO",
          "DUPLICATA_EXATA",
          "VARIANTE_SUPERIOR",
          "VARIANTE_INFERIOR",
        ]),
        capacidade: z.object({
          aprovada: z.boolean(),
          ganho: z.string(),
        }),
        seguranca: z.enum(["LIMPO", "SUSPEITO", "BLOCK"]),
        achados: z.array(z.string()),
        destino: z.string(),
        status: z.literal("unverified"),
        veredito: z.enum(["APROVADO", "DESCARTADO", "QUARENTENA"]),
        motivo: z.string(),
      })
    ),
    totais: z.object({
      arquivosNovos: z.number().int(),
      capacidadesNovas: z.number().int(), // sempre separado de arquivosNovos
      promovidasValidated: z.number().int(), // pelo validador, não pelo scraper
    }),
    lacunas: z.array(z.string()),
    veredito: z.enum(["PASS", "PASS_WITH_GAPS", "BLOCK"]),
  })
  .strict();

describe("Contrato LoteAquisicao — Validação Estrita Zod", () => {
  it("deve carregar reports/LOTE_AQUISICAO_RAG_1.json e validar estritamente contra LoteAquisicao.strict()", () => {
    const reportPath = path.join(REPO_ROOT, "reports", "LOTE_AQUISICAO_RAG_1.json");
    assert.ok(fs.existsSync(reportPath), "reports/LOTE_AQUISICAO_RAG_1.json deve existir");

    const raw = JSON.parse(fs.readFileSync(reportPath, "utf8"));
    const parsed = LoteAquisicao.parse(raw);

    assert.equal(parsed.veredito, "PASS");
    assert.equal(parsed.meta.atingido, true, "Meta de dobrar validadas deve ser atingida");
    assert.ok(parsed.totais.promovidasValidated >= 31, "Deve promover no mínimo 31 capacidades distintas");
    assert.equal(parsed.baseline.validadas, 31, "Baseline de validadas reais auditadas deve ser 31");
    assert.equal(parsed.meta.validadasAlvo, 62, "Meta deve ser exatamente 2x o baseline real");
  });

  it("deve rejeitar lotes com campos desconhecidos (strict contract)", () => {
    const reportPath = path.join(REPO_ROOT, "reports", "LOTE_AQUISICAO_RAG_1.json");
    const raw = JSON.parse(fs.readFileSync(reportPath, "utf8"));
    assert.throws(() => {
      LoteAquisicao.parse({ ...raw, injectedField: "malicious" });
    });
  });
});
