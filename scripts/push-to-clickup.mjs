import fs from 'fs';

const content = fs.readFileSync('dist/clickup-brain-pack.md', 'utf-8');
const chunks = content.match(/[\s\S]{1,8000}/g) || [];

console.log(`Will update ClickUp in ${chunks.length} chunks.`);

const API_KEY = "pk_222110487_LB9HK77O5YO8JJ5C4JUQPSTEB3BV3L9U";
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
