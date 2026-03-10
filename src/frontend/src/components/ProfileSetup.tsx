import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useGetCallerProfile, useSaveCallerProfile } from "../hooks/useQueries";

export default function ProfileSetup() {
  const { identity } = useInternetIdentity();
  const isAuthenticated = !!identity;
  const { data: profile, isLoading, isFetched } = useGetCallerProfile();
  const { mutateAsync: saveProfile, isPending } = useSaveCallerProfile();
  const [username, setUsername] = useState("");
  const [bio, setBio] = useState("");

  const showSetup = isAuthenticated && !isLoading && isFetched && !profile;

  const handleSave = async () => {
    if (!username.trim()) {
      toast.error("Username is required");
      return;
    }
    try {
      await saveProfile({ username: username.trim(), bio: bio.trim() });
      toast.success("Profile created!");
    } catch {
      toast.error("Failed to create profile");
    }
  };

  useEffect(() => {
    if (!showSetup) {
      setUsername("");
      setBio("");
    }
  }, [showSetup]);

  return (
    <Dialog open={showSetup}>
      <DialogContent
        className="bg-card border-border max-w-sm mx-auto"
        onInteractOutside={(e) => e.preventDefault()}
      >
        <DialogHeader>
          <DialogTitle className="text-xl font-bold">
            Welcome to <span className="gradient-text">SocialVibe</span>!
          </DialogTitle>
          <DialogDescription className="text-muted-foreground">
            Set up your profile to get started.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 mt-2">
          <div>
            <Label htmlFor="setup-username" className="text-sm font-medium">
              Username
            </Label>
            <Input
              id="setup-username"
              placeholder="@yourname"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="mt-1.5 bg-input border-border"
              data-ocid="settings.input"
            />
          </div>
          <div>
            <Label htmlFor="setup-bio" className="text-sm font-medium">
              Bio
            </Label>
            <Textarea
              id="setup-bio"
              placeholder="Tell people about yourself..."
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="mt-1.5 bg-input border-border resize-none"
              rows={3}
              data-ocid="settings.textarea"
            />
          </div>
          <Button
            onClick={handleSave}
            disabled={isPending}
            className="w-full bg-gradient-to-r from-orange-400 via-rose-500 to-pink-600 hover:opacity-90 transition-opacity text-white font-semibold rounded-xl h-11"
            data-ocid="settings.save_button"
          >
            {isPending ? "Creating profile..." : "Create Profile"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
