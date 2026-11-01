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
const ONLY_VIEW = process.argv[3];
// Six desktop views per site, all at the same size so the case study's
// screens hand over cleanly. `at` scrolls a heading containing that text to
// just under the site's nav; without it the view is the top of the page.
const ALL_SITES = [
  {
    slug: "ethiopian-shipping-logistics",
    url: "https://esl.et",
    views: [
      { name: "home", path: "/" },
      { name: "contact", path: "/en/contact-us" },
      { name: "self-services", path: "/en/self-services" },
      { name: "about", path: "/en/about-us" },
      { name: "vessels", path: "/en/vessel" },
      { name: "news", path: "/en/news-and-media/news" },
    ],
  },
  {
    slug: "babogaya-maritime-academy",
    url: "https://bmla.esl.et",
    views: [
      { name: "home", path: "/" },
      { name: "about", path: "/", at: "About Babogaya" },
      { name: "explore", path: "/", at: "Explore the Babogaya" },
      { name: "programs", path: "/academics/program-structure" },
      { name: "admission", path: "/admission" },
      { name: "student-life", path: "/student-life" },
    ],
  },
  {
    slug: "koket-investment",
    url: "https://koketinvestment.com",
    views: [
      { name: "home", path: "/" },
      { name: "specializations", path: "/", at: "Our Specialization Areas" },
      { name: "about", path: "/about" },
      { name: "projects", path: "/projects" },
      { name: "software", path: "/software" },
      { name: "contact", path: "/contact" },
    ],
  },
  {
    slug: "minte-and-geni",
    url: "https://minte-and-geni.vercel.app",
    views: [
      { name: "home", path: "/" },
      { name: "dates", path: "/", at: "SAVE THE DATES" },
      { name: "sign-board", path: "/", at: "Digital Sign Board" },
      { name: "locations", path: "/", at: "Locations" },
      { name: "pictures", path: "/", at: "GUEST PICTURES" },
      { name: "thank-you", path: "/", at: "THANK YOU CARD" },
    ],
  },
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

async function shoot(browser, site, view) {
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 2 });
  await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
  // Some sites keep a connection open forever; fall back to the load event.
  const url = site.url + view.path;
  try {
    await page.goto(url, { waitUntil: "networkidle2", timeout: 30000 });
  } catch {
    await page.goto(url, { waitUntil: "load", timeout: 60000 });
  }
  await settle(3500);
  await dismissOverlays(page);
  await walk(page);
  if (view.at) {
    await page.evaluate((text) => {
      const h = [...document.querySelectorAll("h1, h2, h3")].find((el) => el.textContent.includes(text));
      if (h) window.scrollTo(0, h.getBoundingClientRect().top + window.scrollY - 120);
    }, view.at);
    await settle(1500);
  }
  const dir = path.join(OUT, site.slug);
  await mkdir(dir, { recursive: true });
  await page.screenshot({ path: path.join(dir, `${view.name}.png`) });
  await page.close();
  console.log("captured", site.slug, view.name);
}

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: true,
  args: ["--no-sandbox", "--hide-scrollbars"],
});
try {
  for (const site of SITES) {
    for (const view of site.views.filter((v) => !ONLY_VIEW || v.name === ONLY_VIEW)) {
      try {
        await shoot(browser, site, view);
      } catch (err) {
        console.error("failed", site.slug, view.name, err.message);
      }
    }
  }
} finally {
  await browser.close();
}
