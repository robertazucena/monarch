/* Monarch Labs — preloader.
   Real progress where it can be had (fonts, then the window load: the word photos are CSS backgrounds, so
   they count), smoothed so the number never jumps: it eases toward 90% while waiting and only runs to 100%
   once everything is in. Shown for at least MIN ms so the sync reads, never longer than MAX.
   As it fills: the service photos flick through inside the Wings, the name decodes left to right, the percentage counts up under it.
   Then the panel lifts off upwards with a curved edge, the hero assembles from the bottom up behind it, and
   "ml:ready" tells hero.js to start the cycle.
   Reduced motion: no decoding, no wipe; a short fade.
   Straight onto the work view (a #work-… link or a refresh there): no flicker, decode, count or hero intro; the panel
   simply wipes off the work view, as between pages, once the fonts are in. */
(() => {
  "use strict";
  const pre = document.getElementById("pre");
  let goneT = 0;   /* takes the wiped-off panel out of the page */
  const ready = () => { window.MLReady = true; document.dispatchEvent(new CustomEvent("ml:ready")); };
  if (!pre) { ready(); return; }
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const wings = pre.querySelector(".pre-wings"), num = pre.querySelector(".pre-num"), name = pre.querySelector(".pre-name");
  const WORD = name.dataset.w || name.textContent, GLYPHS = "ABCDEFGHJKMNPQRSTUVWXYZ0123456789/<>_+";
  const direct = /^#work-\w/.test(location.hash);
  const MIN = still ? 300 : 1800, MAX = 4200, t0 = performance.now();

  /* the Wings: the hero's service photos (Unsplash, same URLs, so they also warm the cache for the letters)
     take turns inside the mark every 160ms while the panel is up */
  const PHOTOS = "1636690598773-c50645a47aeb 1694205116354-e2b3c9df820b 1636690619068-eb3849be82d1 1688141585058-50787735e064 1565502233712-f0c4a3343877 1674305281997-b6538532f388 1741447096121-e114354ef053 1665186096440-ebf0fad65c79 1652654223242-102cfbcdc6f5 1674371602318-5ee3e7ba28f8 1690382285917-73dfd2a22d07 1636690636968-4568d7e94fe7".split(" ");
  let shots = [];
  const build = () => { if (!shots.length) shots = PHOTOS.map(id => {
    const el = document.createElement("i");
    el.style.setProperty("--img", `url('https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${matchMedia("(max-width:820px)").matches ? 1000 : 1400}&q=60')`);
    wings.appendChild(el); return el;
  }); };
  let flk = 0, fi = 0;
  const flick = () => {
    clearInterval(flk);
    if (still) return;
    build();
    const step = () => { shots.forEach((el, k) => el.classList.toggle("on", k === fi)); fi = (fi + 1) % shots.length; };
    step(); flk = setInterval(() => { if (pre.classList.contains("done") && !pre.classList.contains("leave")) { clearInterval(flk); return; } step(); }, 160);
  };
  if (!direct) flick();

  /* the hero waits hidden under the panel, then assembles from the bottom up (see .pre-intro in styles.css) */
  const root = document.documentElement;
  if (direct) {
    root.classList.add("direct");
    name.textContent = WORD; num.hidden = true;
    const lift = () => {
      pre.classList.add("done");
      ready();
      goneT = setTimeout(() => { pre.classList.add("gone"); root.classList.remove("direct"); }, still ? 50 : 1500);
    };
    Promise.race([document.fonts ? document.fonts.ready : Promise.resolve(), new Promise(r => setTimeout(r, 1500))])
      .then(() => setTimeout(lift, still ? 0 : 250));
  }
  if (!still && !direct) {
    root.classList.add("pre-intro", "mark-wait");
    setTimeout(() => { root.classList.remove("mark-wait"); if (!root.classList.contains("in")) root.classList.remove("pre-intro"); }, 7000);   /* never leave the hero hidden */
  }
  const intro = () => {
    if (still) return;
    const W = innerWidth, H = innerHeight;
    const els = [...document.querySelectorAll(".cols i,.nav,.bar .btn,.side-l,.side-r,.word,.desc,.hero .see")];
    let last = 0;
    els.forEach(el => {
      const r = el.getBoundingClientRect();
      const lines = el.parentElement.classList.contains("cols");
      /* follow the sheets: they lift from the bottom (from .15s, for about 1s) and their edges clear before the middle,
         so what sits low comes first and the hairlines grow upwards from the sides in */
      const mid = 1 - Math.abs((r.left + r.width / 2) / W - .5) * 2, up = 1 - Math.min(1, Math.max(0, (r.top + r.height / 2) / H));
      const d = lines ? 0.4 + mid * 0.2 : 0.5 + up * 0.45;
      el.style.setProperty("--in", d.toFixed(2) + "s");
      last = Math.max(last, d);
    });
    root.classList.add("in");
    setTimeout(() => {                                       /* hand the elements back to their own styles */
      root.classList.remove("pre-intro", "in");
      els.forEach(el => el.style.removeProperty("--in"));
    }, (last + 1.3) * 1000);
  };

  /* once loaded, the Wings leave the panel and glide into the bar's mark at the top left, shrinking on the way while
     the photo inside fades to the mark's ink; the real mark (held hidden by html.mark-wait) takes over as it lands */
  const fly = () => {
    const sym = document.querySelector(".bar .mark .sym");
    if (still || !sym) { root.classList.remove("mark-wait"); return; }
    const a = wings.getBoundingClientRect(), z = sym.getBoundingClientRect();
    if (!z.width || !a.width) { root.classList.remove("mark-wait"); return; }
    const cs = getComputedStyle(wings), mask = cs.maskImage && cs.maskImage !== "none" ? cs.maskImage : cs.webkitMaskImage;
    const f = document.createElement("div");
    f.className = "pre-fly";
    const on = wings.querySelector("i.on");
    if (on) f.innerHTML = `<i style="--img:${on.style.getPropertyValue("--img").replace(/"/g, "'")}"></i>`;
    Object.assign(f.style, { left: z.left + "px", top: z.top + "px", width: z.width + "px", height: z.height + "px",
      color: getComputedStyle(sym).color, maskImage: mask, webkitMaskImage: mask });
    document.body.appendChild(f);
    wings.style.visibility = "hidden";
    const dur = 1100, ease = "cubic-bezier(.76,0,.24,1)";
    f.animate([{ transform: `translate(${a.left - z.left}px,${a.top - z.top}px) scale(${a.width / z.width})` }, { transform: "none" }],
      { duration: dur, easing: ease, fill: "both" });
    if (f.firstChild) f.firstChild.animate([{ opacity: 1 }, { opacity: 0 }], { duration: dur * 0.6, delay: dur * 0.3, easing: "ease", fill: "both" });
    setTimeout(() => { root.classList.remove("mark-wait"); f.remove(); wings.style.visibility = ""; }, dur + 40);
  };

  let loaded = false;
  const fonts = document.fonts ? document.fonts.ready : Promise.resolve();
  const win = document.readyState === "complete" ? Promise.resolve() : new Promise(r => addEventListener("load", r, { once: true }));
  Promise.all([fonts, win]).then(() => { loaded = true; });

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
    const done = (loaded && t >= MIN) || t >= MAX;
    /* while waiting, approach 0.9 on a slow curve; once done, close the gap quickly */
    const target = done ? 1 : 0.9 * (1 - Math.exp(-t / 900));
    shown += (target - shown) * (done ? 0.14 : 0.08);
    if (done && 1 - shown < 0.004) shown = 1;
    num.textContent = Math.round(shown * 100) + "%";
    if (now - last > 55) { decode(shown); last = now; }   /* the shuffle runs at ~18fps, calmer than the frame rate */
    if (shown < 1) { requestAnimationFrame(tick); return; }
    if (!still) decode(1);
    setTimeout(() => {
      fly();
      pre.classList.add("done");
      intro();
      ready();
      goneT = setTimeout(() => pre.classList.add("gone"), still ? 50 : 1500);   /* the last sheet is off at 1.15s */
    }, still ? 0 : 380);
  };
  if (!direct) requestAnimationFrame(tick);

  /* the same page change without leaving the page (work.js: opening a project, back to its service): the panel rises
     from below exactly as for a link, task() draws the new view under it, the name decodes and the percentage
     counts up while wait() (the project's live page) loads, at least MIN, at most MAX, then the panel lifts
     off as on arrival */
  const cover = (task, wait) => new Promise(res => {
    if (still) { task(); res(); return; }
    clearTimeout(goneT);   /* a page change right after another: the last one must not take the panel away now */
    root.classList.remove("direct");
    pre.classList.remove("gone", "leave", "done");
    pre.classList.add("snap", "from-below", "done");
    flick();
    num.hidden = false; num.textContent = "0%"; decode(0);
    void pre.offsetWidth;
    pre.classList.remove("snap");
    pre.classList.add("leave");
    requestAnimationFrame(() => pre.classList.remove("from-below", "done"));
    setTimeout(() => {
      task();
      let ok = false, shown = 0, lastD = 0;
      const s0 = performance.now();
      Promise.race([Promise.resolve(wait ? wait() : null), new Promise(r => setTimeout(r, MAX))]).then(() => { ok = true; });
      const step = now => {
        const t = now - s0, done = (ok && t >= MIN) || t >= MAX;
        const target = done ? 1 : 0.9 * (1 - Math.exp(-t / 900));
        shown += (target - shown) * (done ? 0.14 : 0.08);
        if (done && 1 - shown < 0.004) shown = 1;
        num.textContent = Math.round(shown * 100) + "%";
        if (now - lastD > 55) { decode(shown); lastD = now; }
        if (shown < 1) { requestAnimationFrame(step); return; }
        decode(1);
        setTimeout(() => {
          pre.classList.remove("leave");
          pre.classList.add("done");
          res();
          goneT = setTimeout(() => pre.classList.add("gone"), 1500);
        }, 380);
      };
      requestAnimationFrame(step);
    }, 950);
  });
  window.MLPre = { cover };

  /* the views: one page, #studio, #capabilities, #logistics and #contact (#home, and anything else, #work-… included, is home). A link to
     another view raises the panel from below, swaps the view under it, then lifts off, as between pages. New
     tabs, modified clicks and the current view's own link are left alone. Back / forward move between views the same way. */
  const TITLES = { home: document.title, studio: "Studio — Monarch Labs", capabilities: "Capabilities — Monarch Labs", logistics: "Websites for Singapore logistics — Monarch Labs", contact: "Contact — Monarch Labs" };
  const viewOf = h => { const k = (h || "").replace(/^#/, ""); return TITLES[k] ? k : "home"; };
  let view = "";
  const setView = v => {
    if (v !== "home" && window.MLWork) MLWork.shut();
    Object.keys(TITLES).forEach(k => root.classList.toggle("v-" + k, k === v));
    view = v; document.title = TITLES[v];
    document.querySelectorAll('.bar a[href^="#"]').forEach(a => {
      const on = a.getAttribute("href") === "#" + v;
      if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
      if (a.classList.contains("btn")) { if (on) { a.setAttribute("aria-disabled", "true"); a.tabIndex = -1; } else { a.removeAttribute("aria-disabled"); a.removeAttribute("tabindex"); } }
    });
    document.dispatchEvent(new CustomEvent("ml:view", { detail: v }));
  };
  setView(viewOf(location.hash));
  if (!location.hash) history.replaceState(null, "", "#home");   /* the address always names the view */
  const goTo = v => { if (v !== view) cover(() => setView(v)); };
  document.addEventListener("click", e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target) return;
    const k = a.getAttribute("href").slice(1);
    if (!TITLES[k]) return;
    e.preventDefault();
    if (k === view || !pre.classList.contains("done") || pre.classList.contains("leave")) return;
    history.pushState(null, "", "#" + k);
    goTo(k);
  });
  addEventListener("popstate", () => goTo(viewOf(location.hash)));

  /* back/forward from the page cache: lift the panel again instead of staying covered */
  addEventListener("pageshow", e => { if (e.persisted) { pre.classList.remove("leave", "from-below"); pre.classList.add("done"); } });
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
    dl[0].textContent = "All modules ready"; dl[1].textContent = "Welcome to Monarch Labs"; flick(dBox);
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
