"use client";

// Copyright (c) 2026 Md. Mehadi Hasan
// SPDX-License-Identifier: AGPL-3.0-only
// Additional terms under AGPL-3.0 Section 7 apply; see the NOTICE file.

import { MediaTab } from "@/types/upcoming";

type Props = {
  activeTab: MediaTab;
  onChange: (tab: MediaTab) => void;
};

export default function MediaTabs({ activeTab, onChange }: Props) {
  return (
    <div className="flex items-center gap-2 mb-6">
      {(["movie", "tv"] as MediaTab[]).map((tab) => (
        <button
          key={tab}
          onClick={() => onChange(tab)}
          className={`h-9 px-4 rounded-full text-sm font-semibold transition-colors ${
            activeTab === tab
              ? "bg-violet-600 text-white"
              : "bg-white/[0.06] border border-white/10 text-gray-300 hover:bg-white/[0.1]"
          }`}
        >
          {tab === "movie" ? "Movies" : "TV Shows"}
        </button>
      ))}
    </div>
  );
}
