import { NextRequest } from "next/server";
import connectDB from "@/lib/db";
import User from "@/lib/models/User";
import { requireAuth, removeAuthCookie } from "@/lib/auth";
import { updateProfileSchema, validateAndParse } from "@/lib/validation";
import { jsonResponse, errorResponse, applyRateLimit } from "@/lib/api-helpers";

export async function GET(req: NextRequest) {
  const rateLimitError = applyRateLimit(req);
  if (rateLimitError) return rateLimitError;

  try {
    const auth = await requireAuth(req);
    await connectDB();

    const user = await User.findById(auth.userId);
    if (!user) {
      await removeAuthCookie();
      return errorResponse("User not found", 404);
    }

    return jsonResponse({ user: user.toJSON() });
  } catch {
    return errorResponse("Unauthorized", 401);
  }
}

export async function PUT(req: NextRequest) {
  const rateLimitError = applyRateLimit(req);
  if (rateLimitError) return rateLimitError;

  try {
    const auth = await requireAuth(req);
    const body = await req.json();
    const validation = validateAndParse(updateProfileSchema, body);
    if (!validation.success) return errorResponse(validation.error);

    await connectDB();

    const user = await User.findByIdAndUpdate(
      auth.userId,
      { $set: validation.data },
      { new: true, runValidators: true }
    );

    if (!user) return errorResponse("User not found", 404);

    return jsonResponse({ user: user.toJSON() });
  } catch {
    return errorResponse("Unauthorized", 401);
  }
}
