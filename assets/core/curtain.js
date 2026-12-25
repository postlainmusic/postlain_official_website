/* POSTLAIN — Global Curtain v8.3 (Font-Locked WOTY Dual-Progress Preloader) */
const MIN_DURATION_MS = 1800;
const HOLD_AT_FULL_MS = 180;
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

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

function waitForDisplayFont() {
  if (!document.fonts || !document.fonts.load) return Promise.resolve();
  return Promise.race([
    document.fonts.load('600 1em Montserrat').catch(() => {}),
    new Promise((r) => setTimeout(r, 700)),
  ]);
}

function startRealAssetTracking(onProgress) {
  const tasks = [];
  let done = 0;

  if (document.fonts && document.fonts.ready) {
    tasks.push(document.fonts.ready.catch(() => {}));
  }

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

  if (document.readyState !== 'complete') {
    tasks.push(new Promise((resolve) => {
      window.addEventListener('load', resolve, { once: true });
    }));
  }

  const total = Math.max(tasks.length, 1);
  onProgress(0.08);

  return Promise.all(
    tasks.map((task) =>
      Promise.race([
        task,
        new Promise((r) => setTimeout(r, 3200)),
      ]).finally(() => {
        done += 1;
        onProgress(0.08 + (done / total) * 0.92);
      })
    )
  ).then(() => {
    onProgress(1);
  });
}

export function initCurtain() {
  curtainEl = buildCurtain();

  let targetProgress = 0;
  let displayProgress = 0;
  let assetsReady = false;
  let finished = false;
  let startTime = performance.now();

  // Reveal hollow POSTLAIN word only after Montserrat 600 is actually loaded (prevents FOUT)
  waitForDisplayFont().then(() => {
    if (curtainEl) curtainEl.classList.add('is-font-ready');
  });

  startRealAssetTracking((p) => {
    if (p > targetProgress) targetProgress = p;
  }).then(() => {
    targetProgress = 1;
    assetsReady = true;
  });

  function tick(now) {
    if (finished) return;

    const elapsed = now - startTime;
    const timeCap = easeOutCubic(Math.min(elapsed / MIN_DURATION_MS, 1));
    const ceiling = Math.min(targetProgress, timeCap);
    displayProgress += (ceiling - displayProgress) * 0.14;

    if (ceiling - displayProgress < 0.002) {
      displayProgress = ceiling;
    }

    setProgress(displayProgress);

    if (assetsReady && elapsed >= MIN_DURATION_MS && displayProgress >= 0.996) {
      finished = true;
      setProgress(1);

      setTimeout(() => {
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            document.documentElement.classList.add('is-ready');
            window.dispatchEvent(new CustomEvent('postlain:ready'));
            if (curtainEl) {
              curtainEl.classList.add('is-done');
            }
          });
        });
      }, HOLD_AT_FULL_MS);
      return;
    }

    requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);

  window.addEventListener('pageshow', (e) => {
    if (e.persisted) {
      finished = true;
      document.documentElement.classList.remove('is-scattering');
      if (curtainEl) {
        curtainEl.classList.remove('is-exiting');
        curtainEl.classList.add('is-done', 'is-font-ready');
      }
      setProgress(1);
    }
  });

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

  document.documentElement.classList.add('is-scattering');

  setProgress(1);
  curtainEl.classList.remove('is-done');
  curtainEl.classList.add('is-exiting', 'is-font-ready');

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      setProgress(0);
    });
  });

  setTimeout(() => {
    window.location.href = href;
  }, 480);
}
