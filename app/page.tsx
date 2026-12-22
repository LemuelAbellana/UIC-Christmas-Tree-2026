import { TimeCapsule } from "@/components/capsule/TimeCapsule";
import { LiveUpdates } from "@/components/shared/LiveUpdates";
import { Timeline } from "@/components/timeline/Timeline";
import { TreeSection } from "@/components/tree/TreeSection";
import { latest } from "@/lib/latest";

// Always read the latest messages, goals and counts from the database.
export const dynamic = "force-dynamic";

/** "/?tree=6" starts with tree 6 in the center. Without it: the newest trees. */
export default async function Home({ searchParams }: PageProps<"/">) {
  const tree = Number((await searchParams).tree);
  // Before everything else: something posted in between then loads again instead of being missed.
  const version = await latest();

  return (
    <>
      <TreeSection
        wanted={Number.isInteger(tree) && tree > 0 ? tree : undefined}
      />
      <Timeline />
      <TimeCapsule />
      <LiveUpdates version={version} />
    </>
  );
}
