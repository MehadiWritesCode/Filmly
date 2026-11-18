"use client";

// Copyright (c) 2026 Md. Mehadi Hasan
// SPDX-License-Identifier: AGPL-3.0-only
// Additional terms under AGPL-3.0 Section 7 apply; see the NOTICE file.

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";

export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const pathname = usePathname();
  const { user, isLoading, signInWithGoogle, signOut } = useAuth();
  const userMenuRef = useRef<HTMLDivElement>(null);

  const navItems = [
    { href: "/", label: "Home" },
    { href: "/popular", label: "Popular" },
    { href: "/upcoming", label: "Upcoming" },
  ];

  const isActive = (href: string) => pathname === href;

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        userMenuRef.current &&
        !userMenuRef.current.contains(e.target as Node)
      ) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <header
      className="sticky top-0 z-50 w-full"
      style={{
        // Tinted glass that carries its own color, so it always reads as
        // "glass" even when the page content behind it is pure black.
        background:
          "linear-gradient(135deg, rgba(124, 58, 237, 0.16), rgba(30, 27, 46, 0.55) 40%, rgba(59, 40, 90, 0.20))",
        backdropFilter: "blur(20px) saturate(200%)",
        WebkitBackdropFilter: "blur(20px) saturate(200%)",
        borderBottom: "1px solid rgba(255, 255, 255, 0.10)",
        boxShadow:
          "inset 0 1px 0 0 rgba(255, 255, 255, 0.10), inset 0 0 40px rgba(139, 92, 246, 0.06), 0 4px 24px rgba(0, 0, 0, 0.3)",
      }}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8 gap-4">
        <Link href="/" className="flex items-center gap-2 flex-shrink-0">
          <Image
            src="/filmly-icon.svg"
            alt="Filmly"
            width={28}
            height={28}
            className="rounded-[8px]"
            priority
          />
          <span className="text-base font-bold tracking-tight gradient-text">
            Filmly
          </span>
        </Link>

        <nav
          className="hidden md:flex items-center gap-1 rounded-full p-1.5"
          style={{
            background: "rgba(255, 255, 255, 0.06)",
            border: "1px solid rgba(255, 255, 255, 0.10)",
          }}
        >
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-full px-4 py-1.5 text-sm font-medium transition-all duration-200"
              style={{
                color: isActive(item.href)
                  ? "#fff"
                  : "rgba(209, 213, 219, 0.75)",
                background: isActive(item.href)
                  ? "rgba(255, 255, 255, 0.16)"
                  : "transparent",
                boxShadow: isActive(item.href)
                  ? "inset 0 1px 0 0 rgba(255, 255, 255, 0.18)"
                  : "none",
              }}
              onMouseEnter={(e) => {
                if (!isActive(item.href)) {
                  e.currentTarget.style.background =
                    "rgba(255, 255, 255, 0.08)";
                  e.currentTarget.style.color = "#fff";
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive(item.href)) {
                  e.currentTarget.style.background = "transparent";
                  e.currentTarget.style.color = "rgba(209, 213, 219, 0.75)";
                }
              }}
            >
              {item.label}
            </Link>
          ))}
          {user && (
            <Link
              href="/mylist"
              className="rounded-full px-4 py-1.5 text-sm font-medium transition-all duration-200"
              style={{
                color: isActive("/mylist")
                  ? "#fff"
                  : "rgba(209, 213, 219, 0.75)",
                background: isActive("/mylist")
                  ? "rgba(255, 255, 255, 0.16)"
                  : "transparent",
                boxShadow: isActive("/mylist")
                  ? "inset 0 1px 0 0 rgba(255, 255, 255, 0.18)"
                  : "none",
              }}
            >
              My List
            </Link>
          )}
        </nav>

        {/* Auth section */}
        <div className="flex items-center gap-2 flex-shrink-0">
          {isLoading ? (
            <div className="w-9 h-9 rounded-full bg-white/[0.06] animate-pulse" />
          ) : user ? (
            <div ref={userMenuRef} className="relative flex items-center">
              <button
                onClick={() => setUserMenuOpen((v) => !v)}
                className="flex items-center justify-center w-9 h-9 rounded-full overflow-hidden border border-white/20 hover:border-white/40 transition-colors"
                aria-label="User menu"
              >
                {user.user_metadata?.avatar_url ? (
                  <Image
                    src={user.user_metadata.avatar_url}
                    alt={user.user_metadata?.full_name || "User"}
                    width={36}
                    height={36}
                    className="block object-cover w-full h-full"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-violet-600/40 text-sm font-semibold">
                    {(user.email || "U").charAt(0).toUpperCase()}
                  </div>
                )}
              </button>

              {userMenuOpen && (
                <div
                  className="absolute top-full right-0 mt-2 w-48 rounded-xl overflow-hidden z-50 shadow-2xl border border-white/10"
                  style={{
                    background: "rgba(15, 15, 30, 0.98)",
                    backdropFilter: "blur(20px)",
                  }}
                >
                  <div className="px-4 py-3 border-b border-white/10">
                    <p className="text-sm font-medium text-white truncate">
                      {user.user_metadata?.full_name || "User"}
                    </p>
                    <p className="text-xs text-gray-400 truncate">
                      {user.email}
                    </p>
                  </div>
                  <Link
                    href="/mylist"
                    onClick={() => setUserMenuOpen(false)}
                    className="block px-4 py-2.5 text-sm text-gray-200 hover:bg-white/5 transition-colors md:hidden"
                  >
                    My List
                  </Link>
                  <button
                    onClick={() => {
                      setUserMenuOpen(false);
                      signOut();
                    }}
                    className="w-full text-left px-4 py-2.5 text-sm text-red-400 hover:bg-white/5 transition-colors"
                  >
                    Sign out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              onClick={signInWithGoogle}
              className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold text-white bg-white/[0.08] border border-white/[0.12] hover:bg-white/[0.14] transition-colors"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
              <span className="hidden sm:inline">Sign in</span>
            </button>
          )}

          <button
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="flex h-9 w-9 items-center justify-center rounded-full text-gray-300 hover:text-white transition-colors md:hidden"
            style={{ background: "rgba(255, 255, 255, 0.06)" }}
            aria-label="Toggle menu"
            aria-expanded={mobileMenuOpen}
          >
            <svg
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              {mobileMenuOpen ? (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              ) : (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              )}
            </svg>
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          className="md:hidden px-4 py-3 space-y-1"
          style={{ borderTop: "1px solid rgba(255, 255, 255, 0.08)" }}
        >
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileMenuOpen(false)}
              className={`block rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive(item.href)
                  ? "text-white"
                  : "text-gray-400 hover:text-white"
              }`}
              style={
                isActive(item.href)
                  ? { background: "rgba(255, 255, 255, 0.1)" }
                  : undefined
              }
            >
              {item.label}
            </Link>
          ))}
          {user && (
            <Link
              href="/mylist"
              onClick={() => setMobileMenuOpen(false)}
              className={`block rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive("/mylist")
                  ? "text-white"
                  : "text-gray-400 hover:text-white"
              }`}
              style={
                isActive("/mylist")
                  ? { background: "rgba(255, 255, 255, 0.1)" }
                  : undefined
              }
            >
              My List
            </Link>
          )}
        </nav>
      )}
    </header>
  );
}
