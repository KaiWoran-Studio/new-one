import { Users, Eye, Video, Calendar, Globe2 } from "lucide-react";
import { ChannelInfo, SummaryMetrics } from "../../types";
import { formatCompactNumber, formatDate, formatNumber } from "../../lib/format";

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-line bg-[#FBFAF7] px-3.5 py-3">
      <p className="text-[11px] font-medium uppercase tracking-wide text-ink/40">{label}</p>
      <p className="mono-num mt-1 text-base font-semibold text-ink">{value}</p>
    </div>
  );
}

export default function ChannelOverview({
  channel,
  summary,
}: {
  channel: ChannelInfo;
  summary: SummaryMetrics;
}) {
  return (
    <section className="rounded-xl border border-line bg-white p-6">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
        {channel.thumbnailUrl ? (
          <img
            src={channel.thumbnailUrl}
            alt={`${channel.title} profile`}
            className="h-20 w-20 shrink-0 rounded-full border border-line object-cover"
          />
        ) : (
          <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-ink/5 text-ink/30">
            <Users size={28} />
          </div>
        )}

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <h2 className="font-display text-xl font-semibold text-ink">{channel.title}</h2>
            {channel.handle && <span className="text-sm text-ink/45">{channel.handle}</span>}
          </div>
          {channel.description && (
            <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-ink/55">
              {channel.description}
            </p>
          )}
          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-ink/45">
            <span className="flex items-center gap-1.5">
              <Calendar size={13} /> Joined {formatDate(channel.publishedAt)}
            </span>
            {channel.country && (
              <span className="flex items-center gap-1.5">
                <Globe2 size={13} /> {channel.country}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        <Stat label="Subscribers" value={formatCompactNumber(channel.subscriberCount)} />
        <Stat label="Total views" value={formatCompactNumber(channel.viewCount)} />
        <Stat label="Public videos" value={formatNumber(channel.videoCount)} />
        <Stat label="Analyzed videos" value={formatNumber(summary.analyzedVideoCount)} />
        <Stat label="Last upload" value={formatDate(summary.lastUploadDate)} />
        <Stat label="Uploads / week" value={summary.averageUploadsPerWeek.toFixed(1)} />
        <Stat label="Avg views / video" value={formatCompactNumber(summary.averageViewsPerVideo)} />
        <Stat
          label="Median views / video"
          value={formatCompactNumber(summary.medianViewsPerVideo)}
        />
        <Stat label="Shorts" value={`${summary.shortsPercentage}%`} />
        <Stat label="Long-form" value={`${summary.longFormPercentage}%`} />
      </div>

      <div className="mt-4 flex items-center gap-2 text-xs text-ink/35">
        <Video size={13} />
        <Eye size={13} className="ml-1" />
        <span>All figures reflect the {summary.analyzedVideoCount} most recent public videos analyzed.</span>
      </div>
    </section>
  );
}
