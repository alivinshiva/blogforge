import { NextRequest } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { requireAuth } from "@/lib/auth";
import { jsonResponse, errorResponse, applyRateLimit } from "@/lib/api-helpers";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/gif", "image/webp"];
const MAX_SIZE = 5 * 1024 * 1024; // 5MB
const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads");

export async function POST(req: NextRequest) {
  const rateLimitError = applyRateLimit(req);
  if (rateLimitError) return rateLimitError;

  try {
    await requireAuth(req);

    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) return errorResponse("No file provided", 400);
    if (!ALLOWED_TYPES.includes(file.type)) {
      return errorResponse("Invalid file type. Allowed: jpg, png, gif, webp", 400);
    }
    if (file.size > MAX_SIZE) {
      return errorResponse("File too large. Maximum size is 5MB", 400);
    }

    // Ensure upload directory exists
    await mkdir(UPLOAD_DIR, { recursive: true });

    // Generate unique filename
    const ext = file.name.split(".").pop() || "png";
    const filename = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}.${ext}`;
    const filepath = path.join(UPLOAD_DIR, filename);

    // Write file
    const buffer = Buffer.from(await file.arrayBuffer());
    await writeFile(filepath, buffer);

    const url = `/uploads/${filename}`;
    return jsonResponse({ url, filename });
  } catch (error) {
    if ((error as Error).message === "Unauthorized") return errorResponse("Unauthorized", 401);
    console.error("Upload error:", error);
    return errorResponse("Internal server error", 500);
  }
}
