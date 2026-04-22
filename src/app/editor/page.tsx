"use client";

import { useState, useEffect, useCallback, Suspense, useRef } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Save,
  Send,
  ArrowLeft,
  Tag,
  X,
  Check,
  Clock,
  FileText,
  Eye,
  EyeOff,
  Star,
  ImagePlus,
} from "lucide-react";
import { TiptapEditor } from "@/components/editor/tiptap-editor";
import { Button } from "@/components/ui/button";
import { EditorSkeleton } from "@/components/animations/skeleton";
import { FadeIn } from "@/components/animations/fade-in";
import { useAuth } from "@/lib/auth-context";

interface PostData {
  id: string;
  title: string;
  content: string;
  htmlContent: string;
  tags: string[];
  coverImage?: string;
  status: string;
  featured: boolean;
}

function EditorContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const postId = searchParams.get("id");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [post, setPost] = useState<PostData | null>(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [htmlContent, setHtmlContent] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");
  const [coverImage, setCoverImage] = useState<string>("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [showPublishModal, setShowPublishModal] = useState(false);
  const [preview, setPreview] = useState(false);
  const [wordCount, setWordCount] = useState(0);
  const [featured, setFeatured] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [ready, setReady] = useState(false);
  const postCreated = useRef(false);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace("/login");
      return;
    }

    if (postId) {
      fetch(`/api/posts/${postId}`)
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data?.post) {
            const p = data.post;
            setPost(p);
            setTitle(p.title);
            setContent(p.content || "");
            setHtmlContent(p.htmlContent || "");
            setTags(p.tags || []);
            setCoverImage(p.coverImage || "");
            setFeatured(p.featured || false);
          }
          setReady(true);
        })
        .catch(() => setReady(true));
    } else if (!postCreated.current) {
      postCreated.current = true;
      fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: "Untitled Post" }),
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data?.post) {
            setPost(data.post);
            setTitle(data.post.title);
            router.replace(`/editor?id=${data.post.id}`);
          }
          setReady(true);
        })
        .catch(() => setReady(true));
    }
  }, [authLoading, user, postId, router]);

  const handleContentUpdate = useCallback((text: string, html: string) => {
    setContent(text);
    setHtmlContent(html);
    setWordCount(text.trim().split(/\s+/).filter(Boolean).length);
  }, []);

  const save = useCallback(async () => {
    if (!post) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/posts/${post.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title || "Untitled Post",
          content,
          htmlContent,
          tags,
          coverImage,
          featured,
        }),
      });
      if (res.ok) {
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
      }
    } catch (error) {
      console.error("Save failed:", error);
    } finally {
      setSaving(false);
    }
  }, [post, title, content, htmlContent, tags, coverImage, featured]);

  const handlePublish = useCallback(async () => {
    if (!post) return;
    // Save first
    await save();
    // Publish
    try {
      await fetch(`/api/posts/${post.id}/publish`, { method: "POST" });
    } catch (error) {
      console.error("Publish failed:", error);
    }
    setShowPublishModal(false);
    router.push("/dashboard");
  }, [post, save, router]);

  const handleImageUpload = useCallback(async (file: File) => {
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      if (res.ok) {
        const data = await res.json();
        return data.url as string;
      }
    } catch (error) {
      console.error("Upload failed:", error);
    } finally {
      setUploading(false);
    }
    return null;
  }, []);

  const handleCoverImageUpload = useCallback(async () => {
    fileInputRef.current?.click();
  }, []);

  const handleFileChange = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await handleImageUpload(file);
    if (url) setCoverImage(url);
    // Reset input
    if (fileInputRef.current) fileInputRef.current.value = "";
  }, [handleImageUpload]);

  const addTag = useCallback(() => {
    const tag = tagInput.trim().toLowerCase();
    if (tag && !tags.includes(tag)) {
      setTags([...tags, tag]);
    }
    setTagInput("");
  }, [tagInput, tags]);

  const removeTag = useCallback(
    (tag: string) => setTags(tags.filter((t) => t !== tag)),
    [tags]
  );

  // Auto-save every 30s
  useEffect(() => {
    if (!post || !ready) return;
    const interval = setInterval(() => {
      if (content || title) save();
    }, 30000);
    return () => clearInterval(interval);
  }, [post, ready, content, title, save]);

  // Ctrl+S
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "s") {
        e.preventDefault();
        save();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [save]);

  if (!ready || !post) return <EditorSkeleton />;

  return (
    <div className="min-h-screen bg-white dark:bg-zinc-950">
      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/gif,image/webp"
        onChange={handleFileChange}
        className="hidden"
      />

      {/* Editor Header */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="sticky top-16 z-30 bg-white/80 dark:bg-zinc-950/80 backdrop-blur-xl border-b border-zinc-100 dark:border-zinc-900"
      >
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => router.push("/dashboard")}
              className="p-2 rounded-xl text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </motion.button>
            <div className="flex items-center gap-2 text-sm text-zinc-400">
              <FileText className="w-4 h-4" />
              <span>{wordCount} words</span>
              <span>·</span>
              <Clock className="w-4 h-4" />
              <span>{Math.max(1, Math.ceil(wordCount / 200))} min read</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <AnimatePresence>
              {saved && (
                <motion.span
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0 }}
                  className="text-sm text-emerald-500 flex items-center gap-1"
                >
                  <Check className="w-4 h-4" />
                  Saved
                </motion.span>
              )}
            </AnimatePresence>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setPreview(!preview)}
              className="p-2 rounded-xl text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
              title={preview ? "Edit" : "Preview"}
            >
              {preview ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleCoverImageUpload}
              disabled={uploading}
              className="p-2 rounded-xl text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
              title="Upload cover image"
            >
              <ImagePlus className="w-5 h-5" />
            </motion.button>

            <Button
              variant="secondary"
              size="sm"
              onClick={save}
              disabled={saving}
              icon={saving ? <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1 }}><Save className="w-4 h-4" /></motion.div> : <Save className="w-4 h-4" />}
            >
              {saving ? "Saving..." : "Save"}
            </Button>

            <Button
              size="sm"
              onClick={() => setShowPublishModal(true)}
              icon={<Send className="w-4 h-4" />}
            >
              Publish
            </Button>
          </div>
        </div>
      </motion.div>

      {/* Editor Body */}
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
        {/* Cover Image */}
        {coverImage && (
          <FadeIn>
            <div className="relative mb-6 rounded-2xl overflow-hidden">
              <img src={coverImage} alt="Cover" className="w-full h-48 object-cover" />
              <button
                onClick={() => setCoverImage("")}
                className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/50 text-white hover:bg-black/70 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </FadeIn>
        )}

        <FadeIn delay={0.1}>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Post title..."
            className="w-full text-4xl md:text-5xl font-bold bg-transparent border-none outline-none placeholder:text-zinc-300 dark:placeholder:text-zinc-700 mb-2 tracking-tight"
          />
        </FadeIn>

        {/* Tags */}
        <FadeIn delay={0.2}>
          <div className="flex items-center gap-2 flex-wrap mb-8 pb-8 border-b border-zinc-100 dark:border-zinc-900">
            <Tag className="w-4 h-4 text-zinc-400" />
            {tags.map((tag) => (
              <motion.span
                key={tag}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0 }}
                className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-orange-100 dark:bg-orange-950/50 text-orange-600 dark:text-orange-400 text-sm"
              >
                {tag}
                <button onClick={() => removeTag(tag)} className="hover:text-orange-800 dark:hover:text-orange-300">
                  <X className="w-3 h-3" />
                </button>
              </motion.span>
            ))}
            <input
              type="text"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === ",") {
                  e.preventDefault();
                  addTag();
                }
              }}
              placeholder="Add tags..."
              className="text-sm bg-transparent border-none outline-none text-zinc-500 dark:text-zinc-400 placeholder:text-zinc-300 dark:placeholder:text-zinc-700 min-w-[100px]"
            />
          </div>
        </FadeIn>

        {/* Content */}
        <FadeIn delay={0.3}>
          {preview ? (
            <div
              className="prose prose-lg dark:prose-invert prose-zinc max-w-none prose-headings:font-bold prose-h1:text-4xl prose-h2:text-3xl prose-h3:text-2xl prose-p:leading-relaxed prose-a:text-orange-500 prose-blockquote:border-l-orange-500"
              dangerouslySetInnerHTML={{ __html: htmlContent || "<p class='text-zinc-400 italic'>Nothing to preview yet...</p>" }}
            />
          ) : (
            <TiptapEditor
              content={post.htmlContent || post.content || ""}
              onUpdate={handleContentUpdate}
              onImageUpload={handleImageUpload}
              placeholder="Tell your story..."
              autofocus
            />
          )}
        </FadeIn>
      </div>

      {/* Publish Modal */}
      <AnimatePresence>
        {showPublishModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
            onClick={() => setShowPublishModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white dark:bg-zinc-900 rounded-2xl p-8 max-w-md w-full shadow-2xl border border-zinc-200 dark:border-zinc-800"
            >
              <div className="text-center mb-6">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 200, delay: 0.1 }}
                  className="w-16 h-16 bg-gradient-to-br from-orange-500 to-rose-500 rounded-2xl flex items-center justify-center mx-auto mb-4"
                >
                  <Send className="w-8 h-8 text-white" />
                </motion.div>
                <h3 className="text-2xl font-bold mb-2">Ready to publish?</h3>
                <p className="text-zinc-500 dark:text-zinc-400">
                  Your post &ldquo;{title || "Untitled"}&rdquo; will be published.
                  Configure publishing platforms in Settings to cross-post automatically.
                </p>
              </div>

              <div className="space-y-3 mb-6">
                <label className="flex items-center gap-3 p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 cursor-pointer hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors">
                  <Star className="w-5 h-5 text-orange-500" />
                  <div className="flex-1">
                    <p className="font-medium text-sm">Feature this post</p>
                    <p className="text-xs text-zinc-400">Show on the homepage</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={featured}
                    onChange={(e) => setFeatured(e.target.checked)}
                    className="w-4 h-4 accent-orange-500"
                  />
                </label>
              </div>

              <div className="flex gap-3">
                <Button variant="secondary" className="flex-1" onClick={() => setShowPublishModal(false)}>
                  Cancel
                </Button>
                <Button className="flex-1" onClick={handlePublish} icon={<Send className="w-4 h-4" />}>
                  Publish Now
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function EditorPage() {
  return (
    <Suspense fallback={<EditorSkeleton />}>
      <EditorContent />
    </Suspense>
  );
}
