"use client";

import { useState } from "react";
import { Mic, Square, Loader2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useVoiceRecorder } from "@/hooks/use-voice-recorder";

interface VoiceInputProps {
  onTranscription: (text: string) => void;
  disabled?: boolean;
}

export function VoiceInput({ onTranscription, disabled }: VoiceInputProps) {
  const {
    isRecording,
    isTranscribing,
    error,
    duration,
    startRecording,
    stopRecording,
    cancelRecording,
  } = useVoiceRecorder({ onTranscription });

  function formatDuration(seconds: number) {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  }

  if (isTranscribing) {
    return (
      <Button variant="ghost" size="icon-xs" disabled>
        <Loader2 className="size-4 animate-spin" />
      </Button>
    );
  }

  if (isRecording) {
    return (
      <div className="flex items-center gap-1">
        <span className="text-xs text-destructive font-mono">
          {formatDuration(duration)}
        </span>
        <Button
          variant="ghost"
          size="icon-xs"
          onClick={stopRecording}
          aria-label="Stop recording"
        >
          <Square className="size-3.5" fill="currentColor" />
        </Button>
        <Button
          variant="ghost"
          size="icon-xs"
          onClick={cancelRecording}
          aria-label="Cancel recording"
        >
          <X className="size-3.5" />
        </Button>
      </div>
    );
  }

  return (
    <div className="relative">
      <Button
        variant="ghost"
        size="icon-xs"
        disabled={disabled}
        onClick={startRecording}
        aria-label="Voice input"
      >
        <Mic className="size-4" />
      </Button>
      {error && (
        <p className="absolute bottom-full mb-1 text-xs text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
