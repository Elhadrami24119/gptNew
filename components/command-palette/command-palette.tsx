"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { MessageSquare, FileText } from "lucide-react";
import {
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
} from "@/components/ui/command";

interface SearchResult {
  conversations: {
    id: string;
    title: string;
    model: string;
    updated_at: string;
  }[];
  messages: {
    id: string;
    conversation_id: string;
    content: string;
    role: string;
    created_at: string;
  }[];
}

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult>({
    conversations: [],
    messages: [],
  });
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  // Global Cmd+K listener
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  // Debounced search
  const search = useCallback(async (q: string) => {
    if (!q.trim()) {
      setResults({ conversations: [], messages: [] });
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`);
      if (res.ok) {
        const data = await res.json();
        setResults(data);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => search(query), 250);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query, search]);

  function navigateToConversation(id: string) {
    setOpen(false);
    setQuery("");
    router.push(`/chat/${id}`);
  }

  function handleNewChat() {
    setOpen(false);
    setQuery("");
    router.push("/chat");
  }

  const hasResults =
    results.conversations.length > 0 || results.messages.length > 0;

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <CommandInput
        placeholder="Search conversations and messages..."
        value={query}
        onValueChange={setQuery}
      />
      <CommandList>
        {!query && (
          <CommandEmpty>Type to search or start a new conversation.</CommandEmpty>
        )}
        {query && !loading && !hasResults && (
          <CommandEmpty>No results found.</CommandEmpty>
        )}

        {results.conversations.length > 0 && (
          <CommandGroup heading="Conversations">
            {results.conversations.map((conv) => (
              <CommandItem
                key={conv.id}
                onSelect={() => navigateToConversation(conv.id)}
              >
                <MessageSquare className="size-4 shrink-0 text-muted-foreground" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm">{conv.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {conv.model}
                  </p>
                </div>
              </CommandItem>
            ))}
          </CommandGroup>
        )}

        {results.messages.length > 0 && (
          <CommandGroup heading="Messages">
            {results.messages.map((msg) => (
              <CommandItem
                key={msg.id}
                onSelect={() => navigateToConversation(msg.conversation_id)}
              >
                <FileText className="size-4 shrink-0 text-muted-foreground" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm">
                    {msg.content.slice(0, 100)}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {msg.role === "user" ? "You" : "Assistant"} •{" "}
                    {new Date(msg.created_at).toLocaleDateString()}
                  </p>
                </div>
              </CommandItem>
            ))}
          </CommandGroup>
        )}

        {!query && (
          <CommandGroup heading="Actions">
            <CommandItem onSelect={handleNewChat}>
              <MessageSquare className="size-4 shrink-0 text-muted-foreground" />
              <span>New conversation</span>
            </CommandItem>
          </CommandGroup>
        )}
      </CommandList>
    </CommandDialog>
  );
}
