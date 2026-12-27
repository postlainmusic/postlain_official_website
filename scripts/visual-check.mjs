import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);

function loadPlaywright() {
  const candidates = [
    "playwright",
    path.resolve(process.cwd(), "web/node_modules/playwright"),
    "playwright-core",
    path.resolve(process.cwd(), "web/node_modules/playwright-core"),
  ];
  for (const id of candidates) {
    try {
      const mod = require(id);
      if (mod && mod.chromium) return mod;
    } catch {
      // try next candidate
    }
  }
  throw new Error(`Cannot resolve playwright/playwright-core from candidates: ${candidates.join(", ")}`);
}

function findChromiumExecutable() {
  if (process.env.PLAYWRIGHT_EXECUTABLE_PATH && fs.existsSync(process.env.PLAYWRIGHT_EXECUTABLE_PATH)) {
    return process.env.PLAYWRIGHT_EXECUTABLE_PATH;
  }
  const roots = [
    process.env.PLAYWRIGHT_BROWSERS_PATH,
    path.join(os.homedir(), ".cache/ms-playwright"),
    "/ms-playwright",
  ].filter(Boolean);

  for (const root of roots) {
    if (!fs.existsSync(root)) continue;
    try {
      const entries = fs.readdirSync(root).sort().reverse();
      for (const entry of entries) {
        if (!entry.startsWith("chromium")) continue;
        const subPaths = [
          path.join(root, entry, "chrome-linux", "chrome"),
          path.join(root, entry, "chrome-linux64", "chrome"),
        ];
        for (const candidate of subPaths) {
          if (fs.existsSync(candidate)) return candidate;
        }
      }
    } catch {
      // ignore unreadable cache dir
    }
  }
  return undefined;
}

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

function writeReport(summaryPath, report) {
  fs.mkdirSync(path.dirname(summaryPath), { recursive: true });
  fs.writeFileSync(summaryPath, JSON.stringify(report, null, 2));
}

async function run() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const summaryPath = path.join(OUT_DIR, "report.json");

  const report = {
    baseUrl: null,
    generatedAt: new Date().toISOString(),
    captures: [],
    errors: [],
    fatalError: null,
  };

  if (!fs.existsSync(DIST_DIR)) {
    report.fatalError = `Missing web/dist at ${DIST_DIR}. Build web first.`;
    writeReport(summaryPath, report);
    console.error("[visual-check] FATAL:", report.fatalError);
    process.exitCode = 1;
    return;
  }

  let server;
  let browser;
  try {
    const { chromium } = loadPlaywright();
    const executablePath = findChromiumExecutable();

    const started = await startStaticServer(DIST_DIR);
    server = started.server;
    report.baseUrl = `http://127.0.0.1:${started.port}`;

    console.log("[visual-check] Launching Chromium...", executablePath ? `(exe=${executablePath})` : "(default)");
    browser = await chromium.launch({
      headless: true,
      ...(executablePath ? { executablePath } : {}),
      args: ["--no-sandbox", "--disable-setuid-sandbox", "--disable-dev-shm-usage"],
    });
    console.log("[visual-check] Chromium launched.");

    for (const vp of VIEWPORTS) {
      let context;
      try {
        context = await browser.newContext({
          viewport: { width: vp.width, height: vp.height },
          isMobile: vp.isMobile,
          hasTouch: vp.hasTouch,
          reducedMotion: "reduce",
        });
        const page = await context.newPage();

        const pageErrors = [];
        page.on("pageerror", (err) => {
          const msg = `pageerror: ${err.message}`;
          pageErrors.push(msg);
          console.error(`[visual-check] ${vp.name} ${msg}`);
        });
        page.on("console", (msg) => {
          if (msg.type() === "error") {
            const text = `console.error: ${msg.text()}`;
            pageErrors.push(text);
            console.error(`[visual-check] ${vp.name} ${text}`);
          }
        });

        for (const route of ROUTES) {
          const routeSlug = slugRoute(route);
          try {
            await page.goto(`${report.baseUrl}${route}`, {
              waitUntil: "domcontentloaded",
              timeout: 20000,
            });
            await page.waitForLoadState("networkidle", { timeout: 10000 }).catch(() => {});
            await page.waitForTimeout(350);

            for (let i = 0; i < SCROLL_STOPS.length; i += 1) {
              const ratio = SCROLL_STOPS[i];
              const fileName = `${vp.name}-${routeSlug}-stop-${String(i).padStart(2, "0")}.png`;
              const outPath = path.join(OUT_DIR, fileName);

              let metrics = {
                scrollY: 0,
                scrollHeight: 0,
                innerWidth: vp.width,
                overflowX: false,
                brokenImages: [],
              };
              let stepError = null;

              try {
                metrics = await page.evaluate(async (r) => {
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
                await page.screenshot({ path: outPath, fullPage: false, timeout: 15000 });
              } catch (err) {
                stepError = `capture-error: ${err?.message || String(err)}`;
                console.error(`[visual-check] ${vp.name} ${route} stop=${ratio} ${stepError}`);
              }

              const entry = {
                viewport: vp.name,
                route,
                stop: ratio,
                file: fs.existsSync(outPath) ? `artifacts/visual/${fileName}` : null,
                stepError,
                ...metrics,
              };
              report.captures.push(entry);

              if (stepError || metrics.overflowX || metrics.brokenImages.length > 0) {
                report.errors.push({
                  viewport: vp.name,
                  route,
                  stop: ratio,
                  stepError,
                  overflowX: metrics.overflowX,
                  brokenImages: metrics.brokenImages,
                });
              }
            }
          } catch (routeErr) {
            const msg = `route-error (${route}): ${routeErr?.message || String(routeErr)}`;
            console.error(`[visual-check] ${vp.name} ${msg}`);
            const failShot = path.join(OUT_DIR, `${vp.name}-${routeSlug}-fatal.png`);
            await page.screenshot({ path: failShot, fullPage: false, timeout: 10000 }).catch(() => {});
            report.errors.push({ viewport: vp.name, route, error: msg });
          }
        }

        if (pageErrors.length > 0) {
          report.errors.push({ viewport: vp.name, pageErrors });
        }
      } catch (vpErr) {
        const msg = `viewport-error (${vp.name}): ${vpErr?.message || String(vpErr)}`;
        console.error(`[visual-check] ${msg}`);
        report.errors.push({ viewport: vp.name, error: msg });
      } finally {
        if (context) await context.close().catch(() => {});
      }
    }
  } catch (err) {
    report.fatalError = err?.stack || err?.message || String(err);
    console.error("[visual-check] ERROR:", report.fatalError);
    if (browser) {
      const pages = browser.contexts().flatMap((c) => c.pages());
      if (pages[0]) {
        await pages[0]
          .screenshot({ path: path.join(OUT_DIR, "fatal-debug.png"), fullPage: false, timeout: 10000 })
          .catch(() => {});
      }
    }
  } finally {
    if (browser) await browser.close().catch(() => {});
    if (server) server.close();
  }

  writeReport(summaryPath, report);
  console.log(`[visual-check] Captured ${report.captures.length} frames -> ${path.relative(process.cwd(), summaryPath)}`);

  if (report.fatalError || report.errors.length > 0) {
    console.error("[visual-check] Issues detected:", JSON.stringify({ fatalError: report.fatalError, errors: report.errors }, null, 2));
    process.exitCode = 1;
  }
}

run();
