import { TREE } from "@/lib/tree/spots";
import styles from "./tree.module.css";

/** Layers of branches, bottom one first so each sits on top of the one below. "rim" is the scalloped lower edge. */
const TIERS = [
  {
    shape:
      "M200 436Q257.6 562.5 392 640Q370.6 666.5 349.3 650.3Q328 675.5 306.7 658Q285.4 681.9 264 663.1Q242.7 685.7 221.3 665.7Q200 687 178.7 665.7Q157.3 685.7 136 663.1Q114.7 681.9 93.3 658Q72 675.5 50.7 650.3Q29.4 666.5 8 640Q142.4 562.5 200 436Z",
    rim: "M392 640Q370.6 666.5 349.3 650.3Q328 675.5 306.7 658Q285.4 681.9 264 663.1Q242.7 685.7 221.3 665.7Q200 687 178.7 665.7Q157.3 685.7 136 663.1Q114.7 681.9 93.3 658Q72 675.5 50.7 650.3Q29.4 666.5 8 640",
  },
  {
    shape:
      "M200 322Q250.4 451 368 530Q344 560.4 320 542.7Q296 571 272 551.2Q248 577.4 224 555.5Q200 579.5 176 555.5Q152 577.4 128 551.2Q104 571 80 542.7Q56 560.4 32 530Q149.6 451 200 322Z",
    rim: "M368 530Q344 560.4 320 542.7Q296 571 272 551.2Q248 577.4 224 555.5Q200 579.5 176 555.5Q152 577.4 128 551.2Q104 571 80 542.7Q56 560.4 32 530",
  },
  {
    shape:
      "M200 214Q241.4 336.8 338 412Q315 441.6 292 425.3Q269 452.3 246 433.3Q223 457.6 200 436Q177 457.6 154 433.3Q131 452.3 108 425.3Q85 441.6 62 412Q158.6 336.8 200 214Z",
    rim: "M338 412Q315 441.6 292 425.3Q269 452.3 246 433.3Q223 457.6 200 436Q177 457.6 154 433.3Q131 452.3 108 425.3Q85 441.6 62 412",
  },
  {
    shape:
      "M200 118Q231.2 225.9 304 292Q283.2 319.2 262.4 304.8Q241.6 328.8 220.8 311.2Q200 332 179.2 311.2Q158.4 328.8 137.6 304.8Q116.8 319.2 96 292Q168.8 225.9 200 118Z",
    rim: "M304 292Q283.2 319.2 262.4 304.8Q241.6 328.8 220.8 311.2Q200 332 179.2 311.2Q158.4 328.8 137.6 304.8Q116.8 319.2 96 292",
  },
  {
    shape:
      "M200 52Q219.8 128.9 266 176Q244 205.1 222 190.2Q200 212.2 178 190.2Q156 205.1 134 176Q180.2 128.9 200 52Z",
    rim: "M266 176Q244 205.1 222 190.2Q200 212.2 178 190.2Q156 205.1 134 176",
  },
];

/** "id" keeps the gradient names of the three drawings apart. */
export function TreeDrawing({ id }: { id: string }) {
  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${TREE.width} ${TREE.height}`}
      className={styles.drawing}
      style={{ overflow: "visible" }}
    >
      <defs>
        <linearGradient id={`${id}-tier`} x1="0" y1="0" x2="0" y2="1">
          <stop
            offset="0.3"
            stopColor="color-mix(in srgb, var(--color-berry) 84%, var(--color-ink))"
          />
          <stop offset="0.75" stopColor="var(--color-berry)" />
          <stop
            offset="1"
            stopColor="color-mix(in srgb, var(--color-berry) 55%, var(--color-crimson))"
          />
        </linearGradient>
        <radialGradient id={`${id}-halo`}>
          <stop offset="0" stopColor="var(--color-cloud)" />
          <stop offset="1" stopColor="var(--color-cloud)" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-cloud-fade`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.6" stopColor="white" />
          <stop offset="1" stopColor="black" />
        </linearGradient>
        <mask id={`${id}-cloud-mask`}>
          <rect
            x="50"
            y="670"
            width="300"
            height="100"
            fill={`url(#${id}-cloud-fade)`}
          />
        </mask>
        <linearGradient id={`${id}-star`} x1="0" y1="0" x2="0" y2="1">
          <stop
            offset="0"
            stopColor="color-mix(in srgb, var(--color-gold) 60%, var(--color-cloud))"
          />
          <stop offset="0.7" stopColor="var(--color-gold)" />
        </linearGradient>
      </defs>
      <circle cx="200" cy="42" r="100" fill={`url(#${id}-halo)`} />
      <rect
        x="176"
        y="640"
        width="48"
        height="66"
        rx="8"
        fill="color-mix(in srgb, var(--color-berry) 60%, var(--color-ink))"
      />
      {TIERS.map((tier, i) => (
        <g key={tier.shape} strokeLinejoin="round" strokeLinecap="round">
          {i > 0 && (
            <>
              <clipPath id={`${id}-below-${i}`}>
                <path d={TIERS[i - 1].shape} />
              </clipPath>
              <g clipPath={`url(#${id}-below-${i})`}>
                <path
                  d={tier.rim}
                  transform="translate(0 8)"
                  fill="none"
                  stroke="var(--color-ink)"
                  strokeOpacity="0.22"
                  strokeWidth="14"
                />
              </g>
            </>
          )}
          <path
            d={tier.shape}
            fill={`url(#${id}-tier)`}
            stroke={`url(#${id}-tier)`}
            strokeWidth="9"
          />
          <path
            d={tier.rim}
            fill="none"
            stroke="var(--color-coral)"
            strokeOpacity="0.75"
            strokeWidth="3"
          />
        </g>
      ))}
      <path
        d="M200 6l11.5 23.6 26 3.7-18.9 18.2 4.6 25.8L200 65l-23.2 12.3 4.6-25.8-18.9-18.2 26-3.7Z"
        fill={`url(#${id}-star)`}
        stroke={`url(#${id}-star)`}
        strokeWidth="8"
        strokeLinejoin="round"
      />
      {/* The cloud the tree stands on */}
      <g fill="var(--color-cloud)" mask={`url(#${id}-cloud-mask)`}>
        <circle cx="92" cy="744" r="30" />
        <circle cx="132" cy="728" r="36" />
        <circle cx="180" cy="726" r="38" />
        <circle cx="228" cy="730" r="42" />
        <circle cx="276" cy="730" r="34" />
        <circle cx="312" cy="746" r="28" />
      </g>
    </svg>
  );
}
