import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Principal } from "@dfinity/principal";
import { useNavigate, useParams } from "@tanstack/react-router";
import { ArrowLeft, Grid3X3, UserMinus, UserPlus } from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useFollowUser,
  useGetAllPosts,
  useGetUserProfile,
  useUnfollowUser,
} from "../hooks/useQueries";

export default function UserProfile() {
  const { userId } = useParams({ from: "/profile/$userId" });
  const navigate = useNavigate();
  const { identity } = useInternetIdentity();
  const currentPrincipal = identity?.getPrincipal().toString();

  let userPrincipal: Principal | null = null;
  try {
    userPrincipal = Principal.fromText(userId);
  } catch {
    /* invalid principal */
  }

  const { data: profile, isLoading } = useGetUserProfile(userPrincipal);
  const { data: allPosts } = useGetAllPosts();
  const { mutateAsync: followUser, isPending: followPending } = useFollowUser();
  const { mutateAsync: unfollowUser, isPending: unfollowPending } =
    useUnfollowUser();

  const userPosts =
    allPosts?.filter((p) => p.author.toString() === userId) ?? [];
  const avatarUrl = profile?.avatar?.getDirectURL?.();
  const username = profile?.username || `${userId.slice(0, 10)}...`;
  const isOwnProfile = currentPrincipal === userId;

  const handleFollow = async () => {
    if (!userPrincipal) return;
    try {
      await followUser(userPrincipal);
      toast.success(`Following ${username}`);
    } catch {
      toast.error("Failed to follow");
    }
  };

  const handleUnfollow = async () => {
    if (!userPrincipal) return;
    try {
      await unfollowUser(userPrincipal);
      toast.success(`Unfollowed ${username}`);
    } catch {
      toast.error("Failed to unfollow");
    }
  };

  return (
    <main className="pb-24">
      <header className="sticky top-0 z-40 glass border-b border-border px-4 py-3 flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          className="w-9 h-9"
          onClick={() => navigate({ to: "/" })}
        >
          <ArrowLeft size={20} />
        </Button>
        <h1 className="text-xl font-bold">{username}</h1>
      </header>

      <div className="p-4">
        {isLoading ? (
          <div
            className="flex items-center gap-6"
            data-ocid="userprofile.loading_state"
          >
            <Skeleton className="w-20 h-20 rounded-full bg-muted" />
            <div className="flex-1 space-y-2">
              <Skeleton className="w-24 h-4 bg-muted" />
              <Skeleton className="w-32 h-3 bg-muted" />
            </div>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="flex items-center gap-6 mb-4">
              <div className="story-ring">
                <div className="bg-background rounded-full p-[2px]">
                  <Avatar className="w-20 h-20">
                    {avatarUrl && <AvatarImage src={avatarUrl} />}
                    <AvatarFallback className="bg-muted text-xl font-bold">
                      {username.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                </div>
              </div>
              <div className="flex gap-6">
                <div className="text-center">
                  <p className="text-lg font-bold">{userPosts.length}</p>
                  <p className="text-xs text-muted-foreground">Posts</p>
                </div>
                <div className="text-center">
                  <p className="text-lg font-bold">
                    {profile?.followers?.toString() ?? "0"}
                  </p>
                  <p className="text-xs text-muted-foreground">Followers</p>
                </div>
                <div className="text-center">
                  <p className="text-lg font-bold">
                    {profile?.following?.toString() ?? "0"}
                  </p>
                  <p className="text-xs text-muted-foreground">Following</p>
                </div>
              </div>
            </div>
            <div className="mb-4">
              <p className="font-semibold">{username}</p>
              {profile?.bio && (
                <p className="text-sm text-muted-foreground mt-0.5">
                  {profile.bio}
                </p>
              )}
            </div>
            {!isOwnProfile && (
              <div className="flex gap-2">
                <Button
                  onClick={handleFollow}
                  disabled={followPending || unfollowPending}
                  className="flex-1 bg-gradient-to-r from-orange-400 via-rose-500 to-pink-600 hover:opacity-90 text-white font-semibold"
                  data-ocid="profile.follow_button"
                >
                  <UserPlus size={16} className="mr-1.5" />
                  Follow
                </Button>
                <Button
                  onClick={handleUnfollow}
                  disabled={followPending || unfollowPending}
                  variant="outline"
                  className="flex-1 border-border"
                >
                  <UserMinus size={16} className="mr-1.5" />
                  Unfollow
                </Button>
              </div>
            )}
          </motion.div>
        )}
      </div>

      <div className="border-t border-border">
        <div className="flex items-center justify-center py-2 border-b border-border">
          <div className="flex items-center gap-1.5 text-sm font-semibold">
            <Grid3X3 size={16} />
            Posts
          </div>
        </div>
        {userPosts.length === 0 ? (
          <div
            className="flex flex-col items-center justify-center py-16 text-center px-6"
            data-ocid="userprofile.posts.empty_state"
          >
            <p className="text-muted-foreground">No posts yet</p>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-0.5">
            {userPosts.map((post, i) => (
              <motion.div
                key={post.id.toString()}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.03 }}
                className="aspect-square overflow-hidden bg-muted"
                data-ocid={`userprofile.post.item.${i + 1}`}
              >
                <img
                  src={post.media.getDirectURL()}
                  alt={post.caption}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
