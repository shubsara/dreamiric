// Runs before `vite dev` and `vite build` (predev/prebuild hooks); writes public/sitemap.xml.

import { writeFileSync } from "fs"
import { resolve } from "path"

const BASE_URL = "https://dreamiric.com"

interface SitemapEntry {
  path: string
  lastmod?: string
  changefreq?: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never"
  priority?: string
}

const entries: SitemapEntry[] = [
  { path: "/", changefreq: "weekly", priority: "1.0" },
  { path: "/auth", changefreq: "monthly", priority: "0.5" },
  { path: "/install", changefreq: "monthly", priority: "0.6" },
  { path: "/privacy", changefreq: "yearly", priority: "0.3" },
  { path: "/blog", changefreq: "weekly", priority: "0.8" },
  // Blog articles live in the blog_posts table; add each new article's address here with its publish date.
  { path: "/blog/how-to-keep-a-dream-journal", lastmod: "2026-12-22", changefreq: "monthly", priority: "0.7" },
  { path: "/blog/how-to-remember-your-dreams", lastmod: "2026-12-22", changefreq: "monthly", priority: "0.7" },
  { path: "/blog/recurring-dreams-meaning", lastmod: "2026-12-22", changefreq: "monthly", priority: "0.7" },
  { path: "/blog/common-dream-symbols", lastmod: "2026-12-22", changefreq: "monthly", priority: "0.7" },
  { path: "/blog/snake-in-dream-meaning", lastmod: "2026-12-22", changefreq: "monthly", priority: "0.7" },
  { path: "/blog/teeth-falling-out-dream-meaning", lastmod: "2026-12-22", changefreq: "monthly", priority: "0.7" },
  { path: "/blog/jungian-dream-analysis", lastmod: "2026-12-22", changefreq: "monthly", priority: "0.7" },
]

function generateSitemap(entries: SitemapEntry[]) {
  const urls = entries.map((e) =>
    [
      `  <url>`,
      `    <loc>${BASE_URL}${e.path}</loc>`,
      e.lastmod ? `    <lastmod>${e.lastmod}</lastmod>` : null,
      e.changefreq ? `    <changefreq>${e.changefreq}</changefreq>` : null,
      e.priority ? `    <priority>${e.priority}</priority>` : null,
      `  </url>`,
    ]
      .filter(Boolean)
      .join("\n"),
  )

  return [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
    ...urls,
    `</urlset>`,
  ].join("\n")
}

writeFileSync(resolve("public/sitemap.xml"), generateSitemap(entries))
console.log(`sitemap.xml written (${entries.length} entries)`)