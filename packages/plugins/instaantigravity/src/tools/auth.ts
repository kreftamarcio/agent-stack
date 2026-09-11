import { z } from "zod";
import type { InstagramClient } from "../client.js";

export const authToolDefinitions = [
  {
    name: "validate_access_token",
    description: "Validate the active Instagram and Facebook tokens and check account connectivity.",
    inputSchema: {
      type: "object",
      properties: {},
    },
  },
  {
    name: "refresh_access_token",
    description: "Extend a long-lived Instagram Login access token (IGAA...) by another 60 days.",
    inputSchema: {
      type: "object",
      properties: {},
    },
  },
  {
    name: "get_rate_limit_status",
    description: "Inspect current API rate limit percentages (call count, CPU, total time) from Meta headers.",
    inputSchema: {
      type: "object",
      properties: {},
    },
  },
];

export async function handleAuthTools(
  name: string,
  args: any,
  client: InstagramClient
) {
  if (name === "validate_access_token") {
    const me = await client.getIg("/me", {
      fields: "id,username,account_type",
    });
    return {
      status: "valid",
      account: me,
      timestamp: new Date().toISOString(),
    };
  }

  if (name === "refresh_access_token") {
    const result = await client.refreshInstagramToken();
    return {
      success: true,
      expires_in_seconds: result.expires_in,
      expires_in_days: Math.round(result.expires_in / 86400),
      token_type: result.token_type,
      new_access_token: result.access_token,
      note: "Update your INSTAGRAM_ACCESS_TOKEN environment variable with this new token.",
    };
  }

  if (name === "get_rate_limit_status") {
    if (!client.lastRateLimit) {
      return {
        status: "No API calls made yet in this session to read Meta rate-limit headers.",
      };
    }
    return {
      rate_limit: client.lastRateLimit,
      healthy:
        client.lastRateLimit.callCountPercent < 80 &&
        client.lastRateLimit.totalTimePercent < 80,
    };
  }

  return null;
}
