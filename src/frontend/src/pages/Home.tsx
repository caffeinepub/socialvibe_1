import { Skeleton } from "@/components/ui/skeleton";
import { Rss } from "lucide-react";
import { motion } from "motion/react";
import LoginPrompt from "../components/LoginPrompt";
import PostCard from "../components/PostCard";
import StoriesBar from "../components/StoriesBar";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useGetHomeFeed } from "../hooks/useQueries";

export default function Home() {
  const { identity } = useInternetIdentity();
  const isAuthenticated = !!identity;
  const { data: posts, isLoading } = useGetHomeFeed();

  if (!isAuthenticated) {
    return (
      <main className="pb-24">
        <header className="sticky top-0 z-40 glass border-b border-border px-4 py-3 flex items-center justify-between">
          <h1 className="text-xl font-bold gradient-text">SocialVibe</h1>
        </header>
        <LoginPrompt />
      </main>
    );
  }

  return (
    <main className="pb-24">
      <header className="sticky top-0 z-40 glass border-b border-border px-4 py-3 flex items-center justify-between">
        <h1 className="text-xl font-bold gradient-text">SocialVibe</h1>
      </header>

      <StoriesBar />

      <div className="border-t border-border">
        {isLoading ? (
          <div className="space-y-0" data-ocid="feed.loading_state">
            {[0, 1, 2].map((i) => (
              <div key={i} className="border-b border-border p-3 space-y-3">
                <div className="flex items-center gap-2">
                  <Skeleton className="w-9 h-9 rounded-full bg-muted" />
                  <div className="space-y-1">
                    <Skeleton className="w-24 h-3 bg-muted" />
                    <Skeleton className="w-16 h-2 bg-muted" />
                  </div>
                </div>
                <Skeleton className="w-full aspect-square bg-muted" />
                <Skeleton className="w-32 h-3 bg-muted" />
              </div>
            ))}
          </div>
        ) : posts && posts.length > 0 ? (
          <div>
            {posts.map((post, i) => (
              <PostCard key={post.id.toString()} post={post} index={i} />
            ))}
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center py-20 text-center px-6"
            data-ocid="feed.empty_state"
          >
            <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mb-4">
              <Rss size={28} className="text-muted-foreground" />
            </div>
            <h3 className="font-semibold text-lg mb-1">Your feed is empty</h3>
            <p className="text-sm text-muted-foreground">
              Follow people to see their posts here, or explore to discover
              content.
            </p>
          </motion.div>
        )}
      </div>
    </main>
  );
}
