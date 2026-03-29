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
          className="rounded-[1.5rem] border border-civic-ink/8 bg-white/88 px-5 py-4 shadow-panel sm:px-6 sm:py-5"
        >
          <div className="text-xs font-medium uppercase tracking-[0.18em] text-civic-slate">
            {item.label}
          </div>
          <div className="mt-3 text-[1.9rem] font-semibold tracking-[-0.04em] text-civic-ink sm:mt-4 sm:text-3xl">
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
