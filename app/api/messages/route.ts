import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();

  if (error || !user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const conversationId = searchParams.get("conversation_id");

  if (!conversationId) {
    return NextResponse.json({ error: "conversation_id required" }, { status: 400 });
  }

  const { data, error: dbError } = await supabase
    .from("messages")
    .select("*")
    .eq("conversation_id", conversationId)
    .eq("user_id", user.id)
    .order("created_at", { ascending: true });

  if (dbError) {
    return NextResponse.json({ error: "Failed to fetch messages" }, { status: 500 });
  }

  return NextResponse.json(data);
}

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();

  if (error || !user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();

  if (!body.conversation_id || !body.role || !body.content) {
    return NextResponse.json(
      { error: "conversation_id, role, and content are required" },
      { status: 400 }
    );
  }

  // Verify conversation belongs to this user
  const { data: conv } = await supabase
    .from("conversations")
    .select("id")
    .eq("id", body.conversation_id)
    .eq("user_id", user.id)
    .single();

  if (!conv) {
    return NextResponse.json({ error: "Conversation not found" }, { status: 404 });
  }

  const { data, error: dbError } = await supabase
    .from("messages")
    .insert({
      conversation_id: body.conversation_id,
      user_id: user.id,
      role: body.role,
      content: body.content,
      model: body.model ?? null,
    })
    .select()
    .single();

  if (dbError) {
    return NextResponse.json({ error: "Failed to save message" }, { status: 500 });
  }

  // Touch conversation updated_at for sidebar ordering
  await supabase
    .from("conversations")
    .update({ updated_at: new Date().toISOString() })
    .eq("id", body.conversation_id);

  return NextResponse.json(data, { status: 201 });
}
