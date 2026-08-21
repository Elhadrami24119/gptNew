import type { ReasoningLevel } from "@/types/database";

export interface AIMessage {
  role: "user" | "assistant" | "system";
  content: string;
  images?: string[];
}

export interface AIOptions {
  model: string;
  provider: string;
  reasoningLevel: ReasoningLevel;
  temperature?: number;
  maxTokens?: number;
}

export interface AIChunk {
  content: string;
  done: boolean;
}

export interface AIResponse {
  content: string;
  model: string;
  usage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
}

export interface AIProvider {
  chat(
    messages: AIMessage[],
    options: AIOptions
  ): AsyncIterable<AIChunk>;
}

export type AIProviderName = "openai" | "anthropic" | "google";
