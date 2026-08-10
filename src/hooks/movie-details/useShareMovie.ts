import { useState } from "react";
import { MovieDetail } from "@/types/movie";

export function useShareMovie(movie: MovieDetail | null) {
  const [copied, setCopied] = useState(false);

  const handleShare = async () => {
    if (!movie) return;
    const shareData = {
      title: movie.title,
      text: movie.tagline || movie.overview,
      url: typeof window !== "undefined" ? window.location.href : "",
    };
    try {
      if (navigator.share) {
        await navigator.share(shareData);
        return;
      }
    } catch {
      // user cancelled share — fall through to copy
    }
    try {
      await navigator.clipboard.writeText(shareData.url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard unavailable — ignore
    }
  };

  return { copied, handleShare };
}
