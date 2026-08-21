import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { randomBytes } from "crypto";

export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();

  if (error || !user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  // Generate a share token
  const token = randomBytes(16).toString("base64url");

  const { data, error: dbError } = await supabase
    .from("conversations")
    .update({ is_public: true, share_token: token })
    .eq("id", id)
    .eq("user_id", user.id)
    .select("share_token")
    .single();

  if (dbError || !data) {
    return NextResponse.json({ error: "Failed to share" }, { status: 500 });
  }

  return NextResponse.json({ share_token: data.share_token });
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();

  if (error || !user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  const { error: dbError } = await supabase
    .from("conversations")
    .update({ is_public: false, share_token: null })
    .eq("id", id)
    .eq("user_id", user.id);

  if (dbError) {
    return NextResponse.json({ error: "Failed to unshare" }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
