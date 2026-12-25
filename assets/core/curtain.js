/* POSTLAIN — Global Curtain v9.1 (1.5s Black Pause -> Hollow SVG Outline -> Horizontal Left-to-Right Fill -> Fade Out -> Black Beat -> Reveal) */
const INITIAL_BLACK_PAUSE_MS = 1500;
const MIN_FILL_DURATION_MS = 1800;
const HOLD_AT_FULL_MS = 240;
const WORD_OUT_MS = 420;
const BLACK_BEAT_MS = 260;

const WORDMARK_PATHS = `
  <path data-letter="P" fill-rule="nonzero" d="M9.53674e-07 79.52V1.12H32.256C39.2 1.12 45.136 2.24 50.064 4.48C55.0667 6.72 58.912 9.93067 61.6 14.112C64.288 18.2933 65.632 23.2587 65.632 29.008C65.632 34.7573 64.288 39.7227 61.6 43.904C58.912 48.0853 55.0667 51.296 50.064 53.536C45.136 55.776 39.2 56.896 32.256 56.896H8.064L14.56 50.064V79.52H9.53674e-07ZM14.56 51.632L8.064 44.576H31.584C38.0053 44.576 42.8213 43.232 46.032 40.544C49.3173 37.7813 50.96 33.936 50.96 29.008C50.96 24.0053 49.3173 20.16 46.032 17.472C42.8213 14.784 38.0053 13.44 31.584 13.44H8.064L14.56 6.272V51.632Z"/>
  <path data-letter="O" fill-rule="nonzero" d="M113.522 80.64C107.399 80.64 101.762 79.632 96.6096 77.616C91.4576 75.6 86.9776 72.8 83.1696 69.216C79.3616 65.5573 76.4123 61.3013 74.3216 56.448C72.231 51.52 71.1856 46.144 71.1856 40.32C71.1856 34.496 72.231 29.1573 74.3216 24.304C76.4123 19.376 79.3616 15.12 83.1696 11.536C86.9776 7.87733 91.4576 5.04 96.6096 3.024C101.762 1.008 107.362 0 113.41 0C119.532 0 125.132 1.008 130.21 3.024C135.362 5.04 139.842 7.87733 143.65 11.536C147.458 15.12 150.407 19.376 152.498 24.304C154.588 29.1573 155.634 34.496 155.634 40.32C155.634 46.144 154.588 51.52 152.498 56.448C150.407 61.376 147.458 65.632 143.65 69.216C139.842 72.8 135.362 75.6 130.21 77.616C125.132 79.632 119.57 80.64 113.522 80.64ZM113.41 67.872C117.367 67.872 121.026 67.2 124.386 65.856C127.746 64.512 130.658 62.608 133.122 60.144C135.586 57.6053 137.49 54.6933 138.834 51.408C140.252 48.048 140.962 44.352 140.962 40.32C140.962 36.288 140.252 32.6293 138.834 29.344C137.49 25.984 135.586 23.072 133.122 20.608C130.658 18.0693 127.746 16.128 124.386 14.784C121.026 13.44 117.367 12.768 113.41 12.768C109.452 12.768 105.794 13.44 102.434 14.784C99.1483 16.128 96.2363 18.0693 93.6976 20.608C91.2336 23.072 89.2923 25.984 87.8736 29.344C86.5296 32.6293 85.8576 36.288 85.8576 40.32C85.8576 44.2773 86.5296 47.936 87.8736 51.296C89.2923 54.656 91.2336 57.6053 93.6976 60.144C96.1616 62.608 99.0736 64.512 102.434 65.856C105.794 67.2 109.452 67.872 113.41 67.872Z"/>
  <path data-letter="S" fill-rule="nonzero" d="M190.891 80.64C184.768 80.64 178.907 79.7813 173.307 78.064C167.707 76.272 163.264 73.9947 159.979 71.232L165.019 59.92C168.155 62.384 172.038 64.4373 176.667 66.08C181.296 67.7227 186.038 68.544 190.891 68.544C194.998 68.544 198.32 68.096 200.859 67.2C203.398 66.304 205.264 65.1093 206.459 63.616C207.654 62.048 208.251 60.2933 208.251 58.352C208.251 55.9627 207.392 54.0587 205.675 52.64C203.958 51.1467 201.718 49.9893 198.955 49.168C196.267 48.272 193.243 47.4507 189.883 46.704C186.598 45.9573 183.275 45.0987 179.915 44.128C176.63 43.0827 173.606 41.776 170.843 40.208C168.155 38.5653 165.952 36.4 164.235 33.712C162.518 31.024 161.659 27.5893 161.659 23.408C161.659 19.152 162.779 15.2693 165.019 11.76C167.334 8.176 170.806 5.33867 175.435 3.248C180.139 1.08267 186.075 0 193.243 0C197.947 0 202.614 0.597334 207.243 1.792C211.872 2.98667 215.904 4.704 219.339 6.944L214.747 18.256C211.238 16.1653 207.616 14.6347 203.883 13.664C200.15 12.6187 196.566 12.096 193.131 12.096C189.099 12.096 185.814 12.5813 183.275 13.552C180.811 14.5227 178.982 15.792 177.787 17.36C176.667 18.928 176.107 20.72 176.107 22.736C176.107 25.1253 176.928 27.0667 178.571 28.56C180.288 29.9787 182.491 31.0987 185.179 31.92C187.942 32.7413 191.003 33.5627 194.363 34.384C197.723 35.1307 201.046 35.9893 204.331 36.96C207.691 37.9307 210.715 39.2 213.403 40.768C216.166 42.336 218.368 44.464 220.011 47.152C221.728 49.84 222.587 53.2373 222.587 57.344C222.587 61.5253 221.43 65.408 219.115 68.992C216.875 72.5013 213.403 75.3387 208.699 77.504C203.995 79.5947 198.059 80.64 190.891 80.64Z"/>
  <path data-letter="T" fill-rule="nonzero" d="M247.355 79.52V13.44H221.371V1.12H287.899V13.44H261.915V79.52H247.355Z"/>
  <path data-letter="L" fill-rule="nonzero" d="M294.346 79.52V1.12H308.906V67.2H349.898V79.52H294.346Z"/>
  <path data-letter="A" fill-rule="nonzero" d="M345.934 79.52L381.214 1.12H395.55L430.942 79.52H415.71L385.358 8.848H391.182L360.942 79.52H345.934ZM362.174 61.376L366.094 49.952H408.43L412.35 61.376H362.174Z"/>
  <path data-letter="I" fill-rule="nonzero" d="M436.433 79.52V1.12H450.993V79.52H436.433Z"/>
  <path data-letter="N" fill-rule="nonzero" d="M467.718 79.52V1.12H479.702L528.87 61.488H522.934V1.12H537.382V79.52H525.398L476.23 19.152H482.166V79.52H467.718Z"/>
`;

