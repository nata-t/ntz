import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, Nothing_You_Could_Do, Schibsted_Grotesk } from "next/font/google";
import MotionProvider from "@/components/motion/MotionProvider";
import TransitionProvider from "@/components/transition/TransitionProvider";
import Nav from "@/components/nav/Nav";
import Cursor from "@/components/cursor/Cursor";
import Scrollbar from "@/components/scrollbar/Scrollbar";
import { person } from "@/content/site";
import "./globals.css";

// A newspaper grotesk for the system, a business-machine mono for data,
// and a ballpoint hand for anything written onto paper.
const display = Schibsted_Grotesk({ subsets: ["latin"], variable: "--font-schibsted-grotesk", display: "swap" });
const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-ibm-plex-mono", display: "swap" });
const hand = Nothing_You_Could_Do({ subsets: ["latin"], weight: "400", variable: "--font-nothing-you-could-do", display: "swap" });

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://ntz.vercel.app";
const DESCRIPTION =
  "Natnael Tadele is a full-stack software engineer in Addis Ababa building banking, logistics and education systems in TypeScript and Go.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${person.name} — ${person.title}`, template: `%s — ${person.name}` },
  description: DESCRIPTION,
  authors: [{ name: person.name, url: "https://github.com/nata-t" }],
  openGraph: {
    type: "website",
    siteName: "ntz",
    title: `${person.name} — ${person.title}`,
    description: DESCRIPTION,
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Natnael Tadele, software engineer" }],
  },
  twitter: { card: "summary_large_image" },
  icons: { icon: "/icon.svg" },
};

export const viewport: Viewport = {
  themeColor: "#0f0f0e",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

// Runs before first paint. When motion is allowed, mark the document so
// elements the intro is about to animate start hidden (no flash between
// paint and hydration). The page's enter animation removes the mark; the
// timeout guarantees the page never stays hidden if scripts fail.
const PREPAINT = `(function(){try{var d=document.documentElement;if(!matchMedia('(prefers-reduced-motion: reduce)').matches){d.setAttribute('data-intro','');setTimeout(function(){d.removeAttribute('data-intro')},4500)}}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${mono.variable} ${hand.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: PREPAINT }} />
      </head>
      <body>
        <a
          href="#main"
          className="fixed top-3 left-page z-200 bg-sys-ink px-3.5 py-2.5 font-mono text-[12px] tracking-[0.04em] text-sys uppercase transform-[translateY(-160%)] transition-[transform] duration-250 ease-out focus-visible:transform-none"
        >
          Skip to content
        </a>
        <InkFilters />
        <MotionProvider>
          <TransitionProvider>
            <Nav />
            <main id="main">{children}</main>
            <Scrollbar />
            <Cursor />
          </TransitionProvider>
        </MotionProvider>
      </body>
    </html>
  );
}

// Rubber-stamp ink: a slight edge wobble plus speckled gaps where the
// stamp didn't take. Referenced by .stamp in globals.css.
function InkFilters() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true" focusable="false">
      <filter id="ink-rough" x="-10%" y="-10%" width="120%" height="120%">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" result="t" />
        <feDisplacementMap in="SourceGraphic" in2="t" scale="1.6" xChannelSelector="R" yChannelSelector="G" result="d" />
        <feComponentTransfer in="t" result="speck">
          <feFuncA type="discrete" tableValues="1 1 1 1 1 1 0 1 1 1 1 1" />
        </feComponentTransfer>
        <feComposite in="d" in2="speck" operator="in" />
      </filter>
    </svg>
  );
}
