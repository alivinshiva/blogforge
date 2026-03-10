import { NextRequest } from "next/server";
import connectDB from "@/lib/db";
import Post from "@/lib/models/Post";
import { getAuthFromRequest, requireAuth } from "@/lib/auth";
import { updatePostSchema, validateAndParse } from "@/lib/validation";
import { generateUniqueSlug } from "@/lib/slug";
import { jsonResponse, errorResponse, applyRateLimit } from "@/lib/api-helpers";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(req: NextRequest, context: RouteContext) {
  const rateLimitError = applyRateLimit(req);
  if (rateLimitError) return rateLimitError;

  try {
    await connectDB();
    const { id } = await context.params;

    const post = await Post.findById(id).populate("author", "name avatar bio");
    if (!post) return errorResponse("Post not found", 404);

    // Check access
    const auth = await getAuthFromRequest(req);
    const isOwner = auth && post.author && post.author._id.toString() === auth.userId;

    if (post.status === "draft" && !isOwner) {
      return errorResponse("Post not found", 404);
    }

    // Increment views for published posts (non-owner)
    if (post.status === "published" && !isOwner) {
      await Post.findByIdAndUpdate(id, { $inc: { views: 1 } });
    }

    return jsonResponse({ post: post.toJSON() });
  } catch (error) {
    console.error("GET post error:", error);
    return errorResponse("Internal server error", 500);
  }
}

export async function PUT(req: NextRequest, context: RouteContext) {
  const rateLimitError = applyRateLimit(req);
  if (rateLimitError) return rateLimitError;

  try {
    const auth = await requireAuth(req);
    const { id } = await context.params;
    const body = await req.json();
    const validation = validateAndParse(updatePostSchema, body);
    if (!validation.success) return errorResponse(validation.error);

    await connectDB();

    const post = await Post.findById(id);
    if (!post) return errorResponse("Post not found", 404);
    if (post.author.toString() !== auth.userId) return errorResponse("Forbidden", 403);

    const updates: Record<string, unknown> = { ...validation.data };

    // Regenerate slug if title changed
    if (validation.data.title && validation.data.title !== post.title) {
      updates.slug = generateUniqueSlug(validation.data.title);
    }

    // Set publishedAt if transitioning to published
    if (validation.data.status === "published" && post.status === "draft") {
      updates.publishedAt = new Date();
    }

    const updated = await Post.findByIdAndUpdate(id, { $set: updates }, { new: true, runValidators: true }).populate("author", "name avatar");
    if (!updated) return errorResponse("Post not found", 404);

    return jsonResponse({ post: updated.toJSON() });
  } catch (error) {
    if ((error as Error).message === "Unauthorized") return errorResponse("Unauthorized", 401);
    console.error("Update post error:", error);
    return errorResponse("Internal server error", 500);
  }
}

export async function DELETE(req: NextRequest, context: RouteContext) {
  const rateLimitError = applyRateLimit(req);
  if (rateLimitError) return rateLimitError;

  try {
    const auth = await requireAuth(req);
    const { id } = await context.params;

    await connectDB();

    const post = await Post.findById(id);
    if (!post) return errorResponse("Post not found", 404);
    if (post.author.toString() !== auth.userId) return errorResponse("Forbidden", 403);

    await Post.findByIdAndDelete(id);
    return jsonResponse({ message: "Post deleted" });
  } catch (error) {
    if ((error as Error).message === "Unauthorized") return errorResponse("Unauthorized", 401);
    console.error("Delete post error:", error);
    return errorResponse("Internal server error", 500);
  }
}
