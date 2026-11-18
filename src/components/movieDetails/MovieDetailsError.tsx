// Copyright (c) 2026 Md. Mehadi Hasan
// SPDX-License-Identifier: AGPL-3.0-only
// Additional terms under AGPL-3.0 Section 7 apply; see the NOTICE file.

import Header from "@/components/common/Header";

type Props = {
  error: string | null;
  onGoBack: () => void;
};

export default function MovieDetailsError({ error, onGoBack }: Props) {
  return (
    <div className="min-h-screen">
      <Header />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 flex flex-col items-center text-center">
        <div className="text-6xl mb-4">🎬</div>
        <p className="text-xl text-gray-300 mb-6">
          {error || "Movie not found"}
        </p>
        <button
          onClick={onGoBack}
          className="px-5 py-2.5 rounded-full text-sm font-semibold text-white bg-white/[0.08] border border-white/[0.12] hover:bg-white/[0.14] transition-colors"
        >
          Go back
        </button>
      </div>
    </div>
  );
}
