/* POSTLAIN — Global Curtain v9.7 (Hollywood Pure Dissolve: 2.0s Black -> 2.5s Locked-Center Neon Fade-In -> 2.8s Fill -> Physical Bulb Fault on 'P' -> Hold -> 1.6s Pure Fade-Out -> 1.0s Black) */
const INITIAL_BLACK_PAUSE_MS = 2000;
const FILL_START_DELAY_MS = 1600;
const MIN_FILL_DURATION_MS = 2800;
const PRE_FLICKER_HOLD_MS = 380;
const FLICKER_DURATION_MS = 1260;
const POST_FLICKER_HOLD_MS = 800;
const WORD_OUT_MS = 1600;
const FINAL_BLACK_BEAT_MS = 1000;

const WORDMARK_PATHS = `
  <path data-letter="P" fill-rule="nonzero" d="M 0 1.1191406 L 0 79.519531 L 14.560547 79.519531 L 14.560547 56.896484 L 32.255859 56.896484 C 39.199859 56.896484 45.136453 55.775156 50.064453 53.535156 C 55.067153 51.295156 58.911609 48.085597 61.599609 43.904297 C 64.287609 39.722997 65.632812 34.757113 65.632812 29.007812 C 65.632812 23.258513 64.287609 18.292628 61.599609 14.111328 C 58.911609 9.9299981 55.067153 6.7204687 50.064453 4.4804688 C 45.136453 2.2404688 39.199859 1.1191406 32.255859 1.1191406 L 0 1.1191406 z M 14.560547 13.439453 L 31.583984 13.439453 C 38.005284 13.439453 42.82055 14.784656 46.03125 17.472656 C 49.31655 20.160656 50.960938 24.005113 50.960938 29.007812 C 50.960938 33.935813 49.31655 37.782222 46.03125 40.544922 C 42.82055 43.232922 38.005284 44.576172 31.583984 44.576172 L 14.560547 44.576172 L 14.560547 13.439453 z "/>
  <path data-letter="O" fill-rule="nonzero" d="M 113.41016 0 C 107.36216 0 101.76178 1.0074375 96.609375 3.0234375 C 91.457375 5.0394375 86.977922 7.8764862 83.169922 11.535156 C 79.361922 15.119156 76.412966 19.376687 74.322266 24.304688 C 72.231666 29.157988 71.185547 34.496313 71.185547 40.320312 C 71.185547 46.144312 72.231666 51.519266 74.322266 56.447266 C 76.412966 61.300566 79.361922 65.558097 83.169922 69.216797 C 86.977922 72.800797 91.457375 75.599234 96.609375 77.615234 C 101.76178 79.631234 107.39848 80.640625 113.52148 80.640625 C 119.56948 80.640625 125.13294 79.631234 130.21094 77.615234 C 135.36294 75.599234 139.84239 72.800797 143.65039 69.216797 C 147.45839 65.632797 150.40705 61.375266 152.49805 56.447266 C 154.58805 51.519266 155.63477 46.144312 155.63477 40.320312 C 155.63477 34.496312 154.58805 29.157987 152.49805 24.304688 C 150.40705 19.376687 147.45839 15.119156 143.65039 11.535156 C 139.84239 7.8764862 135.36294 5.0394375 130.21094 3.0234375 C 125.13294 1.0074375 119.53216 0 113.41016 0 z M 113.41016 12.767578 C 117.36716 12.767578 121.02672 13.439203 124.38672 14.783203 C 127.74672 16.127203 130.65709 18.068722 133.12109 20.607422 C 135.58509 23.071422 137.48998 25.98375 138.83398 29.34375 C 140.25198 32.62905 140.96289 36.288312 140.96289 40.320312 C 140.96289 44.352312 140.25198 48.048203 138.83398 51.408203 C 137.48998 54.693503 135.58509 57.605831 133.12109 60.144531 C 130.65709 62.608531 127.74672 64.511469 124.38672 65.855469 C 121.02672 67.199469 117.36716 67.871094 113.41016 67.871094 C 109.45216 67.871094 105.79359 67.199469 102.43359 65.855469 C 99.073194 64.511469 96.161266 62.608531 93.697266 60.144531 C 91.233266 57.605831 89.291747 54.656875 87.873047 51.296875 C 86.529047 47.936875 85.857422 44.277612 85.857422 40.320312 C 85.857422 36.288312 86.529047 32.62905 87.873047 29.34375 C 89.291747 25.98375 91.233266 23.071422 93.697266 20.607422 C 96.235966 18.068722 99.147894 16.127203 102.43359 14.783203 C 105.79359 13.439203 109.45216 12.767578 113.41016 12.767578 z "/>
  <path data-letter="S" fill-rule="nonzero" d="M 193.24219 0 C 186.07419 -2.6645353e-15 180.13955 1.0827169 175.43555 3.2480469 C 170.80655 5.3387169 167.33453 8.1757656 165.01953 11.759766 C 162.77953 15.269066 161.6582 19.152203 161.6582 23.408203 C 161.6582 27.589503 162.51737 31.024891 164.23438 33.712891 C 165.95138 36.400891 168.15575 38.564331 170.84375 40.207031 C 173.60675 41.775031 176.62906 43.083606 179.91406 44.128906 C 183.27406 45.099606 186.59781 45.956425 189.88281 46.703125 C 193.24281 47.449825 196.26708 48.271969 198.95508 49.167969 C 201.71808 49.989269 203.95878 51.147325 205.67578 52.640625 C 207.39278 54.059325 208.25195 55.962262 208.25195 58.351562 C 208.25195 60.292862 207.65398 62.047234 206.45898 63.615234 C 205.26398 65.108534 203.39837 66.303219 200.85938 67.199219 C 198.32038 68.095219 194.99762 68.544922 190.89062 68.544922 C 186.03762 68.544922 181.29697 67.722778 176.66797 66.080078 C 172.03897 64.437378 168.15553 62.383922 165.01953 59.919922 L 159.97852 71.232422 C 163.26352 73.995122 167.70664 76.272453 173.30664 78.064453 C 178.90664 79.781753 184.76763 80.640625 190.89062 80.640625 C 198.05862 80.640625 203.99522 79.594606 208.69922 77.503906 C 213.40322 75.338606 216.87523 72.501487 219.11523 68.992188 C 221.43023 65.408188 222.58789 61.52505 222.58789 57.34375 C 222.58789 53.23705 221.72872 49.840344 220.01172 47.152344 C 218.36872 44.464344 216.16534 42.335578 213.40234 40.767578 C 210.71434 39.199578 207.69008 37.931638 204.33008 36.960938 C 201.04508 35.990238 197.72328 35.131466 194.36328 34.384766 C 191.00328 33.563466 187.94269 32.741222 185.17969 31.919922 C 182.49169 31.098622 180.28731 29.979247 178.57031 28.560547 C 176.92731 27.067247 176.10742 25.125628 176.10742 22.736328 C 176.10742 20.720328 176.66711 18.927375 177.78711 17.359375 C 178.98211 15.791375 180.81139 14.523434 183.27539 13.552734 C 185.81439 12.582034 189.09886 12.095703 193.13086 12.095703 C 196.56586 12.095703 200.14981 12.618762 203.88281 13.664062 C 207.61581 14.634763 211.23709 16.165159 214.74609 18.255859 L 219.33984 6.9433594 C 215.90484 4.7033594 211.87119 2.9876388 207.24219 1.7929688 C 202.61319 0.59830275 197.94619 0 193.24219 0 z "/>
  <path data-letter="T" fill-rule="nonzero" d="M 221.37109 1.1191406 L 221.37109 13.439453 L 247.35547 13.439453 L 247.35547 79.519531 L 261.91406 79.519531 L 261.91406 13.439453 L 287.89844 13.439453 L 287.89844 1.1191406 L 221.37109 1.1191406 z "/>
  <path data-letter="L" fill-rule="nonzero" d="M 294.3457 1.1191406 L 294.3457 79.519531 L 349.89844 79.519531 L 349.89844 67.199219 L 308.90625 67.199219 L 308.90625 1.1191406 L 294.3457 1.1191406 z "/>
  <path data-letter="A" fill-rule="nonzero" d="M 381.21484 1.1191406 L 345.93359 79.519531 L 360.94141 79.519531 L 368.70508 61.376953 L 407.91797 61.376953 L 415.71094 79.519531 L 430.94141 79.519531 L 395.55078 1.1191406 L 381.21484 1.1191406 z M 388.27539 15.640625 L 403.01172 49.951172 L 373.59375 49.951172 L 388.27539 15.640625 z "/>
  <path data-letter="I" fill-rule="nonzero" d="M 436.43359 1.1191406 L 436.43359 79.519531 L 450.99219 79.519531 L 450.99219 1.1191406 L 436.43359 1.1191406 z "/>
  <path data-letter="N" fill-rule="nonzero" d="M 467.71875 1.1191406 L 467.71875 79.519531 L 482.16602 79.519531 L 482.16602 26.439453 L 525.39844 79.519531 L 537.38281 79.519531 L 537.38281 1.1191406 L 522.93359 1.1191406 L 522.93359 54.201172 L 479.70117 1.1191406 L 467.71875 1.1191406 z "/>
`;

