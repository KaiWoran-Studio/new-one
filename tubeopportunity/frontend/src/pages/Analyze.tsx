import { useEffect, useRef, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Loader2, AlertCircle } from "lucide-react";
import { analyzeChannel, ApiRequestError } from "../lib/api";
import { saveAnalysis } from "../lib/storage";

const MAX_INPUT_LENGTH = 300;

const LOADING_STEPS = [
  "Finding YouTube channel",
  "Loading recent videos",
  "Calculating performance",
  "Detecting topics and patterns",
  "Generating opportunities",
];

export default function Analyze() {
  const navigate = useNavigate();
  const [channelInput, setChannelInput] = useState("");
  const [videoLimit, setVideoLimit] = useState<25 | 50>(25);
  const [loading, setLoading] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const stepTimer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => {
      if (stepTimer.current) clearInterval(stepTimer.current);
    };
  }, []);

  const trimmedInput = channelInput.trim();
  const inputError =
    trimmedInput.length === 0
      ? null
      : trimmedInput.length > MAX_INPUT_LENGTH
      ? `Input must be ${MAX_INPUT_LENGTH} characters or fewer.`
      : null;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (trimmedInput.length === 0) {
      setError("Please enter a YouTube channel URL, handle or ID.");
      return;
    }
    if (trimmedInput.length > MAX_INPUT_LENGTH) {
      setError(`Input must be ${MAX_INPUT_LENGTH} characters or fewer.`);
      return;
    }

    setLoading(true);
    setStepIndex(0);
    stepTimer.current = setInterval(() => {
      setStepIndex((prev) => (prev < LOADING_STEPS.length - 1 ? prev + 1 : prev));
    }, 1800);

    try {
      const result = await analyzeChannel(trimmedInput, videoLimit);
      saveAnalysis(trimmedInput, videoLimit, result);
      navigate("/results", { state: { result } });
    } catch (err) {
      if (err instanceof ApiRequestError) {
        setError(err.message);
      } else {
        setError("Something went wrong while analyzing this channel. Please try again.");
      }
    } finally {
      if (stepTimer.current) clearInterval(stepTimer.current);
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-xl">
      <h1 className="font-display text-2xl font-semibold text-ink md:text-3xl">
        Analyze a channel
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-ink/60">
        Paste a public YouTube channel URL, handle or ID to generate a full competitor
        breakdown.
      </p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-5">
        <div>
          <label htmlFor="channelInput" className="mb-1.5 block text-sm font-medium text-ink">
            Channel URL, handle or ID
          </label>
          <div className="relative">
            <Search
              size={17}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink/35"
            />
            <input
              id="channelInput"
              type="text"
              value={channelInput}
              onChange={(e) => setChannelInput(e.target.value)}
              placeholder="youtube.com/@channelname"
              maxLength={MAX_INPUT_LENGTH + 20}
              disabled={loading}
              className="w-full rounded-lg border border-line bg-white py-3 pl-10 pr-4 text-sm text-ink placeholder:text-ink/35 focus:border-ink focus:outline-none focus:ring-2 focus:ring-ink/10 disabled:opacity-60"
            />
          </div>
          <div className="mt-1.5 flex items-center justify-between text-xs text-ink/40">
            <span>{inputError || "Examples: @mkbhd, youtube.com/channel/UC..."}</span>
            <span className={trimmedInput.length > MAX_INPUT_LENGTH ? "text-accent" : ""}>
              {trimmedInput.length}/{MAX_INPUT_LENGTH}
            </span>
          </div>
        </div>

        <div>
          <label htmlFor="videoLimit" className="mb-1.5 block text-sm font-medium text-ink">
            Videos to analyze
          </label>
          <select
            id="videoLimit"
            value={videoLimit}
            disabled={loading}
            onChange={(e) => setVideoLimit(Number(e.target.value) as 25 | 50)}
            className="w-full rounded-lg border border-line bg-white py-3 px-4 text-sm text-ink focus:border-ink focus:outline-none focus:ring-2 focus:ring-ink/10 disabled:opacity-60"
          >
            <option value={25}>25 recent videos</option>
            <option value={50}>50 recent videos</option>
          </select>
        </div>

        {error && (
          <div className="flex items-start gap-2.5 rounded-lg border border-accent/25 bg-accent/5 px-4 py-3 text-sm text-accent">
            <AlertCircle size={17} className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={loading || trimmedInput.length === 0 || !!inputError}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-ink py-3.5 text-sm font-semibold text-white transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              Analyzing…
            </>
          ) : (
            "Analyze Channel"
          )}
        </button>
      </form>

      {loading && (
        <div className="mt-8 rounded-xl border border-line bg-white p-6">
          <p className="mb-4 text-xs font-medium uppercase tracking-wide text-ink/40">
            Working on it
          </p>
          <ul className="space-y-3">
            {LOADING_STEPS.map((step, idx) => (
              <li key={step} className="flex items-center gap-3 text-sm">
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold ${
                    idx < stepIndex
                      ? "bg-ink text-white"
                      : idx === stepIndex
                      ? "bg-accent text-white"
                      : "bg-ink/10 text-ink/30"
                  }`}
                >
                  {idx < stepIndex ? "✓" : idx + 1}
                </span>
                <span className={idx <= stepIndex ? "text-ink" : "text-ink/40"}>{step}</span>
                {idx === stepIndex && (
                  <Loader2 size={14} className="ml-auto animate-spin text-accent" />
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
