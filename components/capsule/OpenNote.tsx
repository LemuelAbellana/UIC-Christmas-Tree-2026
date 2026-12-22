"use client";

import { useState } from "react";
import { Dialog } from "@/components/shared/Dialog";

/** Makes a whole paper note one button that opens the full goal in a pop-up. */
export function OpenNote({
  label,
  className,
  children,
}: {
  label: string;
  className: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        aria-label={label}
        onClick={() => setOpen(true)}
        className="absolute inset-0 rounded-md"
      />
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        label="Goal"
        className={className}
      >
        {open && children}
      </Dialog>
    </>
  );
}
