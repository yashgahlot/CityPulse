import type { ChartDatum } from "@/lib/types";

const palette = ["#0f766e", "#b86b1a", "#102334", "#b3484a", "#6c8aa0"];

function polarToCartesian(cx: number, cy: number, radius: number, angle: number) {
  const radians = ((angle - 90) * Math.PI) / 180;
  return {
    x: cx + radius * Math.cos(radians),
    y: cy + radius * Math.sin(radians),
  };
}

function describeArc(
  cx: number,
  cy: number,
  radius: number,
  startAngle: number,
  endAngle: number,
) {
  const start = polarToCartesian(cx, cy, radius, endAngle);
  const end = polarToCartesian(cx, cy, radius, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? 0 : 1;

  return `M ${cx} ${cy} L ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArcFlag} 0 ${end.x} ${end.y} Z`;
}

export function PieChart({ data }: { data: ChartDatum[] }) {
  const total = data.reduce((sum, entry) => sum + entry.value, 0) || 1;
  let currentAngle = 0;

  return (
    <div className="space-y-6">
      <svg viewBox="0 0 220 220" className="mx-auto h-44 w-44 sm:h-52 sm:w-52">
        {data.map((entry, index) => {
          const angle = (entry.value / total) * 360;
          const path = describeArc(110, 110, 90, currentAngle, currentAngle + angle);
          const color = palette[index % palette.length];
          currentAngle += angle;

          return <path key={entry.label} d={path} fill={color} />;
        })}
        <circle cx="110" cy="110" r="46" fill="#f2ede4" />
        <text
          x="110"
          y="105"
          textAnchor="middle"
          className="fill-civic-ink text-[16px] font-semibold"
        >
          {total}
        </text>
        <text
          x="110"
          y="128"
          textAnchor="middle"
          className="fill-civic-slate text-[11px]"
        >
          total items
        </text>
      </svg>
      <div className="grid gap-3 md:grid-cols-2">
        {data.map((entry, index) => (
          <div
            key={entry.label}
            className="flex items-center justify-between gap-3 rounded-[1.25rem] bg-civic-sand/45 px-4 py-3"
          >
            <div className="flex min-w-0 items-center gap-3 text-sm text-civic-slate">
              <span
                className="h-3 w-3 rounded-full"
                style={{ backgroundColor: palette[index % palette.length] }}
              />
              <span className="break-words">{entry.label}</span>
            </div>
            <div className="shrink-0 font-semibold text-civic-ink">{entry.value}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
