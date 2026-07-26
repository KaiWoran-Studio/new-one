import axios from "axios";
import { env } from "../config/env";
import {
  ApiError,
  GeminiRawResponse,
  GeminiVideoInput,
  Opportunity,
  TitlePatterns,
} from "../types";

const GEMINI_API_URL =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent";

const OPPORTUNITY_TYPES = [
  "Proven Winner",
  "Content Gap",
  "Old Winner Refresh",
  "Emerging Topic",
  "Format Opportunity",
  "Competitor Weakness",
];

const CONFIDENCE_LEVELS = ["Low", "Medium", "High"];

function buildPrompt(
  channelDescription: string,
  channelStats: {
    subscriberCount: number;
    viewCount: number;
    videoCount: number;
  },
  videos: GeminiVideoInput[]
): string {
  const videoLines = videos
    .map(
      (v) =>
        `- id:${v.videoId} | title:"${v.title}" | desc:"${v.description}" | views:${v.views} | viewsPerDay:${v.viewsPerDay} | viralMultiplier:${v.viralMultiplier}x | durationSec:${v.durationSeconds} | published:${v.publishedAt}`
    )
    .join("\n");

  return `You are a YouTube competitor research analyst. Analyze this public YouTube channel using only the data provided below and return a single valid JSON object matching the exact schema described. Do not include markdown formatting, code fences, or any text outside the JSON object.

CHANNEL DESCRIPTION:
${channelDescription.slice(0, 1000) || "No description available."}

CHANNEL STATS:
Subscribers: ${channelStats.subscriberCount}
Total channel views: ${channelStats.viewCount}
Total public videos: ${channelStats.videoCount}

RECENT VIDEOS (${videos.length}):
${videoLines}

TASK:
1. Determine the channel's primary niche, sub-niche, main language, content style, whether it focuses on Shorts or long-form, and its likely target audience. Label the audience field clearly as an estimate based on public content only, since private audience data is not available.
2. Group the videos above into 5 to 8 clear topics. For every video ID provided, assign exactly one topic name. Use only the video IDs given above.
3. Analyze title patterns across the videos: common opening patterns, frequently used keywords, how questions are used, how numbers are used, curiosity-gap patterns, and identify the strongest and weakest performing title structures based on the view and viralMultiplier data given.
4. Generate exactly 10 data-backed content opportunities. Each must use one of these exact opportunity types: ${OPPORTUNITY_TYPES.join(", ")}. Each must have a confidence of exactly one of: ${CONFIDENCE_LEVELS.join(", ")}. Base scores on this weighting: competitor performance 30%, content gap 25%, recent momentum 20%, niche relevance 15%, format fit 10%. Never state that a video is guaranteed to go viral. Reference concrete evidence from the video data provided.

Return ONLY a JSON object with this exact structure and no other text:
{
"nicheAnalysis": {
"primaryNiche": "",
"subNiche": "",
"language": "",
"contentStyle": "",
"contentFocus": "",
"likelyAudience": "",
"summary": ""
},
"videoTopics": [
{ "videoId": "", "topic": "" }
],
"titlePatterns": {
"commonOpenings": [],
"frequentKeywords": [],
"questionUsage": "",
"numberUsage": "",
"curiosityPatterns": [],
"bestPattern": "",
"weakPattern": ""
},
"opportunities": [
{
"topic": "",
"angle": "",
"type": "",
"format": "",
"contentType": "Shorts",
"duration": "",
"score": 0,
"confidence": "Medium",
"reason": "",
"evidence": []
}
]
}`;
}

