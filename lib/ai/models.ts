import type { AIProviderName } from "./types";

export interface AIModelConfig {
  id: string;
  name: string;
  provider: AIProviderName;
  description: string;
  supportsVision: boolean;
  supportsReasoning: boolean;
  supportsStreaming: boolean;
}

export const AI_MODELS: AIModelConfig[] = [
  {
    id: "gpt-4o",
    name: "GPT-4o",
    provider: "openai",
    description: "Fast, versatile model with vision",
    supportsVision: true,
    supportsReasoning: false,
    supportsStreaming: true,
  },
  {
    id: "gpt-4o-mini",
    name: "GPT-4o Mini",
    provider: "openai",
    description: "Fast and cost-effective",
    supportsVision: true,
    supportsReasoning: false,
    supportsStreaming: true,
  },
  {
    id: "claude-sonnet-4-20250514",
    name: "Claude Sonnet 4",
    provider: "anthropic",
    description: "Smart and balanced",
    supportsVision: true,
    supportsReasoning: true,
    supportsStreaming: true,
  },
  {
    id: "claude-3-5-haiku-20241022",
    name: "Claude 3.5 Haiku",
    provider: "anthropic",
    description: "Fastest Claude model",
    supportsVision: true,
    supportsReasoning: false,
    supportsStreaming: true,
  },
  {
    id: "gemini-2.0-flash",
    name: "Gemini 2.0 Flash",
    provider: "google",
    description: "Fast with strong reasoning",
    supportsVision: true,
    supportsReasoning: true,
    supportsStreaming: true,
  },
  {
    id: "gemini-2.5-flash",
    name: "Gemini 2.5 Flash",
    provider: "google",
    description: "Enhanced reasoning capabilities",
    supportsVision: true,
    supportsReasoning: true,
    supportsStreaming: true,
  },
];

export const DEFAULT_MODEL = "gpt-4o";

export function getModelConfig(modelId: string): AIModelConfig | undefined {
  return AI_MODELS.find((m) => m.id === modelId);
}

export function getProviderForModel(modelId: string): AIProviderName {
  const model = getModelConfig(modelId);
  return model?.provider ?? "openai";
}

export function supportsVision(modelId: string): boolean {
  return getModelConfig(modelId)?.supportsVision ?? false;
}

export function getEnabledModels() {
  return AI_MODELS;
}
