"use client";

import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Bot, User } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { MessageActions } from "@/components/message/message-actions";
import type { Message } from "@/types/database";

interface MessageBubbleProps {
  message: Message;
  onRegenerate?: () => void;
  onEdit?: () => void;
  isStreaming?: boolean;
}

export function MessageBubble({ message, onRegenerate, onEdit, isStreaming }: MessageBubbleProps) {
  const isUser = message.role === "user";

  return (
    <div className="group flex gap-3 px-4 py-3">
      <Avatar className="size-8 shrink-0">
        <AvatarFallback
          className={
            isUser
              ? "bg-primary text-primary-foreground"
              : "bg-muted text-muted-foreground"
          }
        >
          {isUser ? <User className="size-4" /> : <Bot className="size-4" />}
        </AvatarFallback>
      </Avatar>

      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-muted-foreground">
            {isUser ? "You" : message.role === "assistant" ? "Assistant" : "System"}
          </span>
          {(message.role === "user" || message.role === "assistant") && (
            <MessageActions
              role={message.role}
              content={message.content}
              onRegenerate={onRegenerate}
              onEdit={onEdit}
            />
          )}
        </div>

        <div className="prose prose-sm dark:prose-invert max-w-none break-words">
          {isUser ? (
            <p className="whitespace-pre-wrap">{message.content}</p>
          ) : (
            <Markdown
              remarkPlugins={[remarkGfm]}
              components={{
                pre({ children }) {
                  return (
                    <pre className="overflow-x-auto rounded-lg bg-muted p-3 text-sm">
                      {children}
                    </pre>
                  );
                },
                code({ className, children, ...props }) {
                  const match = /language-(\w+)/.exec(className || "");
                  if (match) {
                    return (
                      <div className="relative">
                        <div className="absolute right-2 top-2 text-xs text-muted-foreground">
                          {match[1]}
                        </div>
                        <code className={className} {...props}>
                          {children}
                        </code>
                      </div>
                    );
                  }
                  return (
                    <code
                      className="rounded bg-muted px-1 py-0.5 text-sm"
                      {...props}
                    >
                      {children}
                    </code>
                  );
                },
              }}
            >
              {message.content}
            </Markdown>
          )}
          {isStreaming && (
            <span className="inline-block h-4 w-2 animate-pulse bg-foreground/70 align-middle" />
          )}
        </div>
      </div>
    </div>
  );
}
