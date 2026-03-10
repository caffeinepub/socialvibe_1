import { Link, useRouterState } from "@tanstack/react-router";
import {
  Bell,
  Home,
  MessageCircle,
  PlusSquare,
  Search,
  User,
} from "lucide-react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useGetAllNotifications } from "../hooks/useQueries";

export default function BottomNav() {
  const { identity } = useInternetIdentity();
  const isAuthenticated = !!identity;
  const { location } = useRouterState();
  const pathname = location.pathname;
  const { data: notifications } = useGetAllNotifications();
  const unreadCount = notifications?.filter((n) => !n.read).length ?? 0;

  const isActive = (path: string) => {
    if (path === "/") return pathname === "/";
    return pathname.startsWith(path);
  };

  if (!isAuthenticated) return null;

  return (
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[500px] glass border-t border-border z-50 bottom-safe">
      <div className="flex items-center justify-around py-2 px-4">
        <Link
          to="/"
          data-ocid="nav.home_link"
          className={`flex flex-col items-center gap-0.5 p-2 transition-colors ${
            isActive("/")
              ? "text-foreground"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <Home size={24} className={isActive("/") ? "fill-current" : ""} />
        </Link>

        <Link
          to="/explore"
          data-ocid="nav.explore_link"
          className={`flex flex-col items-center gap-0.5 p-2 transition-colors ${
            isActive("/explore")
              ? "text-foreground"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <Search size={24} />
        </Link>

        <Link
          to="/create"
          data-ocid="nav.create_button"
          className="flex flex-col items-center gap-0.5 p-2"
        >
          <div
            className={`rounded-xl p-1 transition-all ${
              isActive("/create")
                ? "bg-gradient-to-br from-orange-400 via-rose-500 to-pink-600"
                : "border-2 border-muted-foreground"
            }`}
          >
            <PlusSquare
              size={22}
              className={
                isActive("/create") ? "text-white" : "text-muted-foreground"
              }
            />
          </div>
        </Link>

        <Link
          to="/messages"
          data-ocid="nav.messages_link"
          className={`relative flex flex-col items-center gap-0.5 p-2 transition-colors ${
            isActive("/messages")
              ? "text-foreground"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <MessageCircle
            size={24}
            className={isActive("/messages") ? "fill-current" : ""}
          />
        </Link>

        <Link
          to="/notifications"
          data-ocid="nav.messages_link"
          className={`relative flex flex-col items-center gap-0.5 p-2 transition-colors ${
            isActive("/notifications")
              ? "text-foreground"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <Bell
            size={24}
            className={isActive("/notifications") ? "fill-current" : ""}
          />
          {unreadCount > 0 && (
            <span className="absolute top-1 right-1 bg-primary text-primary-foreground text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </Link>

        <Link
          to="/profile"
          data-ocid="nav.profile_link"
          className={`flex flex-col items-center gap-0.5 p-2 transition-colors ${
            isActive("/profile")
              ? "text-foreground"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <User
            size={24}
            className={isActive("/profile") ? "fill-current" : ""}
          />
        </Link>
      </div>
    </nav>
  );
}
