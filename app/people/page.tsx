import type { Metadata } from "next";
import Image from "next/image";
import { Portrait } from "@/components/people/Portrait";
import { FloatingCloud } from "@/components/shared/Clouds";
import { GROUPS } from "@/lib/people";

export const metadata: Metadata = {
  title: "People Behind",
  description: "The people who made the UIC Christmas Tree 2026.",
};

export default function PeoplePage() {
  return (
    <div className="mx-auto max-w-6xl px-4 pt-10 sm:px-6 sm:pt-14">
      <h1 className="text-crimson font-display text-center text-5xl sm:text-6xl">
        People Behind
      </h1>
      <p className="lead mx-auto mt-4 max-w-md text-center">
        Two groups made this tree together. Thank you to everyone here.
      </p>
      <div className="mx-auto mt-12 grid max-w-xl grid-cols-1 gap-16 lg:max-w-none lg:grid-cols-2 lg:gap-12">
        {GROUPS.map((group) => (
          <section key={group.name} aria-label={group.name}>
            <div className="rise relative mx-auto flex h-32 w-[21rem] max-w-full items-end justify-center pb-4">
              <FloatingCloud className="inset-x-0 bottom-0 w-full" />
              <Image
                src={group.logo.src}
                alt=""
                width={group.logo.width}
                height={group.logo.height}
                className="relative h-14 w-auto"
              />
            </div>
            <h2 className="rise text-crimson font-display mx-auto mt-6 max-w-md text-center text-3xl leading-tight text-balance sm:text-4xl">
              {group.name}
            </h2>
            <ul className="mt-8 flex flex-wrap justify-center">
              {group.members.map((person, i) => (
                <Portrait key={i} person={person} index={i} />
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
