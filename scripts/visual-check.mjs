import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const DIST_DIR = path.resolve(process.cwd(), "web/dist");
const OUT_DIR = path.resolve(process.cwd(), "artifacts/visual");
const ROUTES = ["/", "/launcher/", "/artist/", "/lostpain/", "/about/"];
const VIEWPORTS = [
  { name: "mobile", width: 390, height: 844, isMobile: true, hasTouch: true },
  { name: "desktop", width: 1366, height: 900, isMobile: false, hasTouch: false },
];
const SCROLL_STOPS = [0, 0.2, 0.4, 0.6, 0.8, 1];

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".json": "application/json; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
};

function startStaticServer(rootDir) {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      const cleanUrl = decodeURIComponent((req.url || "/").split("?")[0]);
      let filePath = path.join(rootDir, cleanUrl);
      if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
        filePath = path.join(filePath, "index.html");
      }
      if (!filePath.startsWith(rootDir) || !fs.existsSync(filePath)) {
        res.writeHead(404);
        res.end("Not found");
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, "127.0.0.1", () => {
      const addr = server.address();
      resolve({ server, port: addr.port });
    });
    server.on("error", reject);
  });
}

function slugRoute(route) {
  return route === "/" ? "home" : route.replace(/^\/|\/$/g, "").replace(/\//g, "-");
}

async function run() {
  if (!fs.existsSync(DIST_DIR)) {
    throw new Error(`Missing web/dist at ${DIST_DIR}. Build web first.`);
  }
  fs.mkdirSync(OUT_DIR, { recursive: true });

  const { server, port } = await startStaticServer(DIST_DIR);
  const baseUrl = `http://127.0.0.1:${port}`;
  const browser = await chromium.launch({ headless: true });

  const report = {
    baseUrl,
    generatedAt: new Date().toISOString(),
    captures: [],
    errors: [],
  };

  try {
    for (const vp of VIEWPORTS) {
      const context = await browser.newContext({
        viewport: { width: vp.width, height: vp.height },
        isMobile: vp.isMobile,
        hasTouch: vp.hasTouch,
        reducedMotion: "reduce",
      });
      const page = await context.newPage();

      const pageErrors = [];
      page.on("pageerror", (err) => pageErrors.push(`pageerror: ${err.message}`));
      page.on("console", (msg) => {
        if (msg.type() === "error") pageErrors.push(`console.error: ${msg.text()}`);
      });

      for (const route of ROUTES) {
        const routeSlug = slugRoute(route);
        await page.goto(`${baseUrl}${route}`, { waitUntil: "networkidle" });
        await page.waitForTimeout(350);

        for (let i = 0; i < SCROLL_STOPS.length; i += 1) {
          const ratio = SCROLL_STOPS[i];
          const metrics = await page.evaluate(async (r) => {
            const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
            const targetY = Math.round(maxScroll * r);
            window.scrollTo({ top: targetY, behavior: "instant" });
            await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));

            const docEl = document.documentElement;
            const body = document.body;
            const overflowX = Math.max(docEl.scrollWidth, body ? body.scrollWidth : 0) > window.innerWidth + 1;
            const brokenImages = Array.from(document.images)
              .filter((img) => !img.complete || img.naturalWidth === 0)
              .map((img) => img.currentSrc || img.getAttribute("src") || "(no-src)");

            return {
              scrollY: window.scrollY,
              scrollHeight: docEl.scrollHeight,
              innerWidth: window.innerWidth,
              overflowX,
              brokenImages,
            };
          }, ratio);

          await page.waitForTimeout(250);
          const fileName = `${vp.name}-${routeSlug}-stop-${String(i).padStart(2, "0")}.png`;
          const outPath = path.join(OUT_DIR, fileName);
          await page.screenshot({ path: outPath, fullPage: false });

          const entry = {
            viewport: vp.name,
            route,
            stop: ratio,
            file: `artifacts/visual/${fileName}`,
            ...metrics,
          };
          report.captures.push(entry);

          if (metrics.overflowX || metrics.brokenImages.length > 0) {
            report.errors.push({
              viewport: vp.name,
              route,
              stop: ratio,
              overflowX: metrics.overflowX,
              brokenImages: metrics.brokenImages,
            });
          }
        }
      }

      if (pageErrors.length > 0) {
        report.errors.push({ viewport: vp.name, pageErrors });
      }
      await context.close();
    }
  } finally {
    await browser.close();
    server.close();
  }

  const summaryPath = path.join(OUT_DIR, "report.json");
  fs.writeFileSync(summaryPath, JSON.stringify(report, null, 2));
  console.log(`Captured ${report.captures.length} frames -> ${path.relative(process.cwd(), summaryPath)}`);

  if (report.errors.length > 0) {
    console.error("Visual guard detected issues:", JSON.stringify(report.errors, null, 2));
    process.exitCode = 1;
  }
}

run().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
