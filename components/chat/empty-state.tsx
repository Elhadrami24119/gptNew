"use client";

import { Sparkles } from "lucide-react";

export function EmptyState() {
  return (
    <div className="flex flex-1 items-center justify-center">
      <div className="flex flex-col items-center gap-4 text-center">
        <div className="flex size-16 items-center justify-center rounded-2xl bg-muted">
          <Sparkles className="size-8 text-muted-foreground" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-foreground">
            How can I help you today?
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Start a conversation by typing a message below.
          </p>
        </div>
      </div>
    </div>
  );
}
