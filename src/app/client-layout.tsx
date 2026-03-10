"use client";

import { ThemeProvider } from "@/lib/theme-context";
import { AuthProvider } from "@/lib/auth-context";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { PageTransition } from "@/components/animations/page-transition";
import { usePathname } from "next/navigation";

export function ClientLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isEditorPage = pathname.startsWith("/editor");

  return (
    <AuthProvider>
      <ThemeProvider>
        <Navbar />
        <main className="min-h-screen pt-16">
          <PageTransition>{children}</PageTransition>
        </main>
        {!isEditorPage && <Footer />}
      </ThemeProvider>
    </AuthProvider>
  );
}
