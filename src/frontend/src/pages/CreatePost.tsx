import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { useNavigate } from "@tanstack/react-router";
import { Film, ImagePlus, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import LoginPrompt from "../components/LoginPrompt";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useCreatePost } from "../hooks/useQueries";

function isVideoFile(file: File): boolean {
  return file.type.startsWith("video/");
}

export default function CreatePost() {
  const { identity } = useInternetIdentity();
  const isAuthenticated = !!identity;
  const navigate = useNavigate();
  const { mutateAsync: createPost, isPending } = useCreatePost();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [caption, setCaption] = useState("");
  const [uploadProgress, setUploadProgress] = useState(0);

  if (!isAuthenticated) {
    return (
      <main className="pb-24">
        <header className="sticky top-0 z-40 glass border-b border-border px-4 py-3">
          <h1 className="text-xl font-bold">New Post</h1>
        </header>
        <LoginPrompt />
      </main>
    );
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    const objectUrl = URL.createObjectURL(f);
    setPreview(objectUrl);
  };

  const handleRemove = () => {
    if (preview) URL.revokeObjectURL(preview);
    setFile(null);
    setPreview(null);
    setUploadProgress(0);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSubmit = async () => {
    if (!file) {
      toast.error("Please select a photo or video");
      return;
    }
    try {
      await createPost({
        file,
        caption,
        onProgress: (p) => setUploadProgress(p),
      });
      toast.success("Post created!");
      handleRemove();
      setCaption("");
      navigate({ to: "/" });
    } catch {
      toast.error("Failed to create post");
    }
  };

  return (
    <main className="pb-24">
      <header className="sticky top-0 z-40 glass border-b border-border px-4 py-3 flex items-center justify-between">
        <h1 className="text-xl font-bold">New Post</h1>
        <Button
          onClick={handleSubmit}
          disabled={!file || isPending}
          size="sm"
          className="bg-gradient-to-r from-orange-400 via-rose-500 to-pink-600 hover:opacity-90 text-white font-semibold rounded-xl px-5"
          data-ocid="create.submit_button"
        >
          {isPending ? "Sharing..." : "Share"}
        </Button>
      </header>

      <div className="p-4 space-y-4">
        <AnimatePresence mode="wait">
          {!preview ? (
            <motion.button
              type="button"
              key="upload"
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              onClick={() => fileInputRef.current?.click()}
              className="w-full aspect-square rounded-2xl border-2 border-dashed border-border bg-muted flex flex-col items-center justify-center gap-3 hover:border-primary transition-colors"
              data-ocid="create.upload_button"
            >
              <div className="w-14 h-14 rounded-2xl bg-accent flex items-center justify-center">
                <ImagePlus size={28} className="text-muted-foreground" />
              </div>
              <div className="text-center">
                <p className="font-medium">Tap to select media</p>
                <p className="text-sm text-muted-foreground mt-0.5">
                  Photos and videos
                </p>
              </div>
            </motion.button>
          ) : (
            <motion.div
              key="preview"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="relative rounded-2xl overflow-hidden"
            >
              {file && isVideoFile(file) ? (
                // biome-ignore lint/a11y/useMediaCaption: preview of user-selected file
                <video
                  src={preview}
                  className="w-full aspect-square object-cover"
                  controls
                  playsInline
                />
              ) : (
                <img
                  src={preview}
                  alt="Preview"
                  className="w-full aspect-square object-cover"
                />
              )}
              <button
                type="button"
                onClick={handleRemove}
                className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/60 flex items-center justify-center hover:bg-black/80 transition-colors"
              >
                <X size={16} className="text-white" />
              </button>
              {file && isVideoFile(file) && (
                <div className="absolute top-3 left-3 bg-black/60 rounded-lg px-2 py-1 flex items-center gap-1">
                  <Film size={12} className="text-white" />
                  <span className="text-white text-xs">Video</span>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*,video/*"
          className="hidden"
          onChange={handleFileSelect}
          data-ocid="create.dropzone"
        />

        <Textarea
          placeholder="Write a caption..."
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          className="bg-input border-border resize-none text-sm"
          rows={3}
          data-ocid="create.caption_input"
        />

        {isPending && (
          <div className="space-y-2" data-ocid="create.loading_state">
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Uploading...</span>
              <span>{uploadProgress}%</span>
            </div>
            <Progress value={uploadProgress} className="h-1.5" />
          </div>
        )}
      </div>
    </main>
  );
}
