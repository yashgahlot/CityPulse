import { formatStatus, priorityTone, statusTone } from "@/lib/utils";
import type { Priority, RequestStatus } from "@/lib/types";

type StatusBadgeProps =
  | {
      type: "status";
      value: RequestStatus;
    }
  | {
      type: "priority";
      value: Priority;
    };

const toneClasses = {
  success: "bg-[#dbf3e8] text-civic-pine",
  warning: "bg-[#fff1d9] text-civic-amber",
  danger: "bg-[#fde2e1] text-civic-rose",
  muted: "bg-[#e7edf0] text-civic-slate",
  info: "bg-[#dff2ef] text-civic-sea",
};

export function StatusBadge(props: StatusBadgeProps) {
  const tone =
    props.type === "status" ? statusTone(props.value) : priorityTone(props.value);

  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] ${toneClasses[tone]}`}
    >
      {props.type === "status" ? formatStatus(props.value) : props.value}
    </span>
  );
}
