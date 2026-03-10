import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Compass } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import type { Post } from "../backend";
import LoginPrompt from "../components/LoginPrompt";
import PostCard from "../components/PostCard";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useGetAllPosts } from "../hooks/useQueries";

function isVideoUrl(url: string): boolean {
  return /\.(mp4|webm|ogg|mov)($|\?)/.test(url.toLowerCase());
}

export default function Explore() {
  const { identity } = useInternetIdentity();
  const isAuthenticated = !!identity;
  const { data: posts, isLoading } = useGetAllPosts();
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [selectedIndex, setSelectedIndex] = useState(0);

  if (!isAuthenticated) {
    return (
      <main className="pb-24">
        <header className="sticky top-0 z-40 glass border-b border-border px-4 py-3">
          <h1 className="text-xl font-bold">Explore</h1>
        </header>
        <LoginPrompt />
      </main>
    );
  }

  return (
    <main className="pb-24">
      <header className="sticky top-0 z-40 glass border-b border-border px-4 py-3">
        <h1 className="text-xl font-bold">Explore</h1>
      </header>

      {isLoading ? (
        <div
          className="grid grid-cols-3 gap-0.5 mt-0.5"
          data-ocid="explore.loading_state"
        >
          {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <Skeleton key={i} className="aspect-square bg-muted" />
          ))}
        </div>
      ) : posts && posts.length > 0 ? (
        <div className="grid grid-cols-3 gap-0.5 mt-0.5">
          {posts.map((post, i) => {
            const url = post.media.getDirectURL();
            const isVideo = isVideoUrl(url);
            return (
              <motion.button
                type="button"
                key={post.id.toString()}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.02 }}
                onClick={() => {
                  setSelectedPost(post);
                  setSelectedIndex(i);
                }}
                className="relative aspect-square overflow-hidden bg-muted"
                data-ocid={`explore.post.item.${i + 1}`}
              >
                {isVideo ? (
                  // biome-ignore lint/a11y/useMediaCaption: explore grid thumbnail
                  <video
                    src={url}
                    className="w-full h-full object-cover"
                    muted
                    playsInline
                  />
                ) : (
                  <img
                    src={url}
                    alt={post.caption}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                )}
              </motion.button>
            );
          })}
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col items-center justify-center py-20 text-center px-6"
          data-ocid="explore.empty_state"
        >
          <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mb-4">
            <Compass size={28} className="text-muted-foreground" />
          </div>
          <h3 className="font-semibold text-lg mb-1">Nothing to explore yet</h3>
          <p className="text-sm text-muted-foreground">
            Be the first to post something amazing!
          </p>
        </motion.div>
      )}

      <Dialog
        open={!!selectedPost}
        onOpenChange={(open) => !open && setSelectedPost(null)}
      >
        <DialogContent className="bg-background border-border p-0 max-w-sm max-h-[90vh] overflow-y-auto">
          {selectedPost && (
            <PostCard post={selectedPost} index={selectedIndex} />
          )}
        </DialogContent>
      </Dialog>
    </main>
  );
}
