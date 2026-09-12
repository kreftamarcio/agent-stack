import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

interface ServiceAccountKey {
  type: string;
  project_id: string;
  private_key_id: string;
  private_key: string;
  client_email: string;
  client_id: string;
  auth_uri: string;
  token_uri: string;
  auth_provider_x509_cert_url: string;
  client_x509_cert_url: string;
}

const SCOPES = ["https://www.googleapis.com/auth/cloud-platform"];

function createSignedJwt(clientEmail: string, privateKey: string, scopes: string[]): string {
  const header = { alg: "RS256", typ: "JWT" };
  const now = Math.floor(Date.now() / 1000);
  const claim = {
    iss: clientEmail,
    scope: scopes.join(" "),
    aud: "https://oauth2.googleapis.com/token",
    exp: now + 3600,
    iat: now,
  };

  const encodedHeader = Buffer.from(JSON.stringify(header)).toString("base64url");
  const encodedClaim = Buffer.from(JSON.stringify(claim)).toString("base64url");
  const signInput = `${encodedHeader}.${encodedClaim}`;

  const signer = crypto.createSign("RSA-SHA256");
  signer.update(signInput);
  return `${signInput}.${signer.sign(privateKey, "base64url")}`;
}

export async function runVertexAIInference(prompt: string = "Explain how AI works in a few words") {
  const keyPath = path.join(process.cwd(), "scratch", "service_account_key.json");
  if (!fs.existsSync(keyPath)) {
    throw new Error("Arquivo service_account_key.json não encontrado em scratch/");
  }

  const saKey: ServiceAccountKey = JSON.parse(fs.readFileSync(keyPath, "utf-8"));
  console.log(`🔑 Assinando JWT para ${saKey.client_email}...`);
  const assertion = createSignedJwt(saKey.client_email, saKey.private_key, SCOPES);

  console.log("🌐 Solicitando Access Token...");
  const tokenResp = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion,
    }),
  });

  const tokenData = await tokenResp.json();
  if (!tokenResp.ok) {
    throw new Error(`Falha na obtenção do token: ${JSON.stringify(tokenData)}`);
  }

  console.log("✅ Token OAuth2 autenticado com sucesso!");
  fs.writeFileSync(path.join(process.cwd(), "scratch", "service_account_token.json"), JSON.stringify(tokenData, null, 2));

  const project = saKey.project_id || "teste-508422";
  const location = "us-central1";
  const model = "gemini-2.5-flash";
  const url = `https://${location}-aiplatform.googleapis.com/v1/projects/${project}/locations/${location}/publishers/google/models/${model}:generateContent`;

  console.log(`🚀 Executando inferência no Vertex AI [${model}] em ${location}...`);
  const vResp = await fetch(url, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${tokenData.access_token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      contents: [
        {
          role: "user",
          parts: [{ text: prompt }],
        },
      ],
    }),
  });

  const vData = await vResp.json();
  return { status: vResp.status, data: vData };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  runVertexAIInference()
    .then((res) => {
      console.log(`📡 Status da resposta Vertex AI: ${res.status}`);
      console.log("Resultado:\n", JSON.stringify(res.data, null, 2));
    })
    .catch((err) => {
      console.error("❌ Erro:", err.message);
      process.exit(1);
    });
}
