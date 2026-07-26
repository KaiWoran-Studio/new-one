import { Sparkles } from "lucide-react";
import { NicheAnalysis as NicheAnalysisType } from "../../types";

function Pill({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[11px] font-medium uppercase tracking-wide text-ink/40">{label}</p>
      <p className="mt-0.5 text-sm font-medium text-ink">{value}</p>
    </div>
  );
}

export default function NicheAnalysisCard({ niche }: { niche: NicheAnalysisType }) {
  return (
    <section className="rounded-xl border border-line bg-white p-6">
      <div className="mb-4 flex items-center gap-2">
        <Sparkles size={17} className="text-accent" />
        <h2 className="text-base font-semibold text-ink">Niche analysis</h2>
      </div>

      <p className="text-sm leading-relaxed text-ink/65">{niche.summary}</p>

      <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3">
        <Pill label="Primary niche" value={niche.primaryNiche} />
        <Pill label="Sub-niche" value={niche.subNiche} />
        <Pill label="Language" value={niche.language} />
        <Pill label="Content style" value={niche.contentStyle} />
        <Pill label="Format focus" value={niche.contentFocus} />
      </div>

      <div className="mt-5 rounded-lg border border-dashed border-line bg-[#FBFAF7] px-4 py-3">
        <p className="text-[11px] font-medium uppercase tracking-wide text-ink/40">
          Likely audience — AI estimate from public content
        </p>
        <p className="mt-1 text-sm text-ink/65">{niche.likelyAudience}</p>
      </div>
    </section>
  );
}