const WORDMARK_SVG = `<svg class="pl-curtain__svg" xmlns="http://www.w3.org/2000/svg" viewBox="-8 -8 554 97" aria-hidden="true">
  <defs>
    <clipPath id="pl-curtain-clip">
      <rect id="pl-curtain-clip-rect" x="-8" y="-8" width="0" height="97" />
    </clipPath>
  </defs>
  <g class="pl-curtain__outline">${WORDMARK_PATHS}</g>
  <g class="pl-curtain__fill" clip-path="url(#pl-curtain-clip)">${WORDMARK_PATHS}</g>
</svg>`;

const VIEWBOX_WIDTH = 554;
let curtainEl = null;
let clipRectEl = null;

function buildCurtain() {
  let el = document.getElementById('pl-curtain');
  if (el) {
    clipRectEl = el.querySelector('#pl-curtain-clip-rect');
    return el;
  }
  el = document.createElement('div');
  el.id = 'pl-curtain';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = WORDMARK_SVG;
  document.body.appendChild(el);
  clipRectEl = el.querySelector('#pl-curtain-clip-rect');
  return el;
}

function setProgress(p) {
  const clamped = Math.min(Math.max(p, 0), 1);
  if (clipRectEl) {
    clipRectEl.setAttribute('width', (clamped * VIEWBOX_WIDTH).toFixed(2));
  }
}

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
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

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    setProgress(1);
    curtainEl.classList.add('is-shown', 'is-done');
    document.documentElement.classList.add('is-ready');
    window.dispatchEvent(new CustomEvent('postlain:ready'));
    return;
  }

  let targetProgress = 0;
  let displayProgress = 0;
  let assetsReady = false;
  let revealStarted = false;
  let fillStartTime = 0;
  let finished = false;
  const pageStartTime = performance.now();

  startRealAssetTracking((p) => {
    if (p > targetProgress) targetProgress = p;
  }).then(() => {
    targetProgress = 1;
    assetsReady = true;
  });

  function tick(now) {
    if (finished) return;

    const totalElapsed = now - pageStartTime;

    // 1. Strict 1.5s black pause before showing hollow SVG outline
    if (!revealStarted) {
      if (totalElapsed >= INITIAL_BLACK_PAUSE_MS) {
        revealStarted = true;
        fillStartTime = now;
        if (curtainEl) curtainEl.classList.add('is-shown');
      } else {
        requestAnimationFrame(tick);
        return;
      }
    }

    // 2. Smooth horizontal left-to-right fill synced to real asset loading
    const fillElapsed = now - fillStartTime;
    const timeCap = easeOutCubic(Math.min(fillElapsed / MIN_FILL_DURATION_MS, 1));
    const ceiling = Math.min(targetProgress, timeCap);
    displayProgress += (ceiling - displayProgress) * 0.14;

    if (ceiling - displayProgress < 0.002) {
      displayProgress = ceiling;
    }

    setProgress(displayProgress);

    if (assetsReady && fillElapsed >= MIN_FILL_DURATION_MS && displayProgress >= 0.996) {
      finished = true;
      setProgress(1);

      // 3. Brief hold at 100%, fade word out, pause on black, then reveal Section 1
      setTimeout(() => {
        if (curtainEl) curtainEl.classList.add('is-word-out');
        setTimeout(() => {
          setTimeout(() => {
            requestAnimationFrame(() => {
              requestAnimationFrame(() => {
                document.documentElement.classList.add('is-ready');
                window.dispatchEvent(new CustomEvent('postlain:ready'));
                if (curtainEl) curtainEl.classList.add('is-done');
              });
            });
          }, BLACK_BEAT_MS);
        }, WORD_OUT_MS);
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
        curtainEl.classList.remove('is-exiting', 'is-word-out');
        curtainEl.classList.add('is-shown', 'is-done');
      }
      setProgress(1);
      document.documentElement.classList.add('is-ready');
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
  curtainEl.classList.remove('is-done', 'is-word-out');
  curtainEl.classList.add('is-exiting', 'is-shown');

  setTimeout(() => {
    window.location.href = href;
  }, 420);
}
