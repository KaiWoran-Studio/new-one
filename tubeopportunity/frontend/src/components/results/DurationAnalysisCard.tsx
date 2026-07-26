import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { DurationBucket } from "../../types";
import { formatCompactNumber } from "../../lib/format";

export default function DurationAnalysisCard({ buckets }: { buckets: DurationBucket[] }) {
  const chartData = buckets.map((b) => ({
    label: b.label,
    "Avg views": b.averageViews,
    count: b.videoCount,
  }));

  return (
    <section className="rounded-xl border border-line bg-white p-6">
      <h2 className="mb-5 text-base font-semibold text-ink">Duration analysis</h2>

      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 4, right: 8, left: 0, bottom: 4 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E6E4DE" vertical={false} />
            <XAxis
              dataKey="label"
              tick={{ fontSize: 10, fill: "#17192299" }}
              interval={0}
              angle={-20}
              textAnchor="end"
              height={60}
            />
            <YAxis
              tick={{ fontSize: 10, fill: "#17192299" }}
              tickFormatter={(v) => formatCompactNumber(v)}
              width={44}
            />
            <Tooltip
              formatter={(value: number) => formatCompactNumber(value)}
              contentStyle={{ fontSize: 12, borderRadius: 8, borderColor: "#E6E4DE" }}
            />
            <Bar dataKey="Avg views" fill="#FF3D57" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[560px] border-collapse text-sm">
          <thead>
            <tr className="border-b border-line text-left text-[11px] font-medium uppercase tracking-wide text-ink/40">
              <th className="pb-2 pr-3">Duration</th>
              <th className="pb-2 pr-3">Videos</th>
              <th className="pb-2 pr-3">Avg views</th>
              <th className="pb-2 pr-3">Median views</th>
              <th className="pb-2">Viral success rate</th>
            </tr>
          </thead>
          <tbody>
            {buckets.map((bucket) => (
              <tr key={bucket.label} className="border-b border-line last:border-0">
                <td className="py-2.5 pr-3 text-ink/70">{bucket.label}</td>
                <td className="mono-num py-2.5 pr-3 text-ink/70">{bucket.videoCount}</td>
                <td className="mono-num py-2.5 pr-3 text-ink/70">
                  {formatCompactNumber(bucket.averageViews)}
                </td>
                <td className="mono-num py-2.5 pr-3 text-ink/70">
                  {formatCompactNumber(bucket.medianViews)}
                </td>
                <td className="mono-num py-2.5 text-ink/70">{bucket.viralSuccessRate}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
