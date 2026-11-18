// Copyright (c) 2026 Md. Mehadi Hasan
// SPDX-License-Identifier: AGPL-3.0-only
// Additional terms under AGPL-3.0 Section 7 apply; see the NOTICE file.

import Image from "next/image";
import { IMAGE_BASE_URL, POSTER_SIZES } from "@/lib/constants";
import { Cast } from "@/types/movie";
import SectionHeading from "./SectionHeading";

type Props = {
  cast: Cast[];
  showAll: boolean;
  onToggleShowAll: () => void;
};

export default function CastSection({ cast, showAll, onToggleShowAll }: Props) {
  if (cast.length === 0) return null;

  return (
    <section className="pb-16">
      <SectionHeading>Top Cast</SectionHeading>
      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-4">
        {(showAll ? cast : cast.slice(0, 12)).map((member) => (
          <div key={member.id} className="text-center">
            <div className="relative aspect-square rounded-full overflow-hidden bg-white/[0.06] border border-white/10 mb-2">
              {member.profile_path ? (
                <Image
                  src={`${IMAGE_BASE_URL}/${POSTER_SIZES.small}${member.profile_path}`}
                  alt={member.name}
                  fill
                  className="object-cover"
                  sizes="96px"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-2xl">
                  🎭
                </div>
              )}
            </div>
            <p className="text-sm font-medium truncate">{member.name}</p>
            <p className="text-xs text-gray-400 truncate">{member.character}</p>
          </div>
        ))}
      </div>

      {cast.length > 12 && (
        <div className="flex justify-center mt-8">
          <button
            onClick={onToggleShowAll}
            className="px-5 py-2.5 rounded-full text-sm font-semibold text-white bg-white/[0.08] border border-white/[0.12] hover:bg-white/[0.14] transition-colors"
          >
            {showAll ? "Show less" : `Show all ${cast.length} cast`}
          </button>
        </div>
      )}
    </section>
  );
}
