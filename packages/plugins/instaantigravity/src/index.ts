import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import * as dotenv from "dotenv";
import { InstagramClient } from "./client.js";

// Tool imports
import { authToolDefinitions, handleAuthTools } from "./tools/auth.js";
import { profileToolDefinitions, handleProfileTools } from "./tools/profile.js";
import { mediaToolDefinitions, handleMediaTools } from "./tools/media.js";
import { publishingToolDefinitions, handlePublishingTools } from "./tools/publishing.js";
import { commentsToolDefinitions, handleCommentsTools } from "./tools/comments.js";
import { insightsToolDefinitions, handleInsightsTools } from "./tools/insights.js";
import { discoveryToolDefinitions, handleDiscoveryTools } from "./tools/discovery.js";
import { messagingToolDefinitions, handleMessagingTools } from "./tools/messaging.js";

dotenv.config();

const server = new Server(
  {
    name: "instagram-mcp-pro",
    version: "2.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

const allTools = [
  ...authToolDefinitions,
  ...profileToolDefinitions,
  ...mediaToolDefinitions,
  ...publishingToolDefinitions,
  ...commentsToolDefinitions,
  ...insightsToolDefinitions,
  ...discoveryToolDefinitions,
  ...messagingToolDefinitions,
];

server.setRequestHandler(ListToolsRequestSchema, async () => {
  return { tools: allTools };
});

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args = {} } = request.params;

  const igToken = process.env.INSTAGRAM_ACCESS_TOKEN;
  const fbToken = process.env.INSTAGRAM_FB_ACCESS_TOKEN;
  const fbIgUserId = process.env.INSTAGRAM_FB_IG_USER_ID;
  const apiVersion = process.env.INSTAGRAM_API_VERSION || "v21.0";

  if (!igToken) {
    return {
      content: [
        {
          type: "text",
          text: "Error: INSTAGRAM_ACCESS_TOKEN environment variable is not configured. Please set your long-lived Instagram token (IGAA...).",
        },
      ],
      isError: true,
    };
  }

  const client = new InstagramClient(igToken, fbToken, apiVersion);

  try {
    let result = await handleAuthTools(name, args, client);
    if (result === null) result = await handleProfileTools(name, args, client);
    if (result === null) result = await handleMediaTools(name, args, client);
    if (result === null) result = await handlePublishingTools(name, args, client);
    if (result === null) result = await handleCommentsTools(name, args, client);
    if (result === null) result = await handleInsightsTools(name, args, client);
    if (result === null) result = await handleDiscoveryTools(name, args, client, fbIgUserId);
    if (result === null) result = await handleMessagingTools(name, args, client);

    if (result === null) {
      return {
        content: [{ type: "text", text: `Tool '${name}' not found.` }],
        isError: true,
      };
    }

    return {
      content: [
        {
          type: "text",
          text: typeof result === "string" ? result : JSON.stringify(result, null, 2),
        },
      ],
    };
  } catch (error: any) {
    return {
      content: [
        {
          type: "text",
          text: `Execution failed for tool '${name}': ${error.message}`,
        },
      ],
      isError: true,
    };
  }
});

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Instagram MCP Pro Server running on stdio");
}

main().catch((error) => {
  console.error("Fatal server error:", error);
  process.exit(1);
});
