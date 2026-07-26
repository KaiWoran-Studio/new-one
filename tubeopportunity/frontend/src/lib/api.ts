import { AnalyzeChannelResponse } from "../types";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

export class ApiRequestError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
    this.name = "ApiRequestError";
  }
}

export async function analyzeChannel(
  channelInput: string,
  videoLimit: 25 | 50
): Promise<AnalyzeChannelResponse> {
  let response: Response;

  try {
    response = await fetch(`${API_URL}/api/analyze-channel`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ channelInput, videoLimit }),
    });
  } catch {
    throw new ApiRequestError(
      0,
      "Could not reach the server. Please check your connection and that the backend is running."
    );
  }

  let data: unknown;
  try {
    data = await response.json();
  } catch {
    throw new ApiRequestError(response.status, "The server returned an unexpected response.");
  }

  if (!response.ok) {
    const message =
      typeof data === "object" && data !== null && "error" in data
        ? String((data as Record<string, unknown>).error)
        : "Something went wrong while analyzing this channel.";
    throw new ApiRequestError(response.status, message);
  }

  return data as AnalyzeChannelResponse;
}
