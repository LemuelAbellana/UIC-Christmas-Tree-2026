import Link from "next/link";
import { FloatingCloud } from "@/components/shared/Clouds";
import { Pending } from "@/components/shared/Pending";
import { countGoals } from "@/lib/capsule/goals";
import { Envelope } from "./Envelope";

export async function TimeCapsule() {
  return (
    <section
      id="time-capsule"
      className="relative isolate -scroll-mt-16 overflow-x-clip px-4 py-24 text-center"
    >
      <FloatingCloud className="top-1/4 -left-24 -z-10 w-72 lg:left-[2%]" />
      <FloatingCloud className="-right-24 bottom-1/4 -z-10 w-80 lg:right-[2%]" />
      <h2 className="rise section-heading">Time Capsule</h2>
      <p className="rise lead mt-3 mb-16">
        Write down one thing you want to do next year.
      </p>
      <div className="rise">
        <Envelope count={await countGoals()} />
      </div>
      <Link
        href="/goals"
        className="btn btn-outline mt-10 has-data-pending:opacity-60"
      >
        Read all goals
        <Pending />
      </Link>
    </section>
  );
}
