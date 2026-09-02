import { z } from "zod";
import type { InstagramClient } from "../client.js";

export const discoveryToolDefinitions = [
  {
    name: "business_discovery",
    description: "Look up another public Instagram Business/Creator account (bio, followers, recent media & view counts). Requires INSTAGRAM_FB_ACCESS_TOKEN and INSTAGRAM_FB_IG_USER_ID.",
    inputSchema: {
      type: "object",
      properties: {
        target_username: { type: "string", description: "Username to inspect (e.g. 'nike')" },
        fields: {
          type: "string",
          description: "Field projection (e.g. 'username,followers_count,media_count,media{caption,like_count,comments_count}')",
        },
      },
      required: ["target_username"],
    },
  },
  {
    name: "search_hashtag",
    description: "Search for an Instagram hashtag to get its ID. Requires INSTAGRAM_FB_ACCESS_TOKEN and INSTAGRAM_FB_IG_USER_ID.",
    inputSchema: {
      type: "object",
      properties: {
        q: { type: "string", description: "Hashtag name without #" },
      },
      required: ["q"],
    },
  },
  {
    name: "get_hashtag_media",
    description: "Get top or recent public media tagged with a specific hashtag ID.",
    inputSchema: {
      type: "object",
      properties: {
        hashtag_id: { type: "string", description: "ID from search_hashtag" },
        type: {
          type: "string",
          enum: ["top_media", "recent_media"],
          description: "Fetch top or recent media",
        },
      },
      required: ["hashtag_id"],
    },
  },
  {
    name: "discover_fb_setup",
    description: "Automatically inspect the Facebook Page token to find the linked Instagram Business Account ID.",
    inputSchema: {
      type: "object",
      properties: {},
    },
  },
];

export async function handleDiscoveryTools(
  name: string,
  args: any,
  client: InstagramClient,
  fbIgUserId?: string
) {
  if (name === "discover_fb_setup") {
    const pages = await client.getFb("/me/accounts", {
      fields: "id,name,instagram_business_account{id,username}",
    });
    return pages;
  }

  if (name === "business_discovery") {
    if (!fbIgUserId) {
      throw new Error(
        "INSTAGRAM_FB_IG_USER_ID is required for business_discovery. Use discover_fb_setup to find your ID."
      );
    }
    const defaultFields =
      "username,name,biography,followers_count,follows_count,media_count,media.limit(10){id,caption,media_type,like_count,comments_count,timestamp}";
    const fields = args.fields || defaultFields;
    const query = `business_discovery.username(${args.target_username}){${fields}}`;

    return await client.getFb(`/${fbIgUserId}`, {
      fields: query,
    });
  }

  if (name === "search_hashtag") {
    if (!fbIgUserId) {
      throw new Error(
        "INSTAGRAM_FB_IG_USER_ID is required for hashtag search. Use discover_fb_setup to find your ID."
      );
    }
    return await client.getFb("/ig_hashtag_search", {
      user_id: fbIgUserId,
      q: args.q,
    });
  }

  if (name === "get_hashtag_media") {
    if (!fbIgUserId) {
      throw new Error(
        "INSTAGRAM_FB_IG_USER_ID is required for hashtag media. Use discover_fb_setup to find your ID."
      );
    }
    const endpoint = args.type === "recent_media" ? "recent_media" : "top_media";
    return await client.getFb(`/${args.hashtag_id}/${endpoint}`, {
      user_id: fbIgUserId,
      fields: "id,caption,media_type,media_url,permalink,like_count,comments_count",
    });
  }

  return null;
}
