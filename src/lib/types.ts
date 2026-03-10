export type PostStatus = "draft" | "published";

export interface PlatformConfig {
  id: string;
  platform: string;
  name?: string;
  icon?: string;
  enabled: boolean;
  apiKey: string;
  hasApiKey?: boolean;
  username?: string;
  baseUrl?: string;
  blogUrl?: string;
}

export interface PublishResult {
  platform: string;
  success: boolean;
  url?: string;
  error?: string;
  publishedAt?: string;
}

export interface Post {
  id: string;
  title: string;
  content: string;
  htmlContent: string;
  excerpt: string;
  coverImage?: string;
  tags: string[];
  status: PostStatus;
  createdAt: string;
  updatedAt: string;
  publishedAt?: string;
  publishedPlatforms?: { platform: string; url: string; publishedAt: string }[];
  slug: string;
  featured: boolean;
  readTime?: number;
  wordCount?: number;
  views?: number;
  author?: {
    id: string;
    name: string;
    avatar?: string;
    bio?: string;
  };
}

export interface UserProfile {
  id?: string;
  name: string;
  bio: string;
  avatar: string;
  email: string;
  website: string;
  socialLinks?: {
    twitter?: string;
    github?: string;
    linkedin?: string;
    website?: string;
  };
}

export interface AppState {
  posts: Post[];
  platforms: PlatformConfig[];
  profile: UserProfile;
  theme: "light" | "dark" | "system";
}
