import test from "node:test";
import assert from "node:assert/strict";
import { BusinessProfileInput } from "./contracts.js";
import { executeBusinessOnboarding, validateBusinessIdentityAndNAP } from "./engine.js";

const FERREIRA_INPUT_FIXTURE: BusinessProfileInput = {
  businessName: "Ferreira Desentupidora e Dedetizadora",
  legalName: "Ferreira Serviços de Saneamento e Desentupimento Ltda",
  primaryPhone: "+55 (48) 99635-5300",
  secondaryPhone: "+55 (48) 99649-9620",
  website: "https://ferreiradesentupidora.shop",
  primaryCategory: "Serviço de desentupimento",
  secondaryCategories: [
    "Serviço de saneamento",
    "Serviço de drenagem",
    "Limpeza de caixas de gordura",
  ],
  address: {
    street: "Rua Nivaldo José de Andrade",
    number: "157",
    complement: "Loja 02",
    neighborhood: "Jardim Santiago",
    city: "São José",
    state: "SC",
    postalCode: "88113-030",
    country: "Brasil",
    latitude: -27.5528292,
    longitude: -48.6179217,
  },
  serviceRadiusKm: 25,
  serviceCities: ["São José", "Florianópolis", "Palhoça", "Biguaçu"],
  hours24x7: true,
  services: [
    {
      id: "srv-desentupimento-vaso",
      name: "Desentupimento de Vaso Sanitário",
      category: "desentupimento",
      requiresSanitaryLicense: false,
      emergency24h: true,
      description: "Desobstrução emergencial sem quebrar piso com maquinário rotativo elétrico.",
    },
    {
      id: "srv-limpeza-fossa",
      name: "Limpeza de Fossa e Caixa de Gordura",
      category: "limpa-fossa",
      requiresSanitaryLicense: false,
      emergency24h: true,
      description: "Esgotamento técnico com caminhão auto-vácuo e destinação ecológica.",
    },
    {
      id: "srv-dedetizacao",
      name: "Dedetização e Controle de Pragas",
      category: "dedetizacao",
      requiresSanitaryLicense: true,
      emergency24h: false,
      description: "Controle de pragas urbanas, baratas e roedores com produtos aprovados.",
    },
  ],
  hasSanitaryLicense: false,
};

test("Business Onboarding — deve aprovar com condições o cadastro da Ferreira Desentupidora", () => {
  const report = executeBusinessOnboarding(FERREIRA_INPUT_FIXTURE);

  assert.equal(report.businessName, "Ferreira Desentupidora e Dedetizadora");
  assert.equal(report.verdict, "APPROVED_WITH_CONDITIONS");
  assert.equal(report.confidence, "comprovado");
  assert.equal(report.gatesEvaluated.length, 3);
  assert.equal(report.conditions.length, 1);
  assert.match(report.conditions[0], /Dedetização ativada exclusivamente com envio de licença sanitária/);
  assert.equal(report.auditTraceHash.length, 64);

  // Validação do Payload Google Meu Negócio
  assert.equal(report.googlePayload.primaryCategory, "Serviço de desentupimento");
  assert.equal(report.googlePayload.serviceArea.radiusKm, 25);
  assert.equal(report.googlePayload.regularHours.periods.length, 7);
  assert.equal(report.googlePayload.verificationMethodTarget, "SMS");

  // Validação de Local SEO
  assert.equal(report.localSeo.targetKeywords.length, 7);
  assert.equal(report.localSeo.robotsComplianceVerified, true);
  assert.equal(report.localSeo.schemaJsonLd["@type"][1], "Plumber");
});

test("Business Onboarding — deve aprovar 100% quando licença sanitária e RT forem informados", () => {
  const licensedInput: BusinessProfileInput = {
    ...FERREIRA_INPUT_FIXTURE,
    hasSanitaryLicense: true,
    technicalResponsibleName: "Bióloga Dra. Luciana Silva",
    technicalResponsibleRegistry: "CRBio 09876-SC",
  };

  const report = executeBusinessOnboarding(licensedInput);
  assert.equal(report.verdict, "APPROVED");
  assert.equal(report.conditions.length, 0);
  const sanitaryGate = report.gatesEvaluated.find((g) => g.gateName === "ANVISA_VISA_CONTROLE_PRAGAS");
  assert.equal(sanitaryGate?.status, "CLEAR");
});

test("Business Onboarding — deve bloquear se o raio operacional for desproporcional (> 50km)", () => {
  const broadRadiusInput: BusinessProfileInput = {
    ...FERREIRA_INPUT_FIXTURE,
    serviceRadiusKm: 75, // Acima do teto de 50km da SAB
  };

  const report = executeBusinessOnboarding(broadRadiusInput);
  assert.equal(report.verdict, "BLOCKED");
  const sabGate = report.gatesEvaluated.find((g) => g.gateName === "GEOGRAPHIC_RADIUS_SAB_COMPLIANCE");
  assert.equal(sabGate?.status, "BLOCK");
});

test("Business Onboarding — deve rejeitar telefone em formato inválido", () => {
  assert.throws(() => {
    validateBusinessIdentityAndNAP({
      ...FERREIRA_INPUT_FIXTURE,
      primaryPhone: "996355300", // Faltando DDD e DDI
    });
  });
});

test("Business Onboarding — deve rejeitar CEP fora do padrão", () => {
  assert.throws(() => {
    validateBusinessIdentityAndNAP({
      ...FERREIRA_INPUT_FIXTURE,
      address: {
        ...FERREIRA_INPUT_FIXTURE.address,
        postalCode: "8811303000", // Dígitos a mais
      },
    });
  });
});

test("Business Onboarding — deve ativar verificação instantânea quando autenticado no Google Search Console", () => {
  const gscInput: BusinessProfileInput = {
    ...FERREIRA_INPUT_FIXTURE,
    googleSearchConsoleVerified: true,
  };

  const report = executeBusinessOnboarding(gscInput);
  const gscGate = report.gatesEvaluated.find((g) => g.gateName === "GOOGLE_SEARCH_CONSOLE_INSTANT_VERIFICATION");

  assert.ok(gscGate, "Gate de Search Console deve estar presente");
  assert.equal(gscGate.status, "CLEAR");
  assert.equal(report.googlePayload.verificationMethodTarget, "SEARCH_CONSOLE_INSTANT");

  // Coordenadas exatas do site oficial
  assert.equal(report.googlePayload.address.latitude, -27.5528292);
  assert.equal(report.googlePayload.address.longitude, -48.6179217);
  const geo = (report.localSeo.schemaJsonLd as { geo: { latitude: number; longitude: number } }).geo;
  assert.equal(geo.latitude, -27.5528292);
  assert.equal(geo.longitude, -48.6179217);
});

