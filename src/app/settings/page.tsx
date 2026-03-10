"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import {
  User,
  Globe,
  Save,
  Check,
  Sun,
  Moon,
  Monitor,
  ToggleLeft,
  ToggleRight,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { FadeIn, StaggerContainer, StaggerItem } from "@/components/animations/fade-in";
import { useAuth } from "@/lib/auth-context";
import { useTheme } from "@/lib/theme-context";
import { Skeleton } from "@/components/animations/skeleton";

interface PlatformData {
  id: string;
  platform: string;
  apiKey: string;
  hasApiKey: boolean;
  baseUrl: string;
  username: string;
  enabled: boolean;
}

const platformNames: Record<string, string> = {
  medium: "Medium",
  devto: "Dev.to",
  hashnode: "Hashnode",
  wordpress: "WordPress",
  twitter: "Twitter/X",
  linkedin: "LinkedIn",
};

const platformIcons: Record<string, { color: string; bg: string }> = {
  medium: { color: "text-green-600", bg: "bg-green-100 dark:bg-green-950/50" },
  devto: { color: "text-blue-600", bg: "bg-blue-100 dark:bg-blue-950/50" },
  hashnode: { color: "text-indigo-600", bg: "bg-indigo-100 dark:bg-indigo-950/50" },
  wordpress: { color: "text-sky-600", bg: "bg-sky-100 dark:bg-sky-950/50" },
  twitter: { color: "text-zinc-700 dark:text-zinc-300", bg: "bg-zinc-100 dark:bg-zinc-800" },
  linkedin: { color: "text-blue-700", bg: "bg-blue-100 dark:bg-blue-950/50" },
};

const platformHasUsername = ["medium", "devto", "twitter", "linkedin"];
const platformHasBaseUrl = ["hashnode", "wordpress"];

function InputField({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  description,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  type?: string;
  description?: string;
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
        {label}
      </label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all"
      />
      {description && <p className="mt-1 text-xs text-zinc-400">{description}</p>}
    </div>
  );
}

