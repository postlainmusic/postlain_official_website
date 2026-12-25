/* POSTLAIN — Global Curtain v9.7 (Effect timings scaled to 1/3; loading/fill duration preserved) */
const INITIAL_BLACK_PAUSE_MS = Math.round(2000 / 3);
const FILL_START_DELAY_MS = Math.round(1600 / 3);
const MIN_FILL_DURATION_MS = 2800; // Loading progress fill kept intact
const PRE_FLICKER_HOLD_MS = Math.round(380 / 3);
const FLICKER_DURATION_MS = Math.round(1260 / 3);
const POST_FLICKER_HOLD_MS = Math.round(800 / 3);
const WORD_OUT_MS = Math.round(1600 / 3);
const FINAL_BLACK_BEAT_MS = Math.round(1000 / 3);

const WORDMARK_PATHS = `
  <path data-letter="P" d="M 48 258 L 48 64 L 138 64 C 186 64 214 90 214 132 C 214 174 186 200 138 200 L 94 200 L 94 258 Z M 94 162 L 134 162 C 156 162 168 151 168 132 C 168 113 156 102 134 102 L 94 102 Z"/>
  <path data-letter="O" d="M 332 262 C 272 262 234 221 234 161 C 234 101 272 60 332 60 C 392 60 430 101 430 161 C 430 221 392 262 332 262 Z M 332 221 C 364 221 383 197 383 161 C 383 125 364 101 332 101 C 300 101 281 125 281 161 C 281 197 300 221 332 221 Z"/>
  <path data-letter="S" d="M 548 262 C 498 262 464 238 458 202 L 504 195 C 509 214 524 223 549 223 C 572 223 586 214 586 200 C 586 186 574 180 538 174 C 488 166 463 148 463 115 C 463 82 496 60 543 60 C 590 60 622 81 628 115 L 582 122 C 578 106 564 98 542 98 C 522 98 510 106 510 118 C 510 130 521 135 556 141 C 607 149 633 167 633 200 C 633 237 599 262 548 262 Z"/>
  <path data-letter="T" d="M 728 258 L 728 104 L 656 104 L 656 64 L 846 64 L 846 104 L 774 104 L 774 258 Z"/>
  <path data-letter="L" d="M 874 258 L 874 64 L 920 64 L 920 218 L 1034 218 L 1034 258 Z"/>
  <path data-letter="A" d="M 1048 258 L 1126 64 L 1176 64 L 1254 258 L 1204 258 L 1187 212 L 1115 212 L 1098 258 Z M 1129 174 L 1173 174 L 1151 114 Z"/>
  <path data-letter="I" d="M 1284 258 L 1284 64 L 1330 64 L 1330 258 Z"/>
  <path data-letter="N" d="M 1378 258 L 1378 64 L 1423 64 L 1512 184 L 1512 64 L 1556 64 L 1556 258 L 1513 258 L 1422 135 L 1422 258 Z"/>
`;

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function initCurtain() {
  if (window.__plCurtainStarted) return;
  window.__plCurtainStarted = true;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const host = document.createElement('div');
  host.id = 'pl-curtain';
  host.setAttribute('aria-hidden', 'true');
  host.innerHTML = `
    <svg class="pl-curtain__svg" viewBox="0 0 1600 320" role="presentation">
      <defs>
        <clipPath id="pl-curtain-fill-clip">
          <rect id="pl-curtain-fill-rect" x="0" y="0" width="0" height="320" />
        </clipPath>
      </defs>
      <g class="pl-curtain__layer pl-curtain__layer--base">${WORDMARK_PATHS}</g>
      <g class="pl-curtain__layer pl-curtain__layer--fill" clip-path="url(#pl-curtain-fill-clip)">${WORDMARK_PATHS}</g>
      <g class="pl-curtain__layer pl-curtain__layer--tube">${WORDMARK_PATHS}</g>
    </svg>
  `;
  document.body.appendChild(host);

  const fillRect = host.querySelector('#pl-curtain-fill-rect');
  const setProgress = (p) => {
    const clamped = Math.max(0, Math.min(1, p));
    if (fillRect) fillRect.setAttribute('width', String(clamped * 1600));
  };

  let assetsReady = false;
  const markReady = () => {
    assetsReady = true;
  };
  if (document.readyState === 'complete') markReady();
  else window.addEventListener('load', markReady, { once: true });
  setTimeout(markReady, 4500);

  if (prefersReducedMotion) {
    setProgress(1);
    host.classList.add('is-done');
    window.dispatchEvent(new CustomEvent('postlain:ready'));
    return;
  }

  const startTime = performance.now();
  let shown = false;
  let fillStartTime = null;
  let displayProgress = 0;
  let finished = false;
  let flickerStarted = false;
  let flickerDoneTime = null;
  let wordOutStarted = false;
  let wordOutDoneTime = null;

  function tick(now) {
    const elapsed = now - startTime;

    if (!shown && elapsed >= INITIAL_BLACK_PAUSE_MS) {
      shown = true;
      host.classList.add('is-shown');
      fillStartTime = now + FILL_START_DELAY_MS;
    }

    let targetProgress = 0;
    if (fillStartTime !== null && now >= fillStartTime) {
      const fillElapsed = now - fillStartTime;
      const cap = assetsReady ? 1 : 0.88;
      targetProgress = Math.min(cap, fillElapsed / MIN_FILL_DURATION_MS);
    }

    const fillElapsed = fillStartTime !== null ? Math.max(now - fillStartTime, 0) : 0;
    const timeCap = easeInOutCubic(Math.min(fillElapsed / MIN_FILL_DURATION_MS, 1));
    const ceiling = Math.min(targetProgress, timeCap);
    displayProgress = Math.max(displayProgress, ceiling);
    if (assetsReady && fillElapsed >= MIN_FILL_DURATION_MS * 0.85) {
      displayProgress += (1 - displayProgress) * 0.14;
    }

    setProgress(displayProgress);

    if (assetsReady && fillElapsed >= MIN_FILL_DURATION_MS && displayProgress >= 0.996) {
      finished = true;
      setProgress(1);
    }

    if (finished && !flickerStarted && now - (fillStartTime + MIN_FILL_DURATION_MS) >= PRE_FLICKER_HOLD_MS) {
      flickerStarted = true;
      host.classList.add('is-p-flicker');
      flickerDoneTime = now + FLICKER_DURATION_MS;
    }

    if (flickerDoneTime !== null && !wordOutStarted && now >= flickerDoneTime + POST_FLICKER_HOLD_MS) {
      wordOutStarted = true;
      host.classList.add('is-word-out');
      wordOutDoneTime = now + WORD_OUT_MS;
    }

    if (wordOutDoneTime !== null && now >= wordOutDoneTime + FINAL_BLACK_BEAT_MS) {
      host.classList.add('is-done');
      window.dispatchEvent(new CustomEvent('postlain:ready'));
      return;
    }

    requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);
}

export function navigateWithCurtain(href) {
  if (!href) return;
  window.location.href = href;
}
