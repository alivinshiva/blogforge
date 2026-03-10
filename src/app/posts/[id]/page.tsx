"use client";

import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowLeft, Calendar, Clock, Tag, Twitter, Linkedin, Link as LinkIcon, Check } from "lucide-react";
import { FadeIn } from "@/components/animations/fade-in";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/utils";
import { EditorSkeleton } from "@/components/animations/skeleton";
import { useState, useEffect } from "react";
import { useAuth } from "@/lib/auth-context";

interface PostData {
  id: string;
  title: string;
  content: string;
  htmlContent: string;
  excerpt: string;
  coverImage: string;
  tags: string[];
  status: string;
  createdAt: string;
  publishedAt: string;
  readTime: number;
  wordCount: number;
  views: number;
  author?: { id: string; name: string; avatar: string; bio: string };
}

export default function PostPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const [post, setPost] = useState<PostData | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const id = params.id as string;
    fetch(`/api/posts/${id}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.post) setPost(data.post);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [params.id]);

  if (loading) return <EditorSkeleton />;

  if (!post) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-20 text-center">
        <h1 className="text-2xl font-bold mb-4">Post not found</h1>
        <p className="text-zinc-500 dark:text-zinc-400 mb-6">
          The post you&apos;re looking for doesn&apos;t exist or has been removed.
        </p>
        <Button variant="secondary" onClick={() => router.push("/explore")}>
          Browse Posts
        </Button>
      </div>
    );
  }

  const isOwner = user && post.author && post.author.id === user.id;

  const copyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const renderContent = () => {
    if (post.htmlContent && post.htmlContent !== "<p></p>") {
      return (
        <div
          className="prose prose-lg dark:prose-invert prose-zinc max-w-none prose-headings:font-bold prose-h1:text-4xl prose-h2:text-3xl prose-h3:text-2xl prose-p:leading-relaxed prose-a:text-orange-500 prose-blockquote:border-l-orange-500 prose-blockquote:bg-orange-50 dark:prose-blockquote:bg-orange-950/20 prose-blockquote:rounded-r-lg prose-blockquote:py-1"
          dangerouslySetInnerHTML={{ __html: post.htmlContent }}
        />
      );
    }
    return (
      <div className="prose prose-lg dark:prose-invert prose-zinc max-w-none prose-p:leading-relaxed">
        {post.content.split("\n\n").map((paragraph, i) => (
          <motion.p
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 + i * 0.05 }}
          >
            {paragraph}
          </motion.p>
        ))}
      </div>
    );
  };

  return (
    <article className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
      <FadeIn>
        <motion.button
          whileHover={{ x: -4 }}
          onClick={() => router.back()}
          className="flex items-center gap-2 text-sm text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 mb-8 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </motion.button>
      </FadeIn>

      <FadeIn delay={0.1}>
        <div className="mb-8">
          {/* Cover image */}
          {post.coverImage && (
            <div className="mb-6 rounded-2xl overflow-hidden">
              <img src={post.coverImage} alt={post.title} className="w-full h-64 object-cover" />
            </div>
          )}

          {/* Tags */}
          <div className="flex flex-wrap gap-2 mb-4">
            {post.tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1 text-sm font-medium px-3 py-1 rounded-full bg-orange-100 dark:bg-orange-950/50 text-orange-600 dark:text-orange-400"
              >
                <Tag className="w-3 h-3" />
                {tag}
              </span>
            ))}
          </div>

          <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4 leading-tight">
            {post.title}
          </h1>

          <div className="flex items-center gap-4 text-sm text-zinc-400 dark:text-zinc-500 mb-6">
            {post.author && (
              <span className="font-medium text-zinc-600 dark:text-zinc-300">{post.author.name}</span>
            )}
            <span className="flex items-center gap-1.5">
              <Calendar className="w-4 h-4" />
              {formatDate(post.publishedAt || post.createdAt)}
            </span>
            <span className="flex items-center gap-1.5">
              <Clock className="w-4 h-4" />
              {post.readTime || Math.max(1, Math.ceil((post.wordCount || 0) / 200))} min read
            </span>
          </div>

          <div className="flex items-center gap-2 pb-8 border-b border-zinc-100 dark:border-zinc-900">
            <span className="text-sm text-zinc-400 mr-1">Share:</span>
            <motion.button
              whileHover={{ scale: 1.1, y: -2 }}
              whileTap={{ scale: 0.9 }}
              onClick={copyLink}
              className="p-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 transition-colors"
              title="Copy link"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <LinkIcon className="w-4 h-4" />}
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.1, y: -2 }}
              whileTap={{ scale: 0.9 }}
              className="p-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-400 hover:text-blue-500 transition-colors"
              title="Share on Twitter"
            >
              <Twitter className="w-4 h-4" />
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.1, y: -2 }}
              whileTap={{ scale: 0.9 }}
              className="p-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-400 hover:text-blue-700 transition-colors"
              title="Share on LinkedIn"
            >
              <Linkedin className="w-4 h-4" />
            </motion.button>
          </div>
        </div>
      </FadeIn>

      <FadeIn delay={0.2}>
        {renderContent()}
      </FadeIn>

      <FadeIn delay={0.3}>
        <div className="mt-16 pt-8 border-t border-zinc-100 dark:border-zinc-900">
          <div className="flex items-center justify-between">
            <Button variant="ghost" onClick={() => router.back()} icon={<ArrowLeft className="w-4 h-4" />}>
              Back to posts
            </Button>
            {isOwner && (
              <Button variant="secondary" onClick={() => router.push(`/editor?id=${post.id}`)}>
                Edit this post
              </Button>
            )}
          </div>
        </div>
      </FadeIn>
    </article>
  );
}
