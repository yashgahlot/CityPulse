import { requestFlow } from "@/lib/constants";
import type { RequestStatus } from "@/lib/types";
import { formatStatus } from "@/lib/utils";

export function RequestTimeline({ status }: { status: RequestStatus }) {
  const activeIndex = requestFlow.indexOf(status);

  return (
    <div className="grid auto-rows-fr gap-3 sm:grid-cols-2 xl:grid-cols-5">
      {requestFlow.map((step, index) => {
        const complete = index <= activeIndex;
        return (
          <div
            key={step}
            className={`flex min-h-[118px] min-w-0 flex-col justify-between rounded-[1.4rem] border px-4 py-4 transition duration-200 ${
              complete
                ? "border-civic-sea/35 bg-civic-sea/8 text-civic-ink"
                : "border-civic-ink/10 bg-white text-civic-slate"
            }`}
          >
            <div className="text-xs font-medium uppercase tracking-[0.16em]">
              Stage {index + 1}
            </div>
            <div className="-ml-0.5 mt-3 max-w-full text-[clamp(0.92rem,1vw,1.18rem)] font-semibold capitalize leading-tight tracking-[-0.02em] [word-break:normal]">
              {formatStatus(step)}
            </div>
          </div>
        );
      })}
    </div>
  );
}
