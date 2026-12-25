import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const URL = process.env.TARGET_URL || 'https://postlain.com/';
const OUT_DIR = 'test-results';
const VIDEO_DIR = path.join(OUT_DIR, 'videos');
fs.mkdirSync(VIDEO_DIR, { recursive: true });

async function runViewport(browser, label, viewport, isMobile) {
  const shotDir = path.join(OUT_DIR, label);
  fs.mkdirSync(shotDir, { recursive: true });

  const context = await browser.newContext({
    viewport,
    deviceScaleFactor: isMobile ? 2 : 1,
    isMobile,
    hasTouch: isMobile,
    recordVideo: { dir: path.join(VIDEO_DIR, label), size: viewport },
  });

  const page = await context.newPage();
  const consoleErrors = [];
  const brokenImages = [];

  page.on('pageerror', (err) => consoleErrors.push(String(err)));
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });

  await page.goto(URL, { waitUntil: 'networkidle' });

  // 1. Welcome sequence & Ambient gradient check
  await page.waitForTimeout(11000);
  const ambientOpacity = await page.evaluate(() => {
    const el = document.getElementById('ambient-field');
    return el ? getComputedStyle(el).opacity : null;
  });

  // 2. Continuous scroll + FPS / frame-drop / long-task metrics
  await page.evaluate(() => {
    window.__perf = {
      deltas: [],
      longTasks: [],
      droppedFrames: 0,
      maxDelta: 0,
      lastTs: performance.now(),
      running: true,
    };
    try {
      const obs = new PerformanceObserver((list) => {
        for (const e of list.getEntries()) {
          window.__perf.longTasks.push({ start: Math.round(e.startTime), duration: Math.round(e.duration) });
        }
      });
      obs.observe({ type: 'longtask', buffered: false });
    } catch (_) {}
    function tick(now) {
      if (!window.__perf.running) return;
      const dt = now - window.__perf.lastTs;
      window.__perf.lastTs = now;
      if (dt > 0 && dt < 2000) {
        window.__perf.deltas.push(dt);
        if (dt > window.__perf.maxDelta) window.__perf.maxDelta = dt;
        if (dt > 24) window.__perf.droppedFrames += 1;
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  });

  const scrollPerf = await page.evaluate(async () => {
    const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
    const totalMs = 7000;
    const start = performance.now();
    return new Promise((resolve) => {
      function step(now) {
        const p = Math.min((now - start) / totalMs, 1);
        window.scrollTo(0, Math.round(p * maxScroll));
        if (p < 1) {
          setTimeout(() => requestAnimationFrame(step), 16);
        } else {
          setTimeout(() => {
            window.__perf.running = false;
            const d = window.__perf.deltas;
            const avg = d.length ? d.reduce((a, b) => a + b, 0) / d.length : 0;
            resolve({
              maxScroll,
              totalFrames: d.length,
              avgFrameMs: Number(avg.toFixed(2)),
              avgFps: avg > 0 ? Number(Math.min(1000 / avg, 120).toFixed(1)) : 0,
              maxFrameMs: Number(window.__perf.maxDelta.toFixed(2)),
              droppedFramesOver24ms: window.__perf.droppedFrames,
              longTasks: window.__perf.longTasks,
            });
          }, 350);
        }
      }
      requestAnimationFrame(step);
    });
  });

  // 3. Visual captures at all 6 Vessel states + horizontal overflow check
  const states = [
    { name: '01-origin', p: 0.0 },
    { name: '02-music', p: 0.27 },
    { name: '03-console-psp', p: 0.46 },
    { name: '04-personal', p: 0.62 },
    { name: '05-ledger-96', p: 0.78 },
    { name: '06-archive-paper', p: 0.96 },
  ];

  const layoutChecks = [];
  for (const s of states) {
    await page.evaluate((p) => {
      const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
      window.scrollTo(0, Math.round(p * maxScroll));
    }, s.p);
    await page.waitForTimeout(850);
    await page.screenshot({ path: path.join(shotDir, `${s.name}.png`) });
    const overflow = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
      hasOverflow: document.documentElement.scrollWidth > window.innerWidth + 1,
    }));
    layoutChecks.push({ state: s.name, ...overflow });
  }

  // 4. Interactive test: PSP buttons (Console state) must react & NOT trigger page navigation
  await page.evaluate(() => {
    const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
    window.scrollTo(0, Math.round(0.46 * maxScroll));
  });
  await page.waitForTimeout(850);

  const pspResults = [];
  for (const key of ['UP', 'LEFT', 'RIGHT', 'DOWN', '△', '□', '○', '×', 'L', 'R']) {
    const btn = page.locator(`[data-psp-btn="${key}"]`);
    const urlBefore = page.url();
    await btn.dispatchEvent('pointerdown');
    await page.waitForTimeout(40);
    const pressed = await btn.evaluate((el) => el.classList.contains('is-pressed'));
    if (key === '×') {
      await page.screenshot({ path: path.join(shotDir, '03b-console-psp-pressed.png') });
    }
    await page.waitForTimeout(140);
    pspResults.push({ key, pressed, stayedOnPage: page.url() === urlBefore });
  }

  // 5. Interactive test: VI / EN language toggle
  await page.locator('[data-lang-toggle]').click();
  await page.waitForTimeout(300);
  const langAfterClick = await page.evaluate(() => ({
    toggleState: document.querySelector('[data-lang-toggle]')?.getAttribute('data-lang'),
    consoleBody: document.querySelector('[data-i18n="console.body"]')?.textContent?.trim(),
  }));
  await page.screenshot({ path: path.join(shotDir, '03c-console-en.png') });
  await page.locator('[data-lang-toggle]').click();

  // 6. Check broken images
  const imgs = await page.evaluate(() =>
    Array.from(document.querySelectorAll('img')).map((img) => ({
      src: img.currentSrc || img.src,
      complete: img.complete,
      naturalWidth: img.naturalWidth,
    }))
  );
  for (const img of imgs) {
    if (!img.complete || img.naturalWidth === 0) brokenImages.push(img.src);
  }

  // 7. Interactive test: Clicking Vessel itself triggers Change transition (is-scattering)
  await page.locator('#vessel').dispatchEvent('pointerdown');
  await page.waitForTimeout(50);
  const vesselPressed = await page.evaluate(() =>
    document.getElementById('vessel')?.classList.contains('is-pressing')
  );
  await page.locator('#vessel').click();
  await page.waitForTimeout(250);
  const triggeredChange = await page.evaluate(() =>
    document.documentElement.classList.contains('is-scattering')
  );

  await context.close();
  return {
    viewport,
    ambientOpacity,
    scrollPerf,
    layoutChecks,
    pspResults,
    langAfterClick,
    vesselInteraction: { vesselPressed, triggeredChange },
    brokenImages,
    consoleErrors,
  };
}

async function main() {
  const browser = await chromium.launch({ headless: true });
  const mobile = await runViewport(browser, 'mobile-390x844', { width: 390, height: 844 }, true);
  const desktop = await runViewport(browser, 'desktop-1440x900', { width: 1440, height: 900 }, false);
  await browser.close();

  const report = {
    url: URL,
    testedAt: new Date().toISOString(),
    mobile,
    desktop,
  };
  fs.writeFileSync(path.join(OUT_DIR, 'report.json'), JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
