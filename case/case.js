/* A project page: ordinary scrolling, blocks rise in once, a few interfaces move by themselves. build.py has already written the words. */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const pg = $("#pg"), bar = $(".p-bar"), still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* back to the service it was opened from; if the visitor has just come from there, a real step back keeps their place */
  const from = document.referrer && new URL(document.referrer), svc = from && from.origin === location.origin && from.pathname.match(/^\/services\/(\w+)\/$/), back = $(".p-back");
  if (svc) {
    back.href = svc[0]; $("b", back).textContent = svc[1][0].toUpperCase() + svc[1].slice(1);
    back.addEventListener("click", e => { if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || history.length < 2) return; e.preventDefault(); history.back(); });
  }

  document.documentElement.classList.add("js");
  if (still) $(".mark-mo svg").pauseAnimations();
  MLCards.watch(pg, pg);
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { root: pg, rootMargin: "0px 0px -8% 0px" });
  $$(".set>*,.intro,.say").forEach(e => { e.classList.add("rise"); io.observe(e); });
  let last = 0;
  const onScroll = () => { const y = pg.scrollTop; bar.classList.toggle("at-top", y < 30); if (Math.abs(y - last) > 6) { bar.classList.toggle("away", y > last && y > 120); last = y; } };
  pg.addEventListener("scroll", onScroll, { passive: true }); onScroll();

  if ($("#ui")) play(UI[location.pathname.split("/")[2]]);
  if ($("#sail")) halyard();

  function play(ui) {
    /* the small animation (ui.js): one step after another; with reduced motion it stands still on its last step, or on `rest` */
    const fig = $("#ui");
    const show = k => {
      $$("[data-at]", fig).forEach(e => e.classList.toggle("on", e.dataset.at.split(" ").includes(String(k))));
      $$("[data-from]", fig).forEach(e => e.classList.toggle("on", k >= +e.dataset.from));
      $$("[data-gone]", fig).forEach(e => e.classList.toggle("sent", k >= +e.dataset.gone));
      fig.dataset.top = k >> 1;
      Object.entries(ui.css?.(k) || {}).forEach(([p, v]) => fig.style.setProperty(p, v));
      ui.tick?.(fig);
    };
    const run = k => { show(k); setTimeout(() => run((k + 1) % ui.n), ui.ms?.call ? ui.ms(k) : ui.ms); };
    if (still) show(ui.rest ?? ui.n - 1);
    else { show(ui.first || 0); new IntersectionObserver((es, o) => { if (es.some(e => e.isIntersecting)) { o.disconnect(); run(0); } }, { root: pg, threshold: .3 }).observe(fig); }
  }

  function halyard() {
    /* live tracking: the steps of the prototype's own shipment HLY-24117, and how far along the route each one is */
    const STEPS = [["Booked", "Lumen Kitchenware, Singapore", 0], ["Departed", "Sailed from Pasir Panjang", 38], ["Arriving", "Pilot boarded off Tanjung Priok", 78], ["Clearing customs", "Indonesian customs clearance", 100], ["Delivered", "PT Dapur Lumen, Cikarang", 100]];
    const sail = $("#sail"); let step = 2;
    if (!still) setInterval(() => {
      if (document.hidden) return;
      step = (step + 1) % STEPS.length; const [name, line, way] = STEPS[step];
      sail.classList.toggle("back", !step);   /* the next voyage starts in Singapore; the ship does not sail home */
      sail.style.setProperty("--p", way);
      $$("#flags li").forEach(e => e.classList.toggle("on", +e.dataset.f === step));   /* the flag flying on the map */
      $$("use", sail).forEach(u => u.setAttribute("href", "#f" + step)); $("b", sail).textContent = name; $("small", sail).textContent = line;
    }, 2600);

    /* the instant quote: the prototype's own sample prices for Singapore to Jakarta */
    const QUOTES = [["Volume, cbm", "6", "4 to 5 days", "all in, to the door", 440, 510], ["Boxes, 20′", "1", "4 to 5 days", "per shipment, to the door", 1000, 1160], ["Boxes, 40′", "1", "4 to 5 days", "per shipment, to the door", 1365, 1580], ["Weight, kg", "120", "2 to 3 days", "all in, to the door", 495, 575]];
    const quote = $("#quote"), nums = $$("[data-n]", quote); let mode = 0;
    if (!still) setInterval(() => {
      if (document.hidden) return;
      const from = QUOTES[mode], to = QUOTES[mode = (mode + 1) % QUOTES.length], t0 = performance.now();
      quote.style.setProperty("--m", mode); $$(".modes b", quote).forEach((b, i) => b.classList.toggle("on", i === mode));
      ["unit", "qty", "days", "basis"].forEach((k, i) => { const e = $(`[data-q=${k}]`, quote); if (e.textContent === to[i]) return; e.textContent = to[i]; e.animate([{ opacity: 0, translate: "0 6px" }, { opacity: 1, translate: "0 0" }], { duration: 320, easing: "ease-out" }); });
      const count = now => { const k = Math.min(1, Math.max(0, now - t0) / 650), e = 1 - (1 - k) ** 3; nums.forEach((n, i) => { n.textContent = Math.round(from[4 + i] + (to[4 + i] - from[4 + i]) * e).toLocaleString("en-SG"); }); if (k < 1) requestAnimationFrame(count); };
      requestAnimationFrame(count);
    }, 2800);
  }
})();
