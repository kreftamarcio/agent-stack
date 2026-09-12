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

const SCOPES = [
  "https://www.googleapis.com/auth/generative-language",
  "https://www.googleapis.com/auth/cloud-platform"
];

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
  const signature = signer.sign(privateKey, "base64url");

  return `${signInput}.${signature}`;
}

export async function authenticateWithServiceAccount(saKey: ServiceAccountKey) {
  console.log(`🔑 Gerando JWT assinado para ${saKey.client_email}...`);
  const assertion = createSignedJwt(saKey.client_email, saKey.private_key, SCOPES);

  console.log("🌐 Solicitando Access Token ao Google OAuth2...");
  const resp = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion,
    }),
  });

  const data = await resp.json();
  if (!resp.ok) {
    throw new Error(`Falha ao obter token: ${JSON.stringify(data)}`);
  }

  console.log("✅ Token de acesso OAuth2 obtido com sucesso!");

  // Salvar token em scratch
  const tokenFile = path.join(process.cwd(), "scratch", "service_account_token.json");
  fs.mkdirSync(path.dirname(tokenFile), { recursive: true });
  fs.writeFileSync(tokenFile, JSON.stringify(data, null, 2), "utf-8");
  console.log(`💾 Token salvo em: ${tokenFile}`);

  // Testar inferência no Gemini
  console.log("🚀 Testando inferência no Gemini (gemini-3.6-flash) com o token da Conta de Serviço...");
  const testResp = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:generateContent", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${data.access_token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      contents: [{ parts: [{ text: "Explain how AI works in a few words" }] }]
    })
  });

  const geminiData = await testResp.json();
  console.log("📡 Resposta do Gemini:", JSON.stringify(geminiData, null, 2));
  return { token: data, geminiResponse: geminiData };
}

// Se executado diretamente via CLI
if (import.meta.url === `file://${process.argv[1]}`) {
  const defaultPath = path.join(process.cwd(), "scratch", "service_account_key.json");
  const keyPath = process.argv[2] || defaultPath;

  if (!fs.existsSync(keyPath)) {
    console.error(`❌ Arquivo de chave não encontrado em: ${keyPath}`);
    console.error("Coloque o arquivo JSON baixado do Google Cloud em scratch/service_account_key.json");
    process.exit(1);
  }

  const keyContent = JSON.parse(fs.readFileSync(keyPath, "utf-8")) as ServiceAccountKey;
  authenticateWithServiceAccount(keyContent).catch((err) => {
    console.error("❌ Erro na autenticação:", err);
    process.exit(1);
  });
}
