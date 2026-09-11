import fs from 'fs';

const content = fs.readFileSync('dist/clickup-brain-pack.md', 'utf-8');
function createSafeChunks(text, maxChunkSize = 7500) {
  const lines = text.split('\n');
  const chunks = [];
  let current = [];
  let currentLen = 0;
  let inCode = false;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const isFence = /^```/.test(line.trim());
    const isTableLine = line.trim().startsWith('|');

    const canBreak = !inCode && !isFence && !isTableLine;

    if (canBreak && currentLen > 0 && (currentLen + line.length + 1 > maxChunkSize)) {
      chunks.push(current.join('\n'));
      current = [];
      currentLen = 0;
    }

    if (isFence) {
      inCode = !inCode;
    }

    current.push(line);
    currentLen += line.length + 1;
  }

  if (current.length > 0) {
    chunks.push(current.join('\n'));
  }

  return chunks;
}

const chunks = createSafeChunks(content, 7500);

console.log(`Will update ClickUp in ${chunks.length} safe markdown chunks.`);

const API_KEY = process.env.CLICKUP_API_KEY;
if (!API_KEY) {
  console.warn("⚠️ CLICKUP_API_KEY não configurada no ambiente. Abortando push.");
  process.exit(0);
}
const WORKSPACE_ID = "90182843468";
const DOC_ID = "2kzn1z2c-2938";
const PAGE_ID = "2kzn1z2c-1698";

async function pushChunks() {
    for (let i = 0; i < chunks.length; i++) {
        const chunk = chunks[i];
        const isFirst = i === 0;
        
        console.log(`Sending chunk ${i + 1}/${chunks.length}, mode: ${isFirst ? 'replace' : 'append'}`);
        
        const payload = {
            content: chunk,
            content_edit_mode: isFirst ? "replace" : "append",
            content_format: "text/md"
        };

        const response = await fetch(`https://api.clickup.com/api/v3/workspaces/${WORKSPACE_ID}/docs/${DOC_ID}/pages/${PAGE_ID}`, {
            method: 'PUT',
            headers: {
                'Authorization': API_KEY,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            const error = await response.text();
            console.error(`Failed to send chunk ${i + 1}. Status: ${response.status} ${response.statusText}`, error);
            process.exit(1);
        }
        
        console.log(`Chunk ${i + 1} successfully pushed.`);
        // Sleep for 1.5 seconds to respect rate limits
        await new Promise(r => setTimeout(r, 1500));
    }
    
    console.log("✅ All skills successfully pushed to ClickUp Brain!");
}

pushChunks().catch(console.error);
