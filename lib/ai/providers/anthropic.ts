import Anthropic from "@anthropic-ai/sdk";
import type { AIProvider, AIMessage, AIOptions, AIChunk } from "../types";
import { getModelConfig } from "../models";

// Only these models support extended thinking
const THINKING_SUPPORTED = new Set([
  "claude-sonnet-4-20250514",
  "claude-opus-4-20250514",
]);

const thinkingBudgetMap: Record<string, number> = {
  standard: 2000,
  deep: 4000,
  maximum: 8000,
};

export class AnthropicProvider implements AIProvider {
  private client: Anthropic;

  constructor() {
    this.client = new Anthropic({
      apiKey: process.env.ANTHROPIC_API_KEY,
    });
  }

  async *chat(
    messages: AIMessage[],
    options: AIOptions
  ): AsyncIterable<AIChunk> {
    const systemMessage = messages.find((m) => m.role === "system");
    const chatMessages = messages
      .filter((m) => m.role !== "system")
      .map((msg) => {
        if (msg.images?.length) {
          return {
            role: msg.role as "user" | "assistant",
            content: [
              ...msg.images.map((url) => ({
                type: "image" as const,
                source: {
                  type: "url" as const,
                  url,
                },
              })),
              { type: "text" as const, text: msg.content },
            ],
          };
        }
        return {
          role: msg.role as "user" | "assistant",
          content: msg.content,
        };
      });

    const modelConfig = getModelConfig(options.model);
    const supportsThinking =
      modelConfig?.supportsReasoning &&
      THINKING_SUPPORTED.has(options.model);

    const budgetTokens =
      supportsThinking && options.reasoningLevel !== "fast"
        ? thinkingBudgetMap[options.reasoningLevel] ?? 2000
        : undefined;

    const stream = this.client.messages.stream({
      model: options.model,
      max_tokens: options.maxTokens ?? 4096,
      system: systemMessage?.content,
      messages: chatMessages,
      ...(budgetTokens
        ? { thinking: { type: "enabled", budget_tokens: budgetTokens } }
        : {}),
    });

    for await (const event of stream) {
      if (
        event.type === "content_block_delta" &&
        event.delta.type === "text_delta"
      ) {
        yield { content: event.delta.text, done: false };
      }
    }

    yield { content: "", done: true };
  }
}
