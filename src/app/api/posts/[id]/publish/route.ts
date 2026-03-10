import { NextRequest } from "next/server";
import connectDB from "@/lib/db";
import Post from "@/lib/models/Post";
import Platform from "@/lib/models/Platform";
import { requireAuth } from "@/lib/auth";
import { publishToAll } from "@/lib/services/publisher";
import { jsonResponse, errorResponse, applyRateLimit } from "@/lib/api-helpers";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(req: NextRequest, context: RouteContext) {
  const rateLimitError = applyRateLimit(req);
  if (rateLimitError) return rateLimitError;

  try {
    const auth = await requireAuth(req);
    const { id } = await context.params;

    await connectDB();

    const post = await Post.findById(id);
    if (!post) return errorResponse("Post not found", 404);
    if (post.author.toString() !== auth.userId) return errorResponse("Forbidden", 403);

    // Update post to published
    post.status = "published";
    if (!post.publishedAt) post.publishedAt = new Date();
    await post.save();

    // Get user's enabled platforms
    const platforms = await Platform.find({ user: auth.userId, enabled: true });

    if (platforms.length === 0) {
      return jsonResponse({
        post: post.toJSON(),
        publishResults: [],
        message: "Post published locally. No platforms configured for cross-posting.",
      });
    }

    // Publish to all platforms
    const results = await publishToAll(
      {
        title: post.title,
        content: post.content,
        htmlContent: post.htmlContent,
        tags: post.tags,
        excerpt: post.excerpt,
        coverImage: post.coverImage,
      },
      platforms.map((p) => ({
        platform: p.platform,
        apiKey: p.apiKey,
        baseUrl: p.baseUrl,
        username: p.username,
      }))
    );

    // Save publish results
    const successfulResults = results
      .filter((r) => r.success)
      .map((r) => ({
        platform: r.platform,
        url: r.url || "",
        publishedAt: new Date(),
      }));

    if (successfulResults.length > 0) {
      post.publishedPlatforms.push(...successfulResults);
      await post.save();
    }

    return jsonResponse({
      post: post.toJSON(),
      publishResults: results,
    });
  } catch (error) {
    if ((error as Error).message === "Unauthorized") return errorResponse("Unauthorized", 401);
    console.error("Publish error:", error);
    return errorResponse("Internal server error", 500);
  }
}
