"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const index_js_1 = require("@modelcontextprotocol/sdk/server/index.js");
const stdio_js_1 = require("@modelcontextprotocol/sdk/server/stdio.js");
const types_js_1 = require("@modelcontextprotocol/sdk/types.js");
const zod_1 = require("zod");
const dotenv = __importStar(require("dotenv"));
const client_js_1 = require("./client.js");
dotenv.config();
const server = new index_js_1.Server({
    name: "instagram-mcp-pro",
    version: "1.0.0",
}, {
    capabilities: {
        tools: {},
    },
});
// Define tool arguments schemas
const GetProfileSchema = zod_1.z.object({});
const GetMediaPostsSchema = zod_1.z.object({
    limit: zod_1.z.number().optional().default(25),
});
const PublishImageSchema = zod_1.z.object({
    image_url: zod_1.z.string().url(),
    caption: zod_1.z.string().optional(),
    product_tags: zod_1.z.array(zod_1.z.object({
        product_id: zod_1.z.string(),
        x: zod_1.z.number().min(0).max(1),
        y: zod_1.z.number().min(0).max(1)
    })).optional(),
});
const BulkHideCommentsSchema = zod_1.z.object({
    media_id: zod_1.z.string(),
    keywords: zod_1.z.array(zod_1.z.string()),
});
server.setRequestHandler(types_js_1.ListToolsRequestSchema, async () => {
    return {
        tools: [
            {
                name: "get_profile_info",
                description: "Get basic profile info for the authenticated Instagram account.",
                inputSchema: {
                    type: "object",
                    properties: {},
                },
            },
            {
                name: "get_media_posts",
                description: "Get recent media posts from the authenticated Instagram account.",
                inputSchema: {
                    type: "object",
                    properties: {
                        limit: { type: "number", description: "Number of posts to fetch (max 100)" }
                    },
                },
            },
            {
                name: "publish_image",
                description: "Publish a single image to the Instagram feed. Supports product tagging.",
                inputSchema: {
                    type: "object",
                    properties: {
                        image_url: { type: "string" },
                        caption: { type: "string" },
                        product_tags: { type: "array", items: { type: "object", properties: { product_id: { type: "string" }, x: { type: "number" }, y: { type: "number" } } } }
                    },
                    required: ["image_url"]
                }
            },
            {
                name: "bulk_hide_comments",
                description: "Advanced Moderation: Hide all comments on a post that contain specific keywords.",
                inputSchema: {
                    type: "object",
                    properties: {
                        media_id: { type: "string", description: "The ID of the post/media" },
                        keywords: { type: "array", items: { type: "string" }, description: "Keywords to hide" }
                    },
                    required: ["media_id", "keywords"]
                }
            }
        ],
    };
});
server.setRequestHandler(types_js_1.CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;
    // Read token from environment
    const igToken = process.env.INSTAGRAM_ACCESS_TOKEN;
    const fbToken = process.env.INSTAGRAM_FB_ACCESS_TOKEN;
    if (!igToken) {
        throw new Error("INSTAGRAM_ACCESS_TOKEN environment variable is required.");
    }
    const client = new client_js_1.InstagramGraphClient(igToken, fbToken);
    try {
        if (name === "get_profile_info") {
            const data = await client.getIg('/me', {
                fields: 'id,username,account_type,followers_count,follows_count,media_count'
            });
            return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
        }
        if (name === "get_media_posts") {
            const parsed = GetMediaPostsSchema.parse(args);
            const data = await client.getIg('/me/media', {
                fields: 'id,caption,media_type,media_url,thumbnail_url,permalink,timestamp',
                limit: parsed.limit
            });
            return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
        }
        if (name === "publish_image") {
            const parsed = PublishImageSchema.parse(args);
            // Step 1: Create media container
            const containerPayload = {
                image_url: parsed.image_url,
                caption: parsed.caption,
            };
            if (parsed.product_tags) {
                containerPayload.product_tags = JSON.stringify(parsed.product_tags);
            }
            const containerRes = await client.postIg('/me/media', containerPayload);
            const creationId = containerRes.id;
            // Step 2: Publish media container
            const publishRes = await client.postIg('/me/media_publish', {
                creation_id: creationId
            });
            return { content: [{ type: "text", text: JSON.stringify(publishRes, null, 2) }] };
        }
        if (name === "bulk_hide_comments") {
            const parsed = BulkHideCommentsSchema.parse(args);
            // Fetch comments
            const commentsRes = await client.getIg(`/${parsed.media_id}/comments`, {
                fields: 'id,text,hidden'
            });
            const comments = commentsRes.data || [];
            let hiddenCount = 0;
            for (const comment of comments) {
                if (comment.hidden)
                    continue;
                const text = comment.text.toLowerCase();
                const hasKeyword = parsed.keywords.some(k => text.includes(k.toLowerCase()));
                if (hasKeyword) {
                    await client.postIg(`/${comment.id}`, { hide: true });
                    hiddenCount++;
                }
            }
            return { content: [{ type: "text", text: `Success. Hid ${hiddenCount} comments containing restricted keywords.` }] };
        }
        throw new Error(`Unknown tool: ${name}`);
    }
    catch (error) {
        return {
            content: [{ type: "text", text: `Error executing ${name}: ${error.message}` }],
            isError: true,
        };
    }
});
async function main() {
    const transport = new stdio_js_1.StdioServerTransport();
    await server.connect(transport);
    console.error("Instagram MCP Pro Server running on stdio");
}
main().catch((error) => {
    console.error("Server error:", error);
    process.exit(1);
});
//# sourceMappingURL=index.js.map