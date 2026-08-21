import type { AIProvider, AIMessage, AIOptions, AIChunk } from "./types";
import { OpenAIProvider } from "./providers/openai";
import { AnthropicProvider } from "./providers/anthropic";
import { GoogleProvider } from "./providers/google";
import { getProviderForModel, getModelConfig } from "./models";

const providers: Record<string, AIProvider> = {};

function getProvider(providerName: string): AIProvider {
  if (!providers[providerName]) {
    switch (providerName) {
      case "openai":
        providers[providerName] = new OpenAIProvider();
        break;
      case "anthropic":
        providers[providerName] = new AnthropicProvider();
        break;
      case "google":
        providers[providerName] = new GoogleProvider();
        break;
      default:
        throw new Error(`Unknown provider: ${providerName}`);
    }
  }
  return providers[providerName];
}

export async function* streamChat(
  messages: AIMessage[],
  options: { model: string; reasoningLevel?: string }
): AsyncIterable<AIChunk> {
  const providerName = getProviderForModel(options.model);
  const modelConfig = getModelConfig(options.model);

  if (!modelConfig) {
    throw new Error(`Unknown model: ${options.model}`);
  }

  const provider = getProvider(providerName);

  const validReasoningLevels = new Set(["fast", "standard", "deep", "maximum"]);
  const envDefault = process.env.APP_DEFAULT_REASONING_LEVEL;
  const defaultLevel: AIOptions["reasoningLevel"] =
    envDefault && validReasoningLevels.has(envDefault)
      ? (envDefault as AIOptions["reasoningLevel"])
      : "standard";

  const aiOptions: AIOptions = {
    model: options.model,
    provider: providerName,
    reasoningLevel: (options.reasoningLevel as AIOptions["reasoningLevel"]) ?? defaultLevel,
  };

  yield* provider.chat(messages, aiOptions);
}
