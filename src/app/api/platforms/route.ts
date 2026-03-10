import { NextRequest } from "next/server";
import connectDB from "@/lib/db";
import Platform from "@/lib/models/Platform";
import { requireAuth } from "@/lib/auth";
import { platformSchema, validateAndParse } from "@/lib/validation";
import { encrypt } from "@/lib/encryption";
import { jsonResponse, errorResponse, applyRateLimit } from "@/lib/api-helpers";

export async function GET(req: NextRequest) {
  const rateLimitError = applyRateLimit(req);
  if (rateLimitError) return rateLimitError;

  try {
    const auth = await requireAuth(req);
    await connectDB();

    const platforms = await Platform.find({ user: auth.userId });

    // Return all platform types, filling in missing ones with defaults
    const allTypes = ["medium", "devto", "hashnode", "wordpress", "twitter", "linkedin"] as const;
    const platformMap = new Map(platforms.map((p) => [p.platform, p]));

    const result = allTypes.map((type) => {
      const existing = platformMap.get(type);
      if (existing) return existing.toJSON();
      return {
        id: type,
        platform: type,
        apiKey: "",
        hasApiKey: false,
        baseUrl: "",
        username: "",
        enabled: false,
      };
    });

    return jsonResponse({ platforms: result });
  } catch {
    return errorResponse("Unauthorized", 401);
  }
}

export async function POST(req: NextRequest) {
  const rateLimitError = applyRateLimit(req);
  if (rateLimitError) return rateLimitError;

  try {
    const auth = await requireAuth(req);
    const body = await req.json();
    const validation = validateAndParse(platformSchema, body);
    if (!validation.success) return errorResponse(validation.error);

    await connectDB();

    const { platform, apiKey, baseUrl, username, enabled } = validation.data;

    // Encrypt API key if provided
    const encryptedApiKey = apiKey ? encrypt(apiKey) : "";

    const updated = await Platform.findOneAndUpdate(
      { user: auth.userId, platform },
      {
        $set: {
          apiKey: encryptedApiKey,
          baseUrl,
          username,
          enabled,
        },
        $setOnInsert: {
          user: auth.userId,
          platform,
        },
      },
      { upsert: true, new: true, runValidators: true }
    );

    return jsonResponse({ platform: updated.toJSON() });
  } catch (error) {
    if ((error as Error).message === "Unauthorized") return errorResponse("Unauthorized", 401);
    console.error("Platform update error:", error);
    return errorResponse("Internal server error", 500);
  }
}
