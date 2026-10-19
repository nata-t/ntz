// Capture evidence screenshots of the public projects' live sites.
//
//   node scripts/capture-screens.mjs
//
// Writes PNGs to assets-src/screens/<slug>/ (not shipped); run
// scripts/optimize-screens.py afterwards to produce the WebP files in
// public/work/<slug>/ and the manifest the content file reads.

import { mkdir } from "node:fs/promises";
import path from "node:path";
import puppeteer from "puppeteer-core";

const CHROME =
  process.env.CHROME_PATH ??
  path.resolve(
    import.meta.dirname,
    "../../chrome-headless-shell/linux-158.0.8105.0/chrome-headless-shell-linux64/chrome-headless-shell",
  );

const ONLY = process.argv[2];
const ALL_SITES = [
  { slug: "ethiopian-shipping-logistics", url: "https://esl.et" },
  { slug: "babogaya-maritime-academy", url: "https://bmla.esl.et/" },
  { slug: "koket-investment", url: "https://koketinvestment.com/" },
  { slug: "minte-and-geni", url: "https://minte-and-geni.vercel.app/" },
];
const SITES = ONLY ? ALL_SITES.filter((s) => s.slug === ONLY) : ALL_SITES;

const OUT = path.resolve(import.meta.dirname, "../assets-src/screens");
const settle = (ms) => new Promise((r) => setTimeout(r, ms));

// Walk the page so lazy images and scroll-triggered sections render
// before a full-page capture.
async function walk(page) {
  await page.evaluate(async () => {
    const step = Math.round(window.innerHeight * 0.8);
    for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 220));
    }
    window.scrollTo(0, 0);
  });
  await settle(900);
}

// Close marketing popups, cookie bars and dismissible banners so the
// capture shows the product, not the overlays.
async function dismissOverlays(page) {
  await page.evaluate(() => {
    const words = /^(maybe later|accept all|accept|got it|close|no thanks|×|✕|x)$/i;
    const nodes = document.querySelectorAll('button, a, [role="button"], [aria-label]');
    for (const el of nodes) {
      const label = (el.getAttribute("aria-label") || el.textContent || "").trim();
      const visible = el.getBoundingClientRect().width > 0;
      if (visible && (words.test(label) || /close|dismiss/i.test(el.getAttribute("aria-label") || ""))) {
        el.click();
      }
    }
  });
  await settle(900);
}

async function shoot(browser, site, device) {
  const page = await browser.newPage();
  const isMobile = device === "mobile";
  await page.setViewport({
    width: isMobile ? 390 : 1440,
    height: isMobile ? 844 : 900,
    deviceScaleFactor: 2,
    isMobile,
    hasTouch: isMobile,
  });
  await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
  // Some sites keep a connection open forever; fall back to the load event.
  try {
    await page.goto(site.url, { waitUntil: "networkidle2", timeout: 30000 });
  } catch {
    await page.goto(site.url, { waitUntil: "load", timeout: 60000 });
  }
  await settle(3500);
  await dismissOverlays(page);
  const dir = path.join(OUT, site.slug);
  await mkdir(dir, { recursive: true });
  await page.screenshot({ path: path.join(dir, `${device}.png`) });
  if (!isMobile) {
    await walk(page);
    await page.screenshot({ path: path.join(dir, `${device}-full.png`), fullPage: true });
  }
  await page.close();
  console.log("captured", site.slug, device);
}

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: true,
  args: ["--no-sandbox", "--hide-scrollbars"],
});
try {
  for (const site of SITES) {
    for (const device of ["desktop", "mobile"]) {
      try {
        await shoot(browser, site, device);
      } catch (err) {
        console.error("failed", site.slug, device, err.message);
      }
    }
  }
} finally {
  await browser.close();
}
