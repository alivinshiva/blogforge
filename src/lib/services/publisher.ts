import { decrypt } from "@/lib/encryption";

export interface PublishInput {
  title: string;
  content: string;
  htmlContent: string;
  tags: string[];
  excerpt: string;
  coverImage?: string;
}

export interface PublishResult {
  platform: string;
  success: boolean;
  url?: string;
  error?: string;
  publishedAt?: string;
}

interface PlatformConfig {
  platform: string;
  apiKey: string; // encrypted
  baseUrl: string;
  username: string;
}

interface Publisher {
  publish(input: PublishInput, config: PlatformConfig): Promise<PublishResult>;
}

// --- Medium Publisher ---
class MediumPublisher implements Publisher {
  async publish(input: PublishInput, config: PlatformConfig): Promise<PublishResult> {
    const apiKey = decrypt(config.apiKey);
    if (!apiKey) return { platform: "medium", success: false, error: "No API key configured" };

    try {
      // Get user ID
      const userRes = await fetch("https://api.medium.com/v1/me", {
        headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      });
      if (!userRes.ok) throw new Error(`Failed to get Medium user: ${userRes.status}`);
      const userData = await userRes.json();
      const userId = userData.data.id;

      // Create post
      const res = await fetch(`https://api.medium.com/v1/users/${userId}/posts`, {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          title: input.title,
          contentFormat: "html",
          content: input.htmlContent || input.content,
          tags: input.tags.slice(0, 5),
          publishStatus: "public",
        }),
      });

      if (!res.ok) throw new Error(`Medium API error: ${res.status}`);
      const data = await res.json();
      return {
        platform: "medium",
        success: true,
        url: data.data.url,
        publishedAt: new Date().toISOString(),
      };
    } catch (error) {
      return { platform: "medium", success: false, error: (error as Error).message };
    }
  }
}

// --- Dev.to Publisher ---
class DevtoPublisher implements Publisher {
  async publish(input: PublishInput, config: PlatformConfig): Promise<PublishResult> {
    const apiKey = decrypt(config.apiKey);
    if (!apiKey) return { platform: "devto", success: false, error: "No API key configured" };

    try {
      const res = await fetch("https://dev.to/api/articles", {
        method: "POST",
        headers: { "api-key": apiKey, "Content-Type": "application/json" },
        body: JSON.stringify({
          article: {
            title: input.title,
            body_markdown: input.content,
            published: true,
            tags: input.tags.slice(0, 4),
            description: input.excerpt,
            ...(input.coverImage ? { main_image: input.coverImage } : {}),
          },
        }),
      });

      if (!res.ok) throw new Error(`Dev.to API error: ${res.status}`);
      const data = await res.json();
      return {
        platform: "devto",
        success: true,
        url: data.url,
        publishedAt: new Date().toISOString(),
      };
    } catch (error) {
      return { platform: "devto", success: false, error: (error as Error).message };
    }
  }
}

// --- Hashnode Publisher ---
class HashnodePublisher implements Publisher {
  async publish(input: PublishInput, config: PlatformConfig): Promise<PublishResult> {
    const apiKey = decrypt(config.apiKey);
    if (!apiKey) return { platform: "hashnode", success: false, error: "No API key configured" };

    try {
      const query = `
        mutation PublishPost($input: PublishPostInput!) {
          publishPost(input: $input) {
            post { url }
          }
        }
      `;

      const res = await fetch("https://gql.hashnode.com", {
        method: "POST",
        headers: { Authorization: apiKey, "Content-Type": "application/json" },
        body: JSON.stringify({
          query,
          variables: {
            input: {
              title: input.title,
              contentMarkdown: input.content,
              tags: input.tags.map((t) => ({ slug: t.toLowerCase().replace(/\s+/g, "-"), name: t })),
              publicationId: config.baseUrl, // Hashnode publication ID
              ...(input.coverImage ? { coverImageOptions: { coverImageURL: input.coverImage } } : {}),
            },
          },
        }),
      });

      if (!res.ok) throw new Error(`Hashnode API error: ${res.status}`);
      const data = await res.json();
      if (data.errors) throw new Error(data.errors[0]?.message || "Hashnode error");
      return {
        platform: "hashnode",
        success: true,
        url: data.data?.publishPost?.post?.url,
        publishedAt: new Date().toISOString(),
      };
    } catch (error) {
      return { platform: "hashnode", success: false, error: (error as Error).message };
    }
  }
}

