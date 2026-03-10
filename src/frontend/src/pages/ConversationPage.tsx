import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import type { Principal } from "@dfinity/principal";
import { useNavigate, useParams } from "@tanstack/react-router";
import { ArrowLeft, Send } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useAddMessage,
  useGetConversation,
  useGetUserProfile,
} from "../hooks/useQueries";

export default function ConversationPage() {
  const { conversationId } = useParams({ from: "/messages/$conversationId" });
  const navigate = useNavigate();
  const { identity } = useInternetIdentity();
  const currentPrincipal = identity?.getPrincipal().toString();

  const convId = BigInt(conversationId);
  const { data: conversation, isLoading } = useGetConversation(convId);
  const { mutateAsync: addMessage, isPending } = useAddMessage();

  const [text, setText] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  const otherParticipant = conversation?.participants.find(
    (p) => p.toString() !== currentPrincipal,
  ) as Principal | undefined;
  const { data: otherProfile } = useGetUserProfile(otherParticipant ?? null);
  const otherName =
    otherProfile?.username || `${otherParticipant?.toString().slice(0, 10)}...`;
  const otherAvatar = otherProfile?.avatar?.getDirectURL?.();

  const messagesLength = conversation?.messages.length;
  // biome-ignore lint/correctness/useExhaustiveDependencies: scroll to bottom when message count changes
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messagesLength]);

  const handleSend = async () => {
    if (!text.trim()) return;
    try {
      await addMessage({ conversationId: convId, text: text.trim() });
      setText("");
    } catch {
      toast.error("Failed to send message");
    }
  };

  return (
    <main className="flex flex-col h-screen">
      <header className="sticky top-0 z-40 glass border-b border-border px-4 py-3 flex items-center gap-3">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="w-9 h-9 flex-shrink-0"
          onClick={() => navigate({ to: "/messages" })}
        >
          <ArrowLeft size={20} />
        </Button>
        <Avatar className="w-8 h-8">
          {otherAvatar && <AvatarImage src={otherAvatar} />}
          <AvatarFallback className="bg-muted text-xs font-bold">
            {(otherName ?? "?").charAt(0).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <p className="font-semibold text-sm truncate">{otherName}</p>
      </header>

      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 pb-24">
        {isLoading ? (
          <div className="space-y-3" data-ocid="conversation.loading_state">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className={`flex ${i % 2 === 0 ? "justify-start" : "justify-end"}`}
              >
                <Skeleton className="h-9 w-40 rounded-2xl bg-muted" />
              </div>
            ))}
          </div>
        ) : conversation?.messages.length === 0 ? (
          <div
            className="flex items-center justify-center h-full"
            data-ocid="conversation.empty_state"
          >
            <p className="text-muted-foreground text-sm">
              No messages yet. Say hi!
            </p>
          </div>
        ) : (
          conversation?.messages.map((msg, i) => {
            const isOwn = msg.author.toString() === currentPrincipal;
            return (
              <motion.div
                key={msg.id.toString()}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.02 }}
                className={`flex ${isOwn ? "justify-end" : "justify-start"}`}
                data-ocid={`conversation.message.item.${i + 1}`}
              >
                <div
                  className={`max-w-[75%] rounded-2xl px-4 py-2 text-sm ${
                    isOwn
                      ? "bg-gradient-to-br from-orange-400 via-rose-500 to-pink-600 text-white"
                      : "bg-muted text-foreground"
                  }`}
                >
                  {msg.text}
                </div>
              </motion.div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[500px] glass border-t border-border px-4 py-3 bottom-safe flex items-center gap-2">
        <Input
          placeholder="Message..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSend()}
          className="flex-1 bg-input border-border rounded-full text-sm h-10"
          data-ocid="message.input"
        />
        <Button
          type="button"
          onClick={handleSend}
          disabled={isPending || !text.trim()}
          size="icon"
          className="w-10 h-10 rounded-full bg-gradient-to-br from-orange-400 via-rose-500 to-pink-600 hover:opacity-90 flex-shrink-0"
          data-ocid="message.submit_button"
        >
          <Send size={16} className="text-white" />
        </Button>
      </div>
    </main>
  );
}
