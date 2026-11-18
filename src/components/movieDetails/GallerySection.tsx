// Copyright (c) 2026 Md. Mehadi Hasan
// SPDX-License-Identifier: AGPL-3.0-only
// Additional terms under AGPL-3.0 Section 7 apply; see the NOTICE file.

import Image from "next/image";
import { IMAGE_BASE_URL } from "@/lib/constants";
import { ImageInfo } from "@/types/movie";
import SectionHeading from "./SectionHeading";

type Props = {
  images: ImageInfo[];
  movieTitle: string;
  onOpenLightbox: (index: number) => void;
};

export default function GallerySection({
  images,
  movieTitle,
  onOpenLightbox,
}: Props) {
  if (images.length === 0) return null;

  return (
    <section className="pb-16">
      <SectionHeading>Gallery</SectionHeading>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
        {images.map((img, i) => (
          <button
            key={img.file_path + i}
            onClick={() => onOpenLightbox(i)}
            className="relative aspect-video rounded-xl overflow-hidden border border-white/10 bg-white/[0.06] hover:opacity-80 transition-opacity"
          >
            <Image
              src={`${IMAGE_BASE_URL}/w500${img.file_path}`}
              alt={`${movieTitle} still ${i + 1}`}
              fill
              className="object-cover"
              sizes="300px"
            />
          </button>
        ))}
      </div>
    </section>
  );
}
