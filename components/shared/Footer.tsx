import { CloudBand } from "./Clouds";
import { Logos } from "./Logos";

export function Footer() {
  return (
    <footer className="mt-auto pt-16">
      <CloudBand />
      <div className="bg-cloud -mt-px flex flex-col items-center gap-5 px-6 pt-4 pb-[calc(3rem+var(--bar-space))] text-center">
        <div className="rise max-w-xl text-balance">
          <p className="text-xl font-semibold">Praised be Jesus and Mary!</p>
          <p className="font-display text-crimson mt-3 text-4xl sm:text-5xl">
            Merry Christmas and a Happy New Year, UIC!
          </p>
          <p className="mt-4 text-lg">
            Thank you for every note, every memory and every goal you shared.
            May the new year bring you peace, courage, and many more reasons to
            be grateful.
          </p>
        </div>
        <Logos height={44} />
        <p className="text-balance">
          Made with ❤️ by GDG on Campus UIC and University Student Government
        </p>
      </div>
    </footer>
  );
}
