import type { MetadataRoute } from "next";
import { projects } from "@/content/site";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://ntz.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE_URL, changeFrequency: "monthly", priority: 1 },
    ...projects.map((p) => ({ url: `${SITE_URL}/work/${p.slug}`, changeFrequency: "yearly" as const, priority: 0.8 })),
  ];
}
