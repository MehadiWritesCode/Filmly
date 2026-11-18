"use client";

// Copyright (c) 2026 Md. Mehadi Hasan
// SPDX-License-Identifier: AGPL-3.0-only
// Additional terms under AGPL-3.0 Section 7 apply; see the NOTICE file.

import Header from "@/components/common/Header";

export default function SignInPrompt({
  signInWithGoogle,
}: {
  signInWithGoogle: () => void;
}) {
  return (
    <div className="min-h-screen">
      <Header />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 flex flex-col items-center text-center">
        <div className="text-6xl mb-4">📋</div>
        <h1 className="text-2xl font-bold mb-2">Sign in to see your lists</h1>
        <p className="text-gray-400 mb-6">
          Save movies & TV shows into custom lists and rate what you&apos;ve
          watched.
        </p>
        <button
          onClick={signInWithGoogle}
          className="px-6 py-3 rounded-full text-sm font-semibold text-white bg-violet-600 hover:bg-violet-500 transition-colors"
        >
          Sign in with Google
        </button>
      </div>
    </div>
  );
}
