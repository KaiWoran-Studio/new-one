export interface ChannelInfo {
  id: string;
  title: string;
  handle: string | null;
  description: string;
  thumbnailUrl: string;
  subscriberCount: number;
  viewCount: number;
  videoCount: number;
  publishedAt: string;
  country: string | null;
  uploadsPlaylistId: string;
}

export interface VideoMetrics {
  id: string;
  title: string;
  thumbnailUrl: string;
  publishedAt: string;
  durationSeconds: number;
  views: number;
  likes: number;
  comments: number;
  isShort: boolean;
  daysSinceUpload: number;
  viewsPerDay: number;
  engagementRate: number;
  viralMultiplier: number;
  performanceLevel: PerformanceLevel;
}

export type PerformanceLevel =
  | "Below Average"
  | "Average"
  | "Above Average"
  | "Viral"
  | "Breakout Viral";

export interface SummaryMetrics {
  analyzedVideoCount: number;
  lastUploadDate: string | null;
  averageUploadsPerWeek: number;
  averageViewsPerVideo: number;
  medianViewsPerVideo: number;
  shortsPercentage: number;
  longFormPercentage: number;
}

export interface NicheAnalysis {
  primaryNiche: string;
  subNiche: string;
  language: string;
  contentStyle: string;
  contentFocus: string;
  likelyAudience: string;
  summary: string;
}

export type TrendStatus = "Growing" | "Stable" | "Declining";

export interface TopicCluster {
  topic: string;
  videoCount: number;
  averageViews: number;
  medianViews: number;
  bestVideoTitle: string;
  viralSuccessRate: number;
  trendStatus: TrendStatus;
}

export interface TitlePatterns {
  commonOpenings: string[];
  frequentKeywords: string[];
  questionUsage: string;
  numberUsage: string;
  curiosityPatterns: string[];
  bestPattern: string;
  weakPattern: string;
}

export interface DurationBucket {
  label: string;
  minSeconds: number;
  maxSeconds: number | null;
  videoCount: number;
  averageViews: number;
  medianViews: number;
  viralSuccessRate: number;
}

export interface UploadAnalysis {
  averageUploadsPerWeek: number;
  mostCommonUploadDays: string[];
  mostCommonUploadTimeUTC: string;
  averageGapDays: number;
  longestGapDays: number;
  frequencyTrend: "Increasing" | "Stable" | "Decreasing";
  disclaimer: string;
}

export type OpportunityType =
  | "Proven Winner"
  | "Content Gap"
  | "Old Winner Refresh"
  | "Emerging Topic"
  | "Format Opportunity"
  | "Competitor Weakness";

export interface Opportunity {
  topic: string;
  angle: string;
  type: OpportunityType;
  format: string;
  contentType: "Shorts" | "Long-form";
  duration: string;
  score: number;
  confidence: "Low" | "Medium" | "High";
  reason: string;
  evidence: string[];
}

export interface GeminiVideoInput {
  videoId: string;
  title: string;
  description: string;
  views: number;
  viewsPerDay: number;
  viralMultiplier: number;
  durationSeconds: number;
  publishedAt: string;
}

export interface GeminiRawResponse {
  nicheAnalysis: NicheAnalysis;
  videoTopics: { videoId: string; topic: string }[];
  titlePatterns: TitlePatterns;
  opportunities: Opportunity[];
}

export interface AnalyzeChannelRequest {
  channelInput: string;
  videoLimit: 25 | 50;
}

export interface AnalyzeChannelResponse {
  channel: ChannelInfo;
  videos: VideoMetrics[];
  summaryMetrics: SummaryMetrics;
  nicheAnalysis: NicheAnalysis | null;
  topicClusters: TopicCluster[];
  titlePatterns: TitlePatterns | null;
  durationAnalysis: DurationBucket[];
  uploadAnalysis: UploadAnalysis;
  opportunities: Opportunity[];
  warnings: string[];
}

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
    this.name = "ApiError";
  }
}
