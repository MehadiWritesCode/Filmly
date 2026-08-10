import { Genre } from "@/types/movie";
import { UpcomingFilters } from "@/hooks/upcoming/useUpcomingFilters";

export type ProviderOption = { id: number; name: string };

export type FilterBarProps = {
  filters: UpcomingFilters;
  genres: Genre[];
  providerOptions: ProviderOption[];
  providerLabel: string;
};
