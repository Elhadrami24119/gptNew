import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function PATCH(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();

  if (error || !user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();

  const updates: Record<string, unknown> = {};
  if (body.theme !== undefined) updates.theme = body.theme;
  if (body.default_model !== undefined) updates.default_model = body.default_model;
  if (body.default_reasoning_level !== undefined) updates.default_reasoning_level = body.default_reasoning_level;

  const { error: dbError } = await supabase
    .from("user_settings")
    .update(updates)
    .eq("user_id", user.id);

  if (dbError) {
    return NextResponse.json({ error: "Failed to update" }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
