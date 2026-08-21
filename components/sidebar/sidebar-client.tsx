"use client";

import { useEffect, useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { ThemeToggle } from "@/components/theme-toggle";
import { UserMenu } from "@/components/sidebar/user-menu";
import { ConversationList } from "@/components/sidebar/conversation-list";
import type { Conversation } from "@/types/database";

interface SidebarClientProps {
  userId: string;
  profile: { full_name: string | null; email: string; avatar_url: string | null } | null;
}

export function SidebarClient({ userId, profile }: SidebarClientProps) {
  const router = useRouter();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchConversations = useCallback(async () => {
    try {
      const res = await fetch("/api/conversations");
      if (res.ok) {
        const data = await res.json();
        setConversations(data);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchConversations();
  }, [fetchConversations]);

  const handleDelete = useCallback(async (id: string) => {
    const res = await fetch(`/api/conversations/${id}`, { method: "DELETE" });
    if (res.ok) {
      setConversations((prev) => prev.filter((c) => c.id !== id));
      router.push("/chat");
    }
  }, [router]);

  const handlePin = useCallback(async (id: string) => {
    const conv = conversations.find((c) => c.id === id);
    if (!conv) return;
    const res = await fetch(`/api/conversations/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_pinned: !conv.is_pinned }),
    });
    if (res.ok) {
      const updated = await res.json();
      setConversations((prev) =>
        prev.map((c) => (c.id === id ? { ...c, ...updated } : c))
      );
    }
  }, [conversations]);

  const handleShare = useCallback(async (id: string) => {
    const conv = conversations.find((c) => c.id === id);
    if (!conv) return;

    if (conv.is_public && conv.share_token) {
      // Already shared — copy link
      const url = `${window.location.origin}/shared/${conv.share_token}`;
      await navigator.clipboard.writeText(url);
      return;
    }

    // Create share link
    const res = await fetch(`/api/conversations/${id}/share`, {
      method: "POST",
    });
    if (res.ok) {
      const { share_token } = await res.json();
      setConversations((prev) =>
        prev.map((c) =>
          c.id === id ? { ...c, is_public: true, share_token } : c
        )
      );
      const url = `${window.location.origin}/shared/${share_token}`;
      await navigator.clipboard.writeText(url);
    }
  }, [conversations]);

  return (
    <>
      <div className="flex items-center justify-between p-3">
        <Link
          href="/chat"
          className="text-lg font-semibold tracking-tight text-sidebar-foreground"
        >
          GPTNew
        </Link>
        <Button
          variant="ghost"
          size="icon-sm"
          render={<Link href="/chat" title="New conversation" />}
        >
          <Plus className="size-4" />
        </Button>
      </div>

      <ScrollArea className="flex-1 px-2">
        <ConversationList
          userId={userId}
          conversations={[...conversations].sort((a, b) => {
            if (a.is_pinned && !b.is_pinned) return -1;
            if (!a.is_pinned && b.is_pinned) return 1;
            return 0;
          })}
          onDelete={handleDelete}
          onPin={handlePin}
          onShare={handleShare}
        />
      </ScrollArea>

      <Separator />

      <div className="flex items-center gap-1 p-3">
        <ThemeToggle />
        <UserMenu user={{ id: userId, email: profile?.email }} profile={profile} />
      </div>
    </>
  );
}
