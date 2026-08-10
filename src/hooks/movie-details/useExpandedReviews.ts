import { useState } from "react";

export function useExpandedReviews() {
  const [expandedReviews, setExpandedReviews] = useState<Set<string>>(
    new Set(),
  );

  const toggleReviewExpanded = (id: string) => {
    setExpandedReviews((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return { expandedReviews, toggleReviewExpanded };
}
