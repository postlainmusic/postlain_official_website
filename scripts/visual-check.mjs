import { chromium } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve('dist/main');
const mime = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.svg': 'image/svg+xml'
};

const server = http.createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0];
  let filePath = path.join(root, urlPath === '/' ? 'index.html' : urlPath);
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(filePath, 'index.html');
  }
  if (!fs.existsSync(filePath)) {
    res.writeHead(404);
    res.end('Not found');
    return;
  }
  res.writeHead(200, { 'Content-Type': mime[path.extname(filePath)] || 'application/octet-stream' });
  fs.createReadStream(filePath).pipe(res);
});

const port = 4173;
await new Promise((r) => server.listen(port, 'localhost', r));
const origin = ['http:', '', 'localhost:' + port].join('/');
const browser = await chromium.launch();
fs.mkdirSync('screenshots', { recursive: true });

const views = [
  { name: 'mobile-390x844', viewport: { width: 390, height: 844 } },
  { name: 'desktop-1440x900', viewport: { width: 1440, height: 900 } }
];

for (const v of views) {
  const page = await browser.newPage({ viewport: v.viewport });
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(String(e)));

  await page.goto(origin + '/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1800);
  await page.screenshot({ path: `screenshots/${v.name}-main.png`, fullPage: true });

  await page.goto(origin + '/about/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1800);
  await page.screenshot({ path: `screenshots/${v.name}-about.png`, fullPage: true });

  if (errors.length) {
    console.error(`[${v.name}] Console errors:`, errors);
    process.exitCode = 1;
  }
  await page.close();
}

await browser.close();
server.close();
