import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "@tanstack/react-router";
import { Grid3X3, Settings2, UserPlus } from "lucide-react";
import { motion } from "motion/react";
import LoginPrompt from "../components/LoginPrompt";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useGetAllPosts, useGetCallerProfile } from "../hooks/useQueries";

export default function Profile() {
  const { identity } = useInternetIdentity();
  const isAuthenticated = !!identity;
  const currentPrincipal = identity?.getPrincipal().toString();
  const {
    data: profile,
    isLoading: profileLoading,
    isFetched,
  } = useGetCallerProfile();
  const { data: allPosts } = useGetAllPosts();

  const myPosts =
    allPosts?.filter((p) => p.author.toString() === currentPrincipal) ?? [];

  if (!isAuthenticated) {
    return (
      <main className="pb-24">
        <header className="sticky top-0 z-40 glass border-b border-border px-4 py-3">
          <h1 className="text-xl font-bold">Profile</h1>
        </header>
        <LoginPrompt />
      </main>
    );
  }

  const avatarUrl = profile?.avatar?.getDirectURL?.();
  const username = profile?.username || "User";
  const noProfile = isFetched && !profileLoading && !profile;

  return (
    <main className="pb-24">
      <header className="sticky top-0 z-40 glass border-b border-border px-4 py-3 flex items-center justify-between">
        <h1 className="text-xl font-bold">{profile ? username : "Profile"}</h1>
        <Link to="/settings" data-ocid="profile.edit_button">
          <Button variant="ghost" size="icon" className="w-9 h-9">
            <Settings2 size={20} />
          </Button>
        </Link>
      </header>

      {noProfile ? (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center justify-center py-20 px-6 text-center"
          data-ocid="profile.empty_state"
        >
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-orange-400 via-rose-500 to-pink-600 flex items-center justify-center mb-5 shadow-lg">
            <UserPlus size={32} className="text-white" />
          </div>
          <h2 className="text-2xl font-bold mb-2">Create Your Profile</h2>
          <p className="text-muted-foreground text-sm mb-6 max-w-xs">
            Aapka profile abhi tak nahi bana. Apna username aur bio set karein
            aur SocialVibe join karein!
          </p>
          <Link to="/settings">
            <Button
              className="bg-gradient-to-r from-orange-400 via-rose-500 to-pink-600 hover:opacity-90 transition-opacity text-white font-semibold rounded-xl px-8 h-11"
              data-ocid="profile.primary_button"
            >
              Set Up Profile
            </Button>
          </Link>
        </motion.div>
      ) : (
        <div className="p-4">
          {profileLoading ? (
            <div
              className="flex items-center gap-6"
              data-ocid="profile.loading_state"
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
                    <p className="text-lg font-bold">{myPosts.length}</p>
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
              <Link to="/settings" className="block w-full">
                <Button
                  variant="outline"
                  className="w-full border-border font-semibold"
                  data-ocid="profile.secondary_button"
                >
                  Edit Profile
                </Button>
              </Link>
            </motion.div>
          )}
        </div>
      )}

      {!noProfile && !profileLoading && (
        <div className="border-t border-border">
          <div className="flex items-center justify-center py-2 border-b border-border">
            <div className="flex items-center gap-1.5 text-sm font-semibold">
              <Grid3X3 size={16} />
              Posts
            </div>
          </div>
          {myPosts.length === 0 ? (
            <div
              className="flex flex-col items-center justify-center py-16 text-center px-6"
              data-ocid="profile.posts.empty_state"
            >
              <div className="w-14 h-14 rounded-2xl bg-muted flex items-center justify-center mb-3">
                <Grid3X3 size={24} className="text-muted-foreground" />
              </div>
              <p className="font-semibold">No posts yet</p>
              <p className="text-sm text-muted-foreground mt-1">
                Share your first moment!
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-0.5">
              {myPosts.map((post, i) => {
                const url = post.media.getDirectURL();
                return (
                  <motion.div
                    key={post.id.toString()}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.03 }}
                    className="aspect-square overflow-hidden bg-muted"
                    data-ocid={`profile.post.item.${i + 1}`}
                  >
                    <img
                      src={url}
                      alt={post.caption}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </main>
  );
}
