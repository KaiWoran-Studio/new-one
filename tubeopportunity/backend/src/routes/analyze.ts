import { Router, Request, Response, NextFunction } from "express";
import { resolveChannel, fetchRecentVideoIds, fetchVideoDetails } from "../services/youtube";
import { generateAiAnalysis } from "../services/gemini";
import {
  computeVideoMetrics,
  computeSummaryMetrics,
  computeDurationAnalysis,
  computeUploadAnalysis,
  computeTopicClusters,
} from "../services/metrics";
import {
  AnalyzeChannelResponse,
  ApiError,
  GeminiVideoInput,
} from "../types";

const router = Router();

function validateRequestBody(body: unknown): { channelInput: string; videoLimit: 25 | 50 } {
  if (typeof body !== "object" || body === null) {
    throw new ApiError(400, "Request body must be a JSON object.");
  }
  const b = body as Record<string, unknown>;

  if (typeof b.channelInput !== "string" || b.channelInput.trim().length === 0) {
    throw new ApiError(400, "channelInput is required.");
  }
  if (b.channelInput.length > 300) {
    throw new ApiError(400, "channelInput must be 300 characters or fewer.");
  }
  if (b.videoLimit !== 25 && b.videoLimit !== 50) {
    throw new ApiError(400, "videoLimit must be 25 or 50.");
  }

  return { channelInput: b.channelInput.trim(), videoLimit: b.videoLimit };
}

router.post("/analyze-channel", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { channelInput, videoLimit } = validateRequestBody(req.body);
    const warnings: string[] = [];

    const channel = await resolveChannel(channelInput);

    const videoIds = await fetchRecentVideoIds(channel.uploadsPlaylistId, videoLimit);
    if (videoIds.length === 0) {
      throw new ApiError(404, "This channel has no public videos to analyze.");
    }

    const rawVideos = await fetchVideoDetails(videoIds);
    const videos = computeVideoMetrics(rawVideos);
    const summaryMetrics = computeSummaryMetrics(videos);
    const durationAnalysis = computeDurationAnalysis(videos);
    const uploadAnalysis = computeUploadAnalysis(videos);

    const geminiInputs: GeminiVideoInput[] = videos.map((v) => ({
      videoId: v.id,
      title: v.title,
      description:
        rawVideos.find((rv) => rv.id === v.id)?.description.slice(0, 300) || "",
      views: v.views,
      viewsPerDay: v.viewsPerDay,
      viralMultiplier: v.viralMultiplier,
      durationSeconds: v.durationSeconds,
      publishedAt: v.publishedAt,
    }));

    let response: AnalyzeChannelResponse;

    try {
      const aiResult = await generateAiAnalysis(
        channel.description,
        {
          subscriberCount: channel.subscriberCount,
          viewCount: channel.viewCount,
          videoCount: channel.videoCount,
        },
        geminiInputs
      );

      const topicMap = new Map(aiResult.videoTopics.map((t) => [t.videoId, t.topic]));
      const topicClusters = computeTopicClusters(videos, topicMap);

      response = {
        channel,
        videos,
        summaryMetrics,
        nicheAnalysis: aiResult.nicheAnalysis,
        topicClusters,
        titlePatterns: aiResult.titlePatterns,
        durationAnalysis,
        uploadAnalysis,
        opportunities: aiResult.opportunities,
        warnings,
      };
    } catch (aiError) {
      warnings.push(
        "AI analysis could not be generated for this channel. Channel data and video performance metrics are still available below."
      );

      response = {
        channel,
        videos,
        summaryMetrics,
        nicheAnalysis: null,
        topicClusters: [],
        titlePatterns: null,
        durationAnalysis,
        uploadAnalysis,
        opportunities: [],
        warnings,
      };
    }

    res.status(200).json(response);
  } catch (error) {
    next(error);
  }
});

export default router;
