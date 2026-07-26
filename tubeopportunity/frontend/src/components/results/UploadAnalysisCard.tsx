import { TrendingUp, TrendingDown, Minus, Info } from "lucide-react";
import { UploadAnalysis } from "../../types";

const TREND_CONFIG = {
  Increasing: { icon: TrendingUp, classes: "text-accent2" },
  Decreasing: { icon: TrendingDown, classes: "text-accent" },
  Stable: { icon: Minus, classes: "text-ink/50" },
};

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-line bg-[#FBFAF7] px-3.5 py-3">
      <p className="text-[11px] font-medium uppercase tracking-wide text-ink/40">{label}</p>
      <p className="mono-num mt-1 text-base font-semibold text-ink">{value}</p>
    </div>
  );
}

export default function UploadAnalysisCard({ analysis }: { analysis: UploadAnalysis }) {
  const trend = TREND_CONFIG[analysis.frequencyTrend];
  const TrendIcon = trend.icon;

  return (
    <section className="rounded-xl border border-line bg-white p-6">
      <h2 className="mb-5 text-base font-semibold text-ink">Upload analysis</h2>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Stat label="Uploads / week" value={analysis.averageUploadsPerWeek.toFixed(1)} />
        <Stat label="Avg gap" value={`${analysis.averageGapDays}d`} />
        <Stat label="Longest gap" value={`${analysis.longestGapDays}d`} />
        <Stat
          label="Common days"
          value={analysis.mostCommonUploadDays.join(", ") || "N/A"}
        />
        <Stat label="Common time" value={analysis.mostCommonUploadTimeUTC} />
        <div className="flex items-center gap-2 rounded-lg border border-line bg-[#FBFAF7] px-3.5 py-3">
          <TrendIcon size={16} className={trend.classes} />
          <div>
            <p className="text-[11px] font-medium uppercase tracking-wide text-ink/40">Trend</p>
            <p className="text-sm font-semibold text-ink">{analysis.frequencyTrend}</p>
          </div>
        </div>
      </div>

      <div className="mt-4 flex items-start gap-2 rounded-lg border border-dashed border-line px-4 py-3 text-xs leading-relaxed text-ink/50">
        <Info size={14} className="mt-0.5 shrink-0" />
        <span>{analysis.disclaimer}</span>
      </div>
    </section>
  );
}
