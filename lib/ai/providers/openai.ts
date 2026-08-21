import OpenAI from "openai";
import type { AIProvider, AIMessage, AIOptions, AIChunk } from "../types";

export class OpenAIProvider implements AIProvider {
  private client: OpenAI;

  constructor() {
    this.client = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });
  }

  async *chat(
    messages: AIMessage[],
    options: AIOptions
  ): AsyncIterable<AIChunk> {
    const apiMessages: OpenAI.Chat.ChatCompletionMessageParam[] = messages.map(
      (msg) => {
        if (msg.images?.length) {
          return {
            role: msg.role as "user",
            content: [
              ...msg.images.map((url) => ({
                type: "image_url" as const,
                image_url: { url },
              })),
              { type: "text" as const, text: msg.content },
            ],
          };
        }
        return {
          role: msg.role as "user" | "assistant" | "system",
          content: msg.content,
        };
      }
    );

    const stream = await this.client.chat.completions.create({
      model: options.model,
      messages: apiMessages,
      stream: true,
      temperature: options.temperature ?? 0.7,
      max_tokens: options.maxTokens ?? 4096,
    });

    for await (const chunk of stream) {
      const delta = chunk.choices[0]?.delta?.content;
      if (delta) {
        yield { content: delta, done: false };
      }
    }

    yield { content: "", done: true };
  }
}
