/* Monarch Labs — the Studio, Capabilities and Contact views (each a main.studio[data-v] in index.html): blocks rise
   in as they enter the scroller, the right edge counter of that view follows the section in view (same ticks as the
   hero's service counter), and the home-base clocks show the time in both studios (Manila and Singapore are both UTC+8).
   preload.js switches the views (ml:view); a view opens at its top with the focus in its scroller. */
(() => {
  "use strict";
  const root = document.documentElement, boxes = [...document.querySelectorAll("main.studio[data-v]")];
  if (!boxes.length) return;
  root.classList.add("js");

  /* after the preloader: start as its wipe crosses the page (ml:ready + .5s); a fallback reveals anyway */
  let started = false;
  const begin = [];
  const go = () => { if (!started) { started = true; begin.forEach(f => f()); } };

  const views = {};
  boxes.forEach(box => {
    const v = box.dataset.v, side = document.querySelector(`.side-r[data-v="${v}"]`);

    /* reveal: siblings that enter together are staggered by 90ms (a hidden view reveals once it is shown) */
    const els = [...box.querySelectorAll(".rv")];
    begin.push(() => {
      if ("IntersectionObserver" in window) {
        const io = new IntersectionObserver(entries => {
          let n = 0;
          entries.forEach(e => {
            if (!e.isIntersecting) return;
            e.target.style.setProperty("--d", (n++ * 0.09).toFixed(2) + "s");
            e.target.classList.add("in");
            io.unobserve(e.target);
          });
        }, { root: box, rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
        els.forEach(el => io.observe(el));
      } else els.forEach(el => el.classList.add("in"));
    });

    /* counter: the section whose top has passed the scroller's middle */
    const secs = [...box.querySelectorAll("[data-sec]")];
    const ticks = side ? [...side.querySelectorAll(".ticks i")] : [], num = side && side.querySelector(".count b");
    let cur = -1, raf = 0;
    const mark = () => {
      raf = 0;
      if (!box.clientHeight) return;                            /* hidden view */
      const mid = box.getBoundingClientRect().top + box.clientHeight * 0.5;
      let k = 0;
      secs.forEach((s, i) => { if (s.getBoundingClientRect().top <= mid) k = i; });
      if (box.scrollTop + box.clientHeight >= box.scrollHeight - 4) k = secs.length - 1;
      k = Math.min(k, ticks.length - 1);
      if (k === cur) return;
      cur = k;
      ticks.forEach((t, i) => t.classList.toggle("on", i === k));
      if (num) num.textContent = String(k + 1).padStart(2, "0");
    };
    box.addEventListener("scroll", () => { if (!raf) raf = requestAnimationFrame(mark); }, { passive: true });
    views[v] = () => { box.scrollTop = 0; cur = -1; mark(); box.focus({ preventScroll: true }); };
  });

  if (window.MLReady || !document.getElementById("pre")) go();
  else { document.addEventListener("ml:ready", () => setTimeout(go, 500), { once: true }); setTimeout(go, 6000); }

  document.addEventListener("ml:view", e => { if (views[e.detail]) views[e.detail](); });
  const now = boxes.find(b => root.classList.contains("v-" + b.dataset.v));
  if (now) views[now.dataset.v]();

  /* studio clocks (#pht and any [data-time]): Manila and Singapore share UTC+8 */
  const clocks = [...document.querySelectorAll("#pht,[data-time]")];
  if (clocks.length) {
    const fmt = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Manila", hour: "2-digit", minute: "2-digit" });
    const tick = () => { const v = fmt.format(new Date()); clocks.forEach(c => { c.textContent = v; }); };
    tick(); setInterval(tick, 15000);
  }
  /* testimonials: split each voice into words, then the arrows (or the arrow keys inside the rotator) turn the
     voice and the person together */
  document.querySelectorAll("[data-tm]").forEach(tm => {
    const slides = [...tm.querySelectorAll(".tm-slide")], people = [...tm.querySelectorAll(".tm-person")], num = tm.querySelector("[data-tm-n]");
    if (slides.length < 2) return;
    slides.forEach(sl => {
      let n = 0;
      const walk = node => [...node.childNodes].forEach(ch => {
        if (ch.nodeType === 3) {
          const frag = document.createDocumentFragment();
          ch.textContent.split(/(\s+)/).forEach(t => {
            if (!t) return;
            if (/^\s+$/.test(t)) { frag.append(t); return; }
            const w = document.createElement("span"); w.className = "w"; w.style.setProperty("--i", n++); w.textContent = t; frag.append(w);
          });
          ch.replaceWith(frag);
        } else if (ch.nodeType === 1) walk(ch);
      });
      walk(sl.querySelector("p"));
    });
    tm.classList.add("tm-live");
    let i = 0;
    let show = k => {
      i = (k + slides.length) % slides.length;
      [slides, people].forEach(set => set.forEach((el, n) => { el.classList.toggle("is-on", n === i); el.setAttribute("aria-hidden", n !== i); }));
      if (num) num.textContent = String(i + 1).padStart(2, "0");
    };
    tm.querySelector("[data-tm-prev]").addEventListener("click", () => show(i - 1));
    tm.querySelector("[data-tm-next]").addEventListener("click", () => show(i + 1));
    tm.addEventListener("keydown", e => {
      const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (d && e.target.closest(".tm-ctrl")) { e.preventDefault(); show(i + d); }
    });
    show(0);

    /* auto-rotate every 7s; the line in the count fills as the time runs. Hover, focus, an arrow press (restarts the
       time) or the view being off screen holds it; never with reduced motion. */
    const box = tm.closest("main.studio"), line = tm.querySelector(".tm-count i");
    if (!box || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const DUR = 7000;
    let t = 0, last = 0, held = false;
    const turn = show;
    show = k => { t = 0; turn(k); };
    tm.addEventListener("pointerenter", () => { held = true; });
    tm.addEventListener("pointerleave", () => { held = false; });
    tm.addEventListener("focusin", () => { held = true; });
    tm.addEventListener("focusout", () => { held = false; });
    const seen = () => {
      if (!box.clientHeight) return false;
      const r = tm.getBoundingClientRect(), v = box.getBoundingClientRect();
      return r.bottom > v.top + 40 && r.top < v.bottom - 40;
    };
    const frame = now => {
      const dt = last ? Math.min(now - last, 250) : 0; last = now;
      if (!held && seen()) {
        t += dt;
        if (t >= DUR) show(i + 1);
      }
      if (line) line.style.setProperty("--p", Math.min(t / DUR, 1).toFixed(4));
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  });
})();
