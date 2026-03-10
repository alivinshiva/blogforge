import { NextRequest } from "next/server";
import connectDB from "@/lib/db";
import Platform from "@/lib/models/Platform";
import { requireAuth } from "@/lib/auth";
import { jsonResponse, errorResponse, applyRateLimit } from "@/lib/api-helpers";

type RouteContext = { params: Promise<{ id: string }> };

export async function DELETE(req: NextRequest, context: RouteContext) {
  const rateLimitError = applyRateLimit(req);
  if (rateLimitError) return rateLimitError;

  try {
    const auth = await requireAuth(req);
    const { id } = await context.params;

    await connectDB();

    const platform = await Platform.findById(id);
    if (!platform) return errorResponse("Platform not found", 404);
    if (platform.user.toString() !== auth.userId) return errorResponse("Forbidden", 403);

    await Platform.findByIdAndDelete(id);
    return jsonResponse({ message: "Platform removed" });
  } catch (error) {
    if ((error as Error).message === "Unauthorized") return errorResponse("Unauthorized", 401);
    console.error("Delete platform error:", error);
    return errorResponse("Internal server error", 500);
  }
}
