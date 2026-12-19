/* Monarch — service cycle.
   One service at a time. Every marker of "which one" moves together: the word reel (steps up a row; the
   neighbours above and below are faded by a mask), the description, the counter and the edge ticks. Inside the current word, its three photos take turns (every 2.4s), drifting slowly and crossfading gently. The h1's aria-label carries every service; the descriptions all stay in the DOM.
   Scrolling, swiping or the arrow / Page / space keys step through the services (down = next, up = back).
   Reduced motion: no auto-cycle; scrolling still steps (without the slide).
   The work view (work.js) pauses the cycle through window.MLHero and takes the scroll over while open.
   Warp: each photo melts into the next, like wet paint: a displacement that rises and settles over the fade; moving the
   pointer across the word smears it with the stroke. An SVG displacement filter on the reel, put back inside
   the crisp letter shapes (the unwarped photo fills any gap); it stays on, at zero when still. */
(() => {
  "use strict";
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const q = s => [...document.querySelectorAll(s)];
  const words = q(".reel>span"), groups = [q(".desc span"), q('.side-r[data-v="home"] .ticks i')];
  const count = document.querySelector('.side-r[data-v="home"] .count b');
  const HOLD = 7200, SHOT = 2400, n = words.length;
  /* reel position of word k when service i is current: 0 = middle, 1 = below, -1 = above, 2 = parked
     out of sight below. Forward: the word leaving the top runs on to -2, then jumps (no transition) to park
     at 2. Backward: the parked word jumps to -2 first, then slides in from the top to -1. */
  const pos = (k, i) => { const r = ((k - i) % n + n) % n; return r === n - 1 ? -1 : r; };
  const timers = new Map();
  const place = (el, p, jump) => { el.classList.toggle("jump", !!jump); el.classList.toggle("mid", +p === 0); el.style.setProperty("--p", p); };
  /* the middle word grows to fill the row: each word gets its own --fit (up to 1.3x), held so it still ends inside the right edge */
  const reelBox = document.querySelector(".reel");
  const fit = () => { if (!reelBox) return;
    const side = document.querySelector('.side-r[data-v="home"]'), R = reelBox.getBoundingClientRect();
    const hero = document.querySelector(".hero"), hr = hero && hero.getBoundingClientRect();
    const edge = side && side.offsetWidth ? side.getBoundingClientRect().left - 16
      : hr ? hr.right - parseFloat(getComputedStyle(hero).paddingRight) - 4 : innerWidth - 24;   /* phone: the hero's own right margin */
    const stop = edge - R.left - (parseFloat(getComputedStyle(words[0]).left) || 0);   /* room up to the right edge column */
    if (!reelBox.offsetWidth) return;                    /* home hidden: nothing to measure; ml:view measures on the way back */
    words.forEach(w => { const t = w.querySelector(".t") || w; w.style.setProperty("--fit", Math.max(1, Math.min(1.3, stop / (t.scrollWidth || 1))).toFixed(3)); }); };
  words.forEach(w => w.classList.toggle("mid", getComputedStyle(w).getPropertyValue("--p").trim() === "0"));
  fit(); (document.fonts && document.fonts.ready || Promise.resolve()).then(fit); addEventListener("resize", fit); document.addEventListener("ml:view", () => requestAnimationFrame(fit));
  /* the current word's photos take turns inside its letters */
  const layers = words.map(w => [...w.querySelectorAll(".t>b")]);
  /* each photo's drift (Nowhere hero moves): size + position at the start → at the end. Dealt in turn across
     all the layers, so neighbouring photos never move the same way */
  const MOVES = [["118%", "44% 50%", "118%", "56% 50%"], ["108%", "50% 52%", "116%", "50% 46%"],
                 ["118%", "56% 50%", "118%", "44% 50%"], ["116%", "50% 54%", "108%", "50% 50%"]];   /* small, slow drifts */
  layers.flat().forEach((b, k) => {
    const M = MOVES[k % MOVES.length];
    b.style.setProperty("--s0", M[0]); b.style.setProperty("--p0", M[1]);
    b.style.setProperty("--s1", M[2]); b.style.setProperty("--p1", M[3]);
  });
  let i = 0, shot = 0, kick = () => {};
  const light = () => { layers.forEach((L, k) => L.forEach((b, j) => b.classList.toggle("on", k === i && j === shot % L.length))); kick(); };

  /* ---------- smudge ---------- */
  if (!still && words.length) {
    const NS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("aria-hidden", "true"); svg.setAttribute("width", "0"); svg.setAttribute("height", "0");
    svg.style.position = "absolute";
    svg.innerHTML = `<filter id="ml-smudge" x="-2%" y="-10%" width="104%" height="120%" color-interpolation-filters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency="0.002 0.045" numOctaves="2" seed="7" result="n"/>
      <feOffset in="n" dx="0" dy="0" result="o"/>
      <feDisplacementMap in="SourceGraphic" in2="o" scale="0" xChannelSelector="R" yChannelSelector="G" result="d"/>
      <feMerge result="m"><feMergeNode in="SourceGraphic"/><feMergeNode in="d"/></feMerge>
      <feComposite in="m" in2="SourceAlpha" operator="in"/></filter>`;
    document.body.appendChild(svg);
    const disp = svg.querySelector("feDisplacementMap"), off = svg.querySelector("feOffset");
    /* the filter stays on the reel all the time (at zero when nothing moves): switching a filter on and off makes
       the browser redraw the letters a different way, which reads as a flicker */
    document.documentElement.classList.add("warp");
    const D = 1600, PEAK = 34;                               /* one warp lasts the 1.6s fade; px of warp at its middle */
    let t0 = -1e9, base = 0, stroke = 0, drift = 0, raf = 0, last = 0;
    const ease = p => p < 0 ? 0 : p > 1 ? 1 : 0.5 - 0.5 * Math.cos(Math.PI * p);
    const frame = now => {
      const dt = Math.min(50, now - (last || now)); last = now;
      const p = (now - t0) / D;
      /* rises from nothing and settles back to nothing, gentlest at both ends: deepest while the photos blend */
      const w = p >= 0 && p <= 1 ? PEAK * (0.5 - 0.5 * Math.cos(2 * Math.PI * p)) : 0;
      stroke *= Math.pow(0.12, dt / 1000);
      const amt = Math.min(80, w + stroke);
      disp.setAttribute("scale", amt.toFixed(2));
      off.setAttribute("dx", (base + 36 * ease(p) + drift).toFixed(2));   /* the paint flows a little as it warps */
      if (p <= 1 || stroke > 0.05) raf = requestAnimationFrame(frame);
      else { if (p > 1) { base += 36; t0 = -1e9; } disp.setAttribute("scale", "0"); raf = 0; last = 0; }
    };
    const run = () => { if (document.documentElement.classList.contains("living")) return;   /* living.js draws the word itself: no smudge */ if (!raf) raf = requestAnimationFrame(frame); };
    kick = () => { const now = performance.now(), p = (now - t0) / D; if (p >= 0 && p <= 1) base += 36 * ease(p); t0 = now; run(); };
    /* the pointer: the faster the stroke, the deeper the smear; the noise is dragged along with it */
    const word = document.querySelector(".word");
    let px = null;
    if (word) {
      word.addEventListener("pointermove", e => {
        if (px !== null) { const dx = e.clientX - px[0], dy = e.clientY - px[1]; stroke = Math.min(30, stroke + Math.hypot(dx, dy) * 0.3); drift -= dx * 0.3; run(); }
        px = [e.clientX, e.clientY];
      });
      word.addEventListener("pointerleave", () => { px = null; });
    }
  }

  const go = dir => {
    i = (i + dir + n) % n; shot = 0; light();
    words.forEach((el, k) => {
      clearTimeout(timers.get(el));
      const was = +el.style.getPropertyValue("--p"), p = pos(k, i);
      if (dir > 0 && was === -1 && p > 0) {
        place(el, -2);
        timers.set(el, setTimeout(() => place(el, p, true), 1050));
      } else if (dir < 0 && was > 1 && p === -1) {
        place(el, -2, true);
        void el.offsetWidth;                                     /* commit the jump before sliding in */
        place(el, -1);
      } else place(el, p);
    });
    const D = groups[0], out = D.findIndex(el => el.classList.contains("on"));   /* the description: in from the side the word comes from, out the other */
    if (D.length) { D[0].parentElement.style.setProperty("--way", dir < 0 ? -1 : 1); D.forEach((el, k) => { el.classList.toggle("off", k === out && k !== i); if (k === i && !still) { el.style.transition = "none"; void el.offsetWidth; el.style.transition = ""; } }); }
    groups.forEach(g => g.forEach((el, k) => el.classList.toggle("on", k === i)));
    if (count) count.textContent = String(i + 1).padStart(2, "0");
    document.dispatchEvent(new CustomEvent("ml:service", { detail: i }));
  };
  /* straight to service k without the slide (used when the work view closes on another service) */
  const jump = k => {
    i = k; shot = 0; light();
    words.forEach((el, kk) => { clearTimeout(timers.get(el)); place(el, pos(kk, i), true); });
    groups.forEach(g => g.forEach((el, kk) => el.classList.toggle("on", kk === i)));
    if (count) count.textContent = String(i + 1).padStart(2, "0");
    document.dispatchEvent(new CustomEvent("ml:service", { detail: i }));
  };

  /* one clock: every SHOT the next photo; every HOLD (3 shots) the next service. A scroll restarts it. */
  let clock;
  const start = () => {
    clearInterval(clock);
    if (still) return;
    clock = setInterval(() => {
      shot++;
      if (shot % (HOLD / SHOT)) light(); else go(1);
    }, SHOT);
  };
  const workOpen = () => document.documentElement.classList.contains("work-open") || !document.documentElement.classList.contains("v-home") || document.documentElement.classList.contains("menu-open");   /* the work view and the other views scroll on their own */
  jump(2);                                                   /* open on Intelligence */
  /* wait for the preloader to lift (ml:ready from preload.js); a fallback starts it anyway */
  const pre = document.getElementById("pre");
  const loading = () => pre && !pre.classList.contains("done");
  if (loading()) {
    const go1 = () => { clearTimeout(fb); if (!workOpen()) start(); };   /* not under an open work view or on another view */
    const fb = setTimeout(go1, 6500);
    document.addEventListener("ml:ready", go1, { once: true });
  } else start();
  /* for work.js: pause while the work view is open, pick up again on the service it closes on */
  /* another view (Studio Lab, Capabilities, Contact): the cycle rests, and picks up again on the way back */
  document.addEventListener("ml:view", e => { if (e.detail === "home" && !workOpen()) start(); else clearInterval(clock); });
  window.MLHero = { get i() { return i; }, stop: () => clearInterval(clock), start, jump };

  /* scroll, swipe or keys move the services: down = next, up = previous.
     One push is one service. A trackpad keeps sending movement for about a second after the fingers lift; that tail only ever
     fades, so it is ignored until the movement stops, turns round or clearly grows again (a new push). Scrolling on without
     letting go walks through the services at an even pace. Before a push is strong enough to turn, the word leans with it. */
  const word = document.querySelector(".word"), GAP = 140, AGAIN = 380, PACE = 650;
  let last = 0, acc = 0, accT, avg = 0, seen = 0, way = 0, spent = false;
  const desc = document.querySelector(".desc");
  const lean = v => { if (still || !word) return; [[word, 1], [desc, .4]].forEach(([el, far]) => { if (!el) return; el.style.transition = v ? "none" : "translate .5s cubic-bezier(.2,.8,.2,1)"; el.style.translate = v ? `0 ${(v * far).toFixed(1)}px` : "none"; }); if (window.MLLiving) MLLiving.redraw(v ? 120 : 600); };
  const step = dir => {
    const now = performance.now();
    if (workOpen() || loading() || now - last < AGAIN) return false;
    last = now; lean(0); go(dir); start(); return true;
  };
  addEventListener("wheel", e => {
    if (workOpen() || e.ctrlKey) return;                       /* ctrl = pinch zoom */
    e.preventDefault(); if (loading()) return;
    const raw = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX, d = e.deltaMode === 1 ? raw * 32 : e.deltaMode === 2 ? raw * innerHeight : raw, a = Math.abs(d), now = performance.now(), dir = Math.sign(d);
    if (!dir) return;
    const fresh = now - seen > GAP || dir !== way, grows = a > 14 && a > avg * 1.6 && now - last > AGAIN, steady = a > 24 && a >= avg * .97 && now - last > PACE;
    if (fresh || grows || steady) { if (spent || fresh) acc = 0; spent = false; }
    if (fresh) avg = a; else avg += (a - avg) * .3;
    seen = now; way = dir; if (spent) return;
    acc += d; clearTimeout(accT);
    if (Math.abs(acc) > 30) { if (step(Math.sign(acc))) { spent = true; acc = 0; } else acc = 0; }
    else { lean(-acc * .5); accT = setTimeout(() => { acc = 0; lean(0); }, GAP); }
  }, { passive: false });
  let ty = null, tt = 0;
  addEventListener("touchstart", e => { ty = e.touches.length === 1 && !workOpen() && !loading() ? e.touches[0].clientY : null; tt = performance.now(); }, { passive: true });
  addEventListener("touchmove", e => { if (ty === null || workOpen()) return; const d = e.touches[0].clientY - ty; if (Math.abs(d) > 6) lean(Math.sign(d) * Math.min(70, Math.abs(d) * .38)); }, { passive: true });   /* the word follows the finger */
  const lift = e => {
    if (ty === null) return; const d = ty - e.changedTouches[0].clientY, v = Math.abs(d) / Math.max(1, performance.now() - tt); ty = null;
    if (workOpen()) return; if (!(Math.abs(d) > 46 || (Math.abs(d) > 18 && v > .35)) || !step(Math.sign(d))) lean(0);
  };
  addEventListener("touchend", lift, { passive: true }); addEventListener("touchcancel", () => { ty = null; lean(0); }, { passive: true });
  addEventListener("keydown", e => {
    if (workOpen() || e.metaKey || e.ctrlKey || e.altKey || (e.target.closest && e.target.closest("input,textarea,select"))) return;
    const k = e.key, space = k === " "; if (space && e.target.closest && e.target.closest("button,a")) return;
    const d = k === "ArrowDown" || k === "ArrowRight" || k === "PageDown" || (space && !e.shiftKey) ? 1 : k === "ArrowUp" || k === "ArrowLeft" || k === "PageUp" || (space && e.shiftKey) ? -1 : 0;
    if (!d) return; e.preventDefault(); if (e.repeat && performance.now() - last < PACE) return; step(d);   /* held down: an even pace */
  });
})();
