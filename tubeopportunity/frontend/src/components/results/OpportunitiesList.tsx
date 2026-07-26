import { Info } from "lucide-react";
import { Opportunity } from "../../types";
import { confidenceBadgeClasses } from "../../lib/format";

function ScoreRing({ score }: { score: number }) {
  const radius = 20;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className="relative h-14 w-14 shrink-0">
      <svg viewBox="0 0 48 48" className="h-14 w-14 -rotate-90">
        <circle cx="24" cy="24" r={radius} fill="none" stroke="#E6E4DE" strokeWidth="4" />
        <circle
          cx="24"
          cy="24"
          r={radius}
          fill="none"
          stroke="#FF3D57"
          strokeWidth="4"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
        />
      </svg>
      <span className="mono-num absolute inset-0 flex items-center justify-center text-xs font-semibold text-ink">
        {score}
      </span>
    </div>
  );
}

export default function OpportunitiesList({ opportunities }: { opportunities: Opportunity[] }) {
  if (opportunities.length === 0) return null;

  return (
    <section className="rounded-xl border border-line bg-white p-6">
      <h2 className="mb-1 text-base font-semibold text-ink">Content opportunities</h2>
      <p className="mb-5 text-sm text-ink/50">
        These ideas are based on public competitor data and content patterns. Virality is not
        guaranteed.
      </p>

      <div className="space-y-4">
        {opportunities.map((opp, idx) => (
          <div key={idx} className="rounded-lg border border-line p-4 sm:p-5">
            <div className="flex items-start gap-4">
              <ScoreRing score={opp.score} />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-ink/5 px-2.5 py-0.5 text-[11px] font-medium text-ink/60">
                    {opp.type}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${confidenceBadgeClasses(
                      opp.confidence
                    )}`}
                  >
                    {opp.confidence} confidence
                  </span>
                  <span className="rounded-full bg-ink/5 px-2.5 py-0.5 text-[11px] font-medium text-ink/60">
                    {opp.contentType} · {opp.duration}
                  </span>
                </div>
                <h3 className="mt-2 text-sm font-semibold text-ink">{opp.angle}</h3>
                <p className="mt-0.5 text-xs text-ink/45">
                  Topic: {opp.topic} · Format: {opp.format}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-ink/65">{opp.reason}</p>
                {opp.evidence.length > 0 && (
                  <ul className="mt-2 space-y-1">
                    {opp.evidence.map((point, i) => (
                      <li key={i} className="flex items-start gap-1.5 text-xs text-ink/50">
                        <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-ink/30" />
                        {point}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-5 flex items-start gap-2 rounded-lg border border-dashed border-line px-4 py-3 text-xs leading-relaxed text-ink/50">
        <Info size={14} className="mt-0.5 shrink-0" />
        <span>
          These ideas are based on public competitor data and content patterns. Virality is not
          guaranteed.
        </span>
      </div>
    </section>
  );
}
