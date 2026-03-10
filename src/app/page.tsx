"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { PenTool, Zap, Globe, ArrowRight, Sparkles } from "lucide-react";
import { FadeIn, FadeInOnScroll, StaggerContainer, StaggerItem } from "@/components/animations/fade-in";
import { PostCard } from "@/components/ui/post-card";
import { Button } from "@/components/ui/button";
import { PostCardSkeleton } from "@/components/animations/skeleton";

interface Post {
  id: string;
  title: string;
  content: string;
  htmlContent: string;
  excerpt: string;
  coverImage: string;
  tags: string[];
  status: "draft" | "published";
  createdAt: string;
  updatedAt: string;
  publishedAt: string;
  slug: string;
  featured: boolean;
  views: number;
  readTime: number;
}

export default function HomePage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/posts?status=published&limit=6&sort=newest")
      .then((res) => (res.ok ? res.json() : { posts: [] }))
      .then((data) => {
        setPosts(data.posts || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const featuredPosts = posts.filter((p) => p.featured);
  const displayPosts = featuredPosts.length > 0 ? featuredPosts : posts;

  return (
    <div className="relative">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <motion.div
            animate={{ x: [0, 30, 0], y: [0, -20, 0] }}
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            className="absolute -top-40 -right-40 w-96 h-96 bg-orange-300/20 dark:bg-orange-500/10 rounded-full blur-3xl"
          />
          <motion.div
            animate={{ x: [0, -20, 0], y: [0, 30, 0] }}
            transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
            className="absolute -bottom-40 -left-40 w-96 h-96 bg-rose-300/20 dark:bg-rose-500/10 rounded-full blur-3xl"
          />
          <motion.div
            animate={{ x: [0, 15, 0], y: [0, 15, 0] }}
            transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-purple-300/10 dark:bg-purple-500/5 rounded-full blur-3xl"
          />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-20 pb-24 md:pt-32 md:pb-32 relative">
          <div className="text-center max-w-4xl mx-auto">
            <FadeIn delay={0.1}>
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 200, delay: 0.2 }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-orange-100 dark:bg-orange-950/50 text-orange-600 dark:text-orange-400 text-sm font-medium mb-6"
              >
                <Sparkles className="w-4 h-4" />
                Write beautifully. Publish everywhere.
              </motion.div>
            </FadeIn>

            <FadeIn delay={0.2}>
              <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6">
                Your words deserve
                <br />
                <span className="gradient-text animated-gradient bg-[linear-gradient(135deg,#f97316,#e11d48,#a855f7,#f97316)]">
                  a beautiful home
                </span>
              </h1>
            </FadeIn>

            <FadeIn delay={0.3}>
              <p className="text-xl text-zinc-500 dark:text-zinc-400 max-w-2xl mx-auto mb-10 leading-relaxed">
                BlogForge is a distraction-free writing experience with one-click publishing
                to Medium, Dev.to, Hashnode, and more. Write once, reach everywhere.
              </p>
            </FadeIn>

            <FadeIn delay={0.4}>
              <div className="flex items-center justify-center gap-4 flex-wrap">
                <Link href="/editor">
                  <Button size="lg" icon={<PenTool className="w-5 h-5" />}>
                    Start Writing
                  </Button>
                </Link>
                <Link href="/explore">
                  <Button variant="secondary" size="lg" icon={<ArrowRight className="w-5 h-5" />}>
                    Explore Posts
                  </Button>
                </Link>
              </div>
            </FadeIn>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 border-t border-zinc-100 dark:border-zinc-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <FadeInOnScroll>
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                Everything you need to write & publish
              </h2>
              <p className="text-zinc-500 dark:text-zinc-400 max-w-xl mx-auto">
                A complete writing toolkit built for the modern creator
              </p>
            </div>
          </FadeInOnScroll>

          <StaggerContainer className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: PenTool,
                title: "Beautiful Editor",
                description:
                  "Rich text editing with markdown support. Typography that makes you want to write. Live preview and distraction-free mode.",
                gradient: "from-orange-500 to-amber-500",
              },
              {
                icon: Globe,
                title: "Publish Everywhere",
                description:
                  "Connect Medium, Dev.to, Hashnode, WordPress, Twitter, and LinkedIn. One click to publish across all platforms.",
                gradient: "from-rose-500 to-pink-500",
              },
              {
                icon: Zap,
                title: "Lightning Fast",
                description:
                  "Built with Next.js for blazing performance. Your writing experience should be as smooth as your prose.",
                gradient: "from-purple-500 to-indigo-500",
              },
            ].map((feature) => (
              <StaggerItem key={feature.title}>
                <motion.div
                  whileHover={{ y: -4 }}
                  className="p-8 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:shadow-lg transition-shadow"
                >
                  <div
                    className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center mb-5`}
                  >
                    <feature.icon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-xl font-bold mb-2">{feature.title}</h3>
                  <p className="text-zinc-500 dark:text-zinc-400 leading-relaxed">
                    {feature.description}
                  </p>
                </motion.div>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>

      {/* Recent Posts */}
      {!loading && posts.length > 0 && (
        <section className="py-20 border-t border-zinc-100 dark:border-zinc-900">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <FadeInOnScroll>
              <div className="flex items-center justify-between mb-12">
                <div>
                  <h2 className="text-3xl md:text-4xl font-bold mb-2">Recent Writing</h2>
                  <p className="text-zinc-500 dark:text-zinc-400">
                    Fresh perspectives and stories
                  </p>
                </div>
                <Link href="/explore">
                  <Button variant="ghost" icon={<ArrowRight className="w-4 h-4" />}>
                    View All
                  </Button>
                </Link>
              </div>
            </FadeInOnScroll>

            <StaggerContainer className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {displayPosts.slice(0, 3).map((post) => (
                <StaggerItem key={post.id}>
                  <PostCard post={post} featured={false} />
                </StaggerItem>
              ))}
            </StaggerContainer>
          </div>
        </section>
      )}

      {loading && (
        <section className="py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 grid md:grid-cols-3 gap-6">
            <PostCardSkeleton />
            <PostCardSkeleton />
            <PostCardSkeleton />
          </div>
        </section>
      )}

      {/* CTA Section */}
      <section className="py-20 border-t border-zinc-100 dark:border-zinc-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <FadeInOnScroll>
            <div className="relative rounded-3xl overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-orange-500 via-rose-500 to-purple-600 animated-gradient bg-[length:200%_200%]" />
              <div className="relative p-12 md:p-20 text-center text-white">
                <h2 className="text-3xl md:text-5xl font-bold mb-4">
                  Ready to start writing?
                </h2>
                <p className="text-white/80 text-lg max-w-xl mx-auto mb-8">
                  Join the next generation of writers who publish everywhere with one click.
                </p>
                <Link href="/register">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="px-8 py-4 bg-white text-orange-600 rounded-xl text-lg font-semibold shadow-xl hover:shadow-2xl transition-shadow"
                  >
                    Get Started Free
                  </motion.button>
                </Link>
              </div>
            </div>
          </FadeInOnScroll>
        </div>
      </section>
    </div>
  );
}
