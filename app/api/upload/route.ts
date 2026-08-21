import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB
const ALLOWED_TYPES = [
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/webp",
];

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();

  if (error || !user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const formData = await request.formData();
  const file = formData.get("file") as File | null;

  if (!file) {
    return NextResponse.json({ error: "No file provided" }, { status: 400 });
  }

  // Validate size
  if (file.size > MAX_FILE_SIZE) {
    return NextResponse.json(
      { error: "File too large. Maximum size is 10 MB." },
      { status: 400 }
    );
  }

  // Validate type
  if (!ALLOWED_TYPES.includes(file.type)) {
    return NextResponse.json(
      { error: "Invalid file type. Allowed: PNG, JPEG, WEBP." },
      { status: 400 }
    );
  }

  // Build storage path
  const timestamp = Date.now();
  const sanitized = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const storagePath = `${user.id}/${timestamp}_${sanitized}`;

  // Upload to Supabase Storage
  const { error: uploadError } = await supabase.storage
    .from("chat-files")
    .upload(storagePath, file, {
      contentType: file.type,
      upsert: false,
    });

  if (uploadError) {
    return NextResponse.json(
      { error: "Upload failed" },
      { status: 500 }
    );
  }

  // Get signed URL for immediate use
  const { data: urlData, error: urlError } = await supabase.storage
    .from("chat-files")
    .createSignedUrl(storagePath, 3600);

  if (urlError) {
    return NextResponse.json(
      { error: "Failed to get file URL" },
      { status: 500 }
    );
  }

  return NextResponse.json({
    url: urlData.signedUrl,
    path: storagePath,
    name: file.name,
    type: file.type,
    size: file.size,
  });
}
