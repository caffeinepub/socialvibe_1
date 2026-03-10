import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Camera, LogOut } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import LoginPrompt from "../components/LoginPrompt";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useGetCallerProfile, useSaveCallerProfile } from "../hooks/useQueries";

export default function Settings() {
  const navigate = useNavigate();
  const { identity, clear } = useInternetIdentity();
  const isAuthenticated = !!identity;
  const queryClient = useQueryClient();
  const { data: profile, isLoading } = useGetCallerProfile();
  const { mutateAsync: saveProfile, isPending } = useSaveCallerProfile();

  const [username, setUsername] = useState("");
  const [bio, setBio] = useState("");
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (profile) {
      setUsername(profile.username || "");
      setBio(profile.bio || "");
    }
  }, [profile]);

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setAvatarFile(f);
    const url = URL.createObjectURL(f);
    setAvatarPreview(url);
  };

  const handleSave = async () => {
    if (!username.trim()) {
      toast.error("Username is required");
      return;
    }
    try {
      await saveProfile({
        username: username.trim(),
        bio: bio.trim(),
        avatarFile,
        currentProfile: profile,
      });
      toast.success("Profile saved!");
      navigate({ to: "/profile" });
    } catch {
      toast.error("Failed to save profile");
    }
  };

  const handleLogout = async () => {
    await clear();
    queryClient.clear();
    navigate({ to: "/" });
  };

  if (!isAuthenticated) {
    return (
      <main className="pb-24">
        <header className="sticky top-0 z-40 glass border-b border-border px-4 py-3">
          <h1 className="text-xl font-bold">Settings</h1>
        </header>
        <LoginPrompt />
      </main>
    );
  }

  const displayAvatar = avatarPreview || profile?.avatar?.getDirectURL?.();
  const displayName = profile?.username || "User";

  return (
    <main className="pb-24">
      <header className="sticky top-0 z-40 glass border-b border-border px-4 py-3 flex items-center gap-3">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="w-9 h-9"
          onClick={() => navigate({ to: "/profile" })}
        >
          <ArrowLeft size={20} />
        </Button>
        <h1 className="text-xl font-bold">Edit Profile</h1>
      </header>

      {isLoading ? (
        <div className="p-4 space-y-4" data-ocid="settings.loading_state">
          <div className="flex justify-center">
            <Skeleton className="w-24 h-24 rounded-full bg-muted" />
          </div>
          <Skeleton className="w-full h-10 bg-muted" />
          <Skeleton className="w-full h-24 bg-muted" />
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 space-y-5"
        >
          {/* Avatar */}
          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="relative group"
            >
              <Avatar className="w-24 h-24">
                {displayAvatar && <AvatarImage src={displayAvatar} />}
                <AvatarFallback className="bg-muted text-2xl font-bold">
                  {displayName.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="absolute inset-0 rounded-full bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <Camera size={20} className="text-white" />
              </div>
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleAvatarChange}
              data-ocid="settings.upload_button"
            />
          </div>

          <div>
            <Label htmlFor="username" className="text-sm font-medium">
              Username
            </Label>
            <Input
              id="username"
              placeholder="@yourname"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="mt-1.5 bg-input border-border"
              data-ocid="settings.username_input"
            />
          </div>

          <div>
            <Label htmlFor="bio" className="text-sm font-medium">
              Bio
            </Label>
            <Textarea
              id="bio"
              placeholder="Tell people about yourself..."
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="mt-1.5 bg-input border-border resize-none"
              rows={4}
              data-ocid="settings.bio_input"
            />
          </div>

          <Button
            type="button"
            onClick={handleSave}
            disabled={isPending}
            className="w-full bg-gradient-to-r from-orange-400 via-rose-500 to-pink-600 hover:opacity-90 transition-opacity text-white font-semibold rounded-xl h-11"
            data-ocid="settings.save_button"
          >
            {isPending ? "Saving..." : "Save Changes"}
          </Button>

          <div className="border-t border-border pt-4">
            <Button
              type="button"
              variant="ghost"
              onClick={handleLogout}
              className="w-full text-destructive hover:text-destructive hover:bg-destructive/10 font-medium"
            >
              <LogOut size={16} className="mr-2" />
              Log Out
            </Button>
          </div>
        </motion.div>
      )}

      {/* Footer */}
      <div className="p-4 text-center">
        <p className="text-xs text-muted-foreground">
          &copy; {new Date().getFullYear()}. Built with &#10084;&#65039; using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== "undefined" ? window.location.hostname : "")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-foreground transition-colors"
          >
            caffeine.ai
          </a>
        </p>
      </div>
    </main>
  );
}
