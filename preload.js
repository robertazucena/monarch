/* Monarch — preloader.
   Real progress where it can be had (fonts, then the window load), smoothed so the number never jumps: it eases toward 90% while waiting and only runs to 100%
   once everything is in. Shown for at least MIN ms so the sync reads, never longer than MAX.
   As it fills: the Wings fill from left to right with the moving mesh of the service coming online, the name decodes left to right, the percentage counts up under it.
   Then the panel lifts off upwards with a curved edge, the page's elements rise in one by one from the top down, and
   "ml:ready" tells hero.js to start the cycle.
   Reduced motion: no decoding, no wipe; a short fade.
   Straight onto the work view (a service or project address, or a refresh there): no flicker, decode, count or hero intro; the panel
   simply wipes off the work view, as between pages, once the fonts are in. */
(() => {
  "use strict";
  const pre = document.getElementById("pre"), root = document.documentElement;
  let goneT = 0;   /* takes the wiped-off panel out of the page */
  const ready = () => { window.MLReady = true; document.dispatchEvent(new CustomEvent("ml:ready")); };
  if (!pre) { ready(); return; }
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const wings = pre.querySelector(".pre-wings"), num = pre.querySelector(".pre-num"), name = pre.querySelector(".pre-name");
  const WORD = name.dataset.w || name.textContent, GLYPHS = "ABCDEFGHJKMNPQRSTUVWXYZ0123456789/<>_+";
  const direct = /^(work|p)-/.test(MLRoute.now());
  const MIN = still ? 300 : 1400, TURN = 700, MAX = 4200, t0 = performance.now();

  /* the Wings: pale when empty, filled by the progress with a moving mesh in the colours of the service the readout
     names (the second half of this file calls tone). The same colours fill the service words on the home page (living.js). */
  const MESH = window.MLMesh = [["#1f4fd8", "#0c9aa6", "#7a5cf5", "#1fae9a", "#2f7bff"], ["#e0368f", "#ff6a3d", "#7a45ff", "#ff4f9e", "#3f5bff"], ["#7a3df0", "#f045b4", "#3f63ff", "#a84dff", "#ff5fa8"],
    ["#0a8f80", "#b98a12", "#0a7fb0", "#14a86f", "#3f6fe0"], ["#c93a6a", "#ff6f4a", "#7d55f0", "#e8508c", "#f08a2c"], ["#c53ad8", "#ff5f8f", "#f58a1f", "#6f5bff", "#ff4fc0"]];
  /* the three lights behind each service on the home page (living.js), and on that service's pages in the work view (work.js) */
  window.MLTint = [["#a9c6ff", "#c9f0ee", "#e6dcff"], ["#ffc79f", "#ffb6cf", "#fff0c9"], ["#c2a8ff", "#ffb0dc", "#a8d8ff"], ["#9fe3d6", "#cfe9b8", "#ffe6b0"], ["#ffab9c", "#c3b6ff", "#ffd9c2"], ["#ffb7e4", "#ffd08f", "#b9d2ff"], ["#d2fb8c", "#cfd2ff", "#fff1cf"]];
  const shots = MESH.map(m => { const el = document.createElement("i"); m.forEach((c, n) => el.style.setProperty("--m" + n, c)); wings.appendChild(el); return el; });
  const tone = k => shots.forEach((el, n) => el.classList.toggle("on", n === k));
  const fill = v => wings.style.setProperty("--fill", v.toFixed(3));

  /* the mark in the bar is the same Wings: the same moving mesh, and every change of service fills it again from left to
     right in the new colours, over the old ones. The plain ink mark stays underneath for when none of this runs */
  const mark = document.querySelector(".bar .mark"), inks = document.createElement("span"); let inkOf = -1;
  inks.className = "mark-ink"; inks.setAttribute("aria-hidden", "true"); if (mark) { mark.appendChild(inks); mark.classList.add("inked"); }
  const flowOf = el => el.getAnimations ? el.getAnimations().find(x => x.animationName === "pre-mesh") : null;
  /* what shows is the morphing logo over them (the M into a sharp-edged house and back, index.html), in the same colours. It starts
     again as the M whenever a page opens */
  const house = document.querySelector(".mark-mo svg");
  if (house && still) house.pauseAnimations();
  const asM = () => { if (house) house.setCurrentTime(0); };
  document.addEventListener("ml:view", asM);
  document.addEventListener("ml:work", e => { if (e.detail.on) ink(e.detail.k, false); });
  const ink = (k, sweep = true, from) => {
    if (k === inkOf && !from && sweep) return; inkOf = k;
    if (house) MESH[k].forEach((c, n) => house.style.setProperty("--m" + n, c));
    const old = [...inks.children], el = shots[k].cloneNode(); el.className = ""; inks.appendChild(el);
    const x = from && flowOf(from), y = x && flowOf(el); if (y) y.currentTime = x.currentTime;
    if (still || !sweep) { old.forEach(o => o.remove()); return; }
    el.classList.add("sweep"); setTimeout(() => old.forEach(o => o.remove()), 1000);
  };
  document.addEventListener("ml:service", () => { if (window.MLHero && !root.classList.contains("mark-wait")) ink(MLHero.i); });
  if (mark) mark.addEventListener("pointerenter", e => { if (e.pointerType === "mouse" && inkOf >= 0 && !still) { const k = inkOf; inkOf = -1; ink(k); } });
  tone(2); ink(2, false); fill(still || direct ? 1 : 0);

  /* the hero waits hidden under the panel, then its elements arrive one by one (arrive, below) */
  if (direct) {
    root.classList.add("direct");
    name.textContent = WORD; num.hidden = true;
    const lift = () => {
      const soft = root.classList.contains("soft");
      pre.classList.add("done"); if (soft) pre.classList.add("snap", "gone");
      if (soft) place();                                    /* before anything fades in, so what fades in is what is on screen */
      arrive(soft);
      root.classList.remove("soft");
      ready();
      goneT = setTimeout(() => { pre.classList.add("gone"); root.classList.remove("direct"); }, still ? 50 : 1500);
    };
    const drawn = document.readyState === "loading" || document.readyState === "interactive" ? new Promise(r => document.addEventListener("DOMContentLoaded", r, { once: true })) : Promise.resolve();   /* work.js has opened the view by then */
    Promise.race([document.fonts ? document.fonts.ready : Promise.resolve(), new Promise(r => setTimeout(r, 1500))])
      .then(() => drawn).then(() => setTimeout(lift, still || root.classList.contains("soft") ? 0 : 250));
  }
  if (!still && !direct) {
    root.classList.add("pre-intro", "mark-wait");
    setTimeout(() => { root.classList.remove("mark-wait", "pre-intro"); }, 7000);   /* never leave the hero hidden */
  }
  /* the reveal, the same on every page: things fade in one by one from the top down (and, in the same row, left
     to right), each rising 24px into place, the way the panel lifts and the page scrolls. On arrival everything on screen takes part as the panel lifts; whatever is
     further down is held (.pc) and does the same as it scrolls into view. Each visit to a page starts it afresh. */
  const LIFT = 600, STEP = 50, SPAN = 750;                  /* the sheets are clear of the page at about .6s */
  const run = (els, delay) => {
    const W = innerWidth, H = innerHeight, list = els.map(el => { const r = el.getBoundingClientRect(); return { el, at: Math.max(0, r.top) / H + Math.max(0, r.left) / W * .12, slide: getComputedStyle(el).translate === "none" }; }).sort((a, b) => a.at - b.at);
    const step = Math.min(STEP, SPAN / Math.max(1, list.length));
    list.forEach(({ el, slide }, n) => {
      const d = delay + n * step, block = el.closest(".rv,.st-foot");
      el.classList.add("pc-on");
      if (block && !block.classList.contains("in")) { block.style.setProperty("--d", (d / 1000).toFixed(2) + "s"); block.classList.add("in"); }   /* its icon draws itself, its line shows */
      el.animate([slide ? { opacity: 0, translate: "0 24px" } : { opacity: 0 }, {}], { duration: 600, delay: d, easing: "cubic-bezier(.22,.7,.25,1)", fill: "backwards" });
    });
  };
  const shows = (el, box) => {
    const r = el.getBoundingClientRect(), b = box ? box.getBoundingClientRect() : { top: 0, bottom: innerHeight };
    return r.width && r.height && r.bottom > Math.max(0, b.top) + 4 && r.top < Math.min(innerHeight, b.bottom) - 4 && r.right > 4 && r.left < innerWidth - 4 && getComputedStyle(el).visibility !== "hidden";
  };
  const held = new Map();                                   /* scroller: the pieces waiting in it */
  const hold = (box, els) => {
    if (still || !("IntersectionObserver" in window)) return;
    const was = held.get(box); if (was) { was.io && was.io.disconnect(); was.els.forEach(el => el.classList.remove("pc", "pc-on")); }
    box.querySelectorAll(".in").forEach(el => el.classList.remove("in"));
    const set = new Set(els), own = [...set].filter(el => { for (let q = el.parentElement; q && q !== box; q = q.parentElement) if (set.has(q)) return false; return true; });
    own.forEach(el => el.classList.add("pc")); held.set(box, { els: own, io: null });
  };
  const play = (box, delay = 0, also = []) => {
    const h = held.get(box); if (!h) { run(also, delay); return; }
    const now = h.els.filter(el => !el.classList.contains("pc-on") && shows(el, box)); run([...also, ...now], delay);
    if (h.io) h.io.disconnect();
    h.io = new IntersectionObserver(es => { const got = es.filter(e => e.isIntersecting).map(e => e.target); got.forEach(el => h.io.unobserve(el)); if (got.length) run(got, 0); }, { root: box, rootMargin: "0px 0px -24px 0px" });
    h.els.forEach(el => { if (!el.classList.contains("pc-on")) h.io.observe(el); });
  };
  window.MLReveal = { hold, play };

  /* what counts as one piece on the content pages: headlines go word by word, lists and rows item by item */
  const words = el => {
    if (!el.querySelector(".wd")) [...el.childNodes].forEach(n => {
      if (n.nodeType !== 3) return; const f = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach(t => { if (!t.trim()) { f.append(t); return; } const w = document.createElement("span"); w.className = "wd"; w.textContent = t; f.append(w); });
      n.replaceWith(f);
    });
    return [...el.children];
  };
  const pieces = box => [...box.querySelectorAll(".rv,.st-foot")].flatMap(el =>
    el.matches(".st-title,.st-big,.st-quote,.st-quote-2") ? words(el)
      : el.matches(".bf-form") ? [...el.querySelectorAll(".bf-q.on,.bf-nav>*")]
      : el.matches("li,.st-stats>div,.cp-list,.st-home,.st-tags,.st-cta-row,.st-foot,.tm") ? [...el.children] : [el]);

  const PARTS = ".menu,.bar-t,.sysb,.bar .btn,.side,.word,.desc,.hero .see," +
    ".bar .work-menu,.b-bench,.s-four button,.s-tab,.s-min";
  const arrive = soft => {                                  /* soft: no panel to wait for, and the bar was already there on the last page */
    if (still) return;
    const workOpen = root.classList.contains("work-open"), box = workOpen ? document.querySelector(".work-scroll") : [...document.querySelectorAll("main.studio[data-v]")].find(b => b.clientHeight), seen = [];
    if (!soft) document.querySelectorAll(PARTS).forEach(el => {
      if (pre.contains(el) || el.classList.contains("pc") || (!el.closest(".bar") && !!el.closest(".work") !== workOpen) || seen.some(s => s.contains(el)) || !shows(el)) return;
      seen.push(el);
    });
    play(box || root, soft ? 60 : LIFT, seen);
    if (!workOpen) document.querySelectorAll(".cols i").forEach((el, n) =>
      el.animate([{ scale: "1 0", transformOrigin: "50% 100%" }, { transformOrigin: "50% 100%" }], { duration: 800, delay: 350 + n * 50, easing: "cubic-bezier(.65,0,.25,1)", fill: "backwards" }));
    if (!workOpen && window.MLLiving) MLLiving.enter(LIFT + 120);   /* the glass, right after the word */
    root.classList.remove("pre-intro");
  };

  /* once loaded, the Wings leave the panel and glide into the bar's mark at the top left, shrinking on the way while
     the colours keep moving; the real mark (held hidden by html.mark-wait) takes over in the same colours as it lands, then
     fills with those of the service on show */
  const fly = () => {
    const sym = document.querySelector(".bar .mark .sym");
    if (still || !sym) { root.classList.remove("mark-wait"); return; }
    const a = wings.getBoundingClientRect(), z = sym.getBoundingClientRect();
    if (!z.width || !a.width) { root.classList.remove("mark-wait"); return; }
    const cs = getComputedStyle(wings), mask = cs.maskImage && cs.maskImage !== "none" ? cs.maskImage : cs.webkitMaskImage;
    const f = document.createElement("div");
    f.className = "pre-fly";
    const on = wings.querySelector("i.on");
    if (on) f.appendChild(on.cloneNode());
    Object.assign(f.style, { left: z.left + "px", top: z.top + "px", width: z.width + "px", height: z.height + "px",
      color: getComputedStyle(sym).color, maskImage: mask, webkitMaskImage: mask });
    document.body.appendChild(f);
    if (on && on.getAnimations) { const x = flowOf(on), y = flowOf(f.firstChild); if (x && y) y.currentTime = x.currentTime; }   /* the colours carry on from where they were */
    wings.style.visibility = "hidden";
    const dur = 1100, ease = "cubic-bezier(.76,0,.24,1)";
    f.animate([{ transform: `translate(${a.left - z.left}px,${a.top - z.top}px) scale(${a.width / z.width})` }, { transform: "none" }],
      { duration: dur, easing: ease, fill: "both" });
    const k0 = Math.max(0, shots.indexOf(on));
    setTimeout(() => { ink(k0, false, f.firstChild); asM(); root.classList.remove("mark-wait"); f.remove(); wings.style.visibility = ""; if (window.MLHero) setTimeout(() => ink(MLHero.i), 350); }, dur + 40);
  };

  let loaded = false;
  const fonts = document.fonts ? document.fonts.ready : Promise.resolve();
  const win = document.readyState === "complete" ? Promise.resolve() : new Promise(r => addEventListener("load", r, { once: true }));
  Promise.all([fonts, win]).then(() => { loaded = true; });
  let sysOk = MLRoute.now() !== "systems";           /* arriving on the Design System page: the panel holds until the clip is ready */
  win.then(() => { if (!sysOk && window.MLSysReady) MLSysReady().then(() => { sysOk = true; }); else sysOk = true; });

  const esc = c => c === " " ? "&nbsp;" : c;
  const decode = p => {                     /* letters settle left to right; the rest keep shuffling. Every letter sits in a fixed-width slot so the centred name never shifts */
    if (still) return;
    const settled = Math.floor(p * (WORD.length + 1));
    let out = "";
    for (let k = 0; k < WORD.length; k++) {
      const c = WORD[k];
      out += k < settled || c === " " ? "<i>" + esc(c) + "</i>" : "<i><b>" + GLYPHS[(Math.random() * GLYPHS.length) | 0] + "</b></i>";
    }
    name.innerHTML = out;
  };

  let shown = 0, last = 0;
  const tick = now => {
    const t = now - t0;
    const done = (loaded && sysOk && t >= MIN) || t >= (sysOk ? MAX : 9000);
    /* while waiting, approach 0.9 on a slow curve; once done, close the gap quickly */
    const target = done ? 1 : 0.9 * (1 - Math.exp(-t / 900));
    shown += (target - shown) * (done ? 0.2 : 0.09);
    if (done && 1 - shown < 0.004) shown = 1;
    num.textContent = Math.round(shown * 100) + "%"; fill(shown);
    if (now - last > 55) { decode(shown); last = now; }   /* the shuffle runs at ~18fps, calmer than the frame rate */
    if (shown < 1) { requestAnimationFrame(tick); return; }
    if (!still) decode(1);
    setTimeout(() => {
      fly();
      pre.classList.add("done");
      arrive();
      ready();
      goneT = setTimeout(() => pre.classList.add("gone"), still ? 50 : 1500);   /* the last sheet is off at 1.15s */
    }, still ? 0 : 240);
  };
  if (!direct) requestAnimationFrame(tick);

  /* the same page change without leaving the page (work.js: opening a project, back to its service): the panel rises
     from below exactly as for a link, task() draws the new view under it, the name decodes and the percentage
     counts up while wait() (the project's live page) loads, at least MIN, at most MAX, then the panel lifts
     off as on arrival */
  let drop = null;   /* takes a running page change away at once (pagehide, below) */
  const cover = (task, wait, max = MAX) => new Promise(res => {
    if (still) { task(); res(); return; }
    let dead = false;
    drop = () => { dead = true; drop = null; pre.className = "pre snap done gone"; res(); };
    clearTimeout(goneT);   /* a page change right after another: the last one must not take the panel away now */
    root.classList.remove("direct");
    pre.classList.remove("gone", "leave", "done");
    pre.classList.add("snap", "from-below", "done");
    fill(0);
    num.hidden = false; num.textContent = "0%"; decode(0);
    void pre.offsetWidth;
    pre.classList.remove("snap");
    pre.classList.add("leave");
    requestAnimationFrame(() => pre.classList.remove("from-below", "done"));
    setTimeout(() => {
      task();
      let ok = false, shown = 0, lastD = 0;
      const s0 = performance.now();
      Promise.race([Promise.resolve(wait ? wait() : null), new Promise(r => setTimeout(r, max))]).then(() => { ok = true; });
      const step = now => {
        if (dead) return;
        const t = now - s0, done = (ok && t >= TURN) || t >= max;
        const target = done ? 1 : 0.9 * (1 - Math.exp(-t / 900));
        shown += (target - shown) * (done ? 0.2 : 0.09);
        if (done && 1 - shown < 0.004) shown = 1;
        num.textContent = Math.round(shown * 100) + "%"; fill(shown);
        if (now - lastD > 55) { decode(shown); lastD = now; }
        if (shown < 1) { requestAnimationFrame(step); return; }
        decode(1);
        setTimeout(() => {
          if (dead) return;
          drop = null;
          pre.classList.remove("leave");
          pre.classList.add("done");
          arrive();
          res();
          goneT = setTimeout(() => pre.classList.add("gone"), 1500);
        }, 160);
      };
      requestAnimationFrame(step);
    }, 760);
  });
  /* going to a project page, which is another document: what the panel shows is written down as it changes, and that page's
     panel starts from it (ml-core, case/page.html) */
  const carry = () => {
    const on = wings.querySelector("i.on"), core = pre.querySelector(".pre-core").cloneNode(true), x = on && flowOf(on), i = core.querySelector(".pre-wings i.on");
    if (x && i) i.style.animationDelay = -Math.round(x.currentTime) + "ms";   /* the colours carry on from where they were */
    try { sessionStorage.setItem("ml-core", core.innerHTML); } catch {}
  };
  window.MLPre = { cover, tone, carry };

  /* Systems: the bar's Design System link opens the view; there the bar carries the clip's own control, Skip intro while
     the clip plays and Replay once it has ended. system.html (framed in the view) says which, and takes the order back */
  (() => {
    const b = document.querySelector(".sysb"), f = document.querySelector(".sysv-f"); if (!b || !f) return;
    const t = b.querySelector(".sysb-t"), here = () => root.classList.contains("v-systems");
    let state = "intro", ready = false, played = false, waiters = [];
    const pre = document.getElementById("pre");
    /* the page change waits on this (goTo): the panel's percentage counts the clip in */
    window.MLSysReady = () => new Promise(r => { load(); if (ready) r(); else waiters.push(r); });
    const lifted = () => pre && pre.classList.contains("done") && !pre.classList.contains("leave");
    /* the panel takes about .8s to lift off: the clip's first beat waits until it is clear */
    const play = () => { if (here() && ready && !played && lifted() && f.contentWindow) { played = true; setTimeout(() => { if (here() && f.contentWindow) f.contentWindow.postMessage({ ml: "play" }, "*"); }, 750); } };
    if (pre) new MutationObserver(play).observe(pre, { attributes: true, attributeFilter: ["class"] });
    const paint = () => {
      const on = here(), end = state === "ended";
      b.classList.toggle("is-x", on); b.classList.toggle("is-end", on && end);
      t.textContent = end ? "Replay" : "Skip intro";
      b.title = !on ? "" : end ? "Replay the intro" : "Skip the intro";
      b.setAttribute("aria-label", !on ? "Design system" : end ? "Replay the design system intro" : "Skip the design system intro");
    };
    /* past the intro the six parts take the place of Design System and Sound; back at the intro those return. Phones keep the page's own floating menu */
    const six = [...document.querySelectorAll(".bar-6 button")];
    const parts = (up, k, past) => { root.classList.toggle("parts-on", !!up); root.classList.toggle("parts-past", !!past); six.forEach((s, i) => i === k ? s.setAttribute("aria-current", "true") : s.removeAttribute("aria-current")); };
    six.forEach(s => s.addEventListener("click", () => f.contentWindow.postMessage({ ml: "go", part: s.dataset.part }, "*")));
    document.addEventListener("ml:view", () => { if (!here()) { state = "intro"; played = false; parts(false); } paint(); play(); });
    /* the Systems page is heavy (it renders its music and fetches fifteen screens), so it loads only when wanted: a pointer, a
       finger or the focus on the icon gives it a head start, and the page change waits for the rest (MLSysReady). It stays
       loaded after that; leaving only stops the clip */
    const load = () => { if (!f.getAttribute("src")) f.src = f.dataset.src; };
    document.querySelectorAll('a[href="/design-system/"]').forEach(a => ["pointerenter", "pointerdown", "focus"].forEach(t => a.addEventListener(t, load, { passive: true })));
    addEventListener("message", e => {
      if (e.source !== f.contentWindow || !e.data) return;
      if (e.data.ml === "sys-state") { state = e.data.s; paint(); }
      if (e.data.ml === "parts") parts(e.data.on && here(), e.data.k, e.data.past && here());
      if (e.data.ml === "ready") { ready = true; waiters.splice(0).forEach(r => r()); play(); }
    });
    b.addEventListener("click", e => {
      if (!here()) return;                                    /* elsewhere it is a link: the view change takes it */
      e.preventDefault();
      if (f.contentWindow) f.contentWindow.postMessage({ ml: state === "ended" ? "replay" : "skip" }, "*");
    });
    paint();
  })();

  /* the views: one page, /studio/, /capabilities/, /logistics/ and /contact/ (a service or a project opens over home). A link to
     another view raises the panel from below, swaps the view under it, then lifts off, as between pages. New
     tabs, modified clicks and the current view's own link are left alone. Back / forward move between views the same way. */
  const TITLES = { home: "Monarch — Creative Technology Studio, Manila / Singapore", studio: "Studio Lab — Monarch", capabilities: "Capabilities — Monarch", systems: "Design System — Monarch", logistics: "Websites for Singapore logistics — Monarch", contact: "Contact — Monarch" };
  const viewOf = k => TITLES[k] ? k : "home";
  let view = "";
  const setView = v => {
    if (view) MLMount();                                      /* not on arrival: the page already holds its own view */
    if (v !== "home" && window.MLWork) MLWork.shut();
    Object.keys(TITLES).forEach(k => root.classList.toggle("v-" + k, k === v));
    view = v; document.title = TITLES[v];
    const box = document.querySelector(`main.studio[data-v="${v}"]`); if (box) hold(box, pieces(box));
    document.querySelectorAll('.bar a[href^="/"]').forEach(a => {
      const on = a.getAttribute("href") === MLRoute.path(v);
      if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
      if (a.classList.contains("btn")) { if (on) { a.setAttribute("aria-disabled", "true"); a.tabIndex = -1; } else { a.removeAttribute("aria-disabled"); a.removeAttribute("tabindex"); } }
    });
    /* Systems: its page is framed only while the view is open, so its clip and music stop the moment the visitor leaves */
    const sf = document.querySelector(".sysv-f");
    if (sf) { if (v === "systems") { if (!sf.getAttribute("src")) sf.src = sf.dataset.src; } else if (sf.getAttribute("src") && sf.contentWindow) sf.contentWindow.postMessage({ ml: "stop" }, "*"); }
    document.dispatchEvent(new CustomEvent("ml:view", { detail: v }));
  };
  /* every page opens at its top: on a refresh (or coming back to the tab) the browser must not put back where the visitor
     was, and moving to another view starts that view from the top too (studio.js resets its own panel on ml:view) */
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  /* except a service come back to from a project: it opens where the visitor left it (ml-pos, work.js) or, when the project is not the
     one opened there, with that project's block in the middle (ml-last, case/shared.js). Used once: a refresh starts at the top */
  let placed = false;
  function place() {
    placed = false;
    let last, pos; try { last = JSON.parse(sessionStorage.getItem("ml-last")); pos = JSON.parse(sessionStorage.getItem("ml-pos")); sessionStorage.removeItem("ml-last"); } catch {}
    const sc = document.querySelector(".work-scroll"), c = last && document.getElementById("c-" + last.id);
    if (!sc || !c || Date.now() - last.t > 15000) return;
    if (pos && pos.id === last.id && pos.path === location.pathname) sc.scrollTop = pos.y;
    else { const r = c.getBoundingClientRect(), s = sc.getBoundingClientRect(); sc.scrollTop += r.top - s.top - Math.max(0, (s.height - r.height) / 2); }
    placed = true;
  }
  const toTop = () => {
    if (placed) return;
    window.scrollTo(0, 0);
    document.querySelectorAll("main.studio,.work-scroll,.s-scroll").forEach(el => { el.scrollTop = 0; });
  };
  addEventListener("pageshow", e => { if (e.persisted) place(); toTop(); });
  addEventListener("load", () => requestAnimationFrame(toTop));
  document.addEventListener("ml:view", () => window.scrollTo(0, 0));
  setView(viewOf(MLRoute.now()));
  document.addEventListener("ml:work", e => { if (!e.detail.on) document.title = TITLES[view]; });   /* the work view has closed: back to the view's own name */
  window.MLView = v => { if (TITLES[v] && v !== view) setView(v); };   /* for work.js: opening the work view from another view */

  /* the menu: the links on a sheet inside the frame, coming in one by one like everything else. It stays up
     until the panel of the page change covers it */
  const menuB = document.querySelector(".menu"), menu = document.getElementById("menu");
  if (menuB && menu) {
    const isUp = () => root.classList.contains("menu-open");
    const set = up => {
      if (up === isUp()) return;
      root.classList.toggle("menu-open", up); menuB.setAttribute("aria-expanded", up); menuB.setAttribute("aria-label", up ? "Close the menu" : "Open the menu");
      document.querySelectorAll("main,.work").forEach(m => { m.inert = up; });
      if (window.MLHero && view === "home" && !root.classList.contains("work-open")) up ? MLHero.stop() : MLHero.start();
      if (up && !still) [...menu.children].forEach((el, n) => el.animate([{ opacity: 0, translate: "0 24px" }, {}], { duration: 600, delay: 120 + n * 70, easing: "cubic-bezier(.22,.7,.25,1)", fill: "backwards" }));
    };
    menuB.addEventListener("click", () => set(!isUp()));
    menu.addEventListener("click", e => { const a = e.target.closest("a"); if (a && a.getAttribute("href") === MLRoute.path(view)) set(false); });
    document.addEventListener("ml:view", () => set(false));
    document.addEventListener("ml:work", e => {              /* a service or a project is none of the menu's pages: no link is the current one */
      set(false); const a = menu.querySelector('a[href="/"]');
      if (e.detail.on) a.removeAttribute("aria-current"); else if (view === "home") a.setAttribute("aria-current", "page");
    });
    addEventListener("keydown", e => { if (e.key === "Escape" && isUp()) { set(false); menuB.focus(); } });
    document.querySelector(".bar .mark").addEventListener("click", () => { if (view === "home") set(false); });
    document.querySelector(".bar .btn").addEventListener("click", () => { if (view === "contact") set(false); });
    document.querySelector("a.bar-t").addEventListener("click", () => { if (view === "systems") set(false); });
  }
  const goTo = v => { if (v !== view) cover(() => setView(v), v === "systems" && window.MLSysReady ? window.MLSysReady : null, v === "systems" ? 9000 : undefined); };
  document.addEventListener("click", e => {
    const a = e.target.closest("a[href]");
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target) return;
    const k = MLRoute.key(a);
    if (!TITLES[k]) return;
    e.preventDefault();
    if (k === "home" && root.classList.contains("work-open")) { if (window.MLWork) MLWork.leave(); return; }   /* the logo, from a service or a project */
    if (k === view || !pre.classList.contains("done") || pre.classList.contains("leave")) return;
    history.pushState(null, "", MLRoute.path(k));
    goTo(k);
  });
  /* back and forward: the page follows the address. While a page change is still running it waits for it to end, so pressing
     Back quickly never leaves the page and its address apart */
  let syncT = 0;
  const sync = () => {
    clearTimeout(syncT);
    if (!pre.classList.contains("done") || pre.classList.contains("leave") || (window.MLWork && MLWork.busy())) { syncT = setTimeout(sync, 120); return; }
    const k = MLRoute.now();
    if (!TITLES[k]) { if (window.MLWork) MLWork.at(k, history.state); }
    else if (k === "home" && root.classList.contains("work-open")) MLWork.leave(true);
    else goTo(k);
  };
  addEventListener("popstate", sync);

  /* kept by the browser for Back while the panel was up (on the way to a project page): the panel and its count are put away as
     the page leaves, so it comes back as a plain page whose content fades in, and nothing plays a second time */
  const inner = document.querySelector(".work-in"); let away = false;
  addEventListener("pagehide", e => { if (e.persisted && drop) { drop(); away = true; if (inner) inner.style.cssText = "opacity:0;transition:none"; } });
  addEventListener("pageshow", e => { if (e.persisted && away) { away = false; if (inner) { inner.style.cssText = ""; if (!still) inner.animate([{ opacity: 0 }, {}], { duration: 350, easing: "ease" }); } } });
})();

