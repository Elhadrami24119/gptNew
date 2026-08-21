import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params;

  const supabase = await createClient();

  // Find conversation by share token (no auth required)
  const { data: conversation, error: convErr } = await supabase
    .from("conversations")
    .select("id, title, model, created_at")
    .eq("share_token", token)
    .eq("is_public", true)
    .single();

  if (convErr || !conversation) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  // Fetch messages
  const { data: messages } = await supabase
    .from("messages")
    .select("role, content, model, created_at")
    .eq("conversation_id", conversation.id)
    .order("created_at", { ascending: true });

  return NextResponse.json({
    conversation,
    messages: messages || [],
  });
}
