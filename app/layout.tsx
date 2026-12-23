import type { Metadata, Viewport } from "next";
import { Caprasimo, Figtree, Patrick_Hand } from "next/font/google";
import { Footer } from "@/components/shared/Footer";
import { Jingle } from "@/components/shared/Jingle";
import { Rise } from "@/components/shared/Rise";
import { Snow } from "@/components/shared/Snow";
import { TopBar } from "@/components/shared/TopBar";
import { Welcome } from "@/components/welcome/Welcome";
import "./globals.css";

const figtree = Figtree({ variable: "--font-figtree", subsets: ["latin"] });
const caprasimo = Caprasimo({
  variable: "--font-caprasimo",
  subsets: ["latin"],
  weight: "400",
});
// The handwriting on the event photos and in the time capsule. That is far down the page, so it loads when needed.
const patrickHand = Patrick_Hand({
  variable: "--font-patrick-hand",
  subsets: ["latin"],
  weight: "400",
  preload: false,
});

export const metadata: Metadata = {
  title: {
    default: "UIC Christmas Tree 2026",
    template: "%s | UIC Christmas Tree 2026",
  },
  description:
    "Hang a message on the tree, look back at our 2026, and write a goal for next year.",
};

// Lets env(safe-area-inset-*) tell how much room the iPhone's home line and notch need.
export const viewport: Viewport = { viewportFit: "cover" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      data-scroll-behavior="smooth"
      lang="en"
      // --bar-space: what the bottom bar in TopBar.tsx takes. Anything fixed at the bottom stays above it.
      className={`${figtree.variable} ${caprasimo.variable} ${patrickHand.variable} antialiased [--bar-space:calc(4rem+max(0.5rem,env(safe-area-inset-bottom)))] lg:[--bar-space:0px]`}
    >
      <body className="flex min-h-dvh flex-col pr-[env(safe-area-inset-right)] pl-[env(safe-area-inset-left)] font-sans">
        <Welcome />
        <TopBar />
        {/* The tree is right under the logos, so going to it shows them too. */}
        <main className="relative overflow-x-clip max-lg:[&>#tree]:scroll-mt-20">
          {children}
        </main>
        <Footer />
        <Jingle />
        <Rise />
        <Snow />
      </body>
    </html>
  );
}
