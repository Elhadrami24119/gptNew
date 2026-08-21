"use client";

import { useState, useCallback, useRef } from "react";
import { X, ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

interface UploadedFile {
  url: string;
  path: string;
  name: string;
  type: string;
  size: number;
}

interface FileUploadProps {
  onUpload: (file: UploadedFile) => void;
  disabled?: boolean;
}

const ALLOWED_TYPES = ["image/png", "image/jpeg", "image/jpg", "image/webp"];
const MAX_SIZE = 10 * 1024 * 1024;

export function useFileUpload({ onUpload, disabled }: FileUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(
    async (file: File) => {
      setError(null);

      if (!ALLOWED_TYPES.includes(file.type)) {
        setError("Only PNG, JPEG, and WEBP images are allowed.");
        return;
      }

      if (file.size > MAX_SIZE) {
        setError("File is too large. Maximum size is 10 MB.");
        return;
      }

      setUploading(true);

      try {
        const formData = new FormData();
        formData.append("file", file);

        const res = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });

        if (!res.ok) {
          const data = await res.json();
          throw new Error(data.error || "Upload failed");
        }

        const data = await res.json();
        onUpload(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Upload failed");
      } finally {
        setUploading(false);
      }
    },
    [onUpload]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      if (disabled || uploading) return;

      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [disabled, uploading, handleFile]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
  }, []);

  const handlePaste = useCallback(
    (e: React.ClipboardEvent) => {
      if (disabled || uploading) return;

      const items = e.clipboardData.items;
      for (const item of items) {
        if (item.type.startsWith("image/")) {
          const file = item.getAsFile();
          if (file) {
            handleFile(file);
            break;
          }
        }
      }
    },
    [disabled, uploading, handleFile]
  );

  return {
    handleDrop,
    handleDragOver,
    handlePaste,
    error,
    uploading,
    trigger: (
      <>
        <input
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg,image/jpg,image/webp"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFile(file);
            e.target.value = "";
          }}
        />
        <Button
          variant="ghost"
          size="icon-xs"
          disabled={disabled || uploading}
          onClick={() => inputRef.current?.click()}
          aria-label="Attach image"
        >
          <ImageIcon className="size-4" />
        </Button>
      </>
    ),
  };
}

export function ImagePreview({
  files,
  onRemove,
}: {
  files: UploadedFile[];
  onRemove: (index: number) => void;
}) {
  if (files.length === 0) return null;

  return (
    <div className="flex gap-2 px-3 pb-2">
      {files.map((file, i) => (
        <div
          key={file.path}
          className="group relative size-16 overflow-hidden rounded-lg border border-border"
        >
          <img
            src={file.url}
            alt={file.name}
            className="size-full object-cover"
          />
          <button
            onClick={() => onRemove(i)}
            className="absolute right-0.5 top-0.5 rounded-full bg-background/80 p-0.5 opacity-0 transition-opacity group-hover:opacity-100"
            aria-label={`Remove ${file.name}`}
          >
            <X className="size-3" />
          </button>
        </div>
      ))}
    </div>
  );
}

export type { UploadedFile };
