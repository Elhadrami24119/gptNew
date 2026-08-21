"use client";

import { useEffect, useRef } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { MessageBubble } from "@/components/message/message-bubble";
import type { Message } from "@/types/database";

interface ChatMessagesProps {
  messages: Message[];
  loading?: boolean;
  onRegenerate?: (messageId: string) => void;
  onEdit?: (messageId: string) => void;
}

export function ChatMessages({ messages, loading, onRegenerate, onEdit }: ChatMessagesProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  if (messages.length === 0 && !loading) {
    return null;
  }

  return (
    <ScrollArea className="flex-1">
      <div className="mx-auto max-w-3xl py-4">
        {messages.map((msg) => (
          <MessageBubble
            key={msg.id}
            message={msg}
            isStreaming={msg.id === "streaming"}
            onRegenerate={onRegenerate ? () => onRegenerate(msg.id) : undefined}
            onEdit={onEdit ? () => onEdit(msg.id) : undefined}
          />
        ))}

        <div ref={bottomRef} />
      </div>
    </ScrollArea>
  );
}
