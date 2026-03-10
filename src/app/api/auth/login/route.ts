import { NextRequest } from "next/server";
import connectDB from "@/lib/db";
import User from "@/lib/models/User";
import { comparePassword, signToken, setAuthCookie } from "@/lib/auth";
import { loginSchema, validateAndParse } from "@/lib/validation";
import { jsonResponse, errorResponse, applyRateLimit, getClientIp } from "@/lib/api-helpers";
import { rateLimitAuth } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  const rateLimitError = applyRateLimit(req);
  if (rateLimitError) return rateLimitError;

  const authLimit = rateLimitAuth(getClientIp(req));
  if (!authLimit.allowed) return errorResponse("Too many login attempts. Please try again later.", 429);

  try {
    const body = await req.json();
    const validation = validateAndParse(loginSchema, body);
    if (!validation.success) return errorResponse(validation.error);

    await connectDB();

    const user = await User.findOne({ email: validation.data.email.toLowerCase() }).select("+password");
    if (!user) return errorResponse("Invalid email or password", 401);

    const isValid = await comparePassword(validation.data.password, user.password);
    if (!isValid) return errorResponse("Invalid email or password", 401);

    const token = signToken({ userId: user._id.toString(), email: user.email });
    await setAuthCookie(token);

    return jsonResponse({ user: user.toJSON(), token });
  } catch (error) {
    console.error("Login error:", error);
    return errorResponse("Internal server error", 500);
  }
}
