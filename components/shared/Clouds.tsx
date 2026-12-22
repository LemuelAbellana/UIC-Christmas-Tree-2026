/** Puffs are [center x, center y, radius] in a 1440-wide drawing. */
type Puff = [number, number, number];

const BACK: Puff[] = [
  [40, 150, 80],
  [170, 110, 85],
  [300, 95, 95],
  [430, 150, 75],
  [560, 190, 70],
  [900, 190, 70],
  [1030, 150, 80],
  [1150, 120, 70],
  [1270, 85, 95],
  [1410, 60, 100],
];
const FRONT: Puff[] = [
  [-10, 130, 95],
  [100, 190, 80],
  [220, 215, 75],
  [350, 205, 85],
  [480, 235, 70],
  [610, 225, 80],
  [740, 240, 70],
  [860, 225, 75],
  [980, 215, 85],
  [1110, 235, 70],
  [1230, 205, 85],
  [1350, 190, 80],
  [1450, 140, 95],
];

function Puffs({ puffs }: { puffs: Puff[] }) {
  return (
    <>
      {puffs.map(([cx, cy, r]) => (
        <circle key={cx} cx={cx} cy={cy} r={r} />
      ))}
      <rect x="-60" y="225" width="1560" height="60" />
    </>
  );
}

/**
 * A full-width bank of clouds that sits between two sections.
 * `fade` melts the bottom into the pink sky; without it the bottom is solid white.
 */
export function CloudBand({
  fade = false,
  className = "",
}: {
  fade?: boolean;
  className?: string;
}) {
  return (
    <div
      aria-hidden
      className={`pointer-events-none relative h-40 overflow-hidden sm:h-[max(18rem,23.3vw)] ${className}`}
      style={
        fade
          ? { maskImage: "linear-gradient(#000 45%, transparent 98%)" }
          : undefined
      }
    >
      <svg
        viewBox="0 -50 1440 310"
        preserveAspectRatio="xMidYMax slice"
        className="drift absolute inset-y-0 -left-[4%] h-full w-[108%]"
        style={{ animationDirection: "alternate-reverse" }}
      >
        <defs>
          <linearGradient
            id="peach"
            x1="0"
            y1="0"
            x2="0"
            y2="260"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0" stopColor="var(--color-peach)" />
            <stop offset="1" stopColor="var(--color-peach-deep)" />
          </linearGradient>
        </defs>
        <g fill="url(#peach)">
          <Puffs puffs={BACK} />
        </g>
      </svg>
      <svg
        viewBox="0 -50 1440 310"
        preserveAspectRatio="xMidYMax slice"
        className="drift absolute inset-y-0 -left-[4%] h-full w-[108%]"
      >
        <g fill="var(--color-cloud)">
          <Puffs puffs={FRONT} />
        </g>
      </svg>
    </div>
  );
}

/** One loose cloud floating in the sky. Set its place and width with className. */
export function FloatingCloud({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 430 165"
      className={`drift pointer-events-none absolute ${className}`}
      style={{ filter: "drop-shadow(0 18px 18px rgb(255 176 169 / 0.45))" }}
    >
      <path
        fill="var(--color-cloud)"
        d="M0 165a42 42 0 0 1 40-42 52 52 0 0 1 72-55 72 72 0 0 1 104-32 58 58 0 0 1 98 38 46 46 0 0 1 60 48 44 44 0 0 1 56 43Z"
      />
    </svg>
  );
}
