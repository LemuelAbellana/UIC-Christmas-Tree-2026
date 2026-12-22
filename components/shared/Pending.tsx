"use client";

import { useLinkStatus } from "next/link";

/** Put inside a <Link>: `has-data-pending:` classes on that link then apply while the next page is on the way. */
export function Pending() {
  return <span hidden data-pending={useLinkStatus().pending || undefined} />;
}
