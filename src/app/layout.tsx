import { Suspense } from "react";
import type { Metadata } from "next";
import { Plus_Jakarta_Sans, DM_Sans, Geist_Mono } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import { Toaster } from "sonner";
import { ConvexClientProvider } from "@/components/providers/convex-client-provider";
import { Navbar } from "@/components/Navbar";
import { SyncUser } from "@/components/SyncUser";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
});

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "LendLoop — Neighborhood Tool-Lending Board",
    template: "%s | LendLoop",
  },
  description:
    "Borrow and lend neighborhood tools with trusted neighbors. Browse available tools, request dates, and track returns.",
  keywords: [
    "LendLoop",
    "neighborhood tool lending",
    "tool library",
    "community sharing",
    "borrow tools",
  ],
  openGraph: {
    title: "LendLoop — Neighborhood Tool-Lending Board",
    description:
      "Borrow and lend neighborhood tools with trusted neighbors. Browse available tools, request dates, and track returns.",
    type: "website",
    siteName: "LendLoop",
  },
  twitter: {
    card: "summary_large_image",
    title: "LendLoop — Neighborhood Tool-Lending Board",
    description:
      "Borrow and lend neighborhood tools with trusted neighbors.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider>
      <html lang="en" className={`${plusJakarta.variable} ${dmSans.variable} ${geistMono.variable} h-full antialiased`}>
        <body className="min-h-full flex flex-col bg-[#FAF8F5] text-[#1C1917] selection:bg-[#15803D]/20 selection:text-[#15803D]">
          <ConvexClientProvider>
            <SyncUser />
            <Suspense fallback={null}>
              <Navbar />
            </Suspense>
            <main className="flex-1">{children}</main>
            <Toaster richColors position="top-right" />
          </ConvexClientProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
