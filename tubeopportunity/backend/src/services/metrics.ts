import {
  DurationBucket,
  PerformanceLevel,
  SummaryMetrics,
  TopicCluster,
  UploadAnalysis,
  VideoMetrics,
} from "../types";
import { RawVideoData } from "./youtube";

const SHORT_MAX_SECONDS = 60;

function median(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 0) {
    return (sorted[mid - 1] + sorted[mid]) / 2;
  }
  return sorted[mid];
}

function performanceLevel(multiplier: number): PerformanceLevel {
  if (multiplier < 0.7) return "Below Average";
  if (multiplier < 1.5) return "Average";
  if (multiplier < 3) return "Above Average";
  if (multiplier < 7) return "Viral";
  return "Breakout Viral";
}

export function computeVideoMetrics(rawVideos: RawVideoData[]): VideoMetrics[] {
  const now = Date.now();

  const viewsList = rawVideos.map((v) => v.views);
  const medianViews = median(viewsList) || 1;

  return rawVideos.map((v) => {
    const publishedTime = new Date(v.publishedAt).getTime();
    const daysSinceUpload = Math.max(
      1,
      Math.floor((now - publishedTime) / (1000 * 60 * 60 * 24))
    );
    const viewsPerDay = v.views / daysSinceUpload;
    const engagementRate = ((v.likes + v.comments) / Math.max(v.views, 1)) * 100;
    const viralMultiplier = v.views / medianViews;

    return {
      id: v.id,
      title: v.title,
      thumbnailUrl: v.thumbnailUrl,
      publishedAt: v.publishedAt,
      durationSeconds: v.durationSeconds,
      views: v.views,
      likes: v.likes,
      comments: v.comments,
      isShort: v.durationSeconds <= SHORT_MAX_SECONDS,
      daysSinceUpload,
      viewsPerDay: Math.round(viewsPerDay * 100) / 100,
      engagementRate: Math.round(engagementRate * 100) / 100,
      viralMultiplier: Math.round(viralMultiplier * 100) / 100,
      performanceLevel: performanceLevel(viralMultiplier),
    };
  });
}

export function computeSummaryMetrics(videos: VideoMetrics[]): SummaryMetrics {
  if (videos.length === 0) {
    return {
      analyzedVideoCount: 0,
      lastUploadDate: null,
      averageUploadsPerWeek: 0,
      averageViewsPerVideo: 0,
      medianViewsPerVideo: 0,
      shortsPercentage: 0,
      longFormPercentage: 0,
    };
  }

  const sortedByDate = [...videos].sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );

  const views = videos.map((v) => v.views);
  const totalViews = views.reduce((sum, v) => sum + v, 0);
  const shortsCount = videos.filter((v) => v.isShort).length;

  const oldestDate = new Date(sortedByDate[sortedByDate.length - 1].publishedAt).getTime();
  const newestDate = new Date(sortedByDate[0].publishedAt).getTime();
  const weeksSpanned = Math.max(1, (newestDate - oldestDate) / (1000 * 60 * 60 * 24 * 7));
  const averageUploadsPerWeek = videos.length / weeksSpanned;

  return {
    analyzedVideoCount: videos.length,
    lastUploadDate: sortedByDate[0].publishedAt,
    averageUploadsPerWeek: Math.round(averageUploadsPerWeek * 100) / 100,
    averageViewsPerVideo: Math.round(totalViews / videos.length),
    medianViewsPerVideo: Math.round(median(views)),
    shortsPercentage: Math.round((shortsCount / videos.length) * 1000) / 10,
    longFormPercentage: Math.round(((videos.length - shortsCount) / videos.length) * 1000) / 10,
  };
}

const DURATION_BUCKETS_DEF = [
  { label: "0 to 20 seconds", min: 0, max: 20 },
  { label: "21 to 35 seconds", min: 21, max: 35 },
  { label: "36 to 60 seconds", min: 36, max: 60 },
  { label: "1 to 4 minutes", min: 61, max: 240 },
  { label: "4 to 8 minutes", min: 241, max: 480 },
  { label: "8 to 15 minutes", min: 481, max: 900 },
  { label: "15+ minutes", min: 901, max: null as number | null },
];

export function computeDurationAnalysis(videos: VideoMetrics[]): DurationBucket[] {
  return DURATION_BUCKETS_DEF.map((bucket) => {
    const inBucket = videos.filter((v) => {
      if (bucket.max === null) return v.durationSeconds >= bucket.min;
      return v.durationSeconds >= bucket.min && v.durationSeconds <= bucket.max;
    });

    const views = inBucket.map((v) => v.views);
    const viralCount = inBucket.filter(
      (v) => v.performanceLevel === "Viral" || v.performanceLevel === "Breakout Viral"
    ).length;

    return {
      label: bucket.label,
      minSeconds: bucket.min,
      maxSeconds: bucket.max,
      videoCount: inBucket.length,
      averageViews: inBucket.length
        ? Math.round(views.reduce((s, v) => s + v, 0) / inBucket.length)
        : 0,
      medianViews: inBucket.length ? Math.round(median(views)) : 0,
      viralSuccessRate: inBucket.length
        ? Math.round((viralCount / inBucket.length) * 1000) / 10
        : 0,
    };
  });
}

const DAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

