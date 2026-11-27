import { DiscoverApp } from "@/components/DiscoverApp";
import { getFeed, getMatches } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function Page() {
  const [initialFeed, initialMatches] = await Promise.all([
    getFeed(),
    getMatches(),
  ]);

  return (
    <DiscoverApp
      initialFeed={initialFeed}
      initialMatches={initialMatches}
    />
  );
}
