import type { ChartDatum } from "@/lib/types";

export function BarChart({ data }: { data: ChartDatum[] }) {
  const maxValue = Math.max(...data.map((item) => item.value), 1);

  return (
    <div className="space-y-4">
      {data.map((item) => (
        <div key={item.label} className="space-y-3 rounded-[1.25rem] bg-civic-sand/45 p-4">
          <div className="flex items-start justify-between gap-3 text-sm">
            <span className="min-w-0 break-words pr-3 text-civic-slate">{item.label}</span>
            <span className="shrink-0 font-semibold text-civic-ink">{item.value}</span>
          </div>
          <div className="h-3 rounded-full bg-civic-mist/70">
            <div
              className="h-full rounded-full bg-civic-sea"
              style={{ width: `${(item.value / maxValue) * 100}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
