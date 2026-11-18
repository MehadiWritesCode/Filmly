// Copyright (c) 2026 Md. Mehadi Hasan
// SPDX-License-Identifier: AGPL-3.0-only
// Additional terms under AGPL-3.0 Section 7 apply; see the NOTICE file.

import Header from "@/components/common/Header";

export default function MovieDetailsSkeleton() {
  return (
    <div className="min-h-screen">
      <Header />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="h-[50vh] rounded-2xl bg-white/[0.06] animate-pulse" />
        <div className="mt-8 space-y-3">
          <div className="h-8 w-1/3 rounded-lg bg-white/[0.06] animate-pulse" />
          <div className="h-4 w-2/3 rounded-lg bg-white/[0.06] animate-pulse" />
        </div>
      </div>
    </div>
  );
}
