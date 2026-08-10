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
