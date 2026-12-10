import { Suspense } from "react";
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import {
  ClerkProvider,
  Show,
  SignInButton,
  SignUpButton,
  UserButton,
} from "@clerk/nextjs";
import { ConvexClientProvider } from "@/components/providers/convex-client-provider";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "LendLoop — Neighborhood Tool Lending",
  description:
    "Self-hosted neighborhood tool lending platform powered by Next.js, Convex, Clerk, and n8n.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider>
      <html
        lang="en"
        className={`${geistSans.variable} ${geistMono.variable} dark h-full antialiased`}
      >
        <body
          className="min-h-full flex flex-col bg-[#090C10] text-zinc-100 selection:bg-[#10B981]/30 selection:text-[#10B981]"
          style={
            {
              "--lendloop-obsidian": "#090C10",
              "--lendloop-emerald": "#10B981",
              "--lendloop-amber": "#F59E0B",
            } as React.CSSProperties
          }
        >
          <ConvexClientProvider>
            <header className="sticky top-0 z-50 border-b border-zinc-800/80 bg-[#090C10]/90 backdrop-blur-md">
              <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6">
                <Link
                  href="/"
                  className="flex items-center gap-2 font-semibold tracking-tight text-zinc-100"
                >
                  <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#10B981]" />
                  <span>LendLoop</span>
                </Link>
                <nav className="flex items-center gap-6 text-sm font-medium text-zinc-400">
                  <Link
                    href="/"
                    className="transition-colors hover:text-[#10B981]"
                  >
                    Catalog
                  </Link>
                  <Link
                    href="/architecture"
                    className="transition-colors hover:text-[#F59E0B]"
                  >
                    Architecture
                  </Link>
                  <Suspense
                    fallback={
                      <div className="h-8 w-24 animate-pulse rounded-md bg-zinc-800/60" />
                    }
                  >
                    <div className="flex items-center gap-3">
                      <Show when="signed-out">
                        <SignInButton mode="modal">
                          <button
                            type="button"
                            className="cursor-pointer rounded-md border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:border-[#10B981] hover:text-[#10B981]"
                          >
                            Sign in
                          </button>
                        </SignInButton>
                        <SignUpButton mode="modal">
                          <button
                            type="button"
                            className="cursor-pointer rounded-md bg-[#10B981] px-3 py-1.5 text-xs font-medium text-[#090C10] transition-colors hover:bg-[#10B981]/90"
                          >
                            Sign up
                          </button>
                        </SignUpButton>
                      </Show>
                      <Show when="signed-in">
                        <UserButton
                          appearance={{
                            elements: {
                              avatarBox: "h-8 w-8 ring-1 ring-zinc-700",
                            },
                          }}
                        />
                      </Show>
                    </div>
                  </Suspense>
                </nav>
              </div>
            </header>
            <main className="flex-1">{children}</main>
          </ConvexClientProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
