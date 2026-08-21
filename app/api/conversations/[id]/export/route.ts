import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();

  if (error || !user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const format = request.nextUrl.searchParams.get("format") || "markdown";

  // Fetch conversation
  const { data: conversation, error: convErr } = await supabase
    .from("conversations")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  if (convErr || !conversation) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  // Fetch messages
  const { data: messages } = await supabase
    .from("messages")
    .select("*")
    .eq("conversation_id", id)
    .order("created_at", { ascending: true });

  if (format === "json") {
    const json = JSON.stringify({ conversation, messages }, null, 2);
    return new NextResponse(json, {
      headers: {
        "Content-Type": "application/json",
        "Content-Disposition": `attachment; filename="${slugify(conversation.title)}.json"`,
      },
    });
  }

  // Default: Markdown
  let md = `# ${conversation.title}\n\n`;
  md += `*Exported: ${new Date().toISOString()}*\n\n---\n\n`;

  for (const msg of messages || []) {
    const role = msg.role === "user" ? "**You**" : "**Assistant**";
    const time = new Date(msg.created_at).toLocaleString();
    md += `### ${role} _${time}_\n\n`;
    md += `${msg.content}\n\n`;
    if (msg.model) {
      md += `> Model: ${msg.model}\n\n`;
    }
    md += `---\n\n`;
  }

  return new NextResponse(md, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Content-Disposition": `attachment; filename="${slugify(conversation.title)}.md"`,
    },
  });
}

function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 60);
}
