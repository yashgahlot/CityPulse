type MetricBandProps = {
  items: Array<{
    label: string;
    value: string | number;
    helper?: string;
  }>;
};

export function MetricBand({ items }: MetricBandProps) {
  return (
    <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {items.map((item) => (
        <div
          key={item.label}
          className="rounded-[1.5rem] border border-civic-ink/8 bg-white/88 px-6 py-5 shadow-panel"
        >
          <div className="text-xs font-medium uppercase tracking-[0.18em] text-civic-slate">
            {item.label}
          </div>
          <div className="mt-4 text-3xl font-semibold tracking-[-0.04em] text-civic-ink">
            {item.value}
          </div>
          {item.helper ? (
            <div className="mt-2 max-w-[24ch] text-sm leading-6 text-civic-slate">
              {item.helper}
            </div>
          ) : null}
        </div>
      ))}
    </section>
  );
}
