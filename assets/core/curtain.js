/* POSTLAIN — Curtain v7.5 (Real Asset Preload + Decode + Smooth Goodbye) */
const MIN_DISPLAY_MS = 480;
let curtainEl = null;

function buildCurtain() {
  let el = document.getElementById('pl-curtain');
  if (el) return el;
  el = document.createElement('div');
  el.id = 'pl-curtain';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = `
    <div class="pl-curtain__word-wrap">
      <span class="pl-curtain__word pl-curtain__word--outline">POSTLAIN</span>
      <span class="pl-curtain__word pl-curtain__word--fill">POSTLAIN</span>
    </div>
  `;
  document.body.appendChild(el);
  return el;
}

function setProgress(p) {
  const clamped = Math.min(Math.max(p, 0), 1);
  document.documentElement.style.setProperty('--load-p', clamped.toFixed(4));
}

async function waitForRealAssets() {
  const tasks = [];
  let done = 0;

  // 1. Fonts ready
  if (document.fonts && document.fonts.ready) {
    tasks.push(document.fonts.ready.catch(() => {}));
  }

  // 2. Decode visible / hero images ahead of first scroll so scrolling never janks
  const imgs = Array.from(document.querySelectorAll('img'));
  imgs.forEach((img) => {
    if (img.loading === 'lazy') img.loading = 'eager';
    if (img.complete && img.naturalWidth > 0) {
      if (typeof img.decode === 'function') {
        tasks.push(img.decode().catch(() => {}));
      }
    } else {
      tasks.push(new Promise((resolve) => {
        const finish = () => {
          if (typeof img.decode === 'function') {
            img.decode().catch(() => {}).finally(resolve);
          } else {
            resolve();
          }
        };
        img.addEventListener('load', finish, { once: true });
        img.addEventListener('error', resolve, { once: true });
      }));
    }
  });

  // 3. Window load event
  if (document.readyState !== 'complete') {
    tasks.push(new Promise((resolve) => {
      window.addEventListener('load', resolve, { once: true });
    }));
  }

  const total = Math.max(tasks.length, 1);
  setProgress(0.12);

  await Promise.all(
    tasks.map((task) =>
      Promise.race([
        task,
        new Promise((r) => setTimeout(r, 2600)),
      ]).finally(() => {
        done += 1;
        setProgress(0.12 + (done / total) * 0.88);
      })
    )
  );
  setProgress(1);
}

export function initCurtain() {
  curtainEl = buildCurtain();
  const start = performance.now();

  waitForRealAssets().then(() => {
    const elapsed = performance.now() - start;
    const waitMore = Math.max(0, MIN_DISPLAY_MS - elapsed);

    setTimeout(() => {
      document.documentElement.classList.add('is-ready');
      window.dispatchEvent(new CustomEvent('postlain:ready'));
      if (curtainEl) {
        curtainEl.classList.add('is-done');
      }
    }, waitMore);
  });

  // Wire standard internal links marked with data-curtain-link
  document.querySelectorAll('a[data-curtain-link]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const href = a.getAttribute('href');
      if (!href || e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      navigateWithCurtain(href);
    });
  });
}

export function navigateWithCurtain(href) {
  if (!href) return;
  if (!curtainEl) curtainEl = buildCurtain();

  // Start graceful element scatter
  document.documentElement.classList.add('is-scattering');

  // Show hollow outline & drain fill from right back to left for Goodbye rhythm
  setProgress(1);
  curtainEl.classList.remove('is-done');
  curtainEl.classList.add('is-exiting');

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      setProgress(0);
    });
  });

  setTimeout(() => {
    window.location.href = href;
  }, 560);
}
