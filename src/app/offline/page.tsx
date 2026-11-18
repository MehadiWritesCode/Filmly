// Copyright (c) 2026 Md. Mehadi Hasan
// SPDX-License-Identifier: AGPL-3.0-only
// Additional terms under AGPL-3.0 Section 7 apply; see the NOTICE file.

export default function OfflinePage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 text-center bg-black">
      <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-6 border border-white/10 bg-white/[0.04]">
        <svg
          width="28"
          height="28"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          className="text-violet-400"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.6}
            d="M18.364 5.636a9 9 0 010 12.728m-3.536-3.536a4 4 0 010-5.656M12 12h.01M3 3l18 18"
          />
        </svg>
      </div>
      <h1 className="text-2xl font-bold text-white mb-2">You`re offline</h1>
      <p className="text-gray-400 max-w-sm">
        Filmly needs a connection to load movies and shows. Check your network
        and try again.
      </p>
    </div>
  );
}
