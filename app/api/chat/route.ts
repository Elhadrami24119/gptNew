import { NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { streamChat } from "@/lib/ai/ai-service";
import { resolveImageUrls } from "@/lib/storage";

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();

  if (error || !user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { conversationId, messages, model, reasoningLevel } = body;

  if (!conversationId || !messages?.length || !model) {
    return Response.json({ error: "Missing required fields" }, { status: 400 });
  }

  // Verify conversation ownership
  const { data: conversation } = await supabase
    .from("conversations")
    .select("id")
    .eq("id", conversationId)
    .eq("user_id", user.id)
    .single();

  if (!conversation) {
    return Response.json({ error: "Conversation not found" }, { status: 404 });
  }

  // Refresh any Supabase storage image URLs to ensure they are valid signed URLs
  const resolvedMessages = await Promise.all(
    messages.map(async (msg: { images?: string[]; [key: string]: unknown }) => {
      if (msg.images?.length) {
        return { ...msg, images: await resolveImageUrls(msg.images) };
      }
      return msg;
    })
  );

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      try {
        for await (const chunk of streamChat(resolvedMessages, {
          model,
          reasoningLevel,
        })) {
          if (chunk.done) {
            controller.enqueue(encoder.encode("data: [DONE]\n\n"));
          } else {
            controller.enqueue(
              encoder.encode(`data: ${JSON.stringify(chunk)}\n\n`)
            );
          }
        }
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Internal server error";
        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify({ error: message })}\n\n`)
        );
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
