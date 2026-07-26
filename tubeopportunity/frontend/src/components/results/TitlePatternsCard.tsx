import { TitlePatterns } from "../../types";

function TagList({ items }: { items: string[] }) {
  if (items.length === 0) return <p className="text-xs text-ink/40">None detected.</p>;
  return (
    <div className="flex flex-wrap gap-1.5">
      {items.map((item) => (
        <span
          key={item}
          className="rounded-full border border-line bg-[#FBFAF7] px-2.5 py-1 text-xs text-ink/65"
        >
          {item}
        </span>
      ))}
    </div>
  );
}

export default function TitlePatternsCard({ patterns }: { patterns: TitlePatterns }) {
  return (
    <section className="rounded-xl border border-line bg-white p-6">
      <h2 className="mb-5 text-base font-semibold text-ink">Title pattern analysis</h2>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <p className="mb-2 text-[11px] font-medium uppercase tracking-wide text-ink/40">
            Common opening patterns
          </p>
          <TagList items={patterns.commonOpenings} />
        </div>
        <div>
          <p className="mb-2 text-[11px] font-medium uppercase tracking-wide text-ink/40">
            Frequent keywords
          </p>
          <TagList items={patterns.frequentKeywords} />
        </div>
        <div>
          <p className="mb-2 text-[11px] font-medium uppercase tracking-wide text-ink/40">
            Curiosity-gap patterns
          </p>
          <TagList items={patterns.curiosityPatterns} />
        </div>
        <div className="space-y-3">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-wide text-ink/40">
              Question usage
            </p>
            <p className="mt-0.5 text-sm text-ink/65">{patterns.questionUsage}</p>
          </div>
          <div>
            <p className="text-[11px] font-medium uppercase tracking-wide text-ink/40">
              Number usage
            </p>
            <p className="mt-0.5 text-sm text-ink/65">{patterns.numberUsage}</p>
          </div>
        </div>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <div className="rounded-lg border border-accent2/25 bg-accent2/5 p-4">
          <p className="text-[11px] font-medium uppercase tracking-wide text-accent2">
            Strongest structure
          </p>
          <p className="mt-1 text-sm text-ink/70">{patterns.bestPattern}</p>
        </div>
        <div className="rounded-lg border border-line bg-[#FBFAF7] p-4">
          <p className="text-[11px] font-medium uppercase tracking-wide text-ink/40">
            Weakest structure
          </p>
          <p className="mt-1 text-sm text-ink/70">{patterns.weakPattern}</p>
        </div>
      </div>
    </section>
  );
}
