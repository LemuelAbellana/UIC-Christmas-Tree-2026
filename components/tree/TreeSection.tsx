import { FloatingCloud } from "@/components/shared/Clouds";
import { getTrees, ornamentsLeft } from "@/lib/tree/messages";
import { getVisitorId } from "@/lib/visitor";
import { TreeStage } from "./TreeStage";

export async function TreeSection({ wanted }: { wanted?: number }) {
  const [shown, left] = await Promise.all([
    getTrees(wanted),
    getVisitorId().then(ornamentsLeft),
  ]);

  return (
    <section
      id="tree"
      className="relative isolate z-10 overflow-clip pt-10 pb-8 sm:pt-12"
    >
      <FloatingCloud className="top-8 -left-24 w-56 sm:left-4 sm:w-96" />
      <FloatingCloud className="top-40 -right-28 w-56 sm:right-6 sm:w-80" />
      {/* z-10: in front of the glow around the star. */}
      <h1 className="text-crimson font-display relative z-10 px-4 text-center text-[min(62px,16vw)] leading-[0.95] font-normal sm:text-[88px]">
        UIC Christmas Tree
      </h1>
      <TreeStage
        {...shown}
        wanted={wanted && wanted <= shown.trees ? wanted : undefined}
        left={left}
      />
    </section>
  );
}
