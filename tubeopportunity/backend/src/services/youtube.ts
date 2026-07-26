import axios from "axios";
import { env } from "../config/env";
import { ApiError, ChannelInfo } from "../types";

const YOUTUBE_API_BASE = "https://www.googleapis.com/youtube/v3";

interface RawVideoData {
  id: string;
  title: string;
  description: string;
  thumbnailUrl: string;
  publishedAt: string;
  durationSeconds: number;
  views: number;
  likes: number;
  comments: number;
}

function parseIsoDuration(iso: string): number {
  const match = iso.match(
    /P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/
  );
  if (!match) return 0;
  const days = parseInt(match[1] || "0", 10);
  const hours = parseInt(match[2] || "0", 10);
  const minutes = parseInt(match[3] || "0", 10);
  const seconds = parseInt(match[4] || "0", 10);
  return days * 86400 + hours * 3600 + minutes * 60 + seconds;
}

function parseChannelInput(rawInput: string): {
  type: "handle" | "id" | "invalid";
  value: string;
} {
  const input = rawInput.trim();

  if (input.length === 0 || input.length > 300) {
    return { type: "invalid", value: input };
  }

  // Try to parse as URL
  let candidate = input;
  try {
    if (input.includes("youtube.com") || input.includes("youtu.be")) {
      const withProtocol = input.startsWith("http")
        ? input
        : `https://${input}`;
      const url = new URL(withProtocol);
      const path = url.pathname.replace(/\/+$/, "");

      if (path.startsWith("/channel/")) {
        const id = path.split("/channel/")[1];
        if (id) return { type: "id", value: id };
        return { type: "invalid", value: input };
      }

      if (path.startsWith("/@")) {
        const handle = path.split("/@")[1];
        if (handle) return { type: "handle", value: `@${handle}` };
        return { type: "invalid", value: input };
      }

      // Unsupported custom URL formats like /c/ or /user/
      return { type: "invalid", value: input };
    }
  } catch {
    return { type: "invalid", value: input };
  }

  // Not a URL - handle or channel ID
  if (candidate.startsWith("@")) {
    return { type: "handle", value: candidate };
  }

  if (/^UC[a-zA-Z0-9_-]{20,}$/.test(candidate)) {
    return { type: "id", value: candidate };
  }

  // Fallback: treat as a handle without the @ prefix
  return { type: "handle", value: `@${candidate}` };
}

async function callYoutubeApi<T>(
  path: string,
  params: Record<string, string | number>
): Promise<T> {
  try {
    const response = await axios.get(`${YOUTUBE_API_BASE}${path}`, {
      params: { ...params, key: env.youtubeApiKey },
      timeout: 10000,
    });
    return response.data as T;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const status = error.response?.status;
      if (status === 403) {
        throw new ApiError(429, "YouTube API quota exceeded. Please try again later.");
      }
      if (status === 400) {
        throw new ApiError(400, "Invalid request to YouTube API.");
      }
      throw new ApiError(502, "YouTube API is currently unavailable.");
    }
    throw new ApiError(502, "YouTube API is currently unavailable.");
  }
}

interface YoutubeChannelListItem {
  id: string;
  snippet: {
    title: string;
    description: string;
    customUrl?: string;
    publishedAt: string;
    thumbnails: { high?: { url: string }; default?: { url: string } };
    country?: string;
  };
  statistics: {
    subscriberCount?: string;
    viewCount?: string;
    videoCount?: string;
    hiddenSubscriberCount?: boolean;
  };
  contentDetails: {
    relatedPlaylists: { uploads: string };
  };
}

export async function resolveChannel(channelInput: string): Promise<ChannelInfo> {
  const parsed = parseChannelInput(channelInput);

  if (parsed.type === "invalid") {
    throw new ApiError(
      400,
      "This channel link or handle is not supported. Please use a channel URL like youtube.com/@handle, youtube.com/channel/ID, or a plain @handle."
    );
  }

  const params: Record<string, string> = {
    part: "snippet,statistics,contentDetails",
  };

  if (parsed.type === "handle") {
    params.forHandle = parsed.value.replace(/^@/, "");
  } else {
    params.id = parsed.value;
  }

  const data = await callYoutubeApi<{ items: YoutubeChannelListItem[] }>(
    "/channels",
    params
  );

  if (!data.items || data.items.length === 0) {
    throw new ApiError(404, "We could not find a public YouTube channel for this input.");
  }

  const item = data.items[0];

  return {
    id: item.id,
    title: item.snippet.title,
    handle: item.snippet.customUrl ? `@${item.snippet.customUrl.replace(/^@/, "")}` : null,
    description: item.snippet.description || "",
    thumbnailUrl:
      item.snippet.thumbnails?.high?.url || item.snippet.thumbnails?.default?.url || "",
    subscriberCount: item.statistics.hiddenSubscriberCount
      ? 0
      : parseInt(item.statistics.subscriberCount || "0", 10),
    viewCount: parseInt(item.statistics.viewCount || "0", 10),
    videoCount: parseInt(item.statistics.videoCount || "0", 10),
    publishedAt: item.snippet.publishedAt,
    country: item.snippet.country || null,
    uploadsPlaylistId: item.contentDetails.relatedPlaylists.uploads,
  };
}

interface PlaylistItemsResponse {
  items: { contentDetails: { videoId: string } }[];
  nextPageToken?: string;
}

export async function fetchRecentVideoIds(
  uploadsPlaylistId: string,
  limit: number
): Promise<string[]> {
  const videoIds: string[] = [];
  let pageToken: string | undefined;

  while (videoIds.length < limit) {
    const remaining = limit - videoIds.length;
    const data = await callYoutubeApi<PlaylistItemsResponse>("/playlistItems", {
      part: "contentDetails",
      playlistId: uploadsPlaylistId,
      maxResults: Math.min(50, remaining),
      ...(pageToken ? { pageToken } : {}),
    });

    for (const item of data.items) {
      videoIds.push(item.contentDetails.videoId);
    }

    if (!data.nextPageToken || data.items.length === 0) break;
    pageToken = data.nextPageToken;
  }

  return videoIds.slice(0, limit);
}

interface YoutubeVideoListItem {
  id: string;
  snippet: {
    title: string;
    description: string;
    publishedAt: string;
    thumbnails: { medium?: { url: string }; default?: { url: string } };
  };
  statistics: {
    viewCount?: string;
    likeCount?: string;
    commentCount?: string;
  };
  contentDetails: {
    duration: string;
  };
}

export async function fetchVideoDetails(videoIds: string[]): Promise<RawVideoData[]> {
  const results: RawVideoData[] = [];

  for (let i = 0; i < videoIds.length; i += 50) {
    const batch = videoIds.slice(i, i + 50);
    const data = await callYoutubeApi<{ items: YoutubeVideoListItem[] }>("/videos", {
      part: "snippet,statistics,contentDetails",
      id: batch.join(","),
    });

    for (const item of data.items) {
      results.push({
        id: item.id,
        title: item.snippet.title,
        description: item.snippet.description || "",
        thumbnailUrl:
          item.snippet.thumbnails?.medium?.url ||
          item.snippet.thumbnails?.default?.url ||
          "",
        publishedAt: item.snippet.publishedAt,
        durationSeconds: parseIsoDuration(item.contentDetails.duration),
        views: parseInt(item.statistics.viewCount || "0", 10),
        likes: parseInt(item.statistics.likeCount || "0", 10),
        comments: parseInt(item.statistics.commentCount || "0", 10),
      });
    }
  }

  return results;
}

export type { RawVideoData };