function extractJson(rawText: string): unknown {
  let text = rawText.trim();
  text = text.replace(/^```json\s*/i, "").replace(/^```\s*/i, "").replace(/```\s*$/i, "");
  const firstBrace = text.indexOf("{");
  const lastBrace = text.lastIndexOf("}");
  if (firstBrace === -1 || lastBrace === -1) {
    throw new Error("No JSON object found in Gemini response.");
  }
  const jsonSlice = text.slice(firstBrace, lastBrace + 1);
  return JSON.parse(jsonSlice);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function validateGeminiResponse(
  data: unknown,
  validVideoIds: Set<string>
): GeminiRawResponse {
  if (typeof data !== "object" || data === null) {
    throw new Error("Gemini response is not an object.");
  }
  const obj = data as Record<string, unknown>;

  const niche = obj.nicheAnalysis as Record<string, unknown> | undefined;
  if (
    !niche ||
    !isNonEmptyString(niche.primaryNiche) ||
    !isNonEmptyString(niche.subNiche) ||
    !isNonEmptyString(niche.language) ||
    !isNonEmptyString(niche.contentStyle) ||
    !isNonEmptyString(niche.contentFocus) ||
    !isNonEmptyString(niche.likelyAudience) ||
    !isNonEmptyString(niche.summary)
  ) {
    throw new Error("Invalid or incomplete nicheAnalysis in Gemini response.");
  }

  const videoTopics = obj.videoTopics;
  if (!Array.isArray(videoTopics) || videoTopics.length === 0) {
    throw new Error("Invalid videoTopics in Gemini response.");
  }
  const cleanTopics: { videoId: string; topic: string }[] = [];
  for (const entry of videoTopics) {
    if (
      typeof entry === "object" &&
      entry !== null &&
      isNonEmptyString((entry as Record<string, unknown>).videoId) &&
      isNonEmptyString((entry as Record<string, unknown>).topic)
    ) {
      const videoId = (entry as Record<string, unknown>).videoId as string;
      const topic = (entry as Record<string, unknown>).topic as string;
      if (validVideoIds.has(videoId)) {
        cleanTopics.push({ videoId, topic });
      }
    }
  }
  if (cleanTopics.length === 0) {
    throw new Error("No valid video topics referencing known video IDs.");
  }

  const titlePatternsRaw = obj.titlePatterns as Record<string, unknown> | undefined;
  if (
    !titlePatternsRaw ||
    !Array.isArray(titlePatternsRaw.commonOpenings) ||
    !Array.isArray(titlePatternsRaw.frequentKeywords) ||
    !isNonEmptyString(titlePatternsRaw.questionUsage) ||
    !isNonEmptyString(titlePatternsRaw.numberUsage) ||
    !Array.isArray(titlePatternsRaw.curiosityPatterns) ||
    !isNonEmptyString(titlePatternsRaw.bestPattern) ||
    !isNonEmptyString(titlePatternsRaw.weakPattern)
  ) {
    throw new Error("Invalid titlePatterns in Gemini response.");
  }
  const titlePatterns: TitlePatterns = {
    commonOpenings: (titlePatternsRaw.commonOpenings as unknown[]).filter(isNonEmptyString),
    frequentKeywords: (titlePatternsRaw.frequentKeywords as unknown[]).filter(isNonEmptyString),
    questionUsage: titlePatternsRaw.questionUsage as string,
    numberUsage: titlePatternsRaw.numberUsage as string,
    curiosityPatterns: (titlePatternsRaw.curiosityPatterns as unknown[]).filter(
      isNonEmptyString
    ),
    bestPattern: titlePatternsRaw.bestPattern as string,
    weakPattern: titlePatternsRaw.weakPattern as string,
  };

  const opportunitiesRaw = obj.opportunities;
  if (!Array.isArray(opportunitiesRaw) || opportunitiesRaw.length !== 10) {
    throw new Error("Gemini response must contain exactly 10 opportunities.");
  }
  const opportunities: Opportunity[] = opportunitiesRaw.map((entry, idx) => {
    if (typeof entry !== "object" || entry === null) {
      throw new Error(`Opportunity at index ${idx} is not an object.`);
    }
    const o = entry as Record<string, unknown>;
    if (
      !isNonEmptyString(o.topic) ||
      !isNonEmptyString(o.angle) ||
      !isNonEmptyString(o.type) ||
      !OPPORTUNITY_TYPES.includes(o.type as string) ||
      !isNonEmptyString(o.format) ||
      (o.contentType !== "Shorts" && o.contentType !== "Long-form") ||
      !isNonEmptyString(o.duration) ||
      typeof o.score !== "number" ||
      o.score < 0 ||
      o.score > 100 ||
      !CONFIDENCE_LEVELS.includes(o.confidence as string) ||
      !isNonEmptyString(o.reason) ||
      !Array.isArray(o.evidence)
    ) {
      throw new Error(`Opportunity at index ${idx} failed validation.`);
    }
    return {
      topic: o.topic as string,
      angle: o.angle as string,
      type: o.type as Opportunity["type"],
      format: o.format as string,
      contentType: o.contentType as "Shorts" | "Long-form",
      duration: o.duration as string,
      score: Math.round(o.score as number),
      confidence: o.confidence as Opportunity["confidence"],
      reason: o.reason as string,
      evidence: (o.evidence as unknown[]).filter(isNonEmptyString),
    };
  });

  return {
    nicheAnalysis: {
      primaryNiche: niche.primaryNiche as string,
      subNiche: niche.subNiche as string,
      language: niche.language as string,
      contentStyle: niche.contentStyle as string,
      contentFocus: niche.contentFocus as string,
      likelyAudience: niche.likelyAudience as string,
      summary: niche.summary as string,
    },
    videoTopics: cleanTopics,
    titlePatterns,
    opportunities,
  };
}

export async function generateAiAnalysis(
  channelDescription: string,
  channelStats: { subscriberCount: number; viewCount: number; videoCount: number },
  videos: GeminiVideoInput[]
): Promise<GeminiRawResponse> {
  const prompt = buildPrompt(channelDescription, channelStats, videos);
  const validVideoIds = new Set(videos.map((v) => v.videoId));

  let rawText: string;
  try {
    const response = await axios.post(
      `${GEMINI_API_URL}?key=${env.geminiApiKey}`,
      {
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.4,
          responseMimeType: "application/json",
        },
      },
      { timeout: 45000 }
    );

    rawText = response.data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) {
      throw new Error("Empty response from Gemini API.");
    }
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new ApiError(502, "AI analysis service is currently unavailable.");
    }
    throw new ApiError(502, "AI analysis service is currently unavailable.");
  }

  const parsed = extractJson(rawText);
  return validateGeminiResponse(parsed, validVideoIds);
}
