import { NextRequest } from "next/server";
import { removeAuthCookie } from "@/lib/auth";
import { jsonResponse, applyRateLimit } from "@/lib/api-helpers";

export async function POST(req: NextRequest) {
  const rateLimitError = applyRateLimit(req);
  if (rateLimitError) return rateLimitError;

  await removeAuthCookie();
  return jsonResponse({ message: "Logged out" });
}
