import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Link } from "@tanstack/react-router";
import { Heart, MessageCircle, MoreHorizontal, Send } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { Post } from "../backend";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useAddComment,
  useGetUserProfile,
  useLikePost,
  useUnlikePost,
} from "../hooks/useQueries";

function timeAgo(timestamp: bigint): string {
  const now = Date.now();
  const postTime = Number(timestamp) / 1_000_000;
  const diff = Math.floor((now - postTime) / 1000);
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

function isVideoUrl(url: string): boolean {
  return /\.(mp4|webm|ogg|mov)($|\?)/.test(url.toLowerCase());
}

interface PostCardProps {
  post: Post;
  index: number;
}

export default function PostCard({ post, index }: PostCardProps) {
  const { identity } = useInternetIdentity();
  const currentPrincipal = identity?.getPrincipal().toString();
  const { data: authorProfile } = useGetUserProfile(post.author);
  const { mutateAsync: likePost } = useLikePost();
  const { mutateAsync: unlikePost } = useUnlikePost();
  const { mutateAsync: addComment, isPending: isCommenting } = useAddComment();

  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [liked, setLiked] = useState(
    post.likes.some((l) => l.user.toString() === currentPrincipal),
  );
  const [likeCount, setLikeCount] = useState(post.likes.length);

  const mediaUrl = post.media.getDirectURL();
  const authorName =
    authorProfile?.username || `${post.author.toString().slice(0, 8)}...`;
  const avatarUrl = authorProfile?.avatar?.getDirectURL?.();

  const handleLike = async () => {
    if (!currentPrincipal) {
      toast.error("Please sign in to like posts");
      return;
    }
    try {
      if (liked) {
        setLiked(false);
        setLikeCount((c) => c - 1);
        await unlikePost(post.id);
      } else {
        setLiked(true);
        setLikeCount((c) => c + 1);
        await likePost(post.id);
      }
    } catch {
      setLiked((l) => !l);
      setLikeCount((c) => (liked ? c + 1 : c - 1));
      toast.error("Failed to update like");
    }
  };

  const handleComment = async () => {
    if (!commentText.trim()) return;
    if (!currentPrincipal) {
      toast.error("Please sign in to comment");
      return;
    }
    try {
      await addComment({ postId: post.id, text: commentText.trim() });
      setCommentText("");
      toast.success("Comment added");
    } catch {
      toast.error("Failed to add comment");
    }
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="bg-card border-b border-border"
      data-ocid={`feed.post.item.${index + 1}`}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-2.5">
        <Link
          to="/profile/$userId"
          params={{ userId: post.author.toString() }}
          className="flex items-center gap-2.5"
        >
          <div className="story-ring flex-shrink-0">
            <div className="bg-card rounded-full p-[2px]">
              <Avatar className="w-8 h-8">
                {avatarUrl && <AvatarImage src={avatarUrl} />}
                <AvatarFallback className="bg-muted text-foreground text-xs font-bold">
                  {authorName.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
            </div>
          </div>
          <div>
            <p className="text-sm font-semibold leading-tight">{authorName}</p>
            <p className="text-xs text-muted-foreground">
              {timeAgo(post.timestamp)}
            </p>
          </div>
        </Link>
        <Button
          variant="ghost"
          size="icon"
          className="w-8 h-8 text-muted-foreground"
          type="button"
        >
          <MoreHorizontal size={18} />
        </Button>
      </div>

      {/* Media */}
      <div className="bg-muted relative">
        {isVideoUrl(mediaUrl) ? (
          // biome-ignore lint/a11y/useMediaCaption: user-generated content without captions
          <video
            src={mediaUrl}
            className="post-media"
            controls
            playsInline
            preload="metadata"
          />
        ) : (
          <img
            src={mediaUrl}
            alt={post.caption}
            className="post-media"
            loading="lazy"
          />
        )}
      </div>

      {/* Actions */}
      <div className="px-3 pt-2 pb-1">
        <div className="flex items-center gap-1 mb-1.5">
          <motion.button
            type="button"
            whileTap={{ scale: 0.85 }}
            onClick={handleLike}
            className="p-1.5 -ml-1.5 rounded-full hover:bg-accent transition-colors"
            data-ocid="post.like_button"
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={liked ? "liked" : "unliked"}
                initial={{ scale: 0.7 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0.7 }}
                transition={{ type: "spring", stiffness: 400, damping: 17 }}
              >
                <Heart
                  size={24}
                  className={
                    liked ? "fill-rose-500 text-rose-500" : "text-foreground"
                  }
                />
              </motion.div>
            </AnimatePresence>
          </motion.button>
          <button
            type="button"
            onClick={() => setShowComments(true)}
            className="p-1.5 rounded-full hover:bg-accent transition-colors"
            data-ocid="post.comment_button"
          >
            <MessageCircle size={24} className="text-foreground" />
          </button>
        </div>

        {likeCount > 0 && (
          <p className="text-sm font-semibold">
            {likeCount.toLocaleString()} likes
          </p>
        )}
        {post.caption && (
          <p className="text-sm mt-0.5">
            <span className="font-semibold mr-1.5">{authorName}</span>
            {post.caption}
          </p>
        )}
        {post.comments.length > 0 && (
          <button
            type="button"
            onClick={() => setShowComments(true)}
            className="text-sm text-muted-foreground mt-0.5"
          >
            View all {post.comments.length} comments
          </button>
        )}
      </div>

      {/* Quick comment input */}
      <div className="flex items-center gap-2 px-3 pb-3">
        <Input
          placeholder="Add a comment..."
          value={commentText}
          onChange={(e) => setCommentText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleComment()}
          className="bg-transparent border-none text-sm text-muted-foreground placeholder:text-muted-foreground/60 h-7 px-0 focus-visible:ring-0"
        />
        {commentText.trim() && (
          <button
            type="button"
            onClick={handleComment}
            disabled={isCommenting}
            className="text-sm font-semibold text-primary"
          >
            <Send size={16} />
          </button>
        )}
      </div>

      {/* Comments Dialog */}
      <Dialog open={showComments} onOpenChange={setShowComments}>
        <DialogContent className="bg-card border-border max-w-sm">
          <DialogHeader>
            <DialogTitle>Comments</DialogTitle>
          </DialogHeader>
          <div className="max-h-64 overflow-y-auto space-y-3">
            {post.comments.length === 0 ? (
              <p
                className="text-center text-muted-foreground text-sm py-4"
                data-ocid="post.comments.empty_state"
              >
                No comments yet. Be the first!
              </p>
            ) : (
              post.comments.map((c) => (
                <div
                  key={`${c.author.toString()}-${c.timestamp.toString()}`}
                  className="flex gap-2"
                >
                  <Avatar className="w-6 h-6 flex-shrink-0">
                    <AvatarFallback className="bg-muted text-[10px]">
                      {c.author.toString().charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-xs font-semibold">
                      {`${c.author.toString().slice(0, 8)}...`}
                    </p>
                    <p className="text-sm">{c.text}</p>
                  </div>
                </div>
              ))
            )}
          </div>
          <div className="flex gap-2 mt-2">
            <Input
              placeholder="Add a comment..."
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleComment()}
              className="bg-input border-border text-sm"
            />
            <Button
              size="sm"
              onClick={handleComment}
              disabled={isCommenting || !commentText.trim()}
              className="bg-primary text-primary-foreground"
              data-ocid="post.submit_button"
            >
              Post
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </motion.article>
  );
}
