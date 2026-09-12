import http from "node:http";
import { URL } from "node:url";
import fs from "node:fs";
import path from "node:path";

// Credenciais do cliente OAuth instalador (lidas via variáveis de ambiente)
const CLIENT_ID = process.env.GOOGLE_CLIENT_ID || "";
const CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET || "";
const PROJECT_ID = process.env.GOOGLE_PROJECT_ID || "teste1-508422";
const PORT = 8085;
const REDIRECT_URI = `http://localhost:${PORT}`;

const SCOPES = [
  "https://www.googleapis.com/auth/generative-language",
  "https://www.googleapis.com/auth/cloud-platform"
].join(" ");

const authUrl = new URL("https://accounts.google.com/o/oauth2/auth");
authUrl.searchParams.set("client_id", CLIENT_ID);
authUrl.searchParams.set("redirect_uri", REDIRECT_URI);
authUrl.searchParams.set("response_type", "code");
authUrl.searchParams.set("scope", SCOPES);
authUrl.searchParams.set("access_type", "offline");
authUrl.searchParams.set("prompt", "consent");

console.log("================================================================================");
console.log("🔐 AUTENTICADOR OAUTH 2.0 GOOGLE CLOUD (PROJETO: " + PROJECT_ID + ")");
console.log("================================================================================");
console.log("\nAbra o link abaixo no seu navegador para autorizar o acesso:\n");
console.log(authUrl.toString());
console.log("\n================================================================================");
console.log(`Aguardando autorização em ${REDIRECT_URI}... (Pressione Ctrl+C para cancelar)\n`);

const server = http.createServer(async (req, res) => {
  try {
    const reqUrl = new URL(req.url || "/", `http://localhost:${PORT}`);
    const code = reqUrl.searchParams.get("code");
    const error = reqUrl.searchParams.get("error");

    if (error) {
      res.writeHead(400, { "Content-Type": "text/html; charset=utf-8" });
      res.end(`<h2>Erro na autenticação: ${error}</h2>`);
      console.error(`❌ Erro retornado pelo Google: ${error}`);
      server.close();
      process.exit(1);
    }

    if (code) {
      console.log("📥 Código de autorização recebido! Trocando por Access Token...");
      
      const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          code,
          client_id: CLIENT_ID,
          client_secret: CLIENT_SECRET,
          redirect_uri: REDIRECT_URI,
          grant_type: "authorization_code",
        }),
      });

      const tokenData = await tokenResponse.json();

      if (!tokenResponse.ok) {
        console.error("❌ Falha na troca do token:", tokenData);
        res.writeHead(400, { "Content-Type": "text/html; charset=utf-8" });
        res.end(`<h2>Erro ao obter token: ${JSON.stringify(tokenData)}</h2>`);
        server.close();
        process.exit(1);
      }

      console.log("✅ Token OAuth 2.0 obtido com sucesso!");
      
      // Salvar token em scratch/google_oauth_token.json
      const tokenPath = path.join(process.cwd(), "scratch", "google_oauth_token.json");
      fs.mkdirSync(path.dirname(tokenPath), { recursive: true });
      fs.writeFileSync(tokenPath, JSON.stringify(tokenData, null, 2), "utf-8");
      console.log(`💾 Token salvo com segurança em: ${tokenPath}`);

      // Testar inferência no Gemini com o token Bearer
      console.log("🚀 Testando chamada Gemini com o Access Token Bearer...");
      const geminiTest = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${tokenData.access_token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: "Explain how AI works in a few words" }] }]
        })
      });

      const geminiRes = await geminiTest.json();
      console.log("📡 Resposta do Gemini:", JSON.stringify(geminiRes, null, 2));

      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end(`
        <div style="font-family: sans-serif; padding: 40px; text-align: center;">
          <h1 style="color: #0f9d58;">✅ Autenticação Concluída com Sucesso!</h1>
          <p>O token do projeto <strong>${PROJECT_ID}</strong> foi gerado e salvo no sistema.</p>
          <p>Você pode fechar esta aba e retornar ao terminal.</p>
        </div>
      `);

      setTimeout(() => {
        server.close();
        process.exit(0);
      }, 2000);
    }
  } catch (err) {
    console.error("Erro interno no handler OAuth:", err);
    res.writeHead(500, { "Content-Type": "text/plain" });
    res.end("Erro interno.");
  }
});

server.listen(PORT);
