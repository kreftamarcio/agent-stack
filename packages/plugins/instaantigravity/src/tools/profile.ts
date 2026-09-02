import { z } from "zod";
import type { InstagramClient } from "../client.js";

export const profileToolDefinitions = [
  {
    name: "get_profile_info",
    description: "Get detailed profile information (bio, follower count, media count, website, profile pic).",
    inputSchema: {
      type: "object",
      properties: {},
    },
  },
];

export async function handleProfileTools(
  name: string,
  args: any,
  client: InstagramClient
) {
  if (name === "get_profile_info") {
    const fields =
      "id,username,name,biography,profile_picture_url,followers_count,follows_count,media_count,website";
    const data = await client.getIg("/me", { fields });
    return data;
  }
  return null;
}
