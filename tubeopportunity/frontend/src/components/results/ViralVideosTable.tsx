import { useMemo, useState } from "react";
import { ChevronDown } from "lucide-react";
import { VideoMetrics } from "../../types";
import {
  formatDate,
  formatDuration,
  formatCompactNumber,
  performanceBadgeClasses,
} from "../../lib/format";

type SortKey = "views" | "viewsPerDay" | "viralMultiplier" | "recent";
type FilterKey = "all" | "shorts" | "long";

const SORT_OPTIONS: { key: SortKey; label: string }[] = [
  { key: "views", label: "Highest views" },
  { key: "viewsPerDay", label: "Highest views per day" },
  { key: "viralMultiplier", label: "Highest viral multiplier" },
  { key: "recent", label: "Most recent" },
];

const FILTER_OPTIONS: { key: FilterKey; label: string }[] = [
  { key: "all", label: "All videos" },
  { key: "shorts", label: "Shorts" },
  { key: "long", label: "Long-form" },
];

function VideoRow({ video }: { video: VideoMetrics }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <>
      <tr className="border-b border-line last:border-0 hover:bg-[#FBFAF7]">
        <td className="py-3 pr-3">
          <img
            src={video.thumbnailUrl}
            alt=""
            className="h-11 w-20 shrink-0 rounded-md object-cover"
          />
        </td>
        <td className="max-w-[220px] py-3 pr-3 md:max-w-xs">
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="flex items-start gap-1.5 text-left text-sm font-medium text-ink"
          >
            <span className={expanded ? "" : "line-clamp-2 md:line-clamp-1"}>{video.title}</span>
            <ChevronDown
              size={13}
              className={`mt-1 shrink-0 text-ink/30 md:hidden ${expanded ? "rotate-180" : ""}`}
            />
          </button>
        </td>
        <td className="mono-num py-3 pr-3 text-sm text-ink/70">
          {formatCompactNumber(video.views)}
        </td>
        <td className="hidden py-3 pr-3 text-sm text-ink/55 sm:table-cell">
          {formatDate(video.publishedAt)}
        </td>
        <td className="mono-num hidden py-3 pr-3 text-sm text-ink/55 sm:table-cell">
          {formatDuration(video.durationSeconds)}
        </td>
        <td className="mono-num hidden py-3 pr-3 text-sm text-ink/55 lg:table-cell">
          {formatCompactNumber(video.viewsPerDay)}
        </td>
        <td className="mono-num hidden py-3 pr-3 text-sm text-ink/55 lg:table-cell">
          {video.engagementRate.toFixed(2)}%
        </td>
        <td className="mono-num py-3 pr-3 text-sm font-medium text-ink">
          {video.viralMultiplier.toFixed(1)}x
        </td>
        <td className="py-3">
          <span
            className={`whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-medium ${performanceBadgeClasses(
              video.performanceLevel
            )}`}
          >
            {video.performanceLevel}
          </span>
        </td>
      </tr>
      {expanded && (
        <tr className="md:hidden">
          <td colSpan={9} className="pb-3 pt-0 text-xs leading-relaxed text-ink/50">
            {video.title}
          </td>
        </tr>
      )}
    </>
  );
}

export default function ViralVideosTable({ videos }: { videos: VideoMetrics[] }) {
  const [sortKey, setSortKey] = useState<SortKey>("views");
  const [filterKey, setFilterKey] = useState<FilterKey>("all");

  const displayedVideos = useMemo(() => {
    let filtered = videos;
    if (filterKey === "shorts") filtered = videos.filter((v) => v.isShort);
    if (filterKey === "long") filtered = videos.filter((v) => !v.isShort);

    const sorted = [...filtered].sort((a, b) => {
      switch (sortKey) {
        case "views":
          return b.views - a.views;
        case "viewsPerDay":
          return b.viewsPerDay - a.viewsPerDay;
        case "viralMultiplier":
          return b.viralMultiplier - a.viralMultiplier;
        case "recent":
          return new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();
        default:
          return 0;
      }
    });

    return sorted.slice(0, 10);
  }, [videos, sortKey, filterKey]);

  return (
    <section className="rounded-xl border border-line bg-white p-6">
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-base font-semibold text-ink">Top 10 videos</h2>
        <div className="flex flex-wrap gap-2">
          <div className="flex rounded-lg border border-line bg-[#FBFAF7] p-0.5">
            {FILTER_OPTIONS.map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => setFilterKey(opt.key)}
                className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  filterKey === opt.key ? "bg-white text-ink shadow-sm" : "text-ink/50"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <select
            value={sortKey}
            onChange={(e) => setSortKey(e.target.value as SortKey)}
            className="rounded-lg border border-line bg-white px-2.5 py-1.5 text-xs font-medium text-ink focus:outline-none"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.key} value={opt.key}>
                Sort: {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {displayedVideos.length === 0 ? (
        <p className="py-8 text-center text-sm text-ink/45">
          No videos match this filter.
        </p>
      ) : (
        <div className="-mx-2 overflow-x-auto px-2">
          <table className="w-full min-w-[640px] border-collapse">
            <thead>
              <tr className="border-b border-line text-left text-[11px] font-medium uppercase tracking-wide text-ink/40">
                <th className="pb-2 pr-3 font-medium">Video</th>
                <th className="pb-2 pr-3 font-medium">Title</th>
                <th className="pb-2 pr-3 font-medium">Views</th>
                <th className="hidden pb-2 pr-3 font-medium sm:table-cell">Published</th>
                <th className="hidden pb-2 pr-3 font-medium sm:table-cell">Duration</th>
                <th className="hidden pb-2 pr-3 font-medium lg:table-cell">Views/day</th>
                <th className="hidden pb-2 pr-3 font-medium lg:table-cell">Engagement</th>
                <th className="pb-2 pr-3 font-medium">Multiplier</th>
                <th className="pb-2 font-medium">Performance</th>
              </tr>
            </thead>
            <tbody>
              {displayedVideos.map((video) => (
                <VideoRow key={video.id} video={video} />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
