import { z } from "zod";
import type { InstagramClient } from "../client.js";

export const publishingToolDefinitions = [
  {
    name: "get_container_status",
    description: "Check the upload/processing status of a media container (e.g. IN_PROGRESS, FINISHED, ERROR).",
    inputSchema: {
      type: "object",
      properties: {
        container_id: { type: "string", description: "The ID of the media container" },
      },
      required: ["container_id"],
    },
  },
  {
    name: "publish_image",
    description: "Publish a single photo post to the Instagram feed with optional tags, location, and captions.",
    inputSchema: {
      type: "object",
      properties: {
        image_url: { type: "string", description: "Publicly accessible image URL (JPEG/PNG)" },
        caption: { type: "string", description: "Post caption text (up to 2,200 chars)" },
        alt_text: { type: "string", description: "Custom accessibility alt text" },
        location_id: { type: "string", description: "Facebook Page ID of the location" },
        user_tags: {
          type: "array",
          items: {
            type: "object",
            properties: {
              username: { type: "string" },
              x: { type: "number", description: "0.0 to 1.0" },
              y: { type: "number", description: "0.0 to 1.0" },
            },
            required: ["username", "x", "y"],
          },
          description: "Tagged user handles and coordinates",
        },
        product_tags: {
          type: "array",
          items: {
            type: "object",
            properties: {
              product_id: { type: "string" },
              x: { type: "number" },
              y: { type: "number" },
            },
            required: ["product_id", "x", "y"],
          },
          description: "Product tags for Instagram Shopping catalog",
        },
        is_paid_partnership: { type: "boolean", description: "Mark as paid partnership" },
      },
      required: ["image_url"],
    },
  },
  {
    name: "publish_video",
    description: "Publish a video post to the Instagram feed.",
    inputSchema: {
      type: "object",
      properties: {
        video_url: { type: "string", description: "Publicly accessible video URL (MP4/MOV)" },
        caption: { type: "string", description: "Caption text" },
        location_id: { type: "string" },
        thumb_offset: { type: "number", description: "Video cover timestamp in milliseconds" },
      },
      required: ["video_url"],
    },
  },
  {
    name: "publish_reel",
    description: "Publish an Instagram Reel (vertical 9:16 short video) with advanced options.",
    inputSchema: {
      type: "object",
      properties: {
        video_url: { type: "string", description: "Public video URL" },
        caption: { type: "string", description: "Caption text" },
        share_to_feed: { type: "boolean", description: "Also share Reel to primary feed grid" },
        cover_url: { type: "string", description: "Custom cover image URL" },
        audio_name: { type: "string", description: "Custom audio name for original audio" },
        trial: { type: "boolean", description: "Post as Trial Reel (tested on non-followers first)" },
        graduation_strategy: {
          type: "string",
          enum: ["MANUAL", "SS_PERFORMANCE"],
          description: "Graduation strategy for trial reels",
        },
      },
      required: ["video_url"],
    },
  },
  {
    name: "publish_carousel",
    description: "Publish a multi-item carousel (2 to 10 photos and/or videos).",
    inputSchema: {
      type: "object",
      properties: {
        caption: { type: "string", description: "Carousel caption" },
        location_id: { type: "string" },
        items: {
          type: "array",
          items: {
            type: "object",
            properties: {
              image_url: { type: "string" },
              video_url: { type: "string" },
              alt_text: { type: "string" },
            },
          },
          description: "List of 2-10 items with either image_url or video_url",
        },
      },
      required: ["items"],
    },
  },
  {
    name: "get_content_publishing_limit",
    description: "Check the remaining number of allowed posts in the current rolling 24-hour quota.",
    inputSchema: {
      type: "object",
      properties: {},
    },
  },
];

export async function handlePublishingTools(
  name: string,
  args: any,
  client: InstagramClient
) {
  if (name === "get_container_status") {
    return await client.getIg(`/${args.container_id}`, {
      fields: "status_code,status",
    });
  }

  if (name === "get_content_publishing_limit") {
    return await client.getIg("/me/content_publishing_limit", {
      fields: "config,quota_usage",
    });
  }

  if (name === "publish_image") {
    const payload: Record<string, any> = {
      image_url: args.image_url,
    };
    if (args.caption) payload.caption = args.caption;
    if (args.alt_text) payload.alt_text = args.alt_text;
    if (args.location_id) payload.location_id = args.location_id;
    if (args.user_tags) payload.user_tags = JSON.stringify(args.user_tags);
    if (args.product_tags) payload.product_tags = JSON.stringify(args.product_tags);
    if (args.is_paid_partnership) payload.is_paid_partnership = args.is_paid_partnership;

    // Create container
    const container = await client.postIg("/me/media", payload);
    // Publish container
    const published = await client.postIg("/me/media_publish", {
      creation_id: container.id,
    });
    return {
      success: true,
      media_id: published.id,
      container_id: container.id,
    };
  }

  if (name === "publish_video") {
    const payload: Record<string, any> = {
      media_type: "VIDEO",
      video_url: args.video_url,
    };
    if (args.caption) payload.caption = args.caption;
    if (args.location_id) payload.location_id = args.location_id;
    if (args.thumb_offset) payload.thumb_offset = args.thumb_offset;

    const container = await client.postIg("/me/media", payload);
    const published = await client.postIg("/me/media_publish", {
      creation_id: container.id,
    });
    return { success: true, media_id: published.id, container_id: container.id };
  }

  if (name === "publish_reel") {
    const payload: Record<string, any> = {
      media_type: "REELS",
      video_url: args.video_url,
    };
    if (args.caption) payload.caption = args.caption;
    if (args.share_to_feed !== undefined) payload.share_to_feed = args.share_to_feed;
    if (args.cover_url) payload.cover_url = args.cover_url;
    if (args.audio_name) payload.audio_name = args.audio_name;
    if (args.trial) {
      payload.trial = true;
      payload.graduation_strategy = args.graduation_strategy || "MANUAL";
    }

    const container = await client.postIg("/me/media", payload);
    const published = await client.postIg("/me/media_publish", {
      creation_id: container.id,
    });
    return { success: true, reel_id: published.id, container_id: container.id };
  }

  if (name === "publish_carousel") {
    if (!args.items || args.items.length < 2 || args.items.length > 10) {
      throw new Error("Carousels require between 2 and 10 items.");
    }

    // Step 1: Create child item containers
    const childIds: string[] = [];
    for (const item of args.items) {
      const childPayload: Record<string, any> = {
        is_carousel_item: true,
      };
      if (item.image_url) {
        childPayload.image_url = item.image_url;
        if (item.alt_text) childPayload.alt_text = item.alt_text;
      } else if (item.video_url) {
        childPayload.media_type = "VIDEO";
        childPayload.video_url = item.video_url;
      }
      const childContainer = await client.postIg("/me/media", childPayload);
      childIds.push(childContainer.id);
    }

    // Step 2: Create parent carousel container
    const parentPayload: Record<string, any> = {
      media_type: "CAROUSEL",
      children: childIds.join(","),
    };
    if (args.caption) parentPayload.caption = args.caption;
    if (args.location_id) parentPayload.location_id = args.location_id;

    const parentContainer = await client.postIg("/me/media", parentPayload);

    // Step 3: Publish parent
    const published = await client.postIg("/me/media_publish", {
      creation_id: parentContainer.id,
    });

    return {
      success: true,
      carousel_media_id: published.id,
      child_ids: childIds,
    };
  }

  return null;
}
