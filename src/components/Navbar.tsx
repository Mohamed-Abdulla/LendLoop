"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useQuery } from "convex/react";
import { Show, SignInButton, SignUpButton, UserButton } from "@clerk/nextjs";
import { api } from "../../convex/_generated/api";
import { NotificationBell } from "@/components/NotificationBell";

const NAV_LINKS = [
  { href: "/", label: "Browse Tools" },
  { href: "/my-tools", label: "My Tools" },
  { href: "/requests", label: "Requests" },
] as const;

export function Navbar() {
  const pathname = usePathname();
  const currentUser = useQuery(api.users.getCurrentUser);

  const links = currentUser?.role === "admin" ? [...NAV_LINKS, { href: "/admin", label: "Admin" }] : NAV_LINKS;

  return (
    <header className="sticky top-0 z-50 border-b border-[#E7E5E4] bg-[#FFFFFF]/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link
          href="/"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="flex items-center gap-2.5 font-heading text-lg font-bold tracking-tight text-[#1C1917]"
        >
          <span className="inline-flex h-3 w-3 rounded-full bg-[#15803D] ring-4 ring-[#15803D]/15" />
          <span>LendLoop</span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {links.map((link) => {
            const isActive = link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);

            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                className={`rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                  isActive ? "bg-[#15803D]/10 text-[#15803D]" : "text-[#57534E] hover:bg-[#F5F5F4] hover:text-[#1C1917]"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <Suspense fallback={<div className="h-9 w-24 animate-pulse rounded-lg bg-[#E7E5E4]/60" />}>
          <div className="flex items-center gap-2.5">
            <Show when="signed-out">
              <SignInButton mode="modal">
                <button
                  type="button"
                  className="cursor-pointer rounded-lg border border-[#E7E5E4] bg-[#FFFFFF] px-3.5 py-1.5 text-sm font-medium text-[#1C1917] transition-colors hover:border-[#15803D] hover:text-[#15803D]"
                >
                  Sign in
                </button>
              </SignInButton>
              <SignUpButton mode="modal">
                <button
                  type="button"
                  className="cursor-pointer rounded-lg bg-[#15803D] px-3.5 py-1.5 text-sm font-medium text-white transition-colors hover:bg-[#15803D]/90"
                >
                  Sign up
                </button>
              </SignUpButton>
            </Show>
            <Show when="signed-in">
              <NotificationBell />
              <UserButton
                appearance={{
                  elements: {
                    avatarBox: "h-9 w-9 ring-1 ring-[#E7E5E4]",
                  },
                }}
              />
            </Show>
          </div>
        </Suspense>
      </div>
    </header>
  );
}
