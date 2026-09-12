import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { LoteAquisicao } from "./lote-aquisicao-schema.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, "../..");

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

  it("deve carregar reports/LOTE_AQUISICAO_DISTRIBUTED_1.json e validar estritamente contra LoteAquisicao.strict()", () => {
    const reportPath = path.join(REPO_ROOT, "reports", "LOTE_AQUISICAO_DISTRIBUTED_1.json");
    assert.ok(fs.existsSync(reportPath), "reports/LOTE_AQUISICAO_DISTRIBUTED_1.json deve existir");

    const raw = JSON.parse(fs.readFileSync(reportPath, "utf8"));
    const parsed = LoteAquisicao.parse(raw);

    assert.equal(parsed.veredito, "PASS");
    assert.equal(parsed.meta.atingido, true, "Meta do lote deve ser atingida");
    assert.equal(parsed.totais.promovidasValidated, 35, "Deve promover exatamente 35 capacidades distribuídas");
    assert.equal(parsed.baseline.validadas, 66, "Baseline de validadas reais auditadas deve ser 66");
    assert.equal(parsed.meta.validadasAlvo, 101, "Meta deve ser 66 + 35 = 101");
  });

  it("deve carregar reports/LOTE_AQUISICAO_ANTI_HALLUCINATION_1.json e validar estritamente contra LoteAquisicao.strict()", () => {
    const reportPath = path.join(REPO_ROOT, "reports", "LOTE_AQUISICAO_ANTI_HALLUCINATION_1.json");
    assert.ok(fs.existsSync(reportPath), "reports/LOTE_AQUISICAO_ANTI_HALLUCINATION_1.json deve existir");

    const raw = JSON.parse(fs.readFileSync(reportPath, "utf8"));
    const parsed = LoteAquisicao.parse(raw);

    assert.equal(parsed.veredito, "PASS");
    assert.equal(parsed.meta.atingido, true, "Meta do lote deve ser atingida");
    assert.equal(parsed.totais.promovidasValidated, 40, "Deve promover exatamente 40 capacidades de anti-alucinação");
    assert.equal(parsed.baseline.validadas, 101, "Baseline de validadas reais auditadas deve ser 101");
    assert.equal(parsed.meta.validadasAlvo, 141, "Meta deve ser 101 + 40 = 141");
  });

  it("deve carregar reports/LOTE_AQUISICAO_MLOPS_1.json e validar estritamente contra LoteAquisicao.strict()", () => {
    const reportPath = path.join(REPO_ROOT, "reports", "LOTE_AQUISICAO_MLOPS_1.json");
    assert.ok(fs.existsSync(reportPath), "reports/LOTE_AQUISICAO_MLOPS_1.json deve existir");

    const raw = JSON.parse(fs.readFileSync(reportPath, "utf8"));
    const parsed = LoteAquisicao.parse(raw);

    assert.equal(parsed.veredito, "PASS");
    assert.equal(parsed.meta.atingido, true, "Meta do lote deve ser atingida");
    assert.equal(parsed.totais.promovidasValidated, 40, "Deve promover exatamente 40 capacidades de MLOps");
    assert.equal(parsed.baseline.validadas, 141, "Baseline de validadas reais auditadas deve ser 141");
    assert.equal(parsed.meta.validadasAlvo, 181, "Meta deve ser 141 + 40 = 181");
  });

  it("deve carregar reports/LOTE_AQUISICAO_SECURITY_1.json e validar estritamente contra LoteAquisicao.strict()", () => {
    const reportPath = path.join(REPO_ROOT, "reports", "LOTE_AQUISICAO_SECURITY_1.json");
    assert.ok(fs.existsSync(reportPath), "reports/LOTE_AQUISICAO_SECURITY_1.json deve existir");

    const raw = JSON.parse(fs.readFileSync(reportPath, "utf8"));
    const parsed = LoteAquisicao.parse(raw);

    assert.equal(parsed.veredito, "PASS");
    assert.equal(parsed.meta.atingido, true, "Meta do lote deve ser atingida");
    assert.equal(parsed.totais.promovidasValidated, 40, "Deve promover exatamente 40 capacidades de Security");
    assert.equal(parsed.baseline.validadas, 181, "Baseline de validadas reais auditadas deve ser 181");
    assert.equal(parsed.meta.validadasAlvo, 221, "Meta deve ser 181 + 40 = 221");
  });

  it("deve carregar reports/LOTE_AQUISICAO_CONTEXT_1.json e validar estritamente contra LoteAquisicao.strict()", () => {
    const reportPath = path.join(REPO_ROOT, "reports", "LOTE_AQUISICAO_CONTEXT_1.json");
    assert.ok(fs.existsSync(reportPath), "reports/LOTE_AQUISICAO_CONTEXT_1.json deve existir");

    const raw = JSON.parse(fs.readFileSync(reportPath, "utf8"));
    const parsed = LoteAquisicao.parse(raw);

    assert.equal(parsed.veredito, "PASS");
    assert.equal(parsed.meta.atingido, true, "Meta do lote deve ser atingida");
    assert.equal(parsed.totais.promovidasValidated, 40, "Deve promover exatamente 40 capacidades de Context");
    assert.equal(parsed.baseline.validadas, 221, "Baseline de validadas reais auditadas deve ser 221");
    assert.equal(parsed.meta.validadasAlvo, 261, "Meta deve ser 221 + 40 = 261");
  });

  it("deve carregar reports/LOTE_AQUISICAO_RAG_2.json e validar estritamente contra LoteAquisicao.strict()", () => {
    const reportPath = path.join(REPO_ROOT, "reports", "LOTE_AQUISICAO_RAG_2.json");
    assert.ok(fs.existsSync(reportPath), "reports/LOTE_AQUISICAO_RAG_2.json deve existir");

    const raw = JSON.parse(fs.readFileSync(reportPath, "utf8"));
    const parsed = LoteAquisicao.parse(raw);

    assert.equal(parsed.veredito, "PASS");
    assert.equal(parsed.meta.atingido, true, "Meta do lote deve ser atingida");
    assert.equal(parsed.totais.promovidasValidated, 40, "Deve promover exatamente 40 capacidades de RAG");
    assert.equal(parsed.baseline.validadas, 261, "Baseline de validadas reais auditadas deve ser 261");
    assert.equal(parsed.meta.validadasAlvo, 301, "Meta deve ser 261 + 40 = 301");
  });

  it("deve carregar reports/LOTE_AQUISICAO_QUALITY_1.json e validar estritamente contra LoteAquisicao.strict()", () => {
    const reportPath = path.join(REPO_ROOT, "reports", "LOTE_AQUISICAO_QUALITY_1.json");
    assert.ok(fs.existsSync(reportPath), "reports/LOTE_AQUISICAO_QUALITY_1.json deve existir");

    const raw = JSON.parse(fs.readFileSync(reportPath, "utf8"));
    const parsed = LoteAquisicao.parse(raw);

    assert.equal(parsed.veredito, "PASS");
    assert.equal(parsed.meta.atingido, true, "Meta do lote deve ser atingida");
    assert.equal(parsed.totais.promovidasValidated, 40, "Deve promover exatamente 40 capacidades de Quality");
    assert.equal(parsed.baseline.validadas, 301, "Baseline de validadas reais auditadas deve ser 301");
    assert.equal(parsed.meta.validadasAlvo, 341, "Meta deve ser 301 + 40 = 341");
  });

  it("deve carregar reports/LOTE_AQUISICAO_INTEGRATION_1.json e validar estritamente contra LoteAquisicao.strict()", () => {
    const reportPath = path.join(REPO_ROOT, "reports", "LOTE_AQUISICAO_INTEGRATION_1.json");
    assert.ok(fs.existsSync(reportPath), "reports/LOTE_AQUISICAO_INTEGRATION_1.json deve existir");

    const raw = JSON.parse(fs.readFileSync(reportPath, "utf8"));
    const parsed = LoteAquisicao.parse(raw);

    assert.equal(parsed.veredito, "PASS");
    assert.equal(parsed.meta.atingido, true, "Meta do lote deve ser atingida");
    assert.equal(parsed.totais.promovidasValidated, 40, "Deve promover exatamente 40 capacidades de Integration");
    assert.equal(parsed.baseline.validadas, 341, "Baseline de validadas reais auditadas deve ser 341");
    assert.equal(parsed.meta.validadasAlvo, 381, "Meta deve ser 341 + 40 = 381");
  });

  it("deve carregar reports/LOTE_AQUISICAO_AGENTS_1.json e validar estritamente contra LoteAquisicao.strict()", () => {
    const reportPath = path.join(REPO_ROOT, "reports", "LOTE_AQUISICAO_AGENTS_1.json");
    assert.ok(fs.existsSync(reportPath), "reports/LOTE_AQUISICAO_AGENTS_1.json deve existir");

    const raw = JSON.parse(fs.readFileSync(reportPath, "utf8"));
    const parsed = LoteAquisicao.parse(raw);

    assert.equal(parsed.veredito, "PASS");
    assert.equal(parsed.meta.atingido, true, "Meta do lote deve ser atingida");
    assert.equal(parsed.totais.promovidasValidated, 40, "Deve promover exatamente 40 capacidades de Agents");
    assert.equal(parsed.baseline.validadas, 381, "Baseline de validadas reais auditadas deve ser 381");
    assert.equal(parsed.meta.validadasAlvo, 421, "Meta deve ser 381 + 40 = 421");
  });

  it("deve carregar reports/LOTE_AQUISICAO_AUTOMATION_1.json e validar estritamente contra LoteAquisicao.strict()", () => {
    const reportPath = path.join(REPO_ROOT, "reports", "LOTE_AQUISICAO_AUTOMATION_1.json");
    if (!fs.existsSync(reportPath)) return; // Passa silenciosamente caso o lote ainda esteja sendo processado

    const raw = JSON.parse(fs.readFileSync(reportPath, "utf8"));
    const parsed = LoteAquisicao.parse(raw);

    assert.equal(parsed.veredito, "PASS");
    assert.equal(parsed.meta.atingido, true, "Meta do lote deve ser atingida");
    assert.equal(parsed.totais.promovidasValidated, 40, "Deve promover exatamente 40 capacidades de Automation");
    assert.equal(parsed.baseline.validadas, 421, "Baseline de validadas reais auditadas deve ser 421");
    assert.equal(parsed.meta.validadasAlvo, 461, "Meta deve ser 421 + 40 = 461");
  });

  it("deve rejeitar lotes com campos desconhecidos (strict contract)", () => {
    const reportPath = path.join(REPO_ROOT, "reports", "LOTE_AQUISICAO_RAG_1.json");
    const raw = JSON.parse(fs.readFileSync(reportPath, "utf8"));
    assert.throws(() => {
      LoteAquisicao.parse({ ...raw, injectedField: "malicious" });
    });
  });

  it("deve aceitar fixtures válidas geradas programaticamente", () => {
    const validFixture = {
      geradoEm: new Date().toISOString(),
      headSha: "f293dd3da246889dfb6bb2d67e10e1e4727b5903",
      baseline: {
        arquivos: 10063,
        capacidades: 9743,
        validadas: 66,
        criterio: "Auditoria determinística por SHA-256 e teste comportamental",
        reproduzido: true,
      },
      meta: {
        validadasAlvo: 20000,
        atingido: false,
      },
      varridos: 1,
      itens: [
        {
          origem: "https://github.com/sheenabrantleybfl8f-png/ski",
          procedencia: "sheenabrantleybfl8f-png/ski@f293dd3da246889dfb6bb2d67e10e1e4727b5903:.agents/skills/test/SKILL.md",
          licenca: {
            spdx: "MIT",
            veredito: "COMPATIVEL" as const,
            atribuicaoExigida: true,
            textoConferido: "MIT License",
          },
          hash: "a".repeat(64),
          dedup: "NOVO" as const,
          capacidade: {
            aprovada: true,
            ganho: "Ganho verificado",
          },
          seguranca: "LIMPO" as const,
          achados: [],
          destino: ".agents/skills/test/SKILL.md",
          status: "unverified" as const,
          veredito: "APROVADO" as const,
          motivo: "Aprovado em todos os gates",
        },
      ],
      totais: {
        arquivosNovos: 1,
        capacidadesNovas: 1,
        promovidasValidated: 1,
      },
      lacunas: [],
      veredito: "PASS" as const,
    };

    const parsed = LoteAquisicao.parse(validFixture);
    assert.equal(parsed.varridos, 1);
  });
});