export function computeUploadAnalysis(videos: VideoMetrics[]): UploadAnalysis {
  const disclaimer =
    "Public upload timing does not reveal the channel's private best audience posting time.";

  if (videos.length < 2) {
    return {
      averageUploadsPerWeek: 0,
      mostCommonUploadDays: [],
      mostCommonUploadTimeUTC: "N/A",
      averageGapDays: 0,
      longestGapDays: 0,
      frequencyTrend: "Stable",
      disclaimer,
    };
  }

  const sorted = [...videos].sort(
    (a, b) => new Date(a.publishedAt).getTime() - new Date(b.publishedAt).getTime()
  );

  const gaps: number[] = [];
  for (let i = 1; i < sorted.length; i++) {
    const gapMs =
      new Date(sorted[i].publishedAt).getTime() - new Date(sorted[i - 1].publishedAt).getTime();
    gaps.push(gapMs / (1000 * 60 * 60 * 24));
  }

  const averageGapDays = gaps.reduce((s, g) => s + g, 0) / gaps.length;
  const longestGapDays = Math.max(...gaps);

  const dayCounts: Record<string, number> = {};
  const hourCounts: Record<number, number> = {};
  for (const v of videos) {
    const date = new Date(v.publishedAt);
    const dayName = DAY_NAMES[date.getUTCDay()];
    dayCounts[dayName] = (dayCounts[dayName] || 0) + 1;
    const hour = date.getUTCHours();
    hourCounts[hour] = (hourCounts[hour] || 0) + 1;
  }

  const mostCommonUploadDays = Object.entries(dayCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 2)
    .map(([day]) => day);

  const topHour = Object.entries(hourCounts).sort((a, b) => b[1] - a[1])[0];
  const mostCommonUploadTimeUTC = topHour
    ? `${topHour[0].padStart(2, "0")}:00 UTC`
    : "N/A";

  const half = Math.floor(gaps.length / 2);
  const recentGaps = gaps.slice(half);
  const olderGaps = gaps.slice(0, half);
  const recentAvg = recentGaps.length
    ? recentGaps.reduce((s, g) => s + g, 0) / recentGaps.length
    : averageGapDays;
  const olderAvg = olderGaps.length
    ? olderGaps.reduce((s, g) => s + g, 0) / olderGaps.length
    : averageGapDays;

  let frequencyTrend: "Increasing" | "Stable" | "Decreasing" = "Stable";
  if (recentAvg < olderAvg * 0.85) frequencyTrend = "Increasing";
  else if (recentAvg > olderAvg * 1.15) frequencyTrend = "Decreasing";

  const weeksSpanned = Math.max(
    1,
    (new Date(sorted[sorted.length - 1].publishedAt).getTime() -
      new Date(sorted[0].publishedAt).getTime()) /
      (1000 * 60 * 60 * 24 * 7)
  );

  return {
    averageUploadsPerWeek: Math.round((videos.length / weeksSpanned) * 100) / 100,
    mostCommonUploadDays,
    mostCommonUploadTimeUTC,
    averageGapDays: Math.round(averageGapDays * 10) / 10,
    longestGapDays: Math.round(longestGapDays * 10) / 10,
    frequencyTrend,
    disclaimer,
  };
}

export function computeTopicClusters(
  videos: VideoMetrics[],
  videoTopicMap: Map<string, string>
): TopicCluster[] {
  const topicGroups = new Map<string, VideoMetrics[]>();

  for (const video of videos) {
    const topic = videoTopicMap.get(video.id);
    if (!topic) continue;
    if (!topicGroups.has(topic)) topicGroups.set(topic, []);
    topicGroups.get(topic)!.push(video);
  }

  const clusters: TopicCluster[] = [];

  for (const [topic, groupVideos] of topicGroups.entries()) {
    if (groupVideos.length === 0) continue;

    const views = groupVideos.map((v) => v.views);
    const sortedByDate = [...groupVideos].sort(
      (a, b) => new Date(a.publishedAt).getTime() - new Date(b.publishedAt).getTime()
    );
    const bestVideo = [...groupVideos].sort((a, b) => b.views - a.views)[0];
    const viralCount = groupVideos.filter(
      (v) => v.performanceLevel === "Viral" || v.performanceLevel === "Breakout Viral"
    ).length;

    let trendStatus: "Growing" | "Stable" | "Declining" = "Stable";
    if (groupVideos.length >= 4) {
      const half = Math.floor(sortedByDate.length / 2);
      const olderAvg =
        sortedByDate.slice(0, half).reduce((s, v) => s + v.views, 0) / half;
      const recentAvg =
        sortedByDate.slice(half).reduce((s, v) => s + v.views, 0) /
        (sortedByDate.length - half);
      if (recentAvg > olderAvg * 1.2) trendStatus = "Growing";
      else if (recentAvg < olderAvg * 0.8) trendStatus = "Declining";
    }

    clusters.push({
      topic,
      videoCount: groupVideos.length,
      averageViews: Math.round(views.reduce((s, v) => s + v, 0) / groupVideos.length),
      medianViews: Math.round(median(views)),
      bestVideoTitle: bestVideo.title,
      viralSuccessRate: Math.round((viralCount / groupVideos.length) * 1000) / 10,
      trendStatus,
    });
  }

  return clusters.sort((a, b) => b.averageViews - a.averageViews);
}
