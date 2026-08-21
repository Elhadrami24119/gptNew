import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { MessageSquare, ExternalLink } from "lucide-react";
import { MessageBubble } from "@/components/message/message-bubble";
import type { Metadata } from "next";

interface Props {
  params: Promise<{ token: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { token } = await params;
  const supabase = await createClient();
  const { data } = await supabase
    .from("conversations")
    .select("title")
    .eq("share_token", token)
    .eq("is_public", true)
    .single();

  return {
    title: data?.title ? `${data.title} — Shared` : "Shared Conversation",
  };
}

export default async function SharedPage({ params }: Props) {
  const { token } = await params;
  const supabase = await createClient();

  const { data: conversation } = await supabase
    .from("conversations")
    .select("id, title, model, created_at")
    .eq("share_token", token)
    .eq("is_public", true)
    .single();

  if (!conversation) {
    notFound();
  }

  const { data: messages } = await supabase
    .from("messages")
    .select("role, content, model, created_at")
    .eq("conversation_id", conversation.id)
    .order("created_at", { ascending: true });

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-3">
          <MessageSquare className="size-5 text-primary" />
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-sm font-semibold">
              {conversation.title}
            </h1>
            <p className="text-xs text-muted-foreground">
              Shared conversation • {conversation.model}
            </p>
          </div>
        </div>
      </header>

      {/* Messages */}
      <main className="mx-auto max-w-3xl px-4 py-6">
        {(messages || []).length === 0 ? (
          <p className="py-12 text-center text-sm text-muted-foreground">
            This conversation has no messages.
          </p>
        ) : (
          <div className="space-y-6">
            {(messages || []).map((msg, i) => (
              <MessageBubble
                key={i}
                message={{
                  id: String(i),
                  conversation_id: conversation.id,
                  user_id: "",
                  role: msg.role as "user" | "assistant",
                  content: msg.content,
                  model: msg.model,
                  created_at: msg.created_at,
                }}
                isStreaming={false}
              />
            ))}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-border py-4 text-center text-xs text-muted-foreground">
        Shared via GPTNew
      </footer>
    </div>
  );
}
