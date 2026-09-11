import { z } from "zod";
import type { InstagramClient } from "../client.js";

export const commentsToolDefinitions = [
  {
    name: "get_comments",
    description: "Get comments and threaded replies for a specific post.",
    inputSchema: {
      type: "object",
      properties: {
        media_id: { type: "string", description: "Media item ID" },
        limit: { type: "number", description: "Max comments to fetch" },
      },
      required: ["media_id"],
    },
  },
  {
    name: "post_comment",
    description: "Post a top-level comment on an owned post.",
    inputSchema: {
      type: "object",
      properties: {
        media_id: { type: "string" },
        message: { type: "string", description: "Comment message text" },
      },
      required: ["media_id", "message"],
    },
  },
  {
    name: "reply_to_comment",
    description: "Reply directly to a specific comment thread.",
    inputSchema: {
      type: "object",
      properties: {
        comment_id: { type: "string" },
        message: { type: "string" },
      },
      required: ["comment_id", "message"],
    },
  },
  {
    name: "delete_comment",
    description: "Permanently delete a comment on your post.",
    inputSchema: {
      type: "object",
      properties: {
        comment_id: { type: "string" },
      },
      required: ["comment_id"],
    },
  },
  {
    name: "hide_comment",
    description: "Hide or unhide a comment from the public view.",
    inputSchema: {
      type: "object",
      properties: {
        comment_id: { type: "string" },
        hide: { type: "boolean", description: "true to hide, false to unhide" },
      },
      required: ["comment_id", "hide"],
    },
  },
  {
    name: "toggle_media_comments",
    description: "Enable or disable comments entirely for a specific post.",
    inputSchema: {
      type: "object",
      properties: {
        media_id: { type: "string" },
        comment_enabled: { type: "boolean" },
      },
      required: ["media_id", "comment_enabled"],
    },
  },
  {
    name: "bulk_hide_comments",
    description: "Antigravity AI Sentinel: Automatically scans and hides all comments matching toxic or spam keywords.",
    inputSchema: {
      type: "object",
      properties: {
        media_id: { type: "string" },
        keywords: {
          type: "array",
          items: { type: "string" },
          description: "List of blacklist keywords or regex substrings",
        },
      },
      required: ["media_id", "keywords"],
    },
  },
];

export async function handleCommentsTools(
  name: string,
  args: any,
  client: InstagramClient
) {
  if (name === "get_comments") {
    return await client.getIg(`/${args.media_id}/comments`, {
      fields: "id,text,timestamp,username,like_count,hidden,replies{id,text,username,timestamp}",
      limit: args.limit || 50,
    });
  }

  if (name === "post_comment") {
    return await client.postIg(`/${args.media_id}/comments`, {
      message: args.message,
    });
  }

  if (name === "reply_to_comment") {
    return await client.postIg(`/${args.comment_id}/replies`, {
      message: args.message,
    });
  }

  if (name === "delete_comment") {
    return await client.deleteIg(`/${args.comment_id}`);
  }

  if (name === "hide_comment") {
    return await client.postIg(`/${args.comment_id}`, {
      hide: args.hide,
    });
  }

  if (name === "toggle_media_comments") {
    return await client.postIg(`/${args.media_id}`, {
      comment_enabled: args.comment_enabled,
    });
  }

  if (name === "bulk_hide_comments") {
    const commentsRes = await client.getIg(`/${args.media_id}/comments`, {
      fields: "id,text,hidden",
      limit: 100,
    });

    const comments: any[] = commentsRes.data || [];
    let hiddenCount = 0;
    const details: any[] = [];

    for (const comment of comments) {
      if (comment.hidden) continue;
      const text = (comment.text || "").toLowerCase();
      const matched = args.keywords.find((kw: string) =>
        text.includes(kw.toLowerCase())
      );

      if (matched) {
        await client.postIg(`/${comment.id}`, { hide: true });
        hiddenCount++;
        details.push({ id: comment.id, text: comment.text, matched_keyword: matched });
      }
    }

    return {
      success: true,
      scanned: comments.length,
      hidden_count: hiddenCount,
      hidden_comments: details,
    };
  }

  return null;
}
