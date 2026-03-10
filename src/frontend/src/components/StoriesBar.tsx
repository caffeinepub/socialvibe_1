import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { motion } from "motion/react";
import { useState } from "react";
import type { Story } from "../backend";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useGetAllStories,
  useGetUserProfile,
  useMarkStoryAsViewed,
} from "../hooks/useQueries";

function StoryItem({
  story,
  index,
  onClick,
}: { story: Story; index: number; onClick: () => void }) {
  const { data: authorProfile } = useGetUserProfile(story.author);
  const { identity } = useInternetIdentity();
  const currentPrincipal = identity?.getPrincipal().toString();
  const hasViewed = story.viewers.some(
    (v) => v.toString() === currentPrincipal,
  );
  const authorName =
    authorProfile?.username || story.author.toString().slice(0, 6);
  const avatarUrl = authorProfile?.avatar?.getDirectURL?.();

  return (
    <motion.button
      type="button"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: index * 0.05 }}
      onClick={onClick}
      className="flex flex-col items-center gap-1.5 flex-shrink-0"
      data-ocid={`story.item.${index + 1}`}
    >
      <div className={hasViewed ? "story-ring-seen" : "story-ring"}>
        <div className="bg-background rounded-full p-[2px]">
          <Avatar className="w-14 h-14">
            {avatarUrl && <AvatarImage src={avatarUrl} />}
            <AvatarFallback className="bg-muted text-sm font-bold">
              {authorName.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
        </div>
      </div>
      <span className="text-xs text-muted-foreground max-w-[60px] truncate">
        {authorName}
      </span>
    </motion.button>
  );
}

export default function StoriesBar() {
  const { data: stories } = useGetAllStories();
  const { mutateAsync: markViewed } = useMarkStoryAsViewed();
  const [activeStory, setActiveStory] = useState<Story | null>(null);

  if (!stories || stories.length === 0) return null;

  const handleOpenStory = async (story: Story) => {
    setActiveStory(story);
    await markViewed(story.id).catch(() => {});
  };

  const mediaUrl = activeStory?.media.getDirectURL();
  const isVideo =
    mediaUrl && /\.(mp4|webm|ogg|mov)($|\?)/.test(mediaUrl.toLowerCase());

  return (
    <>
      <div className="flex gap-4 px-4 py-3 overflow-x-auto scrollbar-none">
        {stories.map((story, i) => (
          <StoryItem
            key={story.id.toString()}
            story={story}
            index={i}
            onClick={() => handleOpenStory(story)}
          />
        ))}
      </div>

      <Dialog
        open={!!activeStory}
        onOpenChange={(open) => !open && setActiveStory(null)}
      >
        <DialogContent className="bg-black border-none p-0 max-w-sm max-h-[85vh] overflow-hidden rounded-2xl">
          {activeStory && (
            <div className="relative">
              {isVideo ? (
                // biome-ignore lint/a11y/useMediaCaption: user-generated story content
                <video
                  src={mediaUrl}
                  className="w-full max-h-[85vh] object-contain"
                  autoPlay
                  playsInline
                  controls
                />
              ) : (
                <img
                  src={mediaUrl}
                  alt={activeStory.caption}
                  className="w-full max-h-[85vh] object-contain"
                />
              )}
              {activeStory.caption && (
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4">
                  <p className="text-white text-sm">{activeStory.caption}</p>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
