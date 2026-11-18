"use client";

// Copyright (c) 2026 Md. Mehadi Hasan
// SPDX-License-Identifier: AGPL-3.0-only
// Additional terms under AGPL-3.0 Section 7 apply; see the NOTICE file.

import { useEffect, useState } from "react";

export default function ProgressBadge({
  season,
  episode,
  isOpen,
  onToggle,
  onSave,
  onClear,
}: {
  season?: number;
  episode?: number;
  isOpen: boolean;
  onToggle: () => void;
  onSave: (season: number, episode: number) => void;
  onClear: () => void;
}) {
  const [s, setS] = useState(season ?? 1);
  const [e, setE] = useState(episode ?? 1);

  useEffect(() => {
    if (isOpen) {
      setS(season ?? 1);
      setE(episode ?? 1);
    }
  }, [isOpen, season, episode]);

  return (
    <div
      className="absolute bottom-2 left-2 z-10"
      onClick={(ev) => {
        // Same fix as RatingBadge: preventDefault is required to stop the
        // parent <Link>'s native navigation, stopPropagation alone isn't
        // enough.
        ev.preventDefault();
        ev.stopPropagation();
      }}
    >
      <button
        onClick={onToggle}
        className={`h-7 px-2 rounded-full flex items-center justify-center text-[10px] font-bold backdrop-blur-sm transition-colors ${
          season
            ? "bg-blue-500/90 text-white"
            : "bg-black/60 text-white hover:bg-black/80"
        }`}
      >
        {season ? `S${season} · E${episode}` : "▶ Track"}
      </button>
      {isOpen && (
        <div className="absolute bottom-9 left-0 p-3 rounded-xl bg-black/90 border border-white/10 shadow-xl w-[190px] space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] text-gray-400">Season</span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setS((v) => Math.max(1, v - 1))}
                className="w-6 h-6 rounded bg-white/10 text-white text-xs"
              >
                −
              </button>
              <span className="w-6 text-center text-xs text-white">{s}</span>
              <button
                onClick={() => setS((v) => v + 1)}
                className="w-6 h-6 rounded bg-white/10 text-white text-xs"
              >
                +
              </button>
            </div>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] text-gray-400">Episode</span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setE((v) => Math.max(1, v - 1))}
                className="w-6 h-6 rounded bg-white/10 text-white text-xs"
              >
                −
              </button>
              <span className="w-6 text-center text-xs text-white">{e}</span>
              <button
                onClick={() => setE((v) => v + 1)}
                className="w-6 h-6 rounded bg-white/10 text-white text-xs"
              >
                +
              </button>
            </div>
          </div>
          <div className="flex items-center gap-2 pt-1">
            <button
              onClick={() => onSave(s, e)}
              className="flex-1 h-7 rounded-full text-[11px] font-semibold bg-blue-600 text-white hover:bg-blue-500"
            >
              Save
            </button>
            {season ? (
              <button
                onClick={onClear}
                className="h-7 px-2 rounded-full text-[11px] text-red-400 hover:bg-white/10"
              >
                Clear
              </button>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}
