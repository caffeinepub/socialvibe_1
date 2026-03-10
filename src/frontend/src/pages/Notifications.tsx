import { Skeleton } from "@/components/ui/skeleton";
import { Bell } from "lucide-react";
import { motion } from "motion/react";
import LoginPrompt from "../components/LoginPrompt";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useGetAllNotifications,
  useMarkNotificationAsRead,
} from "../hooks/useQueries";

function timeAgo(timestamp: bigint): string {
  const now = Date.now();
  const t = Number(timestamp) / 1_000_000;
  const diff = Math.floor((now - t) / 1000);
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

export default function Notifications() {
  const { identity } = useInternetIdentity();
  const isAuthenticated = !!identity;
  const { data: notifications, isLoading } = useGetAllNotifications();
  const { mutateAsync: markRead } = useMarkNotificationAsRead();

  if (!isAuthenticated) {
    return (
      <main className="pb-24">
        <header className="sticky top-0 z-40 glass border-b border-border px-4 py-3">
          <h1 className="text-xl font-bold">Notifications</h1>
        </header>
        <LoginPrompt />
      </main>
    );
  }

  return (
    <main className="pb-24">
      <header className="sticky top-0 z-40 glass border-b border-border px-4 py-3">
        <h1 className="text-xl font-bold">Notifications</h1>
      </header>

      {isLoading ? (
        <div className="space-y-0" data-ocid="notifications.loading_state">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="flex items-center gap-3 px-4 py-3">
              <Skeleton className="w-10 h-10 rounded-full bg-muted" />
              <div className="flex-1 space-y-1.5">
                <Skeleton className="w-48 h-3 bg-muted" />
                <Skeleton className="w-20 h-2 bg-muted" />
              </div>
            </div>
          ))}
        </div>
      ) : notifications && notifications.length > 0 ? (
        <div>
          {notifications.map((n, i) => (
            <motion.button
              type="button"
              key={n.id.toString()}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.04 }}
              onClick={() => !n.read && markRead(n.id)}
              className={`w-full flex items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-accent ${
                !n.read ? "bg-accent/30" : ""
              }`}
              data-ocid={`notifications.item.${i + 1}`}
            >
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                  !n.read
                    ? "bg-gradient-to-br from-orange-400 via-rose-500 to-pink-600"
                    : "bg-muted"
                }`}
              >
                <Bell
                  size={18}
                  className={!n.read ? "text-white" : "text-muted-foreground"}
                />
              </div>
              <div className="flex-1 min-w-0">
                <p className={`text-sm ${!n.read ? "font-semibold" : ""}`}>
                  {n.message}
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {timeAgo(n.timestamp)}
                </p>
              </div>
              {!n.read && (
                <div className="w-2 h-2 rounded-full bg-primary flex-shrink-0 mt-2" />
              )}
            </motion.button>
          ))}
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col items-center justify-center py-20 text-center px-6"
          data-ocid="notifications.empty_state"
        >
          <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mb-4">
            <Bell size={28} className="text-muted-foreground" />
          </div>
          <h3 className="font-semibold text-lg mb-1">All caught up!</h3>
          <p className="text-sm text-muted-foreground">
            You have no new notifications
          </p>
        </motion.div>
      )}
    </main>
  );
}
