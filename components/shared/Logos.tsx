import Image from "next/image";

/** The two partner logos, always together and at the same height. */
export function Logos({ height }: { height: number }) {
  return (
    <span className="flex shrink-0 items-center gap-2.5">
      <Image
        src="/logos/gdg.webp"
        alt="Google Developer Groups on Campus UIC"
        width={Math.round((height * 388) / 160)}
        height={height}
      />
      <span aria-hidden className="bg-line h-6 w-px" />
      <Image
        src="/logos/usg.webp"
        alt="University Student Government"
        width={height}
        height={height}
      />
    </span>
  );
}
