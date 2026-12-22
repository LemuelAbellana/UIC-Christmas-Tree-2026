"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { continueFrom, isKeyboardOpen } from "@/lib/page";
import { Logos } from "./Logos";
import { Pending } from "./Pending";

// "short" and "icon" are for the bar on phones and upright iPads.
const LINKS = [
  {
    href: "/#tree",
    label: "Tree",
    short: "Tree",
    icon: "M12 3 6.5 10H9l-4.5 7h15L15 10h2.5zM12 17v4",
  },
  {
    href: "/#our-2026",
    label: "Our 2026",
    short: "2026",
    icon: "M4 6h16v14H4zM4 10.5h16M8.5 3.5V6M15.5 3.5V6",
  },
  {
    href: "/#time-capsule",
    label: "Time Capsule",
    short: "Capsule",
    icon: "M3 6h18v13H3zM3 7l9 7 9-7",
  },
  {
    href: "/people",
    label: "People Behind",
    short: "People",
    icon: "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7M2.5 20c0-4 2.5-6 6.5-6s6.5 2 6.5 6M15.5 4.3a3.5 3.5 0 0 1 0 6.4M18 14.5c2.3.8 3.5 2.7 3.5 5.5",
  },
];

/** Scrolls on this page: from far away it jumps close first, so only the last bit glides. */
function glideTo(href: string) {
  if (href !== location.pathname + location.hash)
    history.pushState(null, "", href);
  const target =
    document.getElementById(href.split("#")[1] ?? "") ??
    document.documentElement;
  const away = target.getBoundingClientRect().top;
  if (Math.abs(away) > innerHeight)
    scrollBy({
      top: away - (Math.sign(away) * innerHeight) / 3,
      behavior: "instant",
    });
  target.scrollIntoView();
  continueFrom(
    target === document.documentElement
      ? document.querySelector("main")!
      : target,
  );
}

export function TopBar() {
  const pathname = usePathname();
  const [section, setSection] = useState("");
  const [typing, setTyping] = useState(false);
  const lastPath = useRef(pathname);
  const wentBackTo = useRef<string | null>(null);

  // After saving something on a "/#section" address, Next.js forgets to start the next page
  // at the top. The Back button is left alone, so it still returns to the old place.
  useEffect(() => {
    const onBack = () => {
      wentBackTo.current = location.pathname;
      // The old place is there at once, without a glide through the page.
      const { style } = document.documentElement;
      style.scrollBehavior = "auto";
      setTimeout(() => (style.scrollBehavior = ""), 500);
    };
    addEventListener("popstate", onBack);
    return () => removeEventListener("popstate", onBack);
  }, []);
  useEffect(() => {
    if (lastPath.current === pathname) return;
    lastPath.current = pathname;
    if (wentBackTo.current !== pathname) {
      if (!location.hash) scrollTo({ top: 0, behavior: "instant" });
      continueFrom(
        document.getElementById(location.hash.slice(1)) ??
          document.querySelector("main")!,
      );
    }
    wentBackTo.current = null;
  }, [pathname]);

  useEffect(() => {
    const onResize = () => setTyping(isKeyboardOpen());
    visualViewport?.addEventListener("resize", onResize);
    return () => visualViewport?.removeEventListener("resize", onResize);
  }, []);

  // On the home page, mark the section crossing a line 40% down the screen.
  useEffect(() => {
    if (pathname !== "/") return;
    const observer = new IntersectionObserver(
      (entries) => {
        const viewed = entries.find((entry) => entry.isIntersecting);
        // Between sections (the footer, for example) nothing is marked.
        setSection(viewed ? `/#${viewed.target.id}` : "");
      },
      { rootMargin: "-40% 0px -60% 0px" },
    );
    for (const { href } of LINKS) {
      const target = document.getElementById(href.slice(2));
      if (href.startsWith("/#") && target) observer.observe(target);
    }
    return () => observer.disconnect();
  }, [pathname]);
  const here = pathname === "/" ? section : pathname;

  function onNavigate(href: string, event: { preventDefault: () => void }) {
    const [path, id = ""] = href.split("#");
    if (path !== pathname) return;
    // From older trees ("/?tree=3") the menu goes to the newest ones, so that page still has to load.
    if (location.search)
      return continueFrom(
        document.getElementById(id) ?? document.querySelector("main")!,
      );
    event.preventDefault();
    glideTo(href);
  }

  return (
    <header className="px-2 pt-2 sm:px-6 sm:pt-4 lg:sticky lg:top-4 lg:z-50 lg:pt-0">
      <div className="bg-cloud shadow-soft mx-auto flex h-14 w-fit items-center rounded-full px-5 lg:h-16 lg:w-auto lg:max-w-6xl lg:justify-between lg:pr-2.5 lg:pl-6">
        <Link
          href="/"
          onNavigate={(event) => onNavigate("/", event)}
          className="flex min-h-11 items-center gap-3 rounded-full"
        >
          <Logos height={28} />
          <span className="font-display text-crimson hidden text-xl lg:inline">
            UIC Christmas Tree 2026
          </span>
        </Link>
        {/* Hidden while the on-screen keyboard is open. It comes back a moment later, so a button tapped to leave the text box still gets the tap. */}
        <nav
          aria-label="Main"
          className={`group/nav max-lg:bg-cloud max-lg:shadow-soft max-lg:border-line flex max-lg:fixed max-lg:inset-x-2 max-lg:bottom-[max(0.5rem,env(safe-area-inset-bottom))] max-lg:z-50 max-lg:mx-auto max-lg:h-16 max-lg:max-w-md max-lg:gap-1 max-lg:rounded-full max-lg:border max-lg:p-1 max-lg:transition-[visibility] max-lg:duration-0 lg:gap-1 ${typing ? "max-lg:invisible" : "max-lg:delay-200"}`}
        >
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onNavigate={(event) => onNavigate(link.href, event)}
              aria-label={link.label}
              aria-current={
                here === link.href
                  ? pathname === "/"
                    ? "location"
                    : "page"
                  : undefined
              }
              className="font-display text-berry has-data-pending:bg-butter! aria-[current]:bg-butter active:bg-butter! lg:not-aria-[current]:hover:bg-blush-deep flex items-center rounded-full whitespace-nowrap group-has-data-pending/nav:aria-[current]:bg-transparent max-lg:min-h-12 max-lg:flex-1 max-lg:flex-col max-lg:justify-center max-lg:text-sm max-lg:leading-4 lg:min-h-11 lg:gap-2 lg:px-4 lg:text-[1.0625rem] lg:transition-colors lg:duration-200"
            >
              <svg
                aria-hidden
                viewBox="0 0 24 24"
                className="size-6 fill-none stroke-current stroke-[2.25] lg:hidden xl:block xl:size-5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d={link.icon} />
              </svg>
              <span className="lg:hidden">{link.short}</span>
              <span className="hidden lg:inline">{link.label}</span>
              <Pending />
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
