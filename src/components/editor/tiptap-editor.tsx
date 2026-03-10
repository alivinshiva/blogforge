"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import Highlight from "@tiptap/extension-highlight";
import Typography from "@tiptap/extension-typography";
import TiptapLink from "@tiptap/extension-link";
import Underline from "@tiptap/extension-underline";
import CharacterCount from "@tiptap/extension-character-count";
import TextAlign from "@tiptap/extension-text-align";
import TiptapImage from "@tiptap/extension-image";
import Focus from "@tiptap/extension-focus";
import Dropcursor from "@tiptap/extension-dropcursor";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bold,
  Italic,
  Underline as UnderlineIcon,
  Strikethrough,
  Code,
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Quote,
  Minus,
  Link,
  Highlighter,
  Undo,
  Redo,
  AlignLeft,
  AlignCenter,
  AlignRight,
  ImagePlus,
  Type,
  Sparkles,
  Pilcrow,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useCallback, useEffect, useState, useRef } from "react";

interface TiptapEditorProps {
  content: string;
  onUpdate: (content: string, html: string) => void;
  placeholder?: string;
  autofocus?: boolean;
  onImageUpload?: (file: File) => Promise<string | null>;
}

function ToolbarButton({
  onClick,
  active,
  disabled,
  children,
  title,
}: {
  onClick: () => void;
  active?: boolean;
  disabled?: boolean;
  children: React.ReactNode;
  title: string;
}) {
  return (
    <motion.button
      whileHover={{ scale: 1.08 }}
      whileTap={{ scale: 0.92 }}
      onClick={onClick}
      disabled={disabled}
      title={title}
      className={cn(
        "p-2 rounded-lg transition-all duration-200",
        active
          ? "bg-orange-100 dark:bg-orange-900/50 text-orange-600 dark:text-orange-400 shadow-sm"
          : "text-zinc-400 dark:text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-700 dark:hover:text-zinc-200",
        disabled && "opacity-30 pointer-events-none"
      )}
    >
      {children}
    </motion.button>
  );
}

function BubbleButton({
  onClick,
  active,
  children,
  title,
}: {
  onClick: () => void;
  active?: boolean;
  children: React.ReactNode;
  title: string;
}) {
  return (
    <button
      onClick={onClick}
      title={title}
      className={cn(
        "p-1.5 rounded-md transition-all duration-150",
        active
          ? "bg-white/20 text-white"
          : "text-zinc-300 hover:text-white hover:bg-white/10"
      )}
    >
      {children}
    </button>
  );
}

function ToolbarDivider() {
  return <div className="w-px h-6 bg-zinc-200 dark:bg-zinc-800 mx-0.5 shrink-0" />;
}

function SlashCommandMenu({
  onSelect,
  position,
}: {
  onSelect: (command: string) => void;
  position: { top: number; left: number };
}) {
  const commands = [
    { id: "h1", label: "Heading 1", description: "Large heading", icon: Heading1 },
    { id: "h2", label: "Heading 2", description: "Medium heading", icon: Heading2 },
    { id: "h3", label: "Heading 3", description: "Small heading", icon: Heading3 },
    { id: "bullet", label: "Bullet List", description: "Unordered list", icon: List },
    { id: "ordered", label: "Numbered List", description: "Ordered list", icon: ListOrdered },
    { id: "quote", label: "Quote", description: "Block quote", icon: Quote },
    { id: "divider", label: "Divider", description: "Horizontal rule", icon: Minus },
    { id: "code", label: "Code Block", description: "Code snippet", icon: Code },
  ];

  const [selected, setSelected] = useState(0);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelected((prev) => (prev + 1) % commands.length);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelected((prev) => (prev - 1 + commands.length) % commands.length);
      } else if (e.key === "Enter") {
        e.preventDefault();
        onSelect(commands[selected].id);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selected, onSelect, commands]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 4, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 4, scale: 0.98 }}
      transition={{ duration: 0.15 }}
      className="fixed z-50 w-72 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-2xl shadow-black/10 dark:shadow-black/40 overflow-hidden"
      style={{ top: position.top, left: position.left }}
    >
      <div className="px-3 py-2 border-b border-zinc-100 dark:border-zinc-800">
        <p className="text-xs font-medium text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">
          Blocks
        </p>
      </div>
      <div className="p-1.5 max-h-64 overflow-y-auto">
        {commands.map((cmd, i) => (
          <button
            key={cmd.id}
            onClick={() => onSelect(cmd.id)}
            onMouseEnter={() => setSelected(i)}
            className={cn(
              "w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left transition-colors duration-100",
              i === selected
                ? "bg-orange-50 dark:bg-orange-950/30"
                : "hover:bg-zinc-50 dark:hover:bg-zinc-800/50"
            )}
          >
            <div
              className={cn(
                "w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors",
                i === selected
                  ? "bg-orange-100 dark:bg-orange-900/50 text-orange-600 dark:text-orange-400"
                  : "bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400"
              )}
            >
              <cmd.icon className="w-4 h-4" />
            </div>
            <div>
              <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
                {cmd.label}
              </p>
              <p className="text-xs text-zinc-400 dark:text-zinc-500">
                {cmd.description}
              </p>
            </div>
          </button>
        ))}
      </div>
    </motion.div>
  );
}

