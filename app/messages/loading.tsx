import { Tiles } from "@/components/shared/Tile";

/** What a tap on "All Messages" shows until the messages arrive. */
export default function Loading() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-10 sm:px-6 sm:pt-14">
      <header className="flex flex-col items-center gap-5 text-center">
        <h1 className="text-crimson font-display text-5xl sm:text-7xl">
          All Messages
        </h1>
        <p role="status" className="lead max-w-md">
          Getting every note from the trees…
        </p>
      </header>
      <div aria-hidden className="opacity-60">
        <div className="card mx-auto mt-24 mb-10 h-17 max-w-3xl" />
        <Tiles look="tags">
          {Array.from({ length: 6 }, (_, i) => (
            <li key={i} className="card mt-10 h-56" />
          ))}
        </Tiles>
      </div>
    </div>
  );
}
