import { Tiles } from "@/components/shared/Tile";

/** What a tap on "All Goals" shows until the goals arrive. */
export default function Loading() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-10 pb-8 sm:px-6 sm:pt-14">
      <header className="mb-26 flex flex-col items-center gap-5 text-center sm:mb-28">
        <h1 className="text-crimson font-display text-5xl sm:text-7xl">
          All Goals
        </h1>
        <p role="status" className="lead">
          Opening the capsule…
        </p>
      </header>
      <div aria-hidden className="opacity-60">
        <Tiles look="notes">
          {Array.from({ length: 6 }, (_, i) => (
            <li key={i} className="card h-56" />
          ))}
        </Tiles>
      </div>
    </div>
  );
}
