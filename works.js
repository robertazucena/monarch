/* Monarch Labs — the home stage.
   One pinned screen with resting places: the six services, then the projects. A scroll, swipe or key press carries the page
   to the next resting place and it settles there. The projects move with the scroll; the glass (living.js) goes along,
   turning into another shape for each and bending whatever is behind it. */
(() => {
  "use strict";
  const home = document.getElementById("home"); if (!home) return;
  const root = document.documentElement, track = home.querySelector(".track"), hero = window.MLHero, glass = window.MLLiving;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches, cl = (v, a, b) => v < a ? a : v > b ? b : v, pad = n => String(n).padStart(2, "0");
  const items = [...home.querySelectorAll(".wk-i")].map(el => ({ el, name: el.querySelector(".wk-name"), shot: el.querySelector(".wk-shot"), cap: el.querySelector(".wk-cap"), word: el.querySelector(".wk-name>span"), shape: +el.dataset.shape }));
  const side = document.querySelector(".side-w"), num = side.querySelector(".count b"), ticks = [...side.querySelectorAll(".ticks i")];
  const SERV = 6, n = SERV + items.length, active = () => root.classList.contains("v-home") && !root.classList.contains("work-open");
  const busy = () => { const p = document.getElementById("pre"); return p && !p.classList.contains("done"); };
  let vh = 1, vw = 1, rest = [], base = hero.i, mine = false, cur = 0, shape = -1;

  /* ---------- the resting places ---------- */
  const measure = () => {
    if (!home.clientHeight) return; const t = where(home.scrollTop); vh = home.clientHeight; vw = home.clientWidth;
    rest = [0]; for (let k = 1; k < n; k++) rest.push(rest[k - 1] + (k < SERV ? .38 : k === SERV ? .8 : .7) * vh);
    track.style.height = rest[n - 1] + vh + "px";
    items.forEach(i => { i.word.style.fontSize = ""; const room = vw * (vw > 900 ? .84 : .9), w = i.word.offsetWidth; if (w > room) i.word.style.fontSize = room / w + "em"; });
    if (t) { home.scrollTop = spot(t); } draw();
  };
  const where = y => { if (rest.length < 2) return 0; let k = 0; while (k < n - 2 && y >= rest[k + 1]) k++; return cl(k + (y - rest[k]) / (rest[k + 1] - rest[k]), 0, n - 1); };
  const spot = t => { const k = Math.min(n - 2, Math.floor(t)); return rest[k] + (rest[k + 1] - rest[k]) * (t - k); };

  /* ---------- scrolling: glide, then settle in the direction it was going ---------- */
  let want = null, pos = 0, set = -1, raf = 0, idle = 0, from = 0, speed = .11, touch = false;
  const glide = () => {
    if (want === null) { raf = 0; return; }
    if (Math.abs(home.scrollTop - set) > 2) { want = null; raf = 0; return; }
    pos += (want - pos) * speed; if (Math.abs(want - pos) < .6) pos = want;
    home.scrollTop = pos; set = home.scrollTop; if (pos === want) { want = null; raf = 0; from = where(home.scrollTop); return; } raf = requestAnimationFrame(glide);
  };
  const to = (y, v = .11) => { y = cl(y, 0, home.scrollHeight - vh); if (still) { home.scrollTop = y; from = where(y); return; } if (want === null) { pos = set = home.scrollTop; } want = y; speed = v; if (!raf) raf = requestAnimationFrame(glide); };
  const settle = () => {
    if (touch || !active() || home.scrollTop > rest[n - 1] + 2) return;
    const t = where(want === null ? home.scrollTop : want), d = t - from, k = Math.abs(d) < .1 ? Math.round(t) : d > 0 ? Math.ceil(t - .1) : Math.floor(t + .1);
    from = cl(k, 0, n - 1); if (Math.abs(spot(from) - home.scrollTop) > 1) to(spot(from), .075);
  };
  const later = ms => { clearTimeout(idle); idle = setTimeout(settle, ms); };
  addEventListener("wheel", e => {                            /* on the window: the bar and the edge labels sit outside the scroller */
    if (!active() || e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return; e.preventDefault(); if (busy()) return;
    const d = e.deltaMode === 1 ? e.deltaY * 32 : e.deltaMode === 2 ? e.deltaY * vh : e.deltaY; to((want === null ? home.scrollTop : want) + d); later(130);
  }, { passive: false });
  home.addEventListener("touchstart", () => { touch = true; want = null; clearTimeout(idle); }, { passive: true });
  ["touchend", "touchcancel"].forEach(v => home.addEventListener(v, () => { touch = false; later(120); }, { passive: true }));
  addEventListener("keydown", e => {
    if (!active() || busy() || (e.target.closest && e.target.closest("input,textarea")) || (e.key === " " && e.target.closest("button,a"))) return;
    const d = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1, " ": e.shiftKey ? -1 : 1 }[e.key]; if (!d) return;
    e.preventDefault(); from = cl(Math.round(from) + d, 0, n - 1); to(spot(from), .075);
  });

  /* ---------- the stage for a scroll position ---------- */
  const hold = p => { const q = cl((p - .12) / .76, 0, 1); return q < .5 ? 4 * q * q * q : 1 - Math.pow(-2 * q + 2, 3) / 2; };   /* lingers at each resting place */
  let q = 0;
  const draw = () => {
    q = 0; if (!active() || rest.length < 2) return; const y = home.scrollTop, t = where(y);
    /* services: whichever was showing when the scroll began is the first; all six pass before the work */
    if (y > 4) hero.stop();
    const k = Math.min(SERV - 1, Math.round(t)), aim = (base + k) % SERV;
    if (y <= 4) { if (cur) { cur = 0; mine = true; if (hero.i !== aim) hero.go(-1); mine = false; hero.start(); } }
    else if (k !== cur || hero.i !== aim) { const d = k - cur; cur = k; mine = true; if (hero.i !== aim) { if (Math.abs(d) === 1) hero.go(d); if (hero.i !== aim) hero.jump(aim); } mine = false; }
    /* projects */
    const at = t > SERV - 1 + .42, e = Math.floor(t) + hold(t - Math.floor(t)) - SERV, now = cl(Math.round(e), 0, items.length - 1), wide = vw > 900;
    if (at !== root.classList.contains("at-work")) root.classList.toggle("at-work", at);
    items.forEach((i, m) => {
      const d = m - e, on = Math.abs(d) < .98 && t > SERV - 1; i.el.style.visibility = on ? "visible" : ""; i.el.classList.toggle("live", at && Math.abs(d) < .3);
      if (glass) { glass.works[m].on = on; glass.works[m].op = cl(1.25 - Math.abs(d) * 1.6, 0, 1); } if (!on) return;
      i.name.style.transform = `translate3d(0,${(d * 62).toFixed(2)}vh,0)`; i.name.style.opacity = cl(1.25 - Math.abs(d) * 1.6, 0, 1).toFixed(3);
      i.shot.style.transform = `translate3d(0,${(d * 112).toFixed(2)}vh,0) scale(${(1 - Math.min(1, Math.abs(d)) * .12).toFixed(4)})`;
      i.cap.style.opacity = cl(1 - Math.abs(d) * 4, 0, 1).toFixed(3);
    });
    if (num.textContent !== pad(now + 1)) { num.textContent = pad(now + 1); ticks.forEach((x, m) => x.classList.toggle("on", m === now)); }
    if (glass) {
      const r = items[now].shot, w = r.offsetWidth / vw, sy = r.offsetTop, sh = r.offsetHeight, s = now % 2 ? -1 : 1;
      Object.assign(glass.place, { w: at ? 1 : 0, x: wide ? s * w * .98 : s * .52, y: 1 - 2 * (sy + sh * (wide ? (s < 0 ? .5 : .66) : 1.04)) / vh, s: wide ? .25 : .21 * vw / vh * 1.35 });
      const want = at ? items[now].shape : hero.i; if (want !== shape) { shape = want; glass.become(want); } glass.redraw(160);
    }
  };
  const ask = () => { if (!q) q = requestAnimationFrame(draw); };
  home.addEventListener("scroll", () => { ask(); if (want === null && !touch) later(150); }, { passive: true });

  /* ---------- wiring ---------- */
  /* the auto-cycle only runs at the very top */
  const start = hero.start; hero.start = () => { if (home.scrollTop <= 4) start(); };
  document.addEventListener("ml:service", e => { if (!mine) { base = ((e.detail - cur) % SERV + SERV) % SERV; if (!root.classList.contains("at-work")) shape = e.detail; } });
  home.addEventListener("click", e => { const g = e.target.closest("[data-go]"); if (g && window.MLWork) { want = null; MLWork.open(+g.dataset.go, g.dataset.id, g); } });
  document.addEventListener("click", e => { if (e.target.closest('a[href="#home"]') && active()) { from = 0; to(0, .07); } });
  document.addEventListener("ml:view", e => { if (e.detail === "home") { want = null; from = 0; home.scrollTop = 0; requestAnimationFrame(measure); } else root.classList.remove("at-work"); });
  new MutationObserver(() => { if (active()) ask(); }).observe(root, { attributes: true, attributeFilter: ["class"] });
  document.addEventListener("ml:ready", () => home.focus({ preventScroll: true }), { once: true });
  new ResizeObserver(measure).observe(home); (document.fonts ? document.fonts.ready : Promise.resolve()).then(measure); measure();
})();
