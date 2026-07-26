import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Trash2, Inbox, ArrowRight } from "lucide-react";
import { SavedAnalysis } from "../types";
import { getRecentAnalyses, deleteAnalysis, clearAllAnalyses } from "../lib/storage";
import { formatCompactNumber, formatDate } from "../lib/format";

export default function RecentAnalyses() {
  const navigate = useNavigate();
  const [analyses, setAnalyses] = useState<SavedAnalysis[]>([]);

  useEffect(() => {
    setAnalyses(getRecentAnalyses());
  }, []);

  function handleDelete(id: string) {
    deleteAnalysis(id);
    setAnalyses(getRecentAnalyses());
  }

  function handleClearAll() {
    clearAllAnalyses();
    setAnalyses([]);
  }

  function handleOpen(analysis: SavedAnalysis) {
    navigate("/results", { state: { result: analysis.result } });
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-semibold text-ink md:text-3xl">
            Recent analyses
          </h1>
          <p className="mt-1 text-sm text-ink/55">
            Your last {analyses.length} of up to 5 analyses, saved locally in this browser.
          </p>
        </div>
        {analyses.length > 0 && (
          <button
            type="button"
            onClick={handleClearAll}
            className="text-sm font-medium text-ink/50 hover:text-accent"
          >
            Clear all
          </button>
        )}
      </div>

      {analyses.length === 0 ? (
        <div className="mt-10 flex flex-col items-center rounded-xl border border-dashed border-line bg-white py-16 text-center">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-ink/5">
            <Inbox size={22} className="text-ink/30" />
          </div>
          <h2 className="text-base font-semibold text-ink">No saved analyses yet</h2>
          <p className="mt-1 max-w-xs text-sm text-ink/50">
            Run an analysis and it will show up here so you can revisit it any time.
          </p>
          <button
            type="button"
            onClick={() => navigate("/analyze")}
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-ink px-5 py-3 text-sm font-semibold text-white hover:bg-accent"
          >
            Analyze a Channel
            <ArrowRight size={15} />
          </button>
        </div>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {analyses.map((analysis) => (
            <div
              key={analysis.id}
              className="group flex flex-col rounded-xl border border-line bg-white p-5"
            >
              <div className="flex items-start gap-3">
                {analysis.result.channel.thumbnailUrl ? (
                  <img
                    src={analysis.result.channel.thumbnailUrl}
                    alt=""
                    className="h-11 w-11 shrink-0 rounded-full border border-line object-cover"
                  />
                ) : (
                  <div className="h-11 w-11 shrink-0 rounded-full bg-ink/5" />
                )}
                <div className="min-w-0 flex-1">
                  <h3 className="truncate text-sm font-semibold text-ink">
                    {analysis.result.channel.title}
                  </h3>
                  <p className="truncate text-xs text-ink/45">{analysis.channelInput}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDelete(analysis.id)}
                  aria-label="Delete analysis"
                  className="shrink-0 rounded-md p-1.5 text-ink/30 hover:bg-accent/10 hover:text-accent"
                >
                  <Trash2 size={15} />
                </button>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2 text-xs text-ink/50">
                <span>
                  {analysis.videoLimit} videos · {formatDate(analysis.savedAt)}
                </span>
                <span className="text-right">
                  {formatCompactNumber(analysis.result.channel.subscriberCount)} subs
                </span>
              </div>

              <button
                type="button"
                onClick={() => handleOpen(analysis)}
                className="mt-4 flex items-center justify-center gap-2 rounded-lg border border-line py-2.5 text-sm font-medium text-ink transition-colors group-hover:border-ink"
              >
                Open analysis
                <ArrowRight size={14} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
