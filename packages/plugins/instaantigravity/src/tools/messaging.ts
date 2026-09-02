import { z } from "zod";
import type { InstagramClient } from "../client.js";

export const messagingToolDefinitions = [
  {
    name: "get_conversations",
    description: "List DM conversations/threads on the account (Requires Advanced Access in Meta App Review).",
    inputSchema: {
      type: "object",
      properties: {
        limit: { type: "number", description: "Max conversation threads" },
      },
    },
  },
  {
    name: "get_conversation_messages",
    description: "Get messages within a specific DM thread.",
    inputSchema: {
      type: "object",
      properties: {
        conversation_id: { type: "string" },
        limit: { type: "number" },
      },
      required: ["conversation_id"],
    },
  },
  {
    name: "send_dm",
    description: "Send a Direct Message reply to a user (Subject to Meta 24-hour standard messaging window).",
    inputSchema: {
      type: "object",
      properties: {
        recipient_id: { type: "string", description: "Instagram Scoped User ID (IGSID)" },
        message_text: { type: "string", description: "Text content of the DM" },
      },
      required: ["recipient_id", "message_text"],
    },
  },
];

export async function handleMessagingTools(
  name: string,
  args: any,
  client: InstagramClient
) {
  if (name === "get_conversations") {
    return await client.getIg("/me/conversations", {
      fields: "id,updated_time,participants",
      limit: args.limit || 20,
    });
  }

  if (name === "get_conversation_messages") {
    return await client.getIg(`/${args.conversation_id}/messages`, {
      fields: "id,created_time,from,to,message",
      limit: args.limit || 25,
    });
  }

  if (name === "send_dm") {
    return await client.postIg("/me/messages", {
      recipient: { id: args.recipient_id },
      message: { text: args.message_text },
    });
  }

  return null;
}
