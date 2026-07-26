import { TopicCluster } from "../../types";
import { formatCompactNumber, trendBadgeClasses } from "../../lib/format";

export default function TopicBreakdown({ topics }: { topics: TopicCluster[] }) {
  if (topics.length === 0) return null;

  return (
    <section className="rounded-xl border border-line bg-white p-6">
      <h2 className="mb-5 text-base font-semibold text-ink">Topic breakdown</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        {topics.map((topic) => (
          <div key={topic.topic} className="rounded-lg border border-line p-4">
            <div className="mb-3 flex items-start justify-between gap-2">
              <h3 className="text-sm font-semibold text-ink">{topic.topic}</h3>
              <span
                className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium ${trendBadgeClasses(
                  topic.trendStatus
                )}`}
              >
                {topic.trendStatus}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-y-2 text-xs">
              <span className="text-ink/45">Videos</span>
              <span className="mono-num text-right font-medium text-ink">
                {topic.videoCount}
              </span>
              <span className="text-ink/45">Avg views</span>
              <span className="mono-num text-right font-medium text-ink">
                {formatCompactNumber(topic.averageViews)}
              </span>
              <span className="text-ink/45">Median views</span>
              <span className="mono-num text-right font-medium text-ink">
                {formatCompactNumber(topic.medianViews)}
              </span>
              <span className="text-ink/45">Viral success rate</span>
              <span className="mono-num text-right font-medium text-ink">
                {topic.viralSuccessRate}%
              </span>
            </div>
            <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-ink/50">
              Best: {topic.bestVideoTitle}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
