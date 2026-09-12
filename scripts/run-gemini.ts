/**
 * Runner Universal para Gemini (Zero Cartão de Crédito)
 * Prioridade:
 * 1. Chave Direta do Google AI Studio (se existir em GEMINI_API_KEY)
 * 2. Gateway OpenRouter (google/gemini-2.5-flash) já configurado e ativo no .env
 */

const prompt = process.argv.slice(2).join(" ") || "Explain how AI works in a few words";

async function runGemini() {
  const geminiKey = process.env.GEMINI_API_KEY;
  const openrouterKey = process.env.OPENROUTER_API_KEY;

  if (geminiKey) {
    try {
      console.log("🌐 Chamando Gemini via Google AI Studio API...");
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiKey}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }]
        })
      });
      const data = await res.json();
      if (res.ok && data.candidates?.[0]?.content?.parts?.[0]?.text) {
        console.log("\n🤖 Resposta do Gemini (Google AI Studio):\n");
        console.log(data.candidates[0].content.parts[0].text);
        return;
      }
      console.log("⚠️ Falha na chave direta, usando fallback OpenRouter...");
    } catch (err) {
      console.log("⚠️ Erro na chamada direta:", err.message);
    }
  }

  if (openrouterKey) {
    console.log("🚀 Executando Google Gemini via OpenRouter (Zero Cartão, Ativo no .env)...");
    const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${openrouterKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [{ role: "user", content: prompt }],
        max_tokens: 150
      })
    });

    const data = await res.json();
    if (res.ok && data.choices?.[0]?.message?.content) {
      console.log("\n🤖 Resposta do Gemini (via OpenRouter):\n");
      console.log(data.choices[0].message.content.trim());
      return;
    }
    console.error("❌ Erro OpenRouter:", data);
    return;
  }

  console.error("❌ Nenhuma chave configurada. Adicione OPENROUTER_API_KEY ou GEMINI_API_KEY no .env.");
}

runGemini().catch(console.error);