export default function SettingsPage() {
  const router = useRouter();
  const { user, loading: authLoading, updateProfile } = useAuth();
  const { theme, setTheme } = useTheme();

  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [website, setWebsite] = useState("");
  const [platforms, setPlatforms] = useState<PlatformData[]>([]);
  const [platformInputs, setPlatformInputs] = useState<Record<string, { apiKey: string; username: string; baseUrl: string }>>({});
  const [saved, setSaved] = useState(false);
  const [expandedPlatform, setExpandedPlatform] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/login");
      return;
    }
    if (user) {
      setName(user.name);
      setBio(user.bio || "");
      setWebsite(user.website || "");

      // Fetch platforms
      fetch("/api/platforms")
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data?.platforms) {
            setPlatforms(data.platforms);
            // Initialize inputs
            const inputs: Record<string, { apiKey: string; username: string; baseUrl: string }> = {};
            data.platforms.forEach((p: PlatformData) => {
              inputs[p.platform] = { apiKey: "", username: p.username || "", baseUrl: p.baseUrl || "" };
            });
            setPlatformInputs(inputs);
          }
          setLoading(false);
        })
        .catch(() => setLoading(false));
    }
  }, [user, authLoading, router]);

  const handleSave = useCallback(async () => {
    // Save profile
    await updateProfile({ name, bio, website });

    // Save platforms
    for (const platform of platforms) {
      const input = platformInputs[platform.platform];
      if (!input) continue;

      await fetch("/api/platforms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          platform: platform.platform,
          apiKey: input.apiKey || undefined, // Only send if user entered a new key
          username: input.username,
          baseUrl: input.baseUrl,
          enabled: platform.enabled,
        }),
      });
    }

    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }, [name, bio, website, platforms, platformInputs, updateProfile]);

  const togglePlatform = (platformType: string) => {
    setPlatforms(
      platforms.map((p) => (p.platform === platformType ? { ...p, enabled: !p.enabled } : p))
    );
  };

  if (authLoading || loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 space-y-8">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-64 w-full rounded-2xl" />
        <Skeleton className="h-64 w-full rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
      <FadeIn>
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold mb-1">Settings</h1>
            <p className="text-zinc-500 dark:text-zinc-400">
              Configure your profile and publishing platforms
            </p>
          </div>
          <Button
            onClick={handleSave}
            icon={saved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
          >
            {saved ? "Saved!" : "Save Changes"}
          </Button>
        </div>
      </FadeIn>

      <div className="space-y-8">
        {/* Profile Section */}
        <FadeIn delay={0.1}>
          <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-rose-500 flex items-center justify-center">
                <User className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="text-lg font-bold">Profile</h2>
                <p className="text-sm text-zinc-500 dark:text-zinc-400">Your public information</p>
              </div>
            </div>

            <div className="grid gap-4">
              <InputField label="Name" value={name} onChange={setName} placeholder="Your name" />
              <div>
                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">Email</label>
                <input
                  type="email"
                  value={user?.email || ""}
                  disabled
                  className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-800 text-sm text-zinc-500 cursor-not-allowed"
                />
              </div>
              <InputField label="Website" value={website} onChange={setWebsite} placeholder="https://yoursite.com" />
              <div>
                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">Bio</label>
                <textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Tell us about yourself..."
                  rows={3}
                  className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all resize-none"
                />
              </div>
            </div>
          </div>
        </FadeIn>

        {/* Theme Section */}
        <FadeIn delay={0.15}>
          <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-indigo-500 flex items-center justify-center">
                <Sun className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="text-lg font-bold">Appearance</h2>
                <p className="text-sm text-zinc-500 dark:text-zinc-400">Choose your preferred theme</p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              {[
                { value: "light" as const, icon: Sun, label: "Light" },
                { value: "dark" as const, icon: Moon, label: "Dark" },
                { value: "system" as const, icon: Monitor, label: "System" },
              ].map((option) => (
                <motion.button
                  key={option.value}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setTheme(option.value)}
                  className={`flex flex-col items-center gap-2 p-4 rounded-xl border transition-all ${
                    theme === option.value
                      ? "border-orange-500 bg-orange-50 dark:bg-orange-950/20 text-orange-600 dark:text-orange-400"
                      : "border-zinc-200 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400 hover:border-zinc-300 dark:hover:border-zinc-700"
                  }`}
                >
                  <option.icon className="w-5 h-5" />
                  <span className="text-sm font-medium">{option.label}</span>
                </motion.button>
              ))}
            </div>
          </div>
        </FadeIn>

        {/* Platforms Section */}
        <FadeIn delay={0.2}>
          <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center">
                <Globe className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="text-lg font-bold">Publishing Platforms</h2>
                <p className="text-sm text-zinc-500 dark:text-zinc-400">Connect your accounts for cross-posting</p>
              </div>
            </div>

            <div className="flex items-center gap-2 p-3 rounded-xl bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/50 mb-6">
              <AlertCircle className="w-4 h-4 text-amber-500 flex-shrink-0" />
              <p className="text-xs text-amber-600 dark:text-amber-400">
                API keys are encrypted and stored securely on the server.
              </p>
            </div>

            <StaggerContainer className="space-y-3">
              {platforms.map((platform) => {
                const icon = platformIcons[platform.platform] || { color: "text-zinc-500", bg: "bg-zinc-100" };
                const isExpanded = expandedPlatform === platform.platform;
                const input = platformInputs[platform.platform] || { apiKey: "", username: "", baseUrl: "" };

                return (
                  <StaggerItem key={platform.platform}>
                    <div className="border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden">
                      <div
                        className="flex items-center gap-3 p-4 cursor-pointer hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors"
                        onClick={() => setExpandedPlatform(isExpanded ? null : platform.platform)}
                      >
                        <div className={`w-8 h-8 rounded-lg ${icon.bg} flex items-center justify-center`}>
                          <Globe className={`w-4 h-4 ${icon.color}`} />
                        </div>
                        <div className="flex-1">
                          <p className="font-medium text-sm">{platformNames[platform.platform] || platform.platform}</p>
                          {platform.hasApiKey && (
                            <p className="text-xs text-emerald-500">API key configured</p>
                          )}
                        </div>
                        <motion.button
                          whileTap={{ scale: 0.9 }}
                          onClick={(e) => {
                            e.stopPropagation();
                            togglePlatform(platform.platform);
                          }}
                          className="flex-shrink-0"
                        >
                          {platform.enabled ? (
                            <ToggleRight className="w-8 h-8 text-orange-500" />
                          ) : (
                            <ToggleLeft className="w-8 h-8 text-zinc-300 dark:text-zinc-600" />
                          )}
                        </motion.button>
                      </div>

                      <AnimatePresence>
                        {isExpanded && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            className="overflow-hidden"
                          >
                            <div className="p-4 pt-0 space-y-3 border-t border-zinc-100 dark:border-zinc-800">
                              <InputField
                                label="API Key / Token"
                                value={input.apiKey}
                                onChange={(val) =>
                                  setPlatformInputs({
                                    ...platformInputs,
                                    [platform.platform]: { ...input, apiKey: val },
                                  })
                                }
                                placeholder={platform.hasApiKey ? "Enter new key to replace" : "Enter your API key"}
                                type="password"
                                description={`Get your API key from ${platformNames[platform.platform] || platform.platform} developer settings`}
                              />
                              {platformHasUsername.includes(platform.platform) && (
                                <InputField
                                  label="Username"
                                  value={input.username}
                                  onChange={(val) =>
                                    setPlatformInputs({
                                      ...platformInputs,
                                      [platform.platform]: { ...input, username: val },
                                    })
                                  }
                                  placeholder="@username"
                                />
                              )}
                              {platformHasBaseUrl.includes(platform.platform) && (
                                <InputField
                                  label={platform.platform === "hashnode" ? "Publication ID" : "Blog URL"}
                                  value={input.baseUrl}
                                  onChange={(val) =>
                                    setPlatformInputs({
                                      ...platformInputs,
                                      [platform.platform]: { ...input, baseUrl: val },
                                    })
                                  }
                                  placeholder={platform.platform === "hashnode" ? "Your Hashnode publication ID" : "https://yourblog.example.com"}
                                />
                              )}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </StaggerItem>
                );
              })}
            </StaggerContainer>
          </div>
        </FadeIn>
      </div>
    </div>
  );
}
