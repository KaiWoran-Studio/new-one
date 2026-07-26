import { useNavigate } from "react-router-dom";
import { ArrowRight, TrendingUp, LayoutGrid, Lightbulb } from "lucide-react";

const FEATURES = [
  {
    icon: TrendingUp,
    title: "Viral video patterns",
    body: "See which uploads outperformed the channel's own median, and by how much, ranked by views, pace and engagement.",
  },
  {
    icon: LayoutGrid,
    title: "Topic and format breakdown",
    body: "Videos are grouped into clear topics with growth trends, plus a duration analysis across seven length bands.",
  },
  {
    icon: Lightbulb,
    title: "Content opportunities",
    body: "Ten scored, evidence-backed ideas generated from what is actually working and what is missing in this niche.",
  },
];

export default function Home() {
  const navigate = useNavigate();

  return (
    <div>
      <section className="pt-4 pb-14 md:pt-10 md:pb-20">
        <p className="mb-4 font-mono text-xs uppercase tracking-[0.2em] text-accent">
          Public YouTube data · No login required
        </p>
        <h1 className="max-w-3xl font-display text-4xl font-semibold leading-tight tracking-tight text-ink md:text-6xl">
          Analyze Any YouTube Competitor
        </h1>
        <p className="mt-5 max-w-xl text-lg leading-relaxed text-ink/60">
          Discover viral patterns, winning topics and data-backed content opportunities using
          public YouTube data.
        </p>
        <button
          type="button"
          onClick={() => navigate("/analyze")}
          className="mt-8 inline-flex items-center gap-2 rounded-lg bg-ink px-6 py-3.5 text-sm font-semibold text-white transition-transform hover:-translate-y-0.5 hover:bg-accent"
        >
          Analyze a Channel
          <ArrowRight size={16} />
        </button>
      </section>

      <section className="grid gap-5 border-t border-line pt-10 md:grid-cols-3">
        {FEATURES.map(({ icon: Icon, title, body }) => (
          <div key={title} className="rounded-xl border border-line bg-white p-6">
            <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-ink/5">
              <Icon size={20} className="text-ink/70" />
            </div>
            <h3 className="mb-2 text-base font-semibold text-ink">{title}</h3>
            <p className="text-sm leading-relaxed text-ink/60">{body}</p>
          </div>
        ))}
      </section>

      <section className="mt-14 rounded-xl border border-line bg-white p-6 md:p-8">
        <h2 className="mb-2 text-lg font-semibold text-ink">What this tool cannot see</h2>
        <p className="mb-4 max-w-2xl text-sm leading-relaxed text-ink/60">
          Every insight here is built from public channel and video data. TubeOpportunity does
          not have access to any competitor's private analytics, including:
        </p>
        <div className="flex flex-wrap gap-2">
          {[
            "CTR",
            "Watch time",
            "Audience retention",
            "Revenue",
            "RPM",
            "Impressions",
            "Traffic sources",
            "Private audience demographics",
          ].map((item) => (
            <span
              key={item}
              className="rounded-full border border-line bg-[#FBFAF7] px-3 py-1 text-xs font-medium text-ink/60"
            >
              {item}
            </span>
          ))}
        </div>
      </section>
    </div>
  );
}
