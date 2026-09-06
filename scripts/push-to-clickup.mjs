import { spawn } from 'child_process';
import fs from 'fs';
import readline from 'readline';

const content = fs.readFileSync('dist/clickup-brain-pack.md', 'utf-8');
const chunks = content.match(/[\s\S]{1,15000}/g) || []; // chunks of 15k characters

console.log(`Will update ClickUp in ${chunks.length} chunks.`);

const mcp = spawn('/home/marcio/.local/bin/npx', ['-y', 'mcp-remote', 'https://mcp.clickup.com/mcp'], {
    env: { ...process.env, MCP_REMOTE_CONFIG_DIR: '/home/marcio/.mcp-auth-clickup-fresh' }
});

const rl = readline.createInterface({ input: mcp.stdout });
let currentChunk = 0;

mcp.stdin.write(JSON.stringify({
    jsonrpc: "2.0",
    id: 1,
    method: "initialize",
    params: { protocolVersion: "2024-11-05", capabilities: {}, clientInfo: { name: "test", version: "1.0.0" } }
}) + '\n');

mcp.stderr.on('data', (d) => {
    // console.error(`MCP STDERR: ${d}`);
});

rl.on('line', (line) => {
    try {
        const msg = JSON.parse(line);
        if (msg.id === 1) {
            mcp.stdin.write(JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized" }) + '\n');
            sendChunk();
        } else if (msg.id > 1) {
            console.log(`Chunk ${msg.id - 1} sent. Response:`, JSON.stringify(msg).substring(0, 200));
            if (msg.result?.isError) {
                console.error("Error updating clickup", msg.result.content);
                retryCount++;
                if (retryCount <= 5) {
                    console.log(`Retrying chunk... attempt ${retryCount}`);
                    currentChunk--; // retry the same chunk
                    setTimeout(sendChunk, 2000);
                } else {
                    console.error("Max retries reached.");
                    process.exit(1);
                }
                return;
            }
            
            // success, reset retry and continue
            retryCount = 0;
            if (currentChunk < chunks.length) {
                sendChunk();
            } else {
                console.log("Finished updating document.");
                process.exit(0);
            }
        }
    } catch (e) {
        console.error("Parse error:", e, line);
    }
});

let retryCount = 0;

function sendChunk() {
    const chunk = chunks[currentChunk];
    const isFirst = currentChunk === 0;
    currentChunk++;
    
    console.log(`Sending chunk ${currentChunk}/${chunks.length}, mode: ${isFirst ? 'replace' : 'append'}`);
    
    const payload = {
        jsonrpc: "2.0",
        id: currentChunk + 1,
        method: "tools/call",
        params: {
            name: "clickup_update_document_page",
            arguments: {
                document_id: "2kzn1z2c-2938",
                page_id: "2kzn1z2c-1698",
                content: chunk,
                content_edit_mode: isFirst ? "replace" : "append"
            }
        }
    };
    mcp.stdin.write(JSON.stringify(payload) + '\n');
}
