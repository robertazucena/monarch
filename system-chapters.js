/* Monarch — the six parts of the design system, under the intro clip. Everything here is the site's own: the meshes and chords of
   preload.js and sound.js, the measures and curve of styles.css. */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const field = $(".sf-field");
  const make = (tag, html, props = {}) => { const e = document.createElement(tag); e.innerHTML = html; Object.assign(e, props); return e; };
  const press = (all, b) => all.forEach(x => x.setAttribute("aria-pressed", x === b));

  /* jump to a part. Buttons, not # links: inside the site this page is framed, and a # would add a step to the Back button */
  $$("[data-go]").forEach(b => b.addEventListener("click", () => {
    const to = document.getElementById(b.dataset.go), h = $("h2,h3", to);
    to.scrollIntoView({ behavior: still ? "auto" : "smooth" });
    if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
  }));

  /* the chapter menu: there only among the chapters (gone before the hero is back in view), marking the part being read */
  const nav = $(".pt-nav"), pill = $(".pt-pill"), tabsN = $$("button", nav), secs6 = $$(".pt"), foot = $(".pt-end"); let was;
  const track = () => {
    nav.classList.toggle("on", scrollY > innerHeight * .5);
    const line = innerHeight * .5, past = foot.getBoundingClientRect().top < line;
    let k = -1; if (!past) secs6.forEach((s, i) => { if ($("h3", s).getBoundingClientRect().top < line) k = i; });
    if (k === was) return; was = k;
    tabsN.forEach((b, i) => i === k ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current"));
    pill.classList.toggle("on", k >= 0); place();
  };
  const place = () => { const b = tabsN[was]; if (b) { pill.style.setProperty("--px", b.offsetLeft + "px"); pill.style.setProperty("--pw", b.offsetWidth + "px"); } };
  addEventListener("scroll", track, { passive: true }); addEventListener("resize", () => { track(); place(); });
  if (document.fonts) document.fonts.ready.then(place);
  track();

  /* Start a brief: framed in the site, press the bar's own button, so the page change and its sound are the same */
  $(".pt-end a").addEventListener("click", e => {
    if (window.parent === window || e.metaKey || e.ctrlKey || e.shiftKey) return;
    try { const a = window.parent.document.querySelector('.bar .btn[href="/contact/"]'); if (a) { e.preventDefault(); a.click(); } } catch (x) {}
  });

  /* the meshes move only while their part is on screen */
  const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle("live", e.isIntersecting)));
  $$(".pt").forEach(p => io.observe(p));

  /* ---------- colour ---------- */
  const NAMES = ["Strategy", "Experience", "Intelligence", "Knowledge", "Automation", "Creative"];
  const MESH = [["#1f4fd8", "#0c9aa6", "#7a5cf5", "#1fae9a", "#2f7bff"], ["#e0368f", "#ff6a3d", "#7a45ff", "#ff4f9e", "#3f5bff"], ["#7a3df0", "#f045b4", "#3f63ff", "#a84dff", "#ff5fa8"],
    ["#0a8f80", "#b98a12", "#0a7fb0", "#14a86f", "#3f6fe0"], ["#c93a6a", "#ff6f4a", "#7d55f0", "#e8508c", "#f08a2c"], ["#c53ad8", "#ff5f8f", "#f58a1f", "#6f5bff", "#ff4fc0"]];
  const set = $(".cl-set"), hexes = $(".cl-hex ul"), name = $(".cl-name");
  const cols = NAMES.map((n, k) => {
    const b = make("button", `<i class="mesh" aria-hidden="true"></i><span>${n}</span>`, { type: "button" });
    MESH[k].forEach((c, i) => b.style.setProperty("--m" + i, c));
    b.addEventListener("click", () => pick(k)); set.append(b); return b;
  });
  const pick = k => {
    press(cols, cols[k]); name.textContent = NAMES[k];
    hexes.replaceChildren(...MESH[k].map(c => {
      const HEX = c.toUpperCase(), li = make("li", `<button type="button" aria-label="Copy ${HEX}"><i style="--c:${c}"></i><span>${HEX}</span></button>`), t = $("span", li);
      li.firstChild.addEventListener("click", () => {
        const say = m => { t.textContent = m; setTimeout(() => { t.textContent = HEX; }, 1400); };
        (navigator.clipboard ? navigator.clipboard.writeText(HEX) : Promise.reject()).then(() => say("Copied"), () => say("Can’t copy"));
      });
      return li;
    }));
  };
  pick(2);

  /* ---------- type: one line of words through the whole scale, with the size it really has on this screen ---------- */
  const input = $(".ty-in input"), lines = $$("[data-ty]");
  const words = () => lines.forEach(p => { p.textContent = input.value || input.defaultValue; });
  const specs = () => lines.forEach(p => {
    const cs = getComputedStyle(p), px = parseFloat(cs.fontSize), ls = parseFloat(cs.letterSpacing) || 0;
    $("small span", p.parentNode).textContent = `${cs.fontFamily.split(",")[0].replace(/["']/g, "")} ${cs.fontWeight}, ${Math.round(px)} px` + (ls ? `, ${(ls / px).toFixed(3).replace(/0+$/, "").replace("-", "−")} em` : "");
  });
  input.addEventListener("input", words); words();

  /* ---------- space: the visitor's window, to scale (the same sums as :root in styles.css, phones included) ---------- */
  const map = $(".sp-map"), tabs = $$("[data-sp]");
  const clamp = (a, v, b) => Math.max(a, Math.min(v, b));
  const measure = () => {
    let W = innerWidth, H = innerHeight;
    try { W = window.top.innerWidth; H = window.top.innerHeight; } catch (e) {}
    const small = W <= 900, m = small ? { frame: 8, bar: 76, edge: clamp(20, W * .044, 64), radius: 20 } : { frame: clamp(10, W * .016, 24), bar: 108, edge: clamp(56, W * .06, 96), radius: clamp(22, W * .024, 36) };
    map.style.width = ""; map.style.aspectRatio = `${W} / ${H}`;
    const room = innerHeight * .78, w = Math.min(map.parentNode.clientWidth, map.clientWidth, room * W / H), k = w / W;
    map.style.width = w + "px";
    [["f", "frame"], ["b", "bar"], ["e", "edge"], ["r", "radius"]].forEach(([v, n]) => map.style.setProperty("--" + v, m[n] * k + "px"));
    tabs.forEach(b => { $("output", b).textContent = Math.round(m[b.dataset.sp]) + " px"; });
  };
  tabs.forEach(b => b.addEventListener("click", () => { press(tabs, b); map.dataset.on = b.dataset.sp; }));
  const fit = () => { measure(); specs(); };
  addEventListener("resize", fit); fit(); if (document.fonts) document.fonts.ready.then(fit);

  /* ---------- surface: the pane is dragged (or moved with the arrows) and stays inside its field ---------- */
  const pane = $(".sf-pane"); let px = 0, py = 0, held = null;
  const put = (x, y) => {
    const mx = (field.clientWidth - pane.offsetWidth) / 2, my = (field.clientHeight - pane.offsetHeight) / 2;
    px = clamp(-mx, x, mx); py = clamp(-my, y, my); pane.style.setProperty("--x", px + "px"); pane.style.setProperty("--y", py + "px");
  };
  pane.addEventListener("pointerdown", e => { held = [e.clientX - px, e.clientY - py]; pane.setPointerCapture(e.pointerId); pane.classList.add("held"); });
  pane.addEventListener("pointermove", e => { if (held) put(e.clientX - held[0], e.clientY - held[1]); });
  ["pointerup", "pointercancel"].forEach(t => pane.addEventListener(t, () => { held = null; pane.classList.remove("held"); }));
  pane.addEventListener("keydown", e => { const d = { ArrowLeft: [-24, 0], ArrowRight: [24, 0], ArrowUp: [0, -24], ArrowDown: [0, 24] }[e.key]; if (d) { e.preventDefault(); put(px + d[0], py + d[1]); } });
  addEventListener("resize", () => put(px, py));

  /* ---------- motion: the house curve against an even speed, on the track and on the graph together ---------- */
  const at = (t, a, b) => 3 * (1 - t) * (1 - t) * t * a + 3 * (1 - t) * t * t * b + t * t * t;
  const house = x => { let lo = 0, hi = 1, t = x; for (let i = 0; i < 24; i++) { t = (lo + hi) / 2; if (at(t, .2, .2) < x) lo = t; else hi = t; } return at(t, .7, 1); };
  const segs = $$(".seg button"); let secs = 1, raf = 0;
  const draw = u => [[".r-cv", ".d-cv", house(u)], [".r-ln", ".d-ln", u]].forEach(([r, d, v]) => {
    const i = $(r), c = $(d); i.style.transform = `translateX(${v * (i.parentNode.clientWidth - 72)}px)`;
    c.setAttribute("cx", u * 300); c.setAttribute("cy", 200 - v * 200);
  });
  const run = () => {
    cancelAnimationFrame(raf); if (still) { draw(1); return; }
    const t0 = performance.now(); draw(0);
    const f = n => { const u = clamp(0, (n - t0) / 1000 / secs, 1); draw(u); if (u < 1) raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f);
  };
  $(".mo-run").addEventListener("click", run);
  segs.forEach(b => b.addEventListener("click", () => { press(segs, b); secs = +b.dataset.s; run(); }));
  addEventListener("resize", () => { cancelAnimationFrame(raf); draw(1); });
  const once = new IntersectionObserver(es => { if (es[0].isIntersecting) { once.disconnect(); run(); } }, { threshold: .6 }); once.observe($(".mo-box"));

  /* ---------- sound: the scale and chords of sound.js, played on a glass tone. It obeys the site's sound switch ---------- */
  const SC = [1, 9 / 8, 6 / 5, 4 / 3, 3 / 2, 8 / 5, 9 / 5], hz = (k, oct) => 73.42 * SC[((k % 7) + 7) % 7] * Math.pow(2, oct + Math.floor(k / 7));
  let ctx = null, out = null; const say = $(".so-say"), SAY = say.textContent;
  const play = (degs, oct, v) => {
    let on = true; try { on = localStorage.getItem("ml-sound") !== "off"; } catch (e) {}
    say.textContent = on ? SAY : "Sound is off. Turn it on at the top of the page to hear this.";
    if (!on) return;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      ctx = new AC(); const c = ctx.createDynamicsCompressor(); c.threshold.value = -16; out = ctx.createGain(); out.gain.value = .9; out.connect(c); c.connect(ctx.destination);
    }
    if (ctx.state === "suspended") ctx.resume();
    const t = ctx.currentTime + .01;
    degs.forEach((k, i) => [[1, 1, 1.8], [2, .35, 1.1], [3.01, .12, .5]].forEach(([m, a, d]) => {
      const o = ctx.createOscillator(), g = ctx.createGain(), s = t + i * .022; o.frequency.value = hz(k, oct) * m;
      g.gain.setValueAtTime(.0001, s); g.gain.exponentialRampToValueAtTime(v * a, s + .008); g.gain.exponentialRampToValueAtTime(.0001, s + d);
      o.connect(g); g.connect(out); o.start(s); o.stop(s + d + .05);
    }));
  };
  const strike = (b, degs, oct, v) => { b.classList.remove("hit"); void b.offsetWidth; b.classList.add("hit"); play(degs, oct, v); };
  const key = (box, label, aria, fn, k) => { const b = make("button", label, { type: "button" }); b.setAttribute("aria-label", aria); if (k != null) b.style.setProperty("--k", k); b.addEventListener("click", () => fn(b)); box.append(b); };
  ["D", "E", "F", "G", "A", "B♭", "C", "D"].forEach((n, k) => key($(".so-keys"), n, `Play ${n.replace("♭", " flat")}${k === 7 ? ", an octave up" : ""}`, b => strike(b, [k], 2, .3), k));
  [["Dm9", [0, 2, 4, 8]], ["B♭maj7", [-2, 0, 2, 4]], ["Gm9", [-4, -2, 0, 3]], ["A7sus4", [-3, 0, 1, 3]]].forEach(([n, c]) => key($(".so-ch"), n, `Play the chord ${n.replace("♭", " flat ")}`, b => strike(b, c, 2, .16)));

  /* parallax. The intro sinks and shrinks under the rising sheet; pieces come up at their own speeds and are level by the time
     they are read (so nothing is ever out of place at rest); the lights behind the glass keep drifting, each at its own depth */
  if (!still) {
    const clip = $(".clip"), items = [], phone = matchMedia("(max-width:760px)");
    /* each piece is timed by its group (from), so a whole group is level once its first piece is in reading position */
    const add = (sel, from, y, x) => $$(sel).forEach((el, i) => items.push({ el, from: $(from), y, x, i }));
    add(".cl-set button", ".cl-set", i => phone.matches ? i * .07 : [.1, .34, .18, .42, .24, .5][i]); add(".cl-hex,.cl-base", ".cl-set", () => .5);
    add(".ty-set li", ".ty-set", () => 0, i => [.5, .38, .26, .16][i]);
    add(".sp-map", phone.matches ? ".sp-list" : ".sp-map", () => .3);
    add(".mo-curve", ".mo-box", () => .16); add(".mo-race", ".mo-box", () => .34); add(".pt-motion>.pt-note", ".mo-box", () => .4);
    add(".so-keys button", ".so-keys", i => .08 + i * .07); add(".so-row", ".so-keys", () => .58);
    const orbs = $$(".sf-field>b"), depth = [-90, 150, -190, 240]; let mid = 0, queued = false;
    const top = el => { let y = 0; for (; el; el = el.offsetParent) y += el.offsetTop; return y; };   /* layout only: a moved piece reads the same */
    const gauge = () => { items.forEach(o => { o.top = top(o.from); o.d = -1; }); mid = top(field) + field.offsetHeight / 2; move(); };
    const move = () => {
      queued = false; const H = innerHeight, y = scrollY, p = Math.min(1, y / H);
      clip.classList.toggle("under", p >= 1); clip.classList.toggle("sink", p > 0);
      clip.style.transform = p > 0 && p < 1 ? `translateY(${-p * 9}%) scale(${1 - p * .09})` : "";
      items.forEach(o => {
        const d = Math.min(H, Math.max(0, o.top - y - H * .42));
        if (d === o.d) return; o.d = d; o.el.style.translate = d ? `${(o.x ? d * o.x(o.i) : 0).toFixed(1)}px ${(d * o.y(o.i)).toFixed(1)}px` : "";
      });
      const u = (mid - y - H / 2) / H; if (Math.abs(u) < 1.2) orbs.forEach((b, i) => { b.style.translate = `0 ${(u * depth[i]).toFixed(1)}px`; });
    };
    addEventListener("scroll", () => { if (!queued) { queued = true; requestAnimationFrame(move); } }, { passive: true });
    new ResizeObserver(gauge).observe($(".parts")); addEventListener("resize", gauge);
  }
})();
