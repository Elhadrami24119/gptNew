"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { FileText, FileJson } from "lucide-react";

interface ExportDialogProps {
  conversationId: string;
  conversationTitle: string;
  children: React.ReactNode;
}

export function ExportDialog({
  conversationId,
  conversationTitle,
  children,
}: ExportDialogProps) {
  const [open, setOpen] = useState(false);
  const [downloading, setDownloading] = useState(false);

  async function handleExport(format: "markdown" | "json") {
    setDownloading(true);
    try {
      const res = await fetch(
        `/api/conversations/${conversationId}/export?format=${format}`
      );
      if (!res.ok) throw new Error("Export failed");

      const blob = await res.blob();
      const ext = format === "json" ? "json" : "md";
      const filename = `${conversationTitle
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .slice(0, 60)}.${ext}`;

      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(url);
      setOpen(false);
    } catch {
      console.error("Export failed");
    } finally {
      setDownloading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<div />}>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Export Conversation</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-3 pt-2">
          <Button
            variant="outline"
            className="justify-start gap-3"
            onClick={() => handleExport("markdown")}
            disabled={downloading}
          >
            <FileText className="size-4" />
            Export as Markdown (.md)
          </Button>
          <Button
            variant="outline"
            className="justify-start gap-3"
            onClick={() => handleExport("json")}
            disabled={downloading}
          >
            <FileJson className="size-4" />
            Export as JSON (.json)
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
