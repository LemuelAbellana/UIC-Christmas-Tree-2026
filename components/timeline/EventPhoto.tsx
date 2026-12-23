"use client";

import Image from "next/image";
import { useState } from "react";
import { Dialog } from "@/components/shared/Dialog";

/** The snapshot's photo. Tap it to see it bigger. */
export function EventPhoto({
  src,
  alt,
  title,
  partners,
  description,
  sizes,
}: {
  src: string;
  alt: string;
  title: string;
  partners: string | null;
  description: string;
  sizes: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="bg-peach relative block aspect-[16/10] w-full cursor-zoom-in touch-manipulation rounded-sm transition-[filter] active:brightness-90"
      >
        <span className="sr-only">See bigger photo: </span>
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          className="rounded-sm object-cover"
        />
      </button>
      <Dialog open={open} onClose={() => setOpen(false)} label={title} wide>
        {open && (
          <>
            <div className="mb-4 px-10 text-center text-balance">
              <h2 className="text-crimson font-display text-2xl leading-tight sm:text-4xl">
                {title}
              </h2>
              {partners && (
                <p className="text-muted mt-1 font-semibold">{partners}</p>
              )}
            </div>
            {/* Edge to edge on phones, or it would be smaller than on the card. Never taller than the screen. */}
            <Image
              src={src}
              alt={alt}
              width={1600}
              height={1000}
              sizes="(min-width: 1088px) 976px, 90vw"
              className="bg-peach sm:rounded-field -mx-6 h-auto w-[calc(100%+3rem)] max-w-none sm:mx-auto sm:w-full sm:max-w-[calc((90dvh-18rem)*1.6)]"
            />
            <p className="font-hand text-green-deep mx-auto mt-4 max-w-2xl text-center text-xl leading-snug text-balance sm:text-2xl">
              {description}
            </p>
          </>
        )}
      </Dialog>
    </>
  );
}
