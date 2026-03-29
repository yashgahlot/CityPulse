import type { NotificationItem } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import { Button } from "@/components/ui/button";

type NotificationPanelProps = {
  notifications: NotificationItem[];
  onMarkRead?: (id: number) => Promise<void>;
};

export function NotificationPanel({
  notifications,
  onMarkRead,
}: NotificationPanelProps) {
  return (
    <section className="panel self-start space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="eyebrow">Notifications</div>
          <h3 className="section-title">Latest workflow activity</h3>
        </div>
      </div>
      <div className="space-y-3">
        {notifications.length === 0 ? (
          <div className="rounded-[1.5rem] border border-civic-ink/8 bg-civic-sand/60 p-5 text-sm text-civic-slate">
            No notifications yet.
          </div>
        ) : null}
        {notifications.map((notification) => (
          <article
            key={notification.id}
            className="rounded-[1.5rem] border border-civic-ink/10 bg-civic-sand/50 p-5"
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <div className="text-sm font-semibold text-civic-ink">
                  {notification.title}
                </div>
                <div className="mt-2 text-sm leading-6 text-civic-slate">
                  {notification.message}
                </div>
                <div className="mt-3 text-xs uppercase tracking-[0.14em] text-civic-slate/80">
                  {formatDate(notification.createdAt)}
                </div>
              </div>
              {!notification.isRead && onMarkRead ? (
                <Button
                  variant="ghost"
                  onClick={() => onMarkRead(notification.id)}
                  className="w-full px-4 py-2 text-xs sm:w-auto"
                >
                  Mark read
                </Button>
              ) : null}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
