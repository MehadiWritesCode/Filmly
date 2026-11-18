// Copyright (c) 2026 Md. Mehadi Hasan
// SPDX-License-Identifier: AGPL-3.0-only
// Additional terms under AGPL-3.0 Section 7 apply; see the NOTICE file.

import { Review } from "@/types/movie";
import SectionHeading from "./SectionHeading";
import ReviewCard from "./ReviewCard";

type Props = {
  reviews: Review[];
  expandedReviews: Set<string>;
  onToggleExpanded: (id: string) => void;
};

export default function ReviewsSection({
  reviews,
  expandedReviews,
  onToggleExpanded,
}: Props) {
  if (reviews.length === 0) return null;

  return (
    <section className="pb-16">
      <SectionHeading>Reviews</SectionHeading>
      <div className="space-y-5">
        {reviews.slice(0, 5).map((review) => (
          <ReviewCard
            key={review.id}
            review={review}
            isExpanded={expandedReviews.has(review.id)}
            onToggleExpanded={onToggleExpanded}
          />
        ))}
      </div>
    </section>
  );
}
