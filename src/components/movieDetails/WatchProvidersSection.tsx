import { WatchProviderRegion } from "@/types/movie";
import SectionHeading from "./SectionHeading";
import ProviderRow from "./ProviderRow";

type Props = {
  providerRegion?: WatchProviderRegion;
};

export default function WatchProvidersSection({ providerRegion }: Props) {
  if (!providerRegion) return null;

  return (
    <section className="pb-16">
      <SectionHeading>Where to Watch</SectionHeading>
      <div className="space-y-6">
        <ProviderRow label="Stream" providers={providerRegion.flatrate || []} />
        <ProviderRow label="Rent" providers={providerRegion.rent || []} />
        <ProviderRow label="Buy" providers={providerRegion.buy || []} />
      </div>
      <p className="text-xs text-gray-500 mt-4">
        Data provided by JustWatch via TMDB.
      </p>
    </section>
  );
}
