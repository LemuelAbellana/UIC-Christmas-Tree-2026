import type { TimelineEvent } from "@/lib/timeline/events";
import type { layoutFor } from "@/lib/timeline/months";
import { AttendButton } from "./AttendButton";
import { EventPhoto } from "./EventPhoto";

/** The "lg:" parts are for wide screens. Phones and iPads swipe sideways. */
const LAYOUTS = {
  feature: {
    card: "w-full max-w-md lg:max-w-4xl lg:self-center lg:flex-row lg:items-center lg:gap-8 lg:pr-8",
    photo: "lg:w-3/5",
    sizes: "(min-width: 1024px) 520px, (min-width: 480px) 430px, 90vw",
  },
  pairs: {
    card: "w-[84%] sm:w-80 lg:w-[22rem]",
    photo: "",
    sizes: "(min-width: 1024px) 340px, (min-width: 640px) 300px, 80vw",
  },
  threes: {
    card: "w-[84%] sm:w-80 lg:w-[19.5rem]",
    photo: "",
    sizes: "(min-width: 640px) 310px, 80vw",
  },
};

const TILTS = [
  "-rotate-[1.2deg]",
  "",
  "rotate-1",
  "rotate-[1.2deg]",
  "",
  "-rotate-1",
];

/** One event as a printed snapshot: white frame, wider at the bottom. */
export function EventCard({
  event,
  index,
  layout,
}: {
  event: TimelineEvent;
  index: number;
  layout: ReturnType<typeof layoutFor>;
}) {
  const style = LAYOUTS[layout];
  const feature = layout === "feature";
  return (
    <li
      className={`card rounded-field relative flex shrink-0 snap-start flex-col p-2.5 transition-transform duration-200 first:ml-auto last:mr-auto focus-within:rotate-0 hover:rotate-0 lg:first:ml-0 lg:last:mr-0 ${style.card} ${TILTS[index % TILTS.length]}`}
    >
      <div className={`w-full shrink-0 ${style.photo}`}>
        <EventPhoto
          src={`/events/${event.slug}.webp`}
          alt={event.photo_alt}
          title={event.title}
          partners={event.partners}
          description={event.description}
          sizes={style.sizes}
        />
      </div>
      <div
        className={`flex grow flex-col px-1.5 pt-3 text-center text-balance ${feature ? "lg:pt-0" : ""}`}
      >
        <h4
          className={`font-display text-crimson text-[1.375rem] leading-tight ${feature ? "lg:text-4xl" : ""}`}
        >
          {event.title}
        </h4>
        {event.partners && (
          <p className="text-muted mt-0.5 text-sm font-semibold">
            {event.partners}
          </p>
        )}
        <p
          className={`font-hand text-green-deep mt-1.5 mb-3.5 text-xl leading-snug ${feature ? "lg:mt-4 lg:mb-7 lg:text-[1.625rem]" : ""}`}
        >
          {event.description}
        </p>
        <AttendButton
          eventId={event.id}
          title={event.title}
          attending={event.attending}
          count={event.count}
        />
      </div>
    </li>
  );
}
