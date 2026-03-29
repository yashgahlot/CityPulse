import { requestFlow } from "@/lib/constants";
import type { RequestStatus } from "@/lib/types";
import { formatStatus } from "@/lib/utils";

export function RequestTimeline({ status }: { status: RequestStatus }) {
  const activeIndex = requestFlow.indexOf(status);

  return (
    <div className="grid auto-rows-fr gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
      {requestFlow.map((step, index) => {
        const complete = index <= activeIndex;
        return (
          <div
            key={step}
            className={`flex min-h-[104px] min-w-0 flex-col justify-between rounded-[1.3rem] border px-3.5 py-3.5 transition duration-200 sm:min-h-[118px] sm:px-4 sm:py-4 ${
              complete
                ? "border-civic-sea/35 bg-civic-sea/8 text-civic-ink"
                : "border-civic-ink/10 bg-white text-civic-slate"
            }`}
          >
            <div className="text-xs font-medium uppercase tracking-[0.16em]">
              Stage {index + 1}
            </div>
            <div className="-ml-0.5 mt-3 max-w-full text-[clamp(0.95rem,2.6vw,1.16rem)] font-semibold capitalize leading-tight tracking-[-0.02em] [word-break:normal]">
              {formatStatus(step)}
            </div>
          </div>
        );
      })}
    </div>
  );
}
