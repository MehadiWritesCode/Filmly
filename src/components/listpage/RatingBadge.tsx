"use client";

// Copyright (c) 2026 Md. Mehadi Hasan
// SPDX-License-Identifier: AGPL-3.0-only
// Additional terms under AGPL-3.0 Section 7 apply; see the NOTICE file.

// ── Personal rating badge (private, 1-10) ─────────────────────────────────
export default function RatingBadge({
  value,
  isOpen,
  onToggle,
  onPick,
}: {
  value?: number;
  isOpen: boolean;
  onToggle: () => void;
  onPick: (v: number) => void;
}) {
  return (
    <div
      className="absolute bottom-2 right-2 z-10"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
      }}
    >
      <button
        onClick={onToggle}
        className={`w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold backdrop-blur-sm transition-colors ${
          value
            ? "bg-amber-500/90 text-black"
            : "bg-black/60 text-white hover:bg-black/80"
        }`}
        aria-label="Rate this"
      >
        {value ?? "★"}
      </button>
      {isOpen && (
        <>
          {/* mobile: fixed bottom sheet */}
          <div
            className="md:hidden fixed inset-0 z-50 flex items-end"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
          >
            <div className="absolute inset-0 bg-black/40" onClick={onToggle} />
            <div className="relative w-full bg-black/95 border-t border-white/10 rounded-t-2xl p-4">
              <p className="text-sm text-gray-300 mb-3">Rate this</p>
              <div className="grid grid-cols-5 gap-2">
                {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                  <button
                    key={n}
                    onClick={() => onPick(n)}
                    className={`h-10 rounded-md text-sm font-semibold ${value === n ? "bg-amber-500 text-black" : "bg-white/[0.08] text-gray-200"}`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* desktop: existing absolute popup */}
          <div className="hidden md:grid absolute bottom-9 right-0 grid-cols-5 gap-1 p-2 rounded-xl bg-black/90 border border-white/10 shadow-xl w-[168px]">
            {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
              <button
                key={n}
                onClick={() => onPick(n)}
                className={`w-7 h-7 rounded-md text-xs font-semibold ${value === n ? "bg-amber-500 text-black" : "bg-white/[0.08] text-gray-200"}`}
              >
                {n}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
