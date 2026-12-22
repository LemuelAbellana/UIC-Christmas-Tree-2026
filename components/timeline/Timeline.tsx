import { getEvents } from "@/lib/timeline/events";
import { MONTHS, layoutFor, monthInManila } from "@/lib/timeline/months";
import { EventCard } from "./EventCard";
import { Months } from "./Months";

export async function Timeline() {
  const events = await getEvents();
  const byMonth = Map.groupBy(events, (event) => event.month);

  return (
    <section
      id="our-2026"
      aria-labelledby="our-2026-heading"
      className="mx-auto w-full max-w-6xl -scroll-mt-10 px-4 py-12 sm:px-6"
    >
      <div className="rise mb-2 text-center">
        <h2 id="our-2026-heading" className="section-heading">
          Our 2026
        </h2>
        <p className="lead mt-2">Tap a light to look back at that month.</p>
      </div>

      {events.length === 0 ? (
        <p className="card mx-auto max-w-md p-8 text-center">
          The photos from this year are still being sorted. Come back soon to
          look back at 2026 with us.
        </p>
      ) : (
        <Months start={monthInManila()}>
          {MONTHS.map((name, i) => {
            const monthEvents = byMonth.get(i + 1);
            if (!monthEvents)
              return (
                <p key={name} className="py-10 text-center">
                  No photos from {name} yet.
                </p>
              );
            const layout = layoutFor(monthEvents.length);
            return (
              <ul
                key={name}
                className={`rise -mx-4 -mb-5 flex grow snap-x snap-mandatory scroll-px-4 [scrollbar-width:none] [scrollbar-color:var(--color-peach-deep)_transparent] gap-4 overflow-x-auto overflow-y-hidden px-4 pt-3 pb-10 sm:-mx-6 sm:scroll-px-6 sm:[scrollbar-width:thin] sm:px-6 lg:justify-center-safe lg:gap-6 lg:pointer-coarse:mx-[calc(50%-50vw)] lg:pointer-fine:mx-auto lg:pointer-fine:mb-0 lg:pointer-fine:w-full lg:pointer-fine:flex-wrap lg:pointer-fine:overflow-visible lg:pointer-fine:px-0 lg:pointer-fine:pb-5 ${layout === "pairs" ? "lg:pointer-fine:max-w-3xl" : ""}`}
              >
                {monthEvents.map((event, index) => (
                  <EventCard
                    key={event.id}
                    event={event}
                    index={index}
                    layout={layout}
                  />
                ))}
              </ul>
            );
          })}
        </Months>
      )}
    </section>
  );
}
