import type { Metadata } from "next";
import Link from "next/link";
import { FloatingCloud } from "@/components/shared/Clouds";
import { LiveUpdates } from "@/components/shared/LiveUpdates";
import { Pending } from "@/components/shared/Pending";
import { PaperNote, Tiles } from "@/components/shared/Tile";
import { readBefore } from "@/lib/capsule/goal";
import { countGoals, listGoals } from "@/lib/capsule/goals";
import { latest } from "@/lib/latest";
import { timeAgo } from "@/lib/time-ago";

export const metadata: Metadata = { title: "All Goals" };
export const dynamic = "force-dynamic";

export default async function GoalsPage({ searchParams }: PageProps<"/goals">) {
  const before = readBefore((await searchParams).before);
  const version = await latest(); // first, see app/page.tsx
  const [count, { goals, next }] = await Promise.all([
    countGoals(),
    listGoals(before),
  ]);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-10 pb-8 sm:px-6 sm:pt-14">
      <FloatingCloud className="top-28 -left-24 -z-10 w-64 lg:left-4 lg:w-80" />
      <FloatingCloud className="top-52 -right-28 -z-10 w-60 lg:right-6 lg:w-72" />
      <header className="mb-10 flex flex-col items-center gap-5 text-center sm:mb-12">
        <h1 className="text-crimson font-display text-5xl sm:text-7xl">
          All Goals{" "}
          <span className="count-pill align-middle text-lg!">{count}</span>
        </h1>
        <p className="lead">What UIC is aiming for next year.</p>
        <Link
          href="/#time-capsule"
          className="btn btn-primary has-data-pending:opacity-60"
        >
          Write a goal
          <Pending />
        </Link>
      </header>

      {goals.length > 0 ? (
        <Tiles look="notes">
          {goals.map((goal) => (
            <PaperNote
              key={goal.id}
              body={goal.body}
              name={goal.name}
              createdAt={goal.createdAt}
              ago={timeAgo(goal.createdAt)}
            />
          ))}
        </Tiles>
      ) : (
        <div className="card mx-auto max-w-md px-6 py-10 text-center">
          <p className="font-display text-crimson text-3xl">
            {before ? "That was the last goal" : "The capsule is still empty"}
          </p>
          <p className="mt-3 text-lg">
            {before
              ? "There is nothing older to read."
              : "Yours can be the very first one."}
          </p>
        </div>
      )}

      {(before || next) && (
        <nav
          aria-label="More goals"
          className="mt-10 flex flex-wrap justify-center gap-3"
        >
          {before && (
            <Link
              href="/goals"
              className="btn btn-outline has-data-pending:opacity-60"
            >
              Back to newest
              <Pending />
            </Link>
          )}
          {next && (
            <Link
              href={`/goals?before=${next}`}
              className="btn btn-outline has-data-pending:opacity-60"
            >
              Show more
              <Pending />
            </Link>
          )}
        </nav>
      )}
      <LiveUpdates version={version} list />
    </div>
  );
}
