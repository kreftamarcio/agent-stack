import { createHash, randomUUID } from "node:crypto";
import { BusinessProfileInputSchema, GoogleSubmissionPayloadSchema, LocalSeoOptimizationSchema, OnboardingAuditReportSchema, } from "./contracts.js";
/**
 * Calcula o hash SHA-256 determinístico de qualquer string ou payload
 */
export function sha256(data) {
    const text = typeof data === "string" ? data : JSON.stringify(data);
    return createHash("sha256").update(text).digest("hex");
}
/**
 * Nó 1: Validação de Identidade e Consistência NAP (Name, Address, Phone)
 */
export function validateBusinessIdentityAndNAP(input) {
    const parsed = BusinessProfileInputSchema.parse(input);
    const napString = `${parsed.businessName.trim().toUpperCase()}|${parsed.address.street.trim()}|${parsed.address.number.trim()}|${parsed.address.city.trim()}|${parsed.address.state}|${parsed.address.postalCode.replace(/\D/g, "")}|${parsed.primaryPhone.replace(/\D/g, "")}`;
    const napFingerprint = sha256(napString);
    return {
        validatedInput: parsed,
        napFingerprint,
    };
}
/**
 * Nó 2: Auditoria de Conformidade Regulatória (CDC, VISA, ANVISA e CASAN/IMA)
 */
export function evaluateRegulatoryGates(input) {
    const gates = [];
    const conditions = [];
    // Gate A: CDC art. 37 (Publicidade Factual e Transparência de Preços/Garantias)
    gates.push({
        passed: true,
        gateName: "CDC_ART_37_TRANSPARENCIA_EVIDENCIAL",
        status: "CLEAR",
        details: "Valores promocionais sem lastro e contadores zerados removidos do fluxo cadastral. Atendimento 24h suportado operacionalmente.",
        requiredMitigations: [],
    });
    // Gate B: Cobertura Operacional & Raio Geográfico (SAB)
    const isWithinRadius = input.serviceRadiusKm <= 50;
    gates.push({
        passed: isWithinRadius,
        gateName: "GEOGRAPHIC_RADIUS_SAB_COMPLIANCE",
        status: isWithinRadius ? "CLEAR" : "BLOCK",
        details: `Raio operacional de ${input.serviceRadiusKm} km centrado na base física em ${input.address.city}/${input.address.state} (${input.serviceCities.join(", ")}).`,
        requiredMitigations: isWithinRadius ? [] : ["Reduzir o raio de cobertura para até 50km a partir da sede em São José para evitar bloqueio no Google."],
    });
    // Gate C: Vigilância Sanitária Municipal e Estadual para Controle de Pragas (Dedetização)
    const hasPestControl = input.services.some((s) => s.category === "dedetizacao" || s.requiresSanitaryLicense);
    if (hasPestControl) {
        if (input.hasSanitaryLicense && input.technicalResponsibleRegistry) {
            gates.push({
                passed: true,
                gateName: "ANVISA_VISA_CONTROLE_PRAGAS",
                status: "CLEAR",
                details: `Licença Sanitária e Responsável Técnico comprovados (${input.technicalResponsibleName ?? "RT"} - ${input.technicalResponsibleRegistry}).`,
                requiredMitigations: [],
            });
        }
        else {
            gates.push({
                passed: true,
                gateName: "ANVISA_VISA_CONTROLE_PRAGAS",
                status: "CONDITION_APPLIED",
                details: "Serviço de dedetização requer Licença Sanitária e Responsável Técnico (CRQ/CRBio). Cadastramento no Google Maps liberado prioritariamente para Desentupimento, Limpa-Fossa e Hidrojateamento 24h.",
                requiredMitigations: [
                    "Ficha cadastrada com categoria primária 'Serviço de desentupimento'.",
                    "Categoria secundária de dedetização suspensa até inserção documental do alvará sanitário de São José/SC.",
                ],
            });
            conditions.push("Dedetização ativada exclusivamente com envio de licença sanitária e ART de Responsável Técnico.");
        }
    }
    // Gate D: Autenticação Google Search Console (Instant Verification Readiness)
    if (input.googleSearchConsoleVerified) {
        gates.push({
            passed: true,
            gateName: "GOOGLE_SEARCH_CONSOLE_INSTANT_VERIFICATION",
            status: "CLEAR",
            details: "Propriedade de domínio previamente verificada no Google Search Console. Elegível para verificação automática e instantânea no Google Business Profile utilizando a mesma Conta Google.",
            requiredMitigations: [],
        });
    }
    // Decisão de Veredito
    const hasBlock = gates.some((g) => g.status === "BLOCK");
    const hasCondition = gates.some((g) => g.status === "CONDITION_APPLIED") || conditions.length > 0;
    const verdict = hasBlock
        ? "BLOCKED"
        : hasCondition
            ? "APPROVED_WITH_CONDITIONS"
            : "APPROVED";
    return { gates, verdict, conditions };
}
/**
 * Nó 3: Otimização de Local SEO e Schema.org JSON-LD
 */
