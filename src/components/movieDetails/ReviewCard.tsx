// Copyright (c) 2026 Md. Mehadi Hasan
// SPDX-License-Identifier: AGPL-3.0-only
// Additional terms under AGPL-3.0 Section 7 apply; see the NOTICE file.

import Image from "next/image";
import { IMAGE_BASE_URL } from "@/lib/constants";
import { Review } from "@/types/movie";

type Props = {
  review: Review;
  isExpanded: boolean;
  onToggleExpanded: (id: string) => void;
};

export default function ReviewCard({
  review,
  isExpanded,
  onToggleExpanded,
}: Props) {
  const isLong = review.content.length > 320;
  const displayText =
    isLong && !isExpanded ? review.content.slice(0, 320) + "…" : review.content;

  return (
    <div className="p-5 rounded-2xl bg-white/[0.04] border border-white/10">
      <div className="flex items-center gap-3 mb-3">
        <div className="relative w-9 h-9 rounded-full overflow-hidden bg-violet-600/40 flex items-center justify-center flex-shrink-0">
          {review.author_details.avatar_path &&
          !review.author_details.avatar_path.startsWith("/http") ? (
            <Image
              src={`${IMAGE_BASE_URL}/w45${review.author_details.avatar_path}`}
              alt={review.author}
              fill
              className="object-cover"
              sizes="36px"
            />
          ) : (
            <span className="text-sm font-semibold">
              {review.author.charAt(0).toUpperCase()}
            </span>
          )}
        </div>
        <div>
          <p className="text-sm font-semibold">{review.author}</p>
          <p className="text-xs text-gray-500">
            {new Date(review.created_at).toLocaleDateString("en-US", {
              year: "numeric",
              month: "short",
              day: "numeric",
            })}
          </p>
        </div>
        {typeof review.author_details.rating === "number" && (
          <span className="ml-auto inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-gradient-to-r from-violet-600/30 to-purple-600/30 border border-violet-500/30 text-xs font-semibold">
            ★ {review.author_details.rating}
          </span>
        )}
      </div>
      <p className="text-sm text-gray-300 leading-relaxed whitespace-pre-line">
        {displayText}
      </p>
      {isLong && (
        <button
          onClick={() => onToggleExpanded(review.id)}
          className="mt-2 text-xs font-semibold text-violet-400 hover:text-violet-300"
        >
          {isExpanded ? "Show less" : "Read more"}
        </button>
      )}
    </div>
  );
}
