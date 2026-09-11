import { z } from "zod";
import type { InstagramClient } from "../client.js";

export const insightsToolDefinitions = [
  {
    name: "get_account_insights",
    description: "Retrieve account-level insights (impressions, reach, profile views, follower count demographics) over a time period.",
    inputSchema: {
      type: "object",
      properties: {
        metrics: {
          type: "array",
          items: { type: "string" },
          description: "e.g. ['impressions', 'reach', 'profile_views', 'total_interactions', 'accounts_engaged']",
        },
        period: {
          type: "string",
          enum: ["day", "week", "days_28", "month", "total_over_range"],
          description: "Aggregation period (default: day)",
        },
        since: { type: "number", description: "Unix timestamp start" },
        until: { type: "number", description: "Unix timestamp end" },
      },
    },
  },
];

export async function handleInsightsTools(
  name: string,
  args: any,
  client: InstagramClient
) {
  if (name === "get_account_insights") {
    const metrics = args.metrics || [
      "impressions",
      "reach",
      "profile_views",
      "total_interactions",
    ];
    const params: Record<string, any> = {
      metric: metrics.join(","),
      period: args.period || "day",
    };
    if (args.since) params.since = args.since;
    if (args.until) params.until = args.until;

    return await client.getIg("/me/insights", params);
  }

  return null;
}
