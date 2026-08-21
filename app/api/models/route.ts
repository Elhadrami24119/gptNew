import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("ai_models")
    .select("*")
    .eq("is_enabled", true)
    .order("provider")
    .order("display_name");

  if (error) {
    // Fallback to hardcoded models if table is empty
    const { getEnabledModels } = await import("@/lib/ai/models");
    return NextResponse.json(getEnabledModels());
  }

  if (!data || data.length === 0) {
    const { getEnabledModels } = await import("@/lib/ai/models");
    return NextResponse.json(getEnabledModels());
  }

  return NextResponse.json(data);
}
