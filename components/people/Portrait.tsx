import { existsSync } from "node:fs";
import { join } from "node:path";
import Image from "next/image";
import type { Person } from "@/lib/people";

const PAINTS = ["butter", "coral", "mint", "peach"];

/** One person as an ornament on the garland. Each one draws its own piece of cord, so any number joins up. */
export function Portrait({ person, index }: { person: Person; index: number }) {
  const { name, role, photo } = person;
  // A mistyped file name shows the painted ornament instead of a broken picture.
  const hasPhoto =
    photo && existsSync(join(process.cwd(), "public", "people", photo));

  return (
    <li className="rise group relative flex w-1/2 flex-col items-center px-2 pt-7 pb-10 text-center sm:w-1/3">
      <svg
        aria-hidden
        viewBox="0 0 100 40"
        preserveAspectRatio="none"
        className="absolute inset-x-0 top-0 h-10 w-full overflow-visible"
        fill="none"
        strokeLinecap="round"
      >
        <path
          d="M0 4Q50 52 100 4"
          stroke="var(--color-green)"
          strokeWidth="3"
          vectorEffect="non-scaling-stroke"
        />
        {/* The two pins: lines with no length, so they stay round when the cord stretches. */}
        <path
          d="M0 4h0M100 4h0"
          stroke="var(--color-gold)"
          strokeWidth="12"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <span aria-hidden className="bg-green h-4 w-[3px] group-even:h-11" />
      <svg aria-hidden viewBox="0 0 32 26" className="-mb-1.5 h-[26px] w-8">
        <circle
          cx="16"
          cy="7"
          r="5"
          fill="none"
          stroke="var(--color-gold)"
          strokeWidth="3"
        />
        <rect
          x="5"
          y="11"
          width="22"
          height="15"
          rx="3"
          fill="var(--color-gold)"
        />
        <path
          d="M11 14v9M16 14v9M21 14v9"
          stroke="var(--color-butter)"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
      <span className="border-cloud bg-cloud shadow-soft relative block size-32 overflow-hidden rounded-full border-[5px] sm:size-36">
        {hasPhoto ? (
          <Image
            src={`/people/${encodeURIComponent(photo)}`}
            alt={`Photo of ${name}`}
            fill
            sizes="144px"
            className={`object-cover object-[50%_25%] ${index % 2 ? "bg-mint" : "bg-butter"}`}
          />
        ) : (
          <Painted letter={name[0]} paint={PAINTS[index % PAINTS.length]} />
        )}
      </span>
      <span className="text-berry mt-4 w-full text-lg leading-snug font-bold wrap-break-word">
        {name}
      </span>
      <span className="text-green-deep mt-1 w-full leading-snug font-semibold text-balance wrap-break-word">
        {role}
      </span>
    </li>
  );
}

/** The stand-in for a missing photo: a painted ornament with a first letter above the clouds. */
function Painted({ letter, paint }: { letter: string; paint: string }) {
  return (
    <svg aria-hidden viewBox="0 0 100 100" className="size-full">
      <rect width="100" height="100" fill={`var(--color-${paint})`} />
      <text
        x="50"
        y="66"
        textAnchor="middle"
        className="font-display fill-ink text-[52px]"
      >
        {letter}
      </text>
      <g fill="var(--color-cloud)">
        <circle cx="12" cy="92" r="17" />
        <circle cx="36" cy="97" r="17" />
        <circle cx="60" cy="98" r="16" />
        <circle cx="86" cy="91" r="19" />
        <circle cx="19" cy="32" r="4.5" />
      </g>
    </svg>
  );
}
