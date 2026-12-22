import type { Metadata } from "next";
import Link from "next/link";
import { FloatingCloud } from "@/components/shared/Clouds";
import { LiveUpdates } from "@/components/shared/LiveUpdates";
import { Pending } from "@/components/shared/Pending";
import { GiftTag, Tiles } from "@/components/shared/Tile";
import { AUDIENCES, isAudience } from "@/lib/audience";
import { readBefore } from "@/lib/capsule/goal";
import { latest } from "@/lib/latest";
import { timeAgo } from "@/lib/time-ago";
import { countMessages, listMessages } from "@/lib/tree/messages";

export const metadata: Metadata = { title: "All Messages" };
export const dynamic = "force-dynamic";

const TABS = [{ id: "all", label: "All" } as const, ...AUDIENCES];

export default async function MessagesPage({
  searchParams,
}: PageProps<"/messages">) {
  const query = await searchParams;
  const audience = isAudience(query.for) ? query.for : null;
  const active = audience ?? "all";
  const before = readBefore(query.before);
  const version = await latest(); // first, see app/page.tsx
  const [counts, { messages, next }] = await Promise.all([
    countMessages(),
    listMessages(audience, before),
  ]);

  return (
    <div className="mx-auto max-w-6xl px-4 pt-10 sm:px-6 sm:pt-14">
      <FloatingCloud className="top-28 -left-24 -z-10 w-64 lg:left-4 lg:w-80" />
      <FloatingCloud className="top-52 -right-28 -z-10 w-60 lg:right-6 lg:w-72" />
      <header className="flex flex-col items-center gap-5 text-center">
        <h1 className="text-crimson font-display text-5xl sm:text-7xl">
          All Messages
        </h1>
        <p className="lead max-w-md">
          Every note UIC has hung on the trees this Christmas.
        </p>
        <Link
          href="/#tree"
          className="btn btn-primary has-data-pending:opacity-60"
        >
          Hang an Ornament
          <Pending />
        </Link>
      </header>
      <nav
        aria-label="Who the messages are for"
        className="card mx-auto mt-8 mb-10 flex max-w-3xl gap-0.5 p-1.5 sm:gap-1 sm:p-2"
      >
        {TABS.map((tab) => (
          <Link
            key={tab.id}
            href={tab.id === "all" ? "/messages" : `/messages?for=${tab.id}`}
            scroll={false}
            aria-current={tab.id === active ? "page" : undefined}
            className="has-data-pending:bg-mint not-aria-[current]:hover:bg-mint aria-[current]:bg-green aria-[current]:text-cloud flex min-h-14 flex-1 flex-col items-center justify-center gap-1 rounded-xl py-2 text-[15px] font-bold transition-colors duration-200 sm:flex-row sm:gap-2 sm:text-lg"
          >
            {tab.label}
            <span className="count-pill">{counts[tab.id]}</span>
            <Pending />
          </Link>
        ))}
      </nav>

      {messages.length > 0 ? (
        <Tiles look="tags">
          {messages.map((message) => (
            <GiftTag
              key={message.id}
              to={AUDIENCES.find((a) => a.id === message.audience)!}
              body={message.body}
              name={message.name}
              createdAt={message.createdAt}
              ago={timeAgo(message.createdAt)}
            />
          ))}
        </Tiles>
      ) : (
        <div className="card mx-auto max-w-md px-6 py-10 text-center">
          <p className="font-display text-crimson text-3xl">
            {before ? "That was the last message" : "No messages here yet"}
          </p>
          <p className="mt-3 text-lg">
            {before
              ? "There is nothing older to read."
              : "Yours can be the first one."}
          </p>
        </div>
      )}

      {(before || next) && (
        <nav
          aria-label="More messages"
          className="mt-10 flex flex-wrap justify-center gap-3"
        >
          {before && (
            <Link
              href={audience ? `/messages?for=${audience}` : "/messages"}
              className="btn btn-outline has-data-pending:opacity-60"
            >
              Back to newest
              <Pending />
            </Link>
          )}
          {next && (
            <Link
              href={`/messages?${audience ? `for=${audience}&` : ""}before=${next}`}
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