const WORDMARK_SVG = `<svg class="pl-curtain__svg" xmlns="http://www.w3.org/2000/svg" viewBox="-8 -8 554 97" aria-hidden="true">
  <defs>
    <clipPath id="pl-curtain-clip">
      <rect id="pl-curtain-clip-rect" x="-8" y="-8" width="0" height="97" />
    </clipPath>
  </defs>
  <g class="pl-curtain__neon-outer">${WORDMARK_PATHS}</g>
  <g class="pl-curtain__neon-mid">${WORDMARK_PATHS}</g>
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

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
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

    // 1. 2.0s pure black cinema opening
    if (!revealStarted) {
      if (totalElapsed >= INITIAL_BLACK_PAUSE_MS) {
        revealStarted = true;
        fillStartTime = now + FILL_START_DELAY_MS;
        if (curtainEl) curtainEl.classList.add('is-shown');
      } else {
        requestAnimationFrame(tick);
        return;
      }
    }

    // 2. Horizontal fill begins after outline has substantially faded in (1.6s delay)
    const fillElapsed = Math.max(now - fillStartTime, 0);
    const timeCap = easeInOutCubic(Math.min(fillElapsed / MIN_FILL_DURATION_MS, 1));
    const ceiling = Math.min(targetProgress, timeCap);
    displayProgress += (ceiling - displayProgress) * 0.14;

    if (ceiling - displayProgress < 0.002) {
      displayProgress = ceiling;
    }

    setProgress(displayProgress);

    // 3. Complete fill -> short hold -> physical bulb dropout on letter 'P' -> hold -> 1.6s fade out -> 1.0s black -> Section 1
    if (assetsReady && fillElapsed >= MIN_FILL_DURATION_MS && displayProgress >= 0.996) {
      finished = true;
      setProgress(1);

      setTimeout(() => {
        if (curtainEl) curtainEl.classList.add('is-p-flicker');

        setTimeout(() => {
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
              }, FINAL_BLACK_BEAT_MS);
            }, WORD_OUT_MS);
          }, POST_FLICKER_HOLD_MS);
        }, FLICKER_DURATION_MS);
      }, PRE_FLICKER_HOLD_MS);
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
        curtainEl.classList.remove('is-exiting', 'is-word-out', 'is-p-flicker');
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
  curtainEl.classList.remove('is-done', 'is-word-out', 'is-p-flicker');
  curtainEl.classList.add('is-exiting', 'is-shown');

  setTimeout(() => {
    window.location.href = href;
  }, 420);
}
