"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import type { Message } from "@/types/database";

interface UseChatOptions {
  conversationId?: string;
  initialMessages?: Message[];
  model?: string;
  reasoningLevel?: string;
}

interface StreamChunk {
  content: string;
  done: boolean;
  error?: string;
}

interface ImageAttachment {
  url: string;
  path: string;
  name: string;
  type: string;
  size: number;
}

export function useChat({
  conversationId,
  initialMessages = [],
  model = "gpt-4o",
  reasoningLevel = "standard",
}: UseChatOptions = {}) {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [loading, setLoading] = useState(false);
  const [streamingContent, setStreamingContent] = useState("");
  const [error, setError] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const accumulatedRef = useRef("");
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      abortControllerRef.current?.abort();
    };
  }, []);

  const sendMessage = useCallback(
    async (content: string, images?: ImageAttachment[]) => {
      let activeConversationId = conversationId;

      // Create conversation if needed
      if (!activeConversationId) {
        const title = content.slice(0, 50) + (content.length > 50 ? "..." : "");
        const res = await fetch("/api/conversations", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title, model }),
        });

        if (!res.ok) return null;
        const conversation = await res.json();
        activeConversationId = conversation.id;
        window.history.pushState({}, "", `/chat/${activeConversationId}`);
      }

      // Save user message
      const userRes = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          conversation_id: activeConversationId,
          role: "user",
          content,
        }),
      });

      if (!userRes.ok) return null;
      const userMessage = await userRes.json();
      if (mountedRef.current) setMessages((prev) => [...prev, userMessage]);

      // Start streaming
      if (mountedRef.current) {
        setLoading(true);
        setError(null);
        setStreamingContent("");
      }
      accumulatedRef.current = "";
      abortControllerRef.current = new AbortController();

      // Build messages for API with image URLs
      const apiMessages = [...messages, userMessage].map((m) => ({
        role: m.role,
        content: m.content,
      }));

      // If images attached, add them to the last user message
      if (images?.length && apiMessages.length > 0) {
        const lastMsg = apiMessages[apiMessages.length - 1];
        if (lastMsg.role === "user") {
          (lastMsg as Record<string, unknown>).images = images.map(
            (img) => img.url
          );
        }
      }

      try {
        const response = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            conversationId: activeConversationId,
            messages: apiMessages,
            model,
            reasoningLevel,
          }),
          signal: abortControllerRef.current.signal,
        });

        if (!response.ok) {
          const errData = await response.json();
          throw new Error(errData.error || "Failed to get response");
        }

        const reader = response.body?.getReader();
        if (!reader) throw new Error("No response body");

        const decoder = new TextDecoder();

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const text = decoder.decode(value, { stream: true });
          const lines = text.split("\n");

          for (const line of lines) {
            if (!line.startsWith("data: ")) continue;

            const data = line.slice(6);
            if (data === "[DONE]") break;

            try {
              const chunk: StreamChunk = JSON.parse(data);
              if (chunk.error) throw new Error(chunk.error);
              if (chunk.content) {
                accumulatedRef.current += chunk.content;
                if (mountedRef.current) {
                  setStreamingContent(accumulatedRef.current);
                }
              }
            } catch (e) {
              if (e instanceof Error && e.name !== "AbortError" && e.message !== "Invalid JSON") throw e;
            }
          }
        }

        // Save complete assistant message
        const finalContent = accumulatedRef.current;
        if (finalContent) {
          const aiRes = await fetch("/api/messages", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              conversation_id: activeConversationId,
              role: "assistant",
              content: finalContent,
              model,
            }),
          });

          if (aiRes.ok && mountedRef.current) {
            const assistantMessage = await aiRes.json();
            setMessages((prev) => [...prev, assistantMessage]);
          }
        }
      } catch (err) {
        if (!mountedRef.current) return null;
        if (err instanceof Error && err.name === "AbortError") {
          const partialContent = accumulatedRef.current;
          if (partialContent) {
            const aiRes = await fetch("/api/messages", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                conversation_id: activeConversationId,
                role: "assistant",
                content: partialContent,
                model,
              }),
            });
            if (aiRes.ok && mountedRef.current) {
              const assistantMessage = await aiRes.json();
              setMessages((prev) => [...prev, assistantMessage]);
            }
          }
        } else {
          const msg =
            err instanceof Error ? err.message : "An unexpected error occurred";
          if (mountedRef.current) setError(msg);
        }
      } finally {
        if (mountedRef.current) {
          setLoading(false);
          setStreamingContent("");
        }
        accumulatedRef.current = "";
        abortControllerRef.current = null;
      }

      return activeConversationId;
    },
    [conversationId, messages, model, reasoningLevel]
  );

  const stopGeneration = useCallback(() => {
    abortControllerRef.current?.abort();
  }, []);

  return {
    messages,
    loading,
    streamingContent,
    error,
    sendMessage,
    stopGeneration,
    setMessages,
  };
}
