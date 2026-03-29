import type { ChartDatum } from "@/lib/types";

export function LineChart({ data }: { data: ChartDatum[] }) {
  const width = 420;
  const height = 180;
  const padding = 24;
  const maxValue = Math.max(...data.map((point) => point.value), 1);
  const gap = data.length > 1 ? (width - padding * 2) / (data.length - 1) : 0;
  const guideLevels = [0.25, 0.5, 0.75];

  const points = data
    .map((point, index) => {
      const x = padding + index * gap;
      const y = height - padding - (point.value / maxValue) * (height - padding * 2);
      return { ...point, x, y };
    })
    .map((point) => `${point.x},${point.y}`)
    .join(" ");

  return (
    <div className="space-y-3">
      <svg viewBox={`0 0 ${width} ${height}`} className="h-36 w-full sm:h-44">
        <defs>
          <linearGradient id="line-fill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#0f766e" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#0f766e" stopOpacity="0" />
          </linearGradient>
        </defs>
        {guideLevels.map((level) => {
          const y = height - padding - level * (height - padding * 2);
          return (
            <line
              key={level}
              x1={padding}
              x2={width - padding}
              y1={y}
              y2={y}
              stroke="rgba(16,35,52,0.1)"
              strokeDasharray="4 6"
            />
          );
        })}
        <polyline
          fill="none"
          stroke="#0f766e"
          strokeWidth="3"
          strokeLinejoin="round"
          strokeLinecap="round"
          points={points}
        />
        {data.map((point, index) => {
          const x = padding + index * gap;
          const y = height - padding - (point.value / maxValue) * (height - padding * 2);
          return <circle key={point.label} cx={x} cy={y} r="4.5" fill="#102334" />;
        })}
      </svg>
      <div className="flex gap-2 overflow-x-auto pb-1 text-xs text-civic-slate">
        {data.map((point) => (
          <div
            key={point.label}
            className="min-w-[68px] rounded-[1rem] bg-civic-sand/45 px-3 py-2"
          >
            <div className="break-words">{point.label}</div>
            <div className="mt-1 font-semibold text-civic-ink">{point.value}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
