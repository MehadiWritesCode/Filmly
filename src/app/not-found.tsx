// Copyright (c) 2026 Md. Mehadi Hasan
// SPDX-License-Identifier: AGPL-3.0-only
// Additional terms under AGPL-3.0 Section 7 apply; see the NOTICE file.

import Link from "next/link";

export default function NotFound() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-black flex items-center justify-center px-6">
      {/* Signature film-strip perforation edge */}
      <div
        className="absolute top-0 left-0 right-0 h-2.5 opacity-50"
        style={{
          background:
            "repeating-linear-gradient(90deg, rgba(255,255,255,0.18) 0px, rgba(255,255,255,0.18) 6px, transparent 6px, transparent 20px)",
        }}
      />

      <div className="absolute inset-0 bg-gradient-to-b from-violet-950/25 via-black to-black" />
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-violet-600 rounded-full blur-[120px] opacity-[0.12]" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-fuchsia-600 rounded-full blur-[120px] opacity-[0.08]" />
      </div>

      <div className="relative text-center max-w-md">
        <div className="relative inline-flex mb-8">
          <div className="absolute inset-0 rounded-2xl bg-violet-600/15 blur-xl" />
          <div
            className="relative w-16 h-16 rounded-2xl flex items-center justify-center"
            style={{
              background: "rgba(255, 255, 255, 0.06)",
              backdropFilter: "blur(16px) saturate(180%)",
              WebkitBackdropFilter: "blur(16px) saturate(180%)",
              border: "1px solid rgba(255, 255, 255, 0.14)",
              boxShadow: "inset 0 1px 0 0 rgba(255, 255, 255, 0.12)",
            }}
          >
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
              <path
                d="M3 8.5L4.8 4h2.1l-1.4 4.5M8.5 8.5L9.9 4H12l-1.4 4.5M14 8.5L15.4 4h2.1l-1.4 4.5M3 8.5h18v11a1 1 0 01-1 1H4a1 1 0 01-1-1v-11z"
                stroke="url(#notFoundGradient)"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
              <defs>
                <linearGradient
                  id="notFoundGradient"
                  x1="3"
                  y1="4"
                  x2="21"
                  y2="20"
                >
                  <stop stopColor="#c4b5fd" />
                  <stop offset="1" stopColor="#f0abfc" />
                </linearGradient>
              </defs>
            </svg>
          </div>
        </div>

        <p className="text-8xl font-bold tracking-tight bg-gradient-to-r from-violet-300 via-purple-300 to-pink-300 bg-clip-text text-transparent mb-4">
          404
        </p>
        <h1 className="text-2xl font-bold text-white mb-3">
          This scene didn&apos;t make the final cut
        </h1>
        <p className="text-gray-400 mb-8 leading-relaxed">
          The page you&apos;re looking for doesn&apos;t exist or may have been
          moved.
        </p>

        <div className="flex items-center justify-center gap-3 flex-wrap">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold text-white bg-violet-600 hover:bg-violet-500 transition-colors shadow-lg shadow-violet-600/30"
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M3 12l9-9 9 9M5 10v10a1 1 0 001 1h4v-6h4v6h4a1 1 0 001-1V10"
              />
            </svg>
            Back to Home
          </Link>
          <Link
            href="/search"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5"
            style={{
              background: "rgba(255, 255, 255, 0.10)",
              backdropFilter: "blur(16px) saturate(180%)",
              WebkitBackdropFilter: "blur(16px) saturate(180%)",
              border: "1px solid rgba(255, 255, 255, 0.18)",
              boxShadow: "inset 0 1px 0 0 rgba(255, 255, 255, 0.15)",
            }}
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
            Search Instead
          </Link>
        </div>
      </div>
    </div>
  );
}
