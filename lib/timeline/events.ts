import "server-only";
import { db } from "@/lib/db";
import { getVisitorId } from "@/lib/visitor";

export type TimelineEvent = {
  id: number;
  slug: string;
  month: number;
  title: string;
  partners: string | null;
  description: string;
  photo_alt: string;
  count: number;
  attending: boolean; // this browser said "I was there"
};

export async function getEvents(): Promise<TimelineEvent[]> {
  const visitorId = await getVisitorId();
  // shortcut: IGNITE opened July but has a later id; add a position column if more events need moving.
  return db()<TimelineEvent[]>`
    select e.id, e.slug, e.month, e.title, e.partners, e.description, e.photo_alt,
      count(a.visitor_id)::int as count,
      coalesce(bool_or(a.visitor_id = ${visitorId}::uuid), false) as attending
    from events e
    left join event_attendees a on a.event_id = e.id
    group by e.id
    order by e.month, e.slug = 'ignite-26-ftpo' desc, e.id
  `;
}
