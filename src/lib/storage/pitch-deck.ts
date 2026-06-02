import { createClient } from "@supabase/supabase-js";
import { env } from "@/lib/env";

const maxPdfBytes = 10 * 1024 * 1024;

export function validatePitchDeck(file: File) {
  if (file.type !== "application/pdf") {
    return "Загрузите PDF файл";
  }

  if (file.size > maxPdfBytes) {
    return "Pitch deck должен быть меньше 10MB";
  }

  return null;
}

export async function uploadPitchDeck(file: File, path: string) {
  if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error("Supabase Storage is not configured");
  }

  const client = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY);
  const bucket = env.SUPABASE_STARTUP_BUCKET ?? "pitch-decks";
  const { data, error } = await client.storage.from(bucket).upload(path, file, {
    cacheControl: "3600",
    contentType: "application/pdf",
    upsert: false,
  });

  if (error) {
    throw error;
  }

  const publicUrl = client.storage.from(bucket).getPublicUrl(data.path).data.publicUrl;
  return publicUrl;
}
