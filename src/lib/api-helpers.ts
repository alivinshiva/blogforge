import { NextResponse, NextRequest } from "next/server";
import { rateLimitByIp } from "./rate-limit";

export function jsonResponse(data: unknown, status = 200) {
  return NextResponse.json(data, { status });
}

export function errorResponse(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

export function getClientIp(req: NextRequest): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown";
}

export function applyRateLimit(req: NextRequest) {
  const ip = getClientIp(req);
  const result = rateLimitByIp(ip);
  if (!result.allowed) {
    return errorResponse("Too many requests. Please try again later.", 429);
  }
  return null;
}
