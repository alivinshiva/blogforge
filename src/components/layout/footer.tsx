"use client";

import { Flame } from "lucide-react";
import { motion } from "framer-motion";

export function Footer() {
  return (
    <footer className="border-t border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <motion.div whileHover={{ rotate: 15 }}>
              <Flame className="w-5 h-5 text-orange-500" />
            </motion.div>
            <span className="font-bold bg-gradient-to-r from-orange-500 to-rose-500 bg-clip-text text-transparent">
              BlogForge
            </span>
          </div>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Crafted with passion. Write beautifully, publish everywhere.
          </p>
          <p className="text-xs text-zinc-400 dark:text-zinc-600">
            © {new Date().getFullYear()} BlogForge
          </p>
        </div>
      </div>
    </footer>
  );
}
