import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().min(1, "Name is required").max(100),
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters").max(100),
});

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

export const updateProfileSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  bio: z.string().max(500).optional(),
  avatar: z.string().max(500).optional(),
  website: z.string().max(200).optional(),
  socialLinks: z
    .object({
      twitter: z.string().max(200).optional(),
      github: z.string().max(200).optional(),
      linkedin: z.string().max(200).optional(),
      website: z.string().max(200).optional(),
    })
    .optional(),
});

export const createPostSchema = z.object({
  title: z.string().min(1, "Title is required").max(300),
  content: z.string().optional().default(""),
  htmlContent: z.string().optional().default(""),
  excerpt: z.string().max(500).optional().default(""),
  coverImage: z.string().max(500).optional(),
  tags: z.array(z.string().max(50)).max(10).optional().default([]),
  status: z.enum(["draft", "published"]).optional().default("draft"),
  featured: z.boolean().optional().default(false),
});

export const updatePostSchema = z.object({
  title: z.string().min(1).max(300).optional(),
  content: z.string().optional(),
  htmlContent: z.string().optional(),
  excerpt: z.string().max(500).optional(),
  coverImage: z.string().max(500).optional().nullable(),
  tags: z.array(z.string().max(50)).max(10).optional(),
  status: z.enum(["draft", "published"]).optional(),
  featured: z.boolean().optional(),
});

export const platformSchema = z.object({
  platform: z.enum(["medium", "devto", "hashnode", "wordpress", "twitter", "linkedin"]),
  apiKey: z.string().max(500).optional().default(""),
  baseUrl: z.string().max(300).optional().default(""),
  username: z.string().max(200).optional().default(""),
  enabled: z.boolean().optional().default(false),
});

export function sanitizeInput(input: string): string {
  return input
    .replace(/\$/g, "")
    .replace(/\{/g, "")
    .replace(/\}/g, "");
}

export function validateAndParse<T>(schema: z.ZodSchema<T>, data: unknown): { success: true; data: T } | { success: false; error: string } {
  const result = schema.safeParse(data);
  if (!result.success) {
    const errors = result.error.issues.map((e) => e.message).join(", ");
    return { success: false, error: errors };
  }
  return { success: true, data: result.data };
}
