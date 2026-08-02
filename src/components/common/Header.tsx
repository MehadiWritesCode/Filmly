"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  const navItems = [
    { href: "/", label: "Home" },
    { href: "/popular", label: "Popular" },
    { href: "/upcoming", label: "Upcoming" },
    { href: "/top-rated", label: "Top Rated" },
  ];

  const isActive = (href: string) => pathname === href;

  return (
    <header
      className="sticky top-0 z-50 w-full"
      style={{
        background: "rgba(15, 15, 25, 0.55)",
        backdropFilter: "blur(24px) saturate(180%)",
        WebkitBackdropFilter: "blur(24px) saturate(180%)",
        borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
        boxShadow: "inset 0 1px 0 0 rgba(255, 255, 255, 0.06)",
      }}
    >
      {/* Fixed height, own padding — do NOT reuse .container-main here, it's built for page sections (py-8/py-12), not a nav bar */}
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2">
          <span className="text-xl leading-none">🎬</span>
          <span className="text-base font-bold tracking-tight gradient-text">
            Filmly
          </span>
        </Link>

        {/* Grouped into one glass capsule, Apple segmented-control style,
            instead of individual links floating loose on the bar */}
        <nav
          className="hidden md:flex items-center gap-1 rounded-full p-1.5"
          style={{
            background: "rgba(255, 255, 255, 0.05)",
            border: "1px solid rgba(255, 255, 255, 0.08)",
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
        </nav>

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
        </nav>
      )}
    </header>
  );
}
