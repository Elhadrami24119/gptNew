"use client";

import { useEffect, useCallback } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  MessageSquare,
  Trash2,
  Download,
  MoreVertical,
  Pin,
  Share2,
  LinkIcon,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ExportDialog } from "@/components/export/export-dialog";
import type { Conversation } from "@/types/database";

interface ConversationListProps {
  userId: string;
  conversations?: Conversation[];
  onDelete?: (id: string) => void;
  onPin?: (id: string) => void;
  onShare?: (id: string) => void;
}

export function ConversationList({
  userId,
  conversations = [],
  onDelete,
  onPin,
  onShare,
}: ConversationListProps) {
  const pathname = usePathname();

  if (conversations.length === 0) {
    return (
      <div className="px-2 py-8 text-center text-sm text-muted-foreground">
        No conversations yet
      </div>
    );
  }

  return (
    <div className="space-y-0.5 py-2">
      {conversations.map((conv) => {
        const isActive = pathname === `/chat/${conv.id}`;
        return (
          <div
            key={conv.id}
            className={`group flex items-center gap-2 rounded-md px-2 py-1.5 text-sm transition-colors hover:bg-sidebar-accent ${
              isActive
                ? "bg-sidebar-accent text-sidebar-accent-foreground"
                : "text-sidebar-foreground"
            }`}
          >
            <Link
              href={`/chat/${conv.id}`}
              className="flex min-w-0 flex-1 items-center gap-2"
            >
              <MessageSquare className="size-4 shrink-0" />
              <span className="truncate">{conv.title}</span>
            </Link>

            <div className="hidden shrink-0 items-center gap-0.5 group-hover:flex">
              {onPin && (
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    onPin(conv.id);
                  }}
                  className="rounded p-1 text-muted-foreground hover:text-foreground"
                  title={conv.is_pinned ? "Unpin" : "Pin"}
                >
                  <Pin
                    className={`size-3.5 ${
                      conv.is_pinned ? "fill-current" : ""
                    }`}
                  />
                </button>
              )}

              <DropdownMenu>
                <DropdownMenuTrigger render={<button
                    className="rounded p-1 text-muted-foreground hover:text-foreground"
                    onClick={(e) => e.preventDefault()}
                  />}>
                    <MoreVertical className="size-3.5" />
                  </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-40">
                  <ExportDialog
                    conversationId={conv.id}
                    conversationTitle={conv.title}
                  >
                    <DropdownMenuItem
                      onSelect={(e) => e.preventDefault()}
                      className="cursor-pointer"
                    >
                      <Download className="mr-2 size-3.5" />
                      Export
                    </DropdownMenuItem>
                  </ExportDialog>

                  {onPin && (
                    <DropdownMenuItem onClick={() => onPin(conv.id)}>
                      <Pin className="mr-2 size-3.5" />
                      {conv.is_pinned ? "Unpin" : "Pin"}
                    </DropdownMenuItem>
                  )}

                  {onShare && (
                    <DropdownMenuItem onClick={() => onShare(conv.id)}>
                      {conv.is_public ? (
                        <>
                          <LinkIcon className="mr-2 size-3.5" />
                          Copy Link
                        </>
                      ) : (
                        <>
                          <Share2 className="mr-2 size-3.5" />
                          Share
                        </>
                      )}
                    </DropdownMenuItem>
                  )}

                  {onDelete && (
                    <DropdownMenuItem
                      onClick={() => onDelete(conv.id)}
                      className="text-destructive focus:text-destructive"
                    >
                      <Trash2 className="mr-2 size-3.5" />
                      Delete
                    </DropdownMenuItem>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        );
      })}
    </div>
  );
}