/* the boot readout under the name: while the panel is up, Monarch's six services come online one after another. Each
   status types itself out (22ms a letter) behind a block cursor, two diagnostic lines flicker in under it with a running
   counter, and the next one takes over; when the page is ready it types "Ready". Driven by the panel's own classes, so
   it runs the same on the first load and on every page change. */
(() => {
  "use strict";
  const pre = document.getElementById("pre"), log = pre && pre.querySelector(".pre-log");
  if (!log) return;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const s = log.querySelector(".pre-log-s span"), dl = log.querySelectorAll(".pre-log-d span"), ctr = log.querySelector(".pre-log-d em"), dBox = log.querySelector(".pre-log-d");
  const STEPS = [
    ["Strategy engine", "Market map: SG / PH", "Priorities ranked"],
    ["Experience layer", "Grid: 12 col, 4px base", "Type scale set"],
    ["Intelligence core", "Models warm", "Signals in sync"],
    ["Knowledge base", "Index rebuilt", "Sources verified"],
    ["Automation rig", "Workflows armed", "Handoffs mapped"],
    ["Creative suite", "Frames rendered", "Motion tuned"],
  ];
  let i = Math.floor(Math.random() * STEPS.length), typeT = 0, nextT = 0, ctrT = 0, n = 0, live = false;
  const kLabel = log.querySelector(".pre-log-k span"), kNum = log.querySelector(".pre-log-k em");
  const flick = el => { el.classList.remove("fl"); void el.offsetWidth; el.classList.add("fl"); };
  const type = (txt, done) => {
    clearInterval(typeT);
    if (still) { s.textContent = txt; done && done(); return; }
    let k = 0; s.textContent = "";
    typeT = setInterval(() => { s.textContent = txt.slice(0, ++k); if (k >= txt.length) { clearInterval(typeT); done && done(); } }, 22);
  };
  const show = () => {
    if (window.MLPre) MLPre.tone(i % STEPS.length);          /* the Wings take this service's colours */
    const [st, a, b] = STEPS[i++ % STEPS.length];
    dl[0].textContent = ""; dl[1].textContent = "";
    type(st, () => {
      dl[0].textContent = a; flick(dl[0]);
      setTimeout(() => { if (live) { dl[1].textContent = b; flick(dl[1]); } }, 120);
    });
    nextT = setTimeout(() => { if (live) show(); }, still ? 900 : 760);
  };
  const start = () => {
    if (live) return;
    live = true; n = Math.floor(Math.random() * 4096);
    kLabel.textContent = "Standby: initializing"; kNum.textContent = "0%";
    show();
    clearInterval(ctrT);
    ctrT = setInterval(() => { n = (n + 37 + Math.floor(Math.random() * 90)) % 65536; ctr.textContent = "0x" + n.toString(16).toUpperCase().padStart(4, "0"); }, 60);
  };
  const finish = () => {
    if (!live) return;
    live = false; clearTimeout(nextT); clearInterval(ctrT);
    kLabel.textContent = "System: online"; kNum.textContent = "100%";
    dl[0].textContent = "All modules ready"; dl[1].textContent = "Welcome to Monarch"; flick(dBox);
    ctr.textContent = "OK";
    type("Ready");
  };
  const covering = () => pre.classList.contains("leave") || !pre.classList.contains("done");
  if (covering() && !pre.classList.contains("gone")) start();
  let was = pre.className;
  new MutationObserver(() => {
    const had = k => (" " + was + " ").includes(" " + k + " "), has = k => pre.classList.contains(k);
    if (has("leave") && !had("leave")) start();
    else if (has("done") && !has("leave") && (!had("done") || had("leave"))) finish();
    was = pre.className;
  }).observe(pre, { attributes: true, attributeFilter: ["class"] });
  const num = pre.querySelector(".pre-num");   /* "Ready" as soon as the counter reaches 100%, while the panel is still up */
  if (num) new MutationObserver(() => {
    const pct = parseInt(num.textContent, 10);
    if (!isNaN(pct) && live) kNum.textContent = pct + "%";   /* the progress, on the right of "Standby" */
    if (num.textContent.trim() === "100%") finish();
  }).observe(num, { childList: true, characterData: true, subtree: true });
})();
