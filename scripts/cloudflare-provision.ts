import "dotenv/config";
import fs from "node:fs";
import path from "node:path";

const ACCOUNT_ID = process.env.CLOUDFLARE_ACCOUNT_ID_FREE || process.env.CLOUDFLARE_ACCOUNT_ID || "fb1076f54defbab355f16bdfe62f26ca";
const API_TOKEN = process.env.CLOUDFLARE_API_TOKEN_FREE || process.env.CLOUDFLARE_API_TOKEN || "cfat_Th62ymR1cotO2MCvLt2olJvLHJRGG91ZisrCImSza647f0aa";

async function cfRequest(endpoint: string, options: RequestInit = {}) {
  const url = `https://api.cloudflare.com/client/v4/accounts/${ACCOUNT_ID}${endpoint}`;
  const headers = {
    Authorization: `Bearer ${API_TOKEN}`,
    "Content-Type": "application/json",
    ...(options.headers || {})
  };

  const res = await fetch(url, { ...options, headers });
  const data = await res.json() as any;
  return { status: res.status, ok: res.ok, data };
}

async function main() {
  console.log(`📡 Conectando à conta Cloudflare: ${ACCOUNT_ID}...`);

  // 1. Verificar Token / Detalhes da Conta
  try {
    const verifyRes = await fetch("https://api.cloudflare.com/client/v4/user/tokens/verify", {
      headers: { Authorization: `Bearer ${API_TOKEN}` }
    });
    const verifyData = await verifyRes.json() as any;
    console.log("🔑 Status do Token:", verifyData.messages?.[0]?.message || verifyData.result?.status || (verifyRes.ok ? "Ativo" : "Inválido"));
  } catch (err: any) {
    console.log("⚠️ Falha ao verificar token:", err.message);
  }

  // 2. Listar / Criar Bucket R2
  console.log("\n📦 Inspecionando Cloudflare R2 Storage...");
  const r2Res = await cfRequest("/r2/buckets");
  if (r2Res.ok) {
    const buckets = r2Res.data.result?.buckets || [];
    console.log(`✅ Buckets R2 encontrados (${buckets.length}):`, buckets.map((b: any) => b.name));
    
    const targetBucket = "q1-skills-cas";
    const exists = buckets.some((b: any) => b.name === targetBucket);
    if (!exists) {
      console.log(`🔨 Criando bucket R2: ${targetBucket}...`);
      const createRes = await cfRequest("/r2/buckets", {
        method: "POST",
        body: JSON.stringify({ name: targetBucket })
      });
      if (createRes.ok) {
        console.log(`🎉 Bucket R2 '${targetBucket}' criado com sucesso!`);
      } else {
        console.log(`⚠️ Erro ao criar bucket R2:`, createRes.data.errors);
      }
    } else {
      console.log(`✅ Bucket R2 '${targetBucket}' já existe e está pronto para CAS.`);
    }
  } else {
    console.log("ℹ️ Resposta R2:", r2Res.status, r2Res.data?.errors || r2Res.data);
  }

  // 3. Listar / Criar KV Namespace para Idempotência
  console.log("\n⚡ Inspecionando Cloudflare KV Namespaces...");
  const kvRes = await cfRequest("/storage/kv/namespaces");
  if (kvRes.ok) {
    const namespaces = kvRes.data.result || [];
    console.log(`✅ KV Namespaces encontrados (${namespaces.length}):`, namespaces.map((n: any) => n.title));
    
    const targetKV = "Q1_IDEMPOTENCY";
    const exists = namespaces.some((n: any) => n.title === targetKV);
    if (!exists) {
      console.log(`🔨 Criando KV Namespace: ${targetKV}...`);
      const createKv = await cfRequest("/storage/kv/namespaces", {
        method: "POST",
        body: JSON.stringify({ title: targetKV })
      });
      if (createKv.ok) {
        console.log(`🎉 KV Namespace '${targetKV}' criado com ID: ${createKv.data.result?.id}`);
      } else {
        console.log(`⚠️ Erro ao criar KV Namespace:`, createKv.data.errors);
      }
    } else {
      console.log(`✅ KV Namespace '${targetKV}' já existe.`);
    }
  } else {
    console.log("ℹ️ Resposta KV:", kvRes.status, kvRes.data?.errors || kvRes.data);
  }

  // 4. Listar & Fazer Deploy do Worker de Integração
  console.log("\n🚀 Inspecionando Cloudflare Workers Scripts...");
  const workersRes = await cfRequest("/workers/scripts");
  if (workersRes.ok) {
    const scripts = workersRes.data.result || [];
    console.log(`✅ Workers existentes (${scripts.length}):`, scripts.map((s: any) => s.id));
  } else {
    console.log("ℹ️ Resposta Workers:", workersRes.status, workersRes.data?.errors || workersRes.data);
  }

  // 5. Deploy do Worker no Cloudflare (q1-gitlab-clickup-bridge)
  const workerPath = path.resolve("workers/gitlab-clickup-bridge.js");
  if (fs.existsSync(workerPath)) {
    console.log("\n🚀 Realizando Deploy do Worker: q1-gitlab-clickup-bridge...");
    const workerCode = fs.readFileSync(workerPath, "utf-8");
    const workerName = "q1-gitlab-clickup-bridge";

    // Recupera ID do KV Namespace
    const allKVs = await cfRequest("/storage/kv/namespaces");
    const kvId = allKVs.data.result?.find((k: any) => k.title === "Q1_IDEMPOTENCY")?.id;

    const metadata: any = {
      main_module: "index.js",
      compatibility_date: "2024-09-01",
      bindings: []
    };

    if (kvId) {
      metadata.bindings.push({
        type: "kv_namespace",
        name: "Q1_IDEMPOTENCY",
        namespace_id: kvId
      });
    }

    if (process.env.GITLAB_WEBHOOK_SECRET) {
      metadata.bindings.push({
        type: "plain_text",
        name: "GITLAB_WEBHOOK_SECRET",
        text: process.env.GITLAB_WEBHOOK_SECRET
      });
    }
    if (process.env.GITLAB_WEBHOOK_SECRETS) {
      metadata.bindings.push({
        type: "plain_text",
        name: "GITLAB_WEBHOOK_SECRETS",
        text: process.env.GITLAB_WEBHOOK_SECRETS
      });
    }
    if (process.env.CLICKUP_API_KEY) {
      metadata.bindings.push({
        type: "plain_text",
        name: "CLICKUP_API_KEY",
        text: process.env.CLICKUP_API_KEY
      });
    }

    const formData = new FormData();
    formData.append("metadata", JSON.stringify(metadata));
    formData.append("index.js", new Blob([workerCode], { type: "application/javascript+module" }), "index.js");

    const putRes = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${ACCOUNT_ID}/workers/scripts/${workerName}`,
      {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${API_TOKEN}`
        },
        body: formData
      }
    );

    const putData = await putRes.json() as any;
    if (putRes.ok) {
      console.log(`🎉 Worker '${workerName}' publicado com sucesso na conta Cloudflare!`);

      // Ativar subdomínio workers.dev
      const subRes = await cfRequest(`/workers/scripts/${workerName}/subdomain`, {
        method: "POST",
        body: JSON.stringify({ enabled: true })
      });
      if (subRes.ok) {
        console.log(`🌐 Rota workers.dev ativada para '${workerName}'!`);
      }
    } else {
      console.log(`⚠️ Falha no deploy do Worker:`, putData.errors || putData);
    }
  }
}

main().catch((err) => {
  console.error("❌ Erro fatal:", err);
});
