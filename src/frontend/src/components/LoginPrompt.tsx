import { Button } from "@/components/ui/button";
import { motion } from "motion/react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

export default function LoginPrompt() {
  const { login, loginStatus } = useInternetIdentity();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center min-h-[60vh] px-8 text-center"
    >
      <img
        src="/assets/generated/socialvibe-logo-transparent.dim_200x200.png"
        alt="SocialVibe"
        className="w-20 h-20 mb-6"
      />
      <h2 className="text-2xl font-bold mb-2">
        <span className="gradient-text">SocialVibe</span>
      </h2>
      <p className="text-muted-foreground mb-8 text-sm leading-relaxed">
        Share moments, connect with people and explore content from around the
        world.
      </p>
      <Button
        onClick={() => login()}
        disabled={loginStatus === "logging-in"}
        className="w-full max-w-xs bg-gradient-to-r from-orange-400 via-rose-500 to-pink-600 hover:opacity-90 transition-opacity text-white font-semibold rounded-xl h-12"
      >
        {loginStatus === "logging-in" ? "Signing in..." : "Sign in to continue"}
      </Button>
      <p className="mt-4 text-xs text-muted-foreground">
        Powered by Internet Identity — no password needed
      </p>
    </motion.div>
  );
}
