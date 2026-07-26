import { useLocation, useNavigate } from "react-router-dom";
import { AlertTriangle, ArrowLeft } from "lucide-react";
import { AnalyzeChannelResponse } from "../types";
import ChannelOverview from "../components/results/ChannelOverview";
import NicheAnalysisCard from "../components/results/NicheAnalysisCard";
import ViralVideosTable from "../components/results/ViralVideosTable";
import TopicBreakdown from "../components/results/TopicBreakdown";
import TitlePatternsCard from "../components/results/TitlePatternsCard";
import DurationAnalysisCard from "../components/results/DurationAnalysisCard";
import UploadAnalysisCard from "../components/results/UploadAnalysisCard";
import OpportunitiesList from "../components/results/OpportunitiesList";

export default function Results() {
  const navigate = useNavigate();
  const location = useLocation();
  const result = (location.state as { result?: AnalyzeChannelResponse } | null)?.result;

  if (!result) {
    return (
      <div className="mx-auto max-w-md py-16 text-center">
        <h1 className="font-display text-xl font-semibold text-ink">No analysis to show</h1>
        <p className="mt-2 text-sm text-ink/55">
          Analyze a channel first, or open a saved analysis from Recent Analyses.
        </p>
        <button
          type="button"
          onClick={() => navigate("/analyze")}
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-ink px-5 py-3 text-sm font-semibold text-white hover:bg-accent"
        >
          <ArrowLeft size={15} />
          Go to Analyze
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-semibold text-ink">Analysis results</h1>
        <button
          type="button"
          onClick={() => navigate("/analyze")}
          className="text-sm font-medium text-ink/55 hover:text-ink"
        >
          Analyze another channel →
        </button>
      </div>

      {result.warnings.length > 0 && (
        <div className="flex items-start gap-2.5 rounded-lg border border-accent/25 bg-accent/5 px-4 py-3 text-sm text-accent">
          <AlertTriangle size={17} className="mt-0.5 shrink-0" />
          <div className="space-y-1">
            {result.warnings.map((warning, i) => (
              <p key={i}>{warning}</p>
            ))}
          </div>
        </div>
      )}

      <ChannelOverview channel={result.channel} summary={result.summaryMetrics} />

      {result.nicheAnalysis && <NicheAnalysisCard niche={result.nicheAnalysis} />}

      <ViralVideosTable videos={result.videos} />

      {result.topicClusters.length > 0 && <TopicBreakdown topics={result.topicClusters} />}

      {result.titlePatterns && <TitlePatternsCard patterns={result.titlePatterns} />}

      <DurationAnalysisCard buckets={result.durationAnalysis} />

      <UploadAnalysisCard analysis={result.uploadAnalysis} />

      <OpportunitiesList opportunities={result.opportunities} />
    </div>
  );
}
