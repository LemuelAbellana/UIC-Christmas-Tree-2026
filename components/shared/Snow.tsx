const FLAKES = 24;
/** Phones and tablets show only the first ones: every moving flake costs time in every frame. */
const FLAKES_ON_TOUCH = 12;

/** Slow snowflakes in the sky, behind text and cards. The numbers only scatter them, the same way every time. */
export function Snow() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      <svg className="hidden">
        <symbol id="snowflake" viewBox="-12 -12 24 24">
          {[0, 60, 120, 180, 240, 300].map((angle) => (
            <path
              key={angle}
              d="M0 0V-10.5M0-6.5L-3-9.5M0-6.5L3-9.5M0-3.5L-2-5.5M0-3.5L2-5.5"
              transform={`rotate(${angle})`}
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          ))}
        </symbol>
      </svg>
      {Array.from({ length: FLAKES }, (_, i) => {
        const size = 14 + ((i * 7) % 15);
        const seconds = 20 + ((i * 11) % 16);
        return (
          <div
            key={i}
            className={`flake ${i % 3 === 0 ? "text-peach" : "text-cloud"} ${i < FLAKES_ON_TOUCH ? "" : "max-lg:hidden pointer-coarse:hidden"}`}
            style={
              {
                left: `${(i * 37) % 100}%`,
                width: size,
                height: size,
                animationDuration: `${seconds}s`,
                animationDelay: `-${(i * 5) % seconds}s`,
                "--sway": `${((i * 13) % 80) - 40}px`,
                "--turn": `${i % 2 ? 200 : -200}deg`,
              } as React.CSSProperties
            }
          >
            <svg className="size-full">
              <use href="#snowflake" />
            </svg>
          </div>
        );
      })}
    </div>
  );
}
