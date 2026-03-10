import { NextRequest } from "next/server";
import connectDB from "@/lib/db";
import Post from "@/lib/models/Post";
import { getAuthFromRequest, requireAuth } from "@/lib/auth";
import { createPostSchema, validateAndParse } from "@/lib/validation";
import { generateUniqueSlug } from "@/lib/slug";
import { jsonResponse, errorResponse, applyRateLimit } from "@/lib/api-helpers";

export async function GET(req: NextRequest) {
  const rateLimitError = applyRateLimit(req);
  if (rateLimitError) return rateLimitError;

  try {
    await connectDB();

    const { searchParams } = new URL(req.url);
    const page = Math.max(1, parseInt(searchParams.get("page") || "1"));
    const limit = Math.min(50, Math.max(1, parseInt(searchParams.get("limit") || "20")));
    const status = searchParams.get("status");
    const tag = searchParams.get("tag");
    const search = searchParams.get("search");
    const sort = searchParams.get("sort") || "newest";
    const authorOnly = searchParams.get("mine") === "true";

    // Build query
    const query: Record<string, unknown> = {};

    if (authorOnly) {
      const auth = await getAuthFromRequest(req);
      if (!auth) return errorResponse("Unauthorized", 401);
      query.author = auth.userId;
    }

    if (status && (status === "draft" || status === "published")) {
      query.status = status;
    } else if (!authorOnly) {
      // Public listing only shows published posts
      query.status = "published";
    }

    if (tag) {
      query.tags = { $in: [tag] };
    }

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { excerpt: { $regex: search, $options: "i" } },
        { tags: { $in: [new RegExp(search, "i")] } },
      ];
    }

    // Sort
    let sortObj: Record<string, 1 | -1> = { createdAt: -1 };
    if (sort === "oldest") sortObj = { createdAt: 1 };
    if (sort === "popular") sortObj = { views: -1 };
    if (sort === "updated") sortObj = { updatedAt: -1 };

    const skip = (page - 1) * limit;
    const [posts, total] = await Promise.all([
      Post.find(query)
        .sort(sortObj)
        .skip(skip)
        .limit(limit)
        .populate("author", "name avatar")
        .lean(),
      Post.countDocuments(query),
    ]);

    // Transform lean results
    const transformed = posts.map((p) => ({
      ...p,
      id: p._id.toString(),
      _id: undefined,
      __v: undefined,
      author: p.author
        ? { ...p.author, id: (p.author as unknown as Record<string, unknown>)._id?.toString(), _id: undefined }
        : undefined,
    }));

    return jsonResponse({
      posts: transformed,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("GET posts error:", error);
    return errorResponse("Internal server error", 500);
  }
}

export async function POST(req: NextRequest) {
  const rateLimitError = applyRateLimit(req);
  if (rateLimitError) return rateLimitError;

  try {
    const auth = await requireAuth(req);
    const body = await req.json();
    const validation = validateAndParse(createPostSchema, body);
    if (!validation.success) return errorResponse(validation.error);

    await connectDB();

    const slug = generateUniqueSlug(validation.data.title);
    const post = await Post.create({
      ...validation.data,
      slug,
      author: auth.userId,
      ...(validation.data.status === "published" ? { publishedAt: new Date() } : {}),
    });

    const populated = await post.populate("author", "name avatar");
    return jsonResponse({ post: populated.toJSON() }, 201);
  } catch (error) {
    console.error("Create post error:", error);
    return errorResponse("Internal server error", 500);
  }
}