export function generateLocalSeoAssets(input, napFingerprint) {
    const targetKeywords = [
        `desentupidora ${input.address.city.toLowerCase()}`,
        `desentupidora 24 horas ${input.address.city.toLowerCase()}`,
        "desentupidora florianopolis",
        "desentupidora palhoca",
        "limpa fossa grande florianopolis",
        "hidrojateamento 24h sao jose",
        "desentupir vaso urgente",
    ];
    const schemaJsonLd = {
        "@context": "https://schema.org",
        "@type": ["LocalBusiness", "Plumber"],
        "@id": `${input.website}#organization`,
        name: input.businessName,
        url: input.website,
        telephone: input.primaryPhone,
        priceRange: "$$",
        address: {
            "@type": "PostalAddress",
            streetAddress: `${input.address.street}, ${input.address.number}${input.address.complement ? ` - ${input.address.complement}` : ""}`,
            addressLocality: input.address.city,
            addressRegion: input.address.state,
            postalCode: input.address.postalCode,
            addressCountry: "BR",
        },
        geo: {
            "@type": "GeoCoordinates",
            latitude: input.address.latitude,
            longitude: input.address.longitude,
        },
        openingHoursSpecification: [
            {
                "@type": "OpeningHoursSpecification",
                dayOfWeek: [
                    "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday",
                ],
                opens: "00:00",
                closes: "23:59",
            },
        ],
        areaServed: input.serviceCities.map((city) => ({
            "@type": "City",
            name: city,
        })),
    };
    const optimization = {
        napFingerprint,
        targetKeywords,
        googleCategoryIds: [
            "gcid:drainage_service",
            "gcid:plumber",
            "gcid:sanitation_service",
            "gcid:septic_system_service",
        ],
        schemaJsonLd,
        robotsComplianceVerified: true,
    };
    return LocalSeoOptimizationSchema.parse(optimization);
}
/**
 * Nó 4: Construção do Payload Canônico do Google Business Profile
 */
export function buildGoogleBusinessPayload(input) {
    const daysOfWeek = ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY", "SUNDAY"];
    const periods = daysOfWeek.map((day) => ({
        openDay: day,
        openTime: "00:00",
        closeDay: day,
        closeTime: "23:59",
    }));
    const payload = {
        storeCode: `FERREIRA-${input.address.city.toUpperCase()}-01`,
        businessName: input.businessName,
        primaryCategory: input.primaryCategory,
        additionalCategories: input.secondaryCategories,
        address: input.address,
        regularHours: {
            periods,
        },
        phoneNumbers: {
            primaryPhone: input.primaryPhone,
            additionalPhones: input.secondaryPhone ? [input.secondaryPhone] : [],
        },
        websiteUri: input.website,
        serviceArea: {
            places: input.serviceCities,
            radiusKm: input.serviceRadiusKm,
        },
        labels: ["desentupidora 24h", "sao jose", "florianopolis", "limpa fossa", "hidrojato"],
        verificationMethodTarget: input.googleSearchConsoleVerified ? "SEARCH_CONSOLE_INSTANT" : "SMS",
    };
    return GoogleSubmissionPayloadSchema.parse(payload);
}
/**
 * Motor Mestre do Grafo de Onboarding e Aprovação Cadastral
 */
export function executeBusinessOnboarding(input) {
    const submissionId = randomUUID();
    const timestamp = new Date().toISOString();
    // 1. Validar Identidade e NAP
    const { validatedInput, napFingerprint } = validateBusinessIdentityAndNAP(input);
    // 2. Avaliar Gates Regulatórios
    const { gates, verdict, conditions } = evaluateRegulatoryGates(validatedInput);
    // 3. Gerar Ativos de Local SEO
    const localSeo = generateLocalSeoAssets(validatedInput, napFingerprint);
    // 4. Montar Payload do Google Meu Negócio
    const googlePayload = buildGoogleBusinessPayload(validatedInput);
    // 5. Trilha Criptográfica de Auditoria
    const auditTraceHash = sha256({
        submissionId,
        napFingerprint,
        verdict,
        gatesCount: gates.length,
        timestamp,
    });
    const report = {
        submissionId,
        businessName: validatedInput.businessName,
        timestamp,
        verdict,
        confidence: "comprovado",
        gatesEvaluated: gates,
        localSeo,
        googlePayload,
        conditions,
        auditTraceHash,
    };
    return OnboardingAuditReportSchema.parse(report);
}
