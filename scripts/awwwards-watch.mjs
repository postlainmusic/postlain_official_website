#!/usr/bin/env node
/**
 * Fetch latest Awwwards Sites of the Day / WOTY updates via Firecrawl v2 API.
 * Usage: FIRECRAWL_API_KEY=... node scripts/awwwards-watch.mjs [url]
 */
const apiKey = process.env.FIRECRAWL_API_KEY;
if (!apiKey) {
  console.error("Missing FIRECRAWL_API_KEY environment variable.");
  process.exit(1);
}

const targetUrl =
  process.argv[2] || "https://www.awwwards.com/websites/sites_of_the_day/";

const res = await fetch("https://api.firecrawl.dev/v2/scrape", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    Authorization: `Bearer ${apiKey}`,
  },
  body: JSON.stringify({
    url: targetUrl,
    formats: ["markdown"],
    onlyMainContent: true,
  }),
});

const data = await res.json();
if (!data.success) {
  console.error("Firecrawl error:", data.error || data);
  process.exit(1);
}

const md = data.data?.markdown || "";
const links = [...md.matchAll(/\[!\[([^\]]+)\]\([^)]+\)\]\((https:\/\/www\.awwwards\.com\/sites\/[^)]+)\)/g)];

console.log(`Fetched ${targetUrl} (${md.length} chars, ${links.length} featured sites)`);
for (const [, name, url] of links.slice(0, 12)) {
  console.log(`- ${name}: ${url}`);
}
