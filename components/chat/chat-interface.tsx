"use client";

import { useState, useCallback } from "react";
import { Share2, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ChatMessages } from "@/components/chat/chat-messages";
import { ChatInput } from "@/components/chat/chat-input";
import { EmptyState } from "@/components/chat/empty-state";
import { ModelSelector } from "@/components/model-selector/model-selector";
import { ReasoningSelector } from "@/components/reasoning-selector/reasoning-selector";
import { useChat } from "@/hooks/use-chat";
import type { Message } from "@/types/database";
import type { ReasoningLevel } from "@/types/database";

interface ChatInterfaceProps {
  conversationId?: string;
  initialMessages?: Message[];
  model?: string;
  reasoningLevel?: string;
}

export function ChatInterface({
  conversationId,
  initialMessages = [],
  model: initialModel = "gpt-4o",
  reasoningLevel: initialReasoning = "standard",
}: ChatInterfaceProps) {
  const [model, setModel] = useState(initialModel);
  const [reasoningLevel, setReasoningLevel] = useState<ReasoningLevel>(
    initialReasoning as ReasoningLevel
  );
  const [copied, setCopied] = useState(false);

  const {
    messages,
    loading,
    streamingContent,
    sendMessage,
    stopGeneration,
  } = useChat({
    conversationId,
    initialMessages,
    model,
    reasoningLevel,
  });

  const handleModelChange = useCallback(async (newModel: string) => {
    setModel(newModel);
    if (conversationId) {
      await fetch(`/api/conversations/${conversationId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model: newModel }),
      });
    }
  }, [conversationId]);

  const handleReasoningChange = useCallback(async (newLevel: ReasoningLevel) => {
    setReasoningLevel(newLevel);
    if (conversationId) {
      await fetch(`/api/conversations/${conversationId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reasoning_level: newLevel }),
      });
    }
  }, [conversationId]);

  const handleShare = useCallback(async () => {
    if (!conversationId) return;
    const res = await fetch(`/api/conversations/${conversationId}/share`, {
      method: "POST",
    });
    if (res.ok) {
      const { share_token } = await res.json();
      const url = `${window.location.origin}/shared/${share_token}`;
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }, [conversationId]);

  const displayMessages: Message[] = streamingContent
    ? [
        ...messages,
        {
          id: "streaming",
          conversation_id: conversationId ?? "",
          user_id: "",
          role: "assistant" as const,
          content: streamingContent,
          model,
          created_at: new Date().toISOString(),
        },
      ]
    : messages;

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      {displayMessages.length > 0 && (
        <div className="flex items-center justify-between border-b border-border px-4 py-2">
          <div />
          <div className="flex items-center gap-2">
            {conversationId && (
              <Button
                variant="ghost"
                size="icon-xs"
                onClick={handleShare}
                title="Share conversation"
              >
                {copied ? (
                  <Check className="size-4 text-green-500" />
                ) : (
                  <Share2 className="size-4" />
                )}
              </Button>
            )}
            <ReasoningSelector
              value={reasoningLevel}
              onChange={handleReasoningChange}
              disabled={loading}
            />
            <ModelSelector
              selectedModel={model}
              onSelect={handleModelChange}
              disabled={loading}
            />
          </div>
        </div>
      )}

      {/* Messages */}
      {displayMessages.length === 0 && !loading ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-6">
          <EmptyState />
          <div className="flex items-center gap-2">
            <ReasoningSelector
              value={reasoningLevel}
              onChange={handleReasoningChange}
              disabled={loading}
            />
            <ModelSelector
              selectedModel={model}
              onSelect={handleModelChange}
              disabled={loading}
            />
          </div>
        </div>
      ) : (
        <ChatMessages
          messages={displayMessages}
          loading={false}
          onRegenerate={(id) => {}}
          onEdit={(id) => {}}
        />
      )}

      {/* Input */}
      <ChatInput
        onSend={sendMessage}
        onStop={stopGeneration}
        disabled={loading}
        isStreaming={loading && !!streamingContent}
      />
    </div>
  );
}
