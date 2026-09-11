import { z } from "zod";
import type { InstagramClient } from "../client.js";

export const mediaToolDefinitions = [
  {
    name: "get_media_posts",
    description: "Get recent posts from the authenticated account with pagination.",
    inputSchema: {
      type: "object",
      properties: {
        limit: { type: "number", description: "Number of posts to fetch (default: 25, max: 100)" },
        after: { type: "string", description: "Pagination cursor token" },
      },
    },
  },
  {
    name: "get_media_details",
    description: "Get full details of a specific post/media ID, including carousel child media and metrics.",
    inputSchema: {
      type: "object",
      properties: {
        media_id: { type: "string", description: "The ID of the Instagram media item" },
      },
      required: ["media_id"],
    },
  },
  {
    name: "get_media_insights",
    description: "Get insights for a specific media item (reach, impressions, likes, comments, saved, shares, total_interactions).",
    inputSchema: {
      type: "object",
      properties: {
        media_id: { type: "string", description: "The ID of the media item" },
        metrics: {
          type: "array",
          items: { type: "string" },
          description: "Optional list of metrics (e.g. ['reach', 'saved', 'shares', 'total_interactions'])",
        },
      },
      required: ["media_id"],
    },
  },
  {
    name: "get_stories",
    description: "Fetch currently active 24-hour Stories on the account.",
    inputSchema: {
      type: "object",
      properties: {},
    },
  },
  {
    name: "get_mentions",
    description: "Retrieve posts and comments that tagged or @mentioned this account.",
    inputSchema: {
      type: "object",
      properties: {
        limit: { type: "number", description: "Max results to return" },
      },
    },
  },
];

export async function handleMediaTools(
  name: string,
  args: any,
  client: InstagramClient
) {
  if (name === "get_media_posts") {
    const limit = args.limit || 25;
    const params: Record<string, any> = {
      fields: "id,caption,media_type,media_url,permalink,thumbnail_url,timestamp,like_count,comments_count",
      limit,
    };
    if (args.after) params.after = args.after;
    return await client.getIg("/me/media", params);
  }

  if (name === "get_media_details") {
    const fields =
      "id,caption,media_type,media_url,permalink,thumbnail_url,timestamp,like_count,comments_count,children{id,media_type,media_url}";
    return await client.getIg(`/${args.media_id}`, { fields });
  }

  if (name === "get_media_insights") {
    const requestedMetrics = args.metrics || [
      "reach",
      "saved",
      "shares",
      "total_interactions",
    ];
    return await client.getIg(`/${args.media_id}/insights`, {
      metric: requestedMetrics.join(","),
    });
  }

  if (name === "get_stories") {
    return await client.getIg("/me/stories", {
      fields: "id,media_type,media_url,permalink,timestamp",
    });
  }

  if (name === "get_mentions") {
    return await client.getIg("/me/tags", {
      fields: "id,caption,media_type,media_url,permalink,timestamp",
      limit: args.limit || 25,
    });
  }

  return null;
}
