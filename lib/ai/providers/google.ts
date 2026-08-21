import { GoogleGenerativeAI } from "@google/generative-ai";
import type { AIProvider, AIMessage, AIOptions, AIChunk } from "../types";

export class GoogleProvider implements AIProvider {
  private genAI: GoogleGenerativeAI;

  constructor() {
    const apiKey = process.env.GOOGLE_AI_API_KEY;
    if (!apiKey) {
      throw new Error("GOOGLE_AI_API_KEY is not configured");
    }
    this.genAI = new GoogleGenerativeAI(apiKey);
  }

  async *chat(
    messages: AIMessage[],
    options: AIOptions
  ): AsyncIterable<AIChunk> {
    const systemMessage = messages.find((m) => m.role === "system");

    const contents = await Promise.all(
      messages
        .filter((m) => m.role !== "system")
        .map(async (msg) => {
          const parts: Array<
            | { text: string }
            | { inlineData: { mimeType: string; data: string } }
          > = [];

          if (msg.images?.length) {
            for (const url of msg.images) {
              try {
                const response = await fetch(url);
                const blob = await response.blob();
                const buffer = await blob.arrayBuffer();
                const base64 = Buffer.from(buffer).toString("base64");
                const mimeType = blob.type || "image/png";
                parts.push({ inlineData: { mimeType, data: base64 } });
              } catch {
                parts.push({ text: `[Image could not be loaded: ${url}]` });
              }
            }
          }

          parts.push({ text: msg.content });

          return {
            role:
              msg.role === "assistant" ? ("model" as const) : ("user" as const),
            parts,
          };
        })
    );

    const model = this.genAI.getGenerativeModel({
      model: options.model,
      systemInstruction: systemMessage?.content,
      generationConfig: {
        temperature: options.temperature ?? 0.7,
        maxOutputTokens: options.maxTokens ?? 4096,
      },
    });

    const stream = await model.generateContentStream({ contents });

    for await (const result of stream.stream) {
      const text = result.text();
      if (text) {
        yield { content: text, done: false };
      }
    }

    yield { content: "", done: true };
  }
}
