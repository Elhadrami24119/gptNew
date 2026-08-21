"use client";

import { useState, useRef, useEffect } from "react";
import { Send, Square } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  useFileUpload,
  ImagePreview,
  type UploadedFile,
} from "@/components/file-upload/file-upload";
import { VoiceInput } from "@/components/voice-input/voice-input";

interface ChatInputProps {
  onSend: (message: string, images?: UploadedFile[]) => void;
  onStop?: () => void;
  disabled?: boolean;
  isStreaming?: boolean;
}

export function ChatInput({
  onSend,
  onStop,
  disabled,
  isStreaming,
}: ChatInputProps) {
  const [value, setValue] = useState("");
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const fileUpload = useFileUpload({
    onUpload: (file) => setFiles((prev) => [...prev, file]),
    disabled,
  });

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
    }
  }, [value]);

  function handleSubmit() {
    const trimmed = value.trim();
    if ((!trimmed && files.length === 0) || disabled) return;
    onSend(trimmed, files.length > 0 ? files : undefined);
    setValue("");
    setFiles([]);
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  }

  function handleRemoveFile(index: number) {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  }

  return (
    <div
      className="border-t border-border bg-background p-3"
      onDrop={fileUpload.handleDrop}
      onDragOver={fileUpload.handleDragOver}
      onPaste={fileUpload.handlePaste}
    >
      <div className="mx-auto max-w-3xl">
        {/* Image previews */}
        <ImagePreview files={files} onRemove={handleRemoveFile} />

        {fileUpload.error && (
          <div className="mb-2 px-1 text-xs text-destructive">
            {fileUpload.error}
          </div>
        )}

        <div className="relative flex items-end gap-2 rounded-xl border border-border bg-background shadow-sm focus-within:border-ring">
          <div className="flex items-center gap-1 pl-3 pb-2.5">
            {fileUpload.trigger}
            <VoiceInput
              onTranscription={(text) => {
                setValue((prev) => (prev ? prev + " " + text : text));
              }}
              disabled={disabled}
            />
          </div>

          <Textarea
            ref={textareaRef}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Message..."
            disabled={disabled}
            rows={1}
            className="min-h-0 flex-1 resize-none border-0 bg-transparent py-2.5 text-sm shadow-none focus-visible:ring-0 focus-visible:ring-offset-0"
          />

          <div className="flex items-center gap-1 pr-2.5 pb-2.5">
            {isStreaming ? (
              <Button
                variant="destructive"
                size="icon-sm"
                onClick={onStop}
                aria-label="Stop generating"
              >
                <Square className="size-3.5" fill="currentColor" />
              </Button>
            ) : (
              <Button
                variant="default"
                size="icon-sm"
                onClick={handleSubmit}
                disabled={(!value.trim() && files.length === 0) || disabled}
                aria-label="Send message"
              >
                <Send className="size-3.5" />
              </Button>
            )}
          </div>
        </div>

        <p className="mt-2 text-center text-xs text-muted-foreground">
          AI can make mistakes. Check important info.
        </p>
      </div>
    </div>
  );
}