export function TiptapEditor({
  content,
  onUpdate,
  placeholder,
  autofocus,
  onImageUpload,
}: TiptapEditorProps) {
  const [focusMode, setFocusMode] = useState(false);
  const [showToolbar, setShowToolbar] = useState(true);
  const [bubbleMenu, setBubbleMenu] = useState<{ top: number; left: number } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const editorWrapRef = useRef<HTMLDivElement>(null);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
        dropcursor: false,
      }),
      Placeholder.configure({
        placeholder: ({ node }) => {
          if (node.type.name === "heading") {
            return "Heading...";
          }
          return placeholder || "Start writing, or press '/' for commands...";
        },
        showOnlyWhenEditable: true,
        showOnlyCurrent: true,
      }),
      Highlight.configure({
        multicolor: false,
        HTMLAttributes: {
          class: "bg-orange-200/60 dark:bg-orange-800/40 rounded px-0.5",
        },
      }),
      Typography,
      Underline,
      TiptapLink.configure({
        openOnClick: false,
        HTMLAttributes: {
          class:
            "text-orange-500 underline underline-offset-2 decoration-orange-300 dark:decoration-orange-700 cursor-pointer hover:text-orange-600 transition-colors",
        },
      }),
      CharacterCount,
      TextAlign.configure({
        types: ["heading", "paragraph"],
      }),
      TiptapImage.configure({
        HTMLAttributes: {
          class: "rounded-xl max-w-full mx-auto shadow-lg my-6",
        },
      }),
      Focus.configure({
        className: "has-focus",
        mode: "deepest",
      }),
      Dropcursor.configure({
        color: "#f97316",
        width: 3,
        class: "drop-cursor",
      }),
    ],
    content,
    autofocus: autofocus ? "end" : false,
    editorProps: {
      attributes: {
        class: cn(
          "prose prose-lg dark:prose-invert max-w-none focus:outline-none min-h-[60vh]",
          // Typography
          "prose-headings:font-bold prose-headings:tracking-tight",
          "prose-h1:text-4xl prose-h1:mb-4 prose-h1:mt-8",
          "prose-h2:text-3xl prose-h2:mb-3 prose-h2:mt-6",
          "prose-h3:text-2xl prose-h3:mb-2 prose-h3:mt-4",
          "prose-p:leading-[1.8] prose-p:text-zinc-700 dark:prose-p:text-zinc-300",
          // Links
          "prose-a:text-orange-500 prose-a:no-underline hover:prose-a:underline",
          // Quotes
          "prose-blockquote:border-l-4 prose-blockquote:border-orange-400 prose-blockquote:bg-orange-50/50 dark:prose-blockquote:bg-orange-950/10 prose-blockquote:rounded-r-xl prose-blockquote:py-1 prose-blockquote:px-4 prose-blockquote:not-italic prose-blockquote:text-zinc-600 dark:prose-blockquote:text-zinc-400",
          // Code
          "prose-code:bg-zinc-100 dark:prose-code:bg-zinc-800 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded-md prose-code:text-sm prose-code:font-mono prose-code:before:content-none prose-code:after:content-none prose-code:text-orange-600 dark:prose-code:text-orange-400",
          // Code blocks
          "prose-pre:bg-zinc-950 dark:prose-pre:bg-zinc-900 prose-pre:rounded-xl prose-pre:border prose-pre:border-zinc-800 prose-pre:shadow-lg",
          // Lists
          "prose-li:marker:text-orange-400",
          // Images
          "prose-img:rounded-xl prose-img:shadow-lg",
          // HR
          "prose-hr:border-zinc-200 dark:prose-hr:border-zinc-800",
          // Transitions
          "[&_.has-focus]:transition-all [&_.has-focus]:duration-200"
        ),
      },
      handleDrop: (view, event) => {
        if (!onImageUpload) return false;
        const files = event.dataTransfer?.files;
        if (files && files.length > 0) {
          const file = files[0];
          if (file.type.startsWith("image/")) {
            event.preventDefault();
            onImageUpload(file).then((url) => {
              if (url && editor) {
                editor.chain().focus().setImage({ src: url }).run();
              }
            });
            return true;
          }
        }
        return false;
      },
      handlePaste: (view, event) => {
        if (!onImageUpload) return false;
        const items = event.clipboardData?.items;
        if (items) {
          for (const item of Array.from(items)) {
            if (item.type.startsWith("image/")) {
              event.preventDefault();
              const file = item.getAsFile();
              if (file) {
                onImageUpload(file).then((url) => {
                  if (url && editor) {
                    editor.chain().focus().setImage({ src: url }).run();
                  }
                });
              }
              return true;
            }
          }
        }
        return false;
      },
    },
    onUpdate: ({ editor }) => {
      onUpdate(editor.getText(), editor.getHTML());
    },
  });

  useEffect(() => {
    if (editor && content && !editor.getText()) {
      editor.commands.setContent(content);
    }
  }, [editor, content]);

  // Track text selection for bubble menu
  useEffect(() => {
    if (!editor) return;
    const updateBubble = () => {
      const { from, to } = editor.state.selection;
      if (from === to) {
        setBubbleMenu(null);
        return;
      }
      const domSelection = window.getSelection();
      if (!domSelection || domSelection.rangeCount === 0) {
        setBubbleMenu(null);
        return;
      }
      const range = domSelection.getRangeAt(0);
      const rect = range.getBoundingClientRect();
      setBubbleMenu({
        top: rect.top + window.scrollY - 50,
        left: rect.left + window.scrollX + rect.width / 2,
      });
    };
    editor.on("selectionUpdate", updateBubble);
    editor.on("blur", () => setBubbleMenu(null));
    return () => {
      editor.off("selectionUpdate", updateBubble);
    };
  }, [editor]);

  const setLink = useCallback(() => {
    if (!editor) return;
    const previousUrl = editor.getAttributes("link").href;
    const url = window.prompt("URL", previousUrl);
    if (url === null) return;
    if (url === "") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }
    editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
  }, [editor]);

  const handleInlineImage = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleFileSelect = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file || !onImageUpload || !editor) return;
      const url = await onImageUpload(file);
      if (url) {
        editor.chain().focus().setImage({ src: url }).run();
      }
      if (fileInputRef.current) fileInputRef.current.value = "";
    },
    [onImageUpload, editor]
  );

  if (!editor) return null;

  const chars = editor.storage.characterCount.characters();
  const words = editor.storage.characterCount.words();

  return (
    <div className={cn("w-full relative transition-all duration-500", focusMode && "")}>
      {/* Hidden file input for inline images */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/gif,image/webp"
        onChange={handleFileSelect}
        className="hidden"
      />

      {/* Main Toolbar */}
      <AnimatePresence>
        {showToolbar && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="sticky top-28 z-40 mb-8"
          >
            <div className="flex items-center gap-0.5 p-1.5 bg-white/90 dark:bg-zinc-900/90 backdrop-blur-2xl rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 shadow-lg shadow-black/5 dark:shadow-black/20 overflow-x-auto scrollbar-hide">
              {/* Text Formatting */}
              <ToolbarButton
                onClick={() => editor.chain().focus().toggleBold().run()}
                active={editor.isActive("bold")}
                title="Bold (Ctrl+B)"
              >
                <Bold className="w-4 h-4" />
              </ToolbarButton>
              <ToolbarButton
                onClick={() => editor.chain().focus().toggleItalic().run()}
                active={editor.isActive("italic")}
                title="Italic (Ctrl+I)"
              >
                <Italic className="w-4 h-4" />
              </ToolbarButton>
              <ToolbarButton
                onClick={() => editor.chain().focus().toggleUnderline().run()}
                active={editor.isActive("underline")}
                title="Underline (Ctrl+U)"
              >
                <UnderlineIcon className="w-4 h-4" />
              </ToolbarButton>
              <ToolbarButton
                onClick={() => editor.chain().focus().toggleStrike().run()}
                active={editor.isActive("strike")}
                title="Strikethrough"
              >
                <Strikethrough className="w-4 h-4" />
              </ToolbarButton>
              <ToolbarButton
                onClick={() => editor.chain().focus().toggleHighlight().run()}
                active={editor.isActive("highlight")}
                title="Highlight"
              >
                <Highlighter className="w-4 h-4" />
              </ToolbarButton>
              <ToolbarButton
                onClick={() => editor.chain().focus().toggleCode().run()}
                active={editor.isActive("code")}
                title="Inline Code"
              >
                <Code className="w-4 h-4" />
              </ToolbarButton>

              <ToolbarDivider />

              {/* Headings */}
              <ToolbarButton
                onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
                active={editor.isActive("heading", { level: 1 })}
                title="Heading 1"
              >
                <Heading1 className="w-4 h-4" />
              </ToolbarButton>
              <ToolbarButton
                onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
                active={editor.isActive("heading", { level: 2 })}
                title="Heading 2"
              >
                <Heading2 className="w-4 h-4" />
              </ToolbarButton>
              <ToolbarButton
                onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
                active={editor.isActive("heading", { level: 3 })}
                title="Heading 3"
              >
                <Heading3 className="w-4 h-4" />
              </ToolbarButton>

              <ToolbarDivider />

              {/* Alignment */}
              <ToolbarButton
                onClick={() => editor.chain().focus().setTextAlign("left").run()}
                active={editor.isActive({ textAlign: "left" })}
                title="Align Left"
              >
                <AlignLeft className="w-4 h-4" />
              </ToolbarButton>
              <ToolbarButton
                onClick={() => editor.chain().focus().setTextAlign("center").run()}
                active={editor.isActive({ textAlign: "center" })}
                title="Align Center"
              >
                <AlignCenter className="w-4 h-4" />
              </ToolbarButton>
              <ToolbarButton
                onClick={() => editor.chain().focus().setTextAlign("right").run()}
                active={editor.isActive({ textAlign: "right" })}
                title="Align Right"
              >
                <AlignRight className="w-4 h-4" />
              </ToolbarButton>

              <ToolbarDivider />

              {/* Blocks */}
              <ToolbarButton
                onClick={() => editor.chain().focus().toggleBulletList().run()}
                active={editor.isActive("bulletList")}
                title="Bullet List"
              >
                <List className="w-4 h-4" />
              </ToolbarButton>
              <ToolbarButton
                onClick={() => editor.chain().focus().toggleOrderedList().run()}
                active={editor.isActive("orderedList")}
                title="Ordered List"
              >
                <ListOrdered className="w-4 h-4" />
              </ToolbarButton>
              <ToolbarButton
                onClick={() => editor.chain().focus().toggleBlockquote().run()}
                active={editor.isActive("blockquote")}
                title="Quote"
              >
                <Quote className="w-4 h-4" />
              </ToolbarButton>
              <ToolbarButton
                onClick={() => editor.chain().focus().setHorizontalRule().run()}
                title="Divider"
              >
                <Minus className="w-4 h-4" />
              </ToolbarButton>
              <ToolbarButton onClick={setLink} active={editor.isActive("link")} title="Link">
                <Link className="w-4 h-4" />
              </ToolbarButton>

              {onImageUpload && (
                <ToolbarButton onClick={handleInlineImage} title="Insert Image">
                  <ImagePlus className="w-4 h-4" />
                </ToolbarButton>
              )}

              <ToolbarDivider />

              {/* Undo/Redo */}
              <ToolbarButton
                onClick={() => editor.chain().focus().undo().run()}
                disabled={!editor.can().undo()}
                title="Undo (Ctrl+Z)"
              >
                <Undo className="w-4 h-4" />
              </ToolbarButton>
              <ToolbarButton
                onClick={() => editor.chain().focus().redo().run()}
                disabled={!editor.can().redo()}
                title="Redo (Ctrl+Shift+Z)"
              >
                <Redo className="w-4 h-4" />
              </ToolbarButton>

              {/* Spacer */}
              <div className="flex-1" />

              {/* Focus Mode Toggle */}
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setFocusMode(!focusMode)}
                title="Focus Mode"
                className={cn(
                  "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200",
                  focusMode
                    ? "bg-orange-100 dark:bg-orange-900/50 text-orange-600 dark:text-orange-400"
                    : "text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                )}
              >
                <Sparkles className="w-3.5 h-3.5" />
                Focus
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Bubble Menu (appears on text selection) */}
      <AnimatePresence>
        {bubbleMenu && editor && (
          <motion.div
            initial={{ opacity: 0, y: 4, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="fixed z-50 flex items-center gap-0.5 px-1.5 py-1 bg-zinc-900 dark:bg-zinc-800 rounded-xl shadow-2xl border border-zinc-700/50 -translate-x-1/2"
            style={{ top: bubbleMenu.top, left: bubbleMenu.left }}
          >
            <BubbleButton
              onClick={() => editor.chain().focus().toggleBold().run()}
              active={editor.isActive("bold")}
              title="Bold"
            >
              <Bold className="w-3.5 h-3.5" />
            </BubbleButton>
            <BubbleButton
              onClick={() => editor.chain().focus().toggleItalic().run()}
              active={editor.isActive("italic")}
              title="Italic"
            >
              <Italic className="w-3.5 h-3.5" />
            </BubbleButton>
            <BubbleButton
              onClick={() => editor.chain().focus().toggleUnderline().run()}
              active={editor.isActive("underline")}
              title="Underline"
            >
              <UnderlineIcon className="w-3.5 h-3.5" />
            </BubbleButton>
            <BubbleButton
              onClick={() => editor.chain().focus().toggleStrike().run()}
              active={editor.isActive("strike")}
              title="Strike"
            >
              <Strikethrough className="w-3.5 h-3.5" />
            </BubbleButton>
            <div className="w-px h-4 bg-zinc-600 mx-0.5" />
            <BubbleButton
              onClick={() => editor.chain().focus().toggleHighlight().run()}
              active={editor.isActive("highlight")}
              title="Highlight"
            >
              <Highlighter className="w-3.5 h-3.5" />
            </BubbleButton>
            <BubbleButton
              onClick={() => editor.chain().focus().toggleCode().run()}
              active={editor.isActive("code")}
              title="Code"
            >
              <Code className="w-3.5 h-3.5" />
            </BubbleButton>
            <div className="w-px h-4 bg-zinc-600 mx-0.5" />
            <BubbleButton onClick={setLink} active={editor.isActive("link")} title="Link">
              <Link className="w-3.5 h-3.5" />
            </BubbleButton>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Editor Area */}
      <div
        className={cn(
          "transition-all duration-500 ease-out",
          focusMode && "relative [&_.ProseMirror_>_*:not(.has-focus)]:opacity-30 [&_.ProseMirror_>_*:not(.has-focus)]:transition-opacity [&_.ProseMirror_>_*:not(.has-focus)]:duration-300 [&_.ProseMirror_>_.has-focus]:transition-opacity [&_.ProseMirror_>_.has-focus]:duration-300"
        )}
      >
        <EditorContent editor={editor} />
      </div>

      {/* Bottom Status Bar */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="flex items-center justify-between mt-8 pt-4 border-t border-zinc-100 dark:border-zinc-900"
      >
        <div className="flex items-center gap-4 text-xs text-zinc-400 dark:text-zinc-500">
          <span className="flex items-center gap-1.5">
            <Type className="w-3.5 h-3.5" />
            {words.toLocaleString()} words
          </span>
          <span className="flex items-center gap-1.5">
            <Pilcrow className="w-3.5 h-3.5" />
            {chars.toLocaleString()} characters
          </span>
          <span>~{Math.max(1, Math.ceil(words / 200))} min read</span>
        </div>
        <div className="flex items-center gap-2">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowToolbar(!showToolbar)}
            className="text-xs text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 px-2 py-1 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
          >
            {showToolbar ? "Hide toolbar" : "Show toolbar"}
          </motion.button>
        </div>
      </motion.div>

      {/* Custom styles */}
      <style jsx global>{`
        .ProseMirror p.is-editor-empty:first-child::before {
          color: #a1a1aa;
          content: attr(data-placeholder);
          float: left;
          height: 0;
          pointer-events: none;
        }

        .dark .ProseMirror p.is-editor-empty:first-child::before {
          color: #52525b;
        }

        .ProseMirror .is-empty::before {
          color: #a1a1aa;
          content: attr(data-placeholder);
          float: left;
          height: 0;
          pointer-events: none;
        }

        .dark .ProseMirror .is-empty::before {
          color: #52525b;
        }

        .ProseMirror:focus {
          outline: none;
        }

        /* Smooth caret */
        .ProseMirror {
          caret-color: #f97316;
        }

        /* Selection styling */
        .ProseMirror ::selection {
          background: rgba(249, 115, 22, 0.2);
        }

        .ProseMirror .drop-cursor {
          border-radius: 2px;
        }

        /* Smooth transitions for focus mode */
        .ProseMirror > * {
          transition: opacity 0.3s ease;
        }

        /* Image resizing indicator */
        .ProseMirror img.ProseMirror-selectednode {
          outline: 3px solid #f97316;
          outline-offset: 2px;
          border-radius: 12px;
        }

        /* Better list spacing */
        .ProseMirror ul,
        .ProseMirror ol {
          padding-left: 1.5em;
        }

        .ProseMirror li {
          margin: 0.25em 0;
        }

        /* Scrollbar hide utility */
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </div>
  );
}
