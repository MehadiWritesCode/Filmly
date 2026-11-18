// Copyright (c) 2026 Md. Mehadi Hasan
// SPDX-License-Identifier: AGPL-3.0-only
// Additional terms under AGPL-3.0 Section 7 apply; see the NOTICE file.

import { Video } from "@/types/movie";

type Props = {
  trailer: Video;
  onClose: () => void;
};

export default function TrailerModal({ trailer, onClose }: Props) {
  return (
    <div
      className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl aspect-video"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          aria-label="Close trailer"
          className="absolute -top-10 right-0 text-white text-sm font-semibold px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
        >
          Close ✕
        </button>
        <iframe
          className="w-full h-full rounded-xl"
          src={`https://www.youtube.com/embed/${trailer.key}?autoplay=1`}
          title={trailer.name}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
    </div>
  );
}
