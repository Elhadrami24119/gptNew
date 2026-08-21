"use client";

import { useState, useCallback } from "react";
import type { Conversation } from "@/types/database";

export function useConversations() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchConversations = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/conversations");
      if (res.ok) {
        const data = await res.json();
        setConversations(data);
      } else {
        setError("Failed to load conversations");
      }
    } catch {
      setError("Network error");
    } finally {
      setLoading(false);
    }
  }, []);

  const createConversation = useCallback(async (title?: string, model?: string) => {
    const res = await fetch("/api/conversations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, model }),
    });

    if (!res.ok) return null;

    const conversation = await res.json();
    setConversations((prev) => [conversation, ...prev]);
    return conversation as Conversation;
  }, []);

  const updateConversation = useCallback(async (id: string, updates: Partial<Pick<Conversation, "title" | "model" | "reasoning_level">>) => {
    const res = await fetch(`/api/conversations/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updates),
    });

    if (!res.ok) return null;

    const updated = await res.json();
    setConversations((prev) =>
      prev.map((c) => (c.id === id ? updated : c))
    );
    return updated as Conversation;
  }, []);

  const deleteConversation = useCallback(async (id: string) => {
    const res = await fetch(`/api/conversations/${id}`, {
      method: "DELETE",
    });

    if (!res.ok) return false;

    setConversations((prev) => prev.filter((c) => c.id !== id));
    return true;
  }, []);

  return {
    conversations,
    loading,
    error,
    fetchConversations,
    createConversation,
    updateConversation,
    deleteConversation,
  };
}
