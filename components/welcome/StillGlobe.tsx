import { TreeDrawing } from "@/components/tree/TreeDrawing";
import { AUDIENCES } from "@/lib/audience";
import { SPOTS, TREE } from "@/lib/tree/spots";

const TREE_SCALE = 0.2;

/** The snow globe as a picture: shown while the 3D one loads, or instead of it. Same frame as globe.ts, 100 units to a radius. */
export function StillGlobe() {
  return (
    <svg viewBox="-130 -112 260 260" className="size-full">
      <defs>
        <linearGradient id="globe-glass" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--color-peach)" />
          <stop offset="1" stopColor="var(--color-blush)" />
        </linearGradient>
        <radialGradient id="globe-rim">
          <stop offset="0.8" stopColor="var(--color-coral)" stopOpacity="0" />
          <stop offset="1" stopColor="var(--color-coral)" stopOpacity="0.55" />
        </radialGradient>
        <linearGradient id="globe-base" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.3" stopColor="var(--color-crimson)" />
          <stop offset="1" stopColor="var(--color-berry)" />
        </linearGradient>
        <linearGradient id="globe-collar" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.4" stopColor="var(--color-butter)" />
          <stop offset="1" stopColor="var(--color-butter-deep)" />
        </linearGradient>
        <clipPath id="globe-ball">
          <circle r="100" />
        </clipPath>
      </defs>
      <circle r="100" fill="url(#globe-glass)" fillOpacity="0.7" />
      <ellipse
        cy="80"
        rx="105"
        ry="36"
        fill="var(--color-cloud)"
        clipPath="url(#globe-ball)"
      />
      <g
        transform={`translate(${-(TREE.width / 2) * TREE_SCALE} -88) scale(${TREE_SCALE})`}
      >
        <svg width={TREE.width} height={TREE.height} overflow="visible">
          <TreeDrawing id="globe" />
        </svg>
        {SPOTS.slice(0, 26).map(([x, y], i) => (
          <circle
            key={i}
            cx={x}
            cy={y}
            r="17"
            fill={AUDIENCES[i % AUDIENCES.length].color}
            stroke="var(--color-cloud)"
            strokeWidth="3"
          />
        ))}
      </g>
      {Array.from({ length: 26 }, (_, i) => {
        // Rounded, so the server and the browser agree on every digit.
        const far = 34 + ((i * 17) % 52);
        return (
          <use
            key={i}
            href="#snowflake"
            x={Math.round(Math.cos(i * 2.4) * far) - 4}
            y={Math.round(Math.sin(i * 2.4) * far * 0.8) - 20}
            width="8"
            height="8"
            className="text-cloud"
          />
        );
      })}
      <circle r="100" fill="url(#globe-rim)" />
      <g fill="none" stroke="var(--color-cloud)" strokeLinecap="round">
        <path d="M-81 -17A83 83 0 0 1 -26 -79" strokeWidth="9" opacity="0.8" />
        <path d="M70 45A83 83 0 0 0 79 25" strokeWidth="7" opacity="0.5" />
      </g>
      <path
        d="M-88 100Q-88 86 -74 86H74Q88 86 88 100V114C88 148 -88 148 -88 114Z"
        fill="url(#globe-base)"
      />
      <path
        d="M-77 72C-60 92 60 92 77 72V86C77 108 -77 108 -77 86Z"
        fill="url(#globe-collar)"
      />
    </svg>
  );
}