// --- WordPress Publisher ---
class WordPressPublisher implements Publisher {
  async publish(input: PublishInput, config: PlatformConfig): Promise<PublishResult> {
    const apiKey = decrypt(config.apiKey);
    if (!apiKey || !config.baseUrl) {
      return { platform: "wordpress", success: false, error: "No API key or base URL configured" };
    }

    try {
      const baseUrl = config.baseUrl.replace(/\/$/, "");
      const res = await fetch(`${baseUrl}/wp-json/wp/v2/posts`, {
        method: "POST",
        headers: {
          Authorization: `Basic ${Buffer.from(`${config.username}:${apiKey}`).toString("base64")}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: input.title,
          content: input.htmlContent || input.content,
          status: "publish",
          excerpt: input.excerpt,
          ...(input.tags.length > 0 ? { tags: input.tags } : {}),
        }),
      });

      if (!res.ok) throw new Error(`WordPress API error: ${res.status}`);
      const data = await res.json();
      return {
        platform: "wordpress",
        success: true,
        url: data.link,
        publishedAt: new Date().toISOString(),
      };
    } catch (error) {
      return { platform: "wordpress", success: false, error: (error as Error).message };
    }
  }
}

// --- Twitter Publisher ---
class TwitterPublisher implements Publisher {
  async publish(input: PublishInput, config: PlatformConfig): Promise<PublishResult> {
    const apiKey = decrypt(config.apiKey);
    if (!apiKey) return { platform: "twitter", success: false, error: "No API key configured" };

    try {
      const tweetText = `${input.title}\n\n${input.excerpt.slice(0, 200)}${input.tags.length > 0 ? "\n\n" + input.tags.map((t) => `#${t.replace(/\s+/g, "")}`).join(" ") : ""}`;

      const res = await fetch("https://api.twitter.com/2/tweets", {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({ text: tweetText.slice(0, 280) }),
      });

      if (!res.ok) throw new Error(`Twitter API error: ${res.status}`);
      const data = await res.json();
      return {
        platform: "twitter",
        success: true,
        url: `https://twitter.com/i/web/status/${data.data?.id}`,
        publishedAt: new Date().toISOString(),
      };
    } catch (error) {
      return { platform: "twitter", success: false, error: (error as Error).message };
    }
  }
}

// --- LinkedIn Publisher ---
class LinkedInPublisher implements Publisher {
  async publish(input: PublishInput, config: PlatformConfig): Promise<PublishResult> {
    const apiKey = decrypt(config.apiKey);
    if (!apiKey) return { platform: "linkedin", success: false, error: "No API key configured" };

    try {
      // Get user profile URN
      const profileRes = await fetch("https://api.linkedin.com/v2/userinfo", {
        headers: { Authorization: `Bearer ${apiKey}` },
      });
      if (!profileRes.ok) throw new Error(`LinkedIn profile error: ${profileRes.status}`);
      const profileData = await profileRes.json();
      const personUrn = `urn:li:person:${profileData.sub}`;

      const postText = `${input.title}\n\n${input.excerpt}${input.tags.length > 0 ? "\n\n" + input.tags.map((t) => `#${t.replace(/\s+/g, "")}`).join(" ") : ""}`;

      const res = await fetch("https://api.linkedin.com/v2/ugcPosts", {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          author: personUrn,
          lifecycleState: "PUBLISHED",
          specificContent: {
            "com.linkedin.ugc.ShareContent": {
              shareCommentary: { text: postText.slice(0, 3000) },
              shareMediaCategory: "NONE",
            },
          },
          visibility: { "com.linkedin.ugc.MemberNetworkVisibility": "PUBLIC" },
        }),
      });

      if (!res.ok) throw new Error(`LinkedIn API error: ${res.status}`);
      return {
        platform: "linkedin",
        success: true,
        url: "https://www.linkedin.com/feed/",
        publishedAt: new Date().toISOString(),
      };
    } catch (error) {
      return { platform: "linkedin", success: false, error: (error as Error).message };
    }
  }
}

// --- Publisher Registry ---
const publishers: Record<string, Publisher> = {
  medium: new MediumPublisher(),
  devto: new DevtoPublisher(),
  hashnode: new HashnodePublisher(),
  wordpress: new WordPressPublisher(),
  twitter: new TwitterPublisher(),
  linkedin: new LinkedInPublisher(),
};

export async function publishToAll(
  input: PublishInput,
  platforms: PlatformConfig[]
): Promise<PublishResult[]> {
  const enabledPlatforms = platforms.filter((p) => p.apiKey);

  if (enabledPlatforms.length === 0) {
    return [];
  }

  const results = await Promise.allSettled(
    enabledPlatforms.map(async (config) => {
      const publisher = publishers[config.platform];
      if (!publisher) {
        return { platform: config.platform, success: false, error: "Unknown platform" } as PublishResult;
      }
      return publisher.publish(input, config);
    })
  );

  return results.map((result, i) => {
    if (result.status === "fulfilled") return result.value;
    return {
      platform: enabledPlatforms[i].platform,
      success: false,
      error: (result.reason as Error)?.message || "Unknown error",
    };
  });
}
