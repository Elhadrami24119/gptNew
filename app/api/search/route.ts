import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

function escapeLike(str: string): string {
  return str.replace(/[%_]/g, "\\$&");
}

export async function GET(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();

  if (error || !user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const q = request.nextUrl.searchParams.get("q")?.trim();
  if (!q || q.length < 1) {
    return NextResponse.json({ conversations: [], messages: [] });
  }

  const escaped = escapeLike(q);

  // Search conversations by title
  const { data: conversations } = await supabase
    .from("conversations")
    .select("id, title, model, updated_at")
    .eq("user_id", user.id)
    .ilike("title", `%${escaped}%`)
    .order("updated_at", { ascending: false })
    .limit(10);

  // Search messages by content
  const { data: messages } = await supabase
    .from("messages")
    .select("id, conversation_id, content, role, created_at")
    .eq("user_id", user.id)
    .ilike("content", `%${escaped}%`)
    .order("created_at", { ascending: false })
    .limit(10);

  return NextResponse.json({
    conversations: conversations || [],
    messages: messages || [],
  });
}
