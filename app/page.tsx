import { TimeCapsule } from "@/components/capsule/TimeCapsule";
import { Timeline } from "@/components/timeline/Timeline";
import { TreeSection } from "@/components/tree/TreeSection";

// Always read the latest messages, goals and counts from the database.
export const dynamic = "force-dynamic";

/** "/?tree=6" starts with tree 6 in the center. Without it: the newest trees. */
export default async function Home({ searchParams }: PageProps<"/">) {
  const tree = Number((await searchParams).tree);

  return (
    <>
      <TreeSection
        wanted={Number.isInteger(tree) && tree > 0 ? tree : undefined}
      />
      <Timeline />
      <TimeCapsule />
    </>
  );
}
