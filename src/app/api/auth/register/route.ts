import { NextRequest } from "next/server";
import connectDB from "@/lib/db";
import User from "@/lib/models/User";
import { hashPassword, signToken, setAuthCookie } from "@/lib/auth";
import { registerSchema, validateAndParse } from "@/lib/validation";
import { jsonResponse, errorResponse, applyRateLimit } from "@/lib/api-helpers";
import { rateLimitAuth } from "@/lib/rate-limit";
import { getClientIp } from "@/lib/api-helpers";

export async function POST(req: NextRequest) {
  const rateLimitError = applyRateLimit(req);
  if (rateLimitError) return rateLimitError;

  const authLimit = rateLimitAuth(getClientIp(req));
  if (!authLimit.allowed) return errorResponse("Too many registration attempts. Please try again later.", 429);

  try {
    const body = await req.json();
    const validation = validateAndParse(registerSchema, body);
    if (!validation.success) return errorResponse(validation.error);

    await connectDB();

    const existing = await User.findOne({ email: validation.data.email.toLowerCase() });
    if (existing) return errorResponse("Email already registered", 409);

    const hashedPassword = await hashPassword(validation.data.password);
    const user = await User.create({
      name: validation.data.name,
      email: validation.data.email.toLowerCase(),
      password: hashedPassword,
    });

    const token = signToken({ userId: user._id.toString(), email: user.email });
    await setAuthCookie(token);

    return jsonResponse({ user: user.toJSON(), token }, 201);
  } catch (error) {
    console.error("Register error:", error);
    return errorResponse("Internal server error", 500);
  }
}
