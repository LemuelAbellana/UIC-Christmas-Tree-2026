import { latest } from "@/lib/latest";

export const dynamic = "force-dynamic";

/** What LiveUpdates.tsx asks for. If the database fails, Next.js answers 500 without the header below. */
export async function GET() {
  return new Response(await latest(), {
    // Vercel keeps the answer for 5 seconds, so many open pages cost the database one query.
    headers: { "Cache-Control": "public, max-age=0, s-maxage=5" },
  });
}
