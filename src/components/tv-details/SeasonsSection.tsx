import { SeasonSummary, Episode } from "@/types/tv";
import SectionHeading from "./SectionHeading";
import SeasonAccordionItem from "./SeasonAccordionItem";

type Props = {
  seasons: SeasonSummary[];
  expandedSeason: number | null;
  seasonEpisodes: Record<number, Episode[]>;
  loadingSeason: number | null;
  seasonError: Record<number, string>;
  onToggleSeason: (seasonNumber: number) => void;
};

export default function SeasonsSection({
  seasons,
  expandedSeason,
  seasonEpisodes,
  loadingSeason,
  seasonError,
  onToggleSeason,
}: Props) {
  if (seasons.length === 0) return null;

  return (
    <section className="pb-16">
      <SectionHeading>Seasons</SectionHeading>
      <div className="space-y-3">
        {seasons.map((season) => (
          <SeasonAccordionItem
            key={season.id}
            season={season}
            isExpanded={expandedSeason === season.season_number}
            episodes={seasonEpisodes[season.season_number]}
            isLoading={loadingSeason === season.season_number}
            error={seasonError[season.season_number]}
            onToggle={onToggleSeason}
          />
        ))}
      </div>
    </section>
  );
}
