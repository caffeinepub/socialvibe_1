import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { Principal } from "@dfinity/principal";
import { Link } from "@tanstack/react-router";
import { Edit, MessageCircle } from "lucide-react";
import { motion } from "motion/react";
import type { Conversation } from "../backend";
import LoginPrompt from "../components/LoginPrompt";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useGetAllConversations, useGetUserProfile } from "../hooks/useQueries";

function ConversationItem({
  conversation,
  currentPrincipal,
  index,
}: {
  conversation: Conversation;
  currentPrincipal: string;
  index: number;
}) {
  const otherParticipant = conversation.participants.find(
    (p) => p.toString() !== currentPrincipal,
  ) as Principal | undefined;
  const { data: otherProfile } = useGetUserProfile(otherParticipant ?? null);
  const lastMessage = conversation.messages[conversation.messages.length - 1];
  const otherName =
    otherProfile?.username || `${otherParticipant?.toString().slice(0, 10)}...`;
  const avatarUrl = otherProfile?.avatar?.getDirectURL?.();

  return (
    <Link
      to="/messages/$conversationId"
      params={{ conversationId: conversation.id.toString() }}
      className="flex items-center gap-3 px-4 py-3 hover:bg-accent transition-colors"
      data-ocid={`messages.conversation.item.${index + 1}`}
    >
      <Avatar className="w-12 h-12 flex-shrink-0">
        {avatarUrl && <AvatarImage src={avatarUrl} />}
        <AvatarFallback className="bg-muted text-sm font-bold">
          {(otherName ?? "?").charAt(0).toUpperCase()}
        </AvatarFallback>
      </Avatar>
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-sm truncate">{otherName}</p>
        {lastMessage && (
          <p className="text-xs text-muted-foreground truncate mt-0.5">
            {lastMessage.author.toString() === currentPrincipal ? "You: " : ""}
            {lastMessage.text}
          </p>
        )}
      </div>
    </Link>
  );
}

export default function Messages() {
  const { identity } = useInternetIdentity();
  const isAuthenticated = !!identity;
  const currentPrincipal = identity?.getPrincipal().toString() ?? "";
  const { data: conversations, isLoading } = useGetAllConversations();

  if (!isAuthenticated) {
    return (
      <main className="pb-24">
        <header className="sticky top-0 z-40 glass border-b border-border px-4 py-3">
          <h1 className="text-xl font-bold">Messages</h1>
        </header>
        <LoginPrompt />
      </main>
    );
  }

  return (
    <main className="pb-24">
      <header className="sticky top-0 z-40 glass border-b border-border px-4 py-3 flex items-center justify-between">
        <h1 className="text-xl font-bold">Messages</h1>
        <Button variant="ghost" size="icon" className="w-9 h-9" type="button">
          <Edit size={20} />
        </Button>
      </header>

      {isLoading ? (
        <div className="space-y-0" data-ocid="messages.loading_state">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="flex items-center gap-3 px-4 py-3">
              <Skeleton className="w-12 h-12 rounded-full bg-muted" />
              <div className="flex-1 space-y-1.5">
                <Skeleton className="w-24 h-3 bg-muted" />
                <Skeleton className="w-40 h-2.5 bg-muted" />
              </div>
            </div>
          ))}
        </div>
      ) : conversations && conversations.length > 0 ? (
        <div>
          {conversations.map((c, i) => (
            <motion.div
              key={c.id.toString()}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <ConversationItem
                conversation={c}
                currentPrincipal={currentPrincipal}
                index={i}
              />
            </motion.div>
          ))}
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col items-center justify-center py-20 text-center px-6"
          data-ocid="messages.empty_state"
        >
          <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mb-4">
            <MessageCircle size={28} className="text-muted-foreground" />
          </div>
          <h3 className="font-semibold text-lg mb-1">No messages yet</h3>
          <p className="text-sm text-muted-foreground">
            Visit someone&apos;s profile to start a conversation
          </p>
        </motion.div>
      )}
    </main>
  );
}
