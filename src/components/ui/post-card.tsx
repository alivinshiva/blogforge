"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Clock, Calendar, ArrowRight } from "lucide-react";
import { formatDate, readingTime } from "@/lib/utils";

interface PostCardPost {
  id: string;
  title: string;
  content: string;
  excerpt: string;
  coverImage?: string;
  tags: string[];
  status: "draft" | "published";
  createdAt: string;
  updatedAt: string;
  publishedAt?: string;
  featured?: boolean;
  readTime?: number;
}

interface PostCardProps {
  post: PostCardPost;
  featured?: boolean;
}

export function PostCard({ post, featured }: PostCardProps) {
  const href = post.status === "published" ? `/posts/${post.id}` : `/editor?id=${post.id}`;

  return (
    <Link href={href}>
      <motion.article
        whileHover={{ y: -4, scale: 1.01 }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
        className={`group relative rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden hover:shadow-xl hover:shadow-zinc-200/50 dark:hover:shadow-zinc-900/50 transition-shadow ${
          featured ? "md:col-span-2" : ""
        }`}
      >
        {/* Gradient accent top */}
        <div className="h-1 bg-gradient-to-r from-orange-500 via-rose-500 to-purple-500 opacity-0 group-hover:opacity-100 transition-opacity" />

        {/* Cover image */}
        {post.coverImage && (
          <div className="h-48 overflow-hidden">
            <img src={post.coverImage} alt={post.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
          </div>
        )}

        <div className={`p-6 ${featured ? "md:p-8" : ""}`}>
          {/* Tags */}
          <div className="flex flex-wrap gap-2 mb-3">
            {post.tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="text-xs font-medium px-2.5 py-1 rounded-full bg-orange-100 dark:bg-orange-950/50 text-orange-600 dark:text-orange-400"
              >
                {tag}
              </span>
            ))}
            {post.status === "draft" && (
              <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-yellow-100 dark:bg-yellow-950/50 text-yellow-600 dark:text-yellow-400">
                Draft
              </span>
            )}
          </div>

          {/* Title */}
          <h3
            className={`font-bold text-zinc-900 dark:text-zinc-100 mb-2 group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors ${
              featured ? "text-2xl md:text-3xl" : "text-xl"
            }`}
          >
            {post.title}
          </h3>

          {/* Excerpt */}
          <p className="text-zinc-500 dark:text-zinc-400 leading-relaxed mb-4 line-clamp-3">
            {post.excerpt}
          </p>

          {/* Meta */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4 text-sm text-zinc-400 dark:text-zinc-500">
              <span className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" />
                {formatDate(post.publishedAt || post.createdAt)}
              </span>
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                {post.readTime ? `${post.readTime} min read` : readingTime(post.content || "")}
              </span>
            </div>
            <motion.div
              className="text-orange-500 opacity-0 group-hover:opacity-100 transition-opacity"
              initial={{ x: -10 }}
              whileHover={{ x: 0 }}
            >
              <ArrowRight className="w-5 h-5" />
            </motion.div>
          </div>
        </div>
      </motion.article>
    </Link>
  );
}
