// Copyright (c) 2026 Md. Mehadi Hasan
// SPDX-License-Identifier: AGPL-3.0-only
// Additional terms under AGPL-3.0 Section 7 apply; see the NOTICE file.

import Image from "next/image";
import { IMAGE_BASE_URL } from "@/lib/constants";
import { ImageInfo } from "@/types/movie";

type Props = {
  images: ImageInfo[];
  index: number;
  movieTitle: string;
  onClose: () => void;
  onChangeIndex: (updater: (i: number | null) => number | null) => void;
};

export default function GalleryLightbox({
  images,
  index,
  movieTitle,
  onClose,
  onChangeIndex,
}: Props) {
  const image = images[index];
  if (!image) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-5xl aspect-video"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          aria-label="Close gallery"
          className="absolute -top-10 right-0 text-white text-sm font-semibold px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
        >
          Close ✕
        </button>
        <Image
          src={`${IMAGE_BASE_URL}/w1280${image.file_path}`}
          alt={`${movieTitle} gallery image`}
          fill
          className="object-contain rounded-xl"
          sizes="100vw"
        />
        {images.length > 1 && (
          <>
            <button
              onClick={() =>
                onChangeIndex((i) =>
                  i === null ? null : (i - 1 + images.length) % images.length,
                )
              }
              aria-label="Previous image"
              className="absolute left-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/50 hover:bg-black/70 flex items-center justify-center text-white"
            >
              ‹
            </button>
            <button
              onClick={() =>
                onChangeIndex((i) =>
                  i === null ? null : (i + 1) % images.length,
                )
              }
              aria-label="Next image"
              className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/50 hover:bg-black/70 flex items-center justify-center text-white"
            >
              ›
            </button>
          </>
        )}
      </div>
    </div>
  );
}
