/* Monarch — the design system under the intro clip: one empty page, built in six steps. Everything here is the site's own: the meshes and chords of
   preload.js and sound.js, the measures and curve of styles.css. */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const bd = $(".bd"), steps = $$(".pt"), pg = $(".pg"), phone = matchMedia("(max-width:760px)");
  const clamp = (a, v, b) => Math.max(a, Math.min(v, b)), mix = (a, b, t) => a + (b - a) * t;
  const topOf = el => { let y = 0; for (; el; el = el.offsetParent) y += el.offsetTop; return y; };   /* layout only: a moved piece reads the same */
  const make = (tag, html, props = {}) => { const e = document.createElement(tag); e.innerHTML = html; Object.assign(e, props); return e; };
  const press = (all, b) => all.forEach(x => x.setAttribute("aria-pressed", x === b));

  /* jump to a part. Buttons, not # links: inside the site this page is framed, and a # would add a step to the Back button */
  const jump = id => {
    const to = document.getElementById(id), h = $("h2,h3", to);
    const y = !to.classList.contains("pt") ? topOf(to) : phone.matches ? topOf(to) - innerHeight * .48 : topOf(to) + (to.offsetHeight - innerHeight) / 2;
    scrollTo({ top: y, behavior: still ? "auto" : "smooth" });
    if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
  };
  $$("[data-go]").forEach(b => b.addEventListener("click", () => jump(b.dataset.go)));
  addEventListener("message", e => { if (e.source === window.parent && e.data && e.data.ml === "go" && steps.some(s => s.id === e.data.part)) jump(e.data.part); });

  /* in the site, on screens with room for it, the six names stand in the site's own bar (preload.js) and the floating menu stays away */
  const inBar = () => { try { return window.parent !== window && window.parent.innerWidth > 820; } catch (e) { return false; } }; let told = "";
  /* the chapter menu (gone before the hero is back in view) marks the step being read, and the page gains that step's part */
  const nav = $(".pt-nav"), pill = $(".pt-pill"), tabsN = $$("button", nav); let was = -1, full = false;
  const track = () => {
    const past = scrollY > innerHeight * .5, bar = inBar();
    nav.classList.toggle("on", past && !bar); document.documentElement.classList.toggle("barred", bar);
    /* the first part waits a little, so the page is seen empty */
    const ph = phone.matches; let n = 0;
    steps.forEach((s, i) => { if ($("h3", s).getBoundingClientRect().top < innerHeight * (ph ? (i ? .8 : .58) : i ? .64 : .42)) n = i + 1; });
    const k = full ? -1 : n - 1;
    if (+pg.dataset.s !== n) { pg.dataset.s = n; pg.dispatchEvent(new CustomEvent("step", { detail: n })); }
    const now = `${past} ${bar} ${k}`; if (now !== told) { told = now; if (window.parent !== window) window.parent.postMessage({ ml: "parts", past, on: past && bar, k }, "*"); }
    if (k === was) return; was = k;
    tabsN.forEach((b, i) => i === k ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current"));
    pill.classList.toggle("on", k >= 0); place();
  };
  const place = () => { const b = tabsN[was]; if (b) { pill.style.setProperty("--px", b.offsetLeft + "px"); pill.style.setProperty("--pw", b.offsetWidth + "px"); } };
  addEventListener("resize", place);
  if (document.fonts) document.fonts.ready.then(place);

  /* Start a brief: framed in the site, press the bar's own button, so the page change and its sound are the same */
  $(".pg-b a").addEventListener("click", e => {
    if (window.parent === window || e.metaKey || e.ctrlKey || e.shiftKey) return;
    try { const a = window.parent.document.querySelector('.bar .btn[href="/contact/"]'); if (a) { e.preventDefault(); a.click(); } } catch (x) {}
  });

  /* the meshes move only while their part is on screen */
  const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle("live", e.isIntersecting)));
  [...steps, $(".bd-stage")].forEach(p => io.observe(p));

  /* ---------- colour ---------- */
  const NAMES = ["Strategy", "Experience", "Intelligence", "Knowledge", "Automation", "Creative"];
  const MESH = [["#1f4fd8", "#0c9aa6", "#7a5cf5", "#1fae9a", "#2f7bff"], ["#e0368f", "#ff6a3d", "#7a45ff", "#ff4f9e", "#3f5bff"], ["#7a3df0", "#f045b4", "#3f63ff", "#a84dff", "#ff5fa8"],
    ["#0a8f80", "#b98a12", "#0a7fb0", "#14a86f", "#3f6fe0"], ["#c93a6a", "#ff6f4a", "#7d55f0", "#e8508c", "#f08a2c"], ["#c53ad8", "#ff5f8f", "#f58a1f", "#6f5bff", "#ff4fc0"]];
  const set = $(".cl-set"), hexes = $(".cl-hex"), layers = $$(".pg-m");
  const cols = NAMES.map((n, k) => {
    const b = make("button", `<i class="mesh" aria-hidden="true"></i><span>${n}</span>`, { type: "button" });
    MESH[k].forEach((c, i) => b.style.setProperty("--m" + i, c));
    b.addEventListener("click", () => pick(k)); set.append(b); return b;
  });
  const pick = k => {
    press(cols, cols[k]);
    layers.reverse(); MESH[k].forEach((c, i) => layers[0].style.setProperty("--m" + i, c)); layers[0].classList.add("on"); layers[1].classList.remove("on");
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

  /* ---------- the page: as large as the visitor's real window (the same sums as :root in styles.css), drawn small beside the steps.
     After the last step it grows until it sits exactly on the real page, its bar under the site's bar ---------- */
  const tabs = $$("[data-sp]"), input = $(".ty-in input"), head = $(".pg-h"), specs = $$(".ty-sp dd"); let G = null, queued = false, k0 = 1, away = 1;
  const gauge = () => {
    let W = innerWidth, H = innerHeight, ox = 0, oy = 0;
    try { const f = window.frameElement; if (f) { const r = f.getBoundingClientRect(); W = window.top.innerWidth; H = window.top.innerHeight; ox = r.left; oy = r.top; } } catch (e) {}
    const small = W <= 900, m = small ? { frame: 8, bar: 76, edge: clamp(20, W * .044, 64), radius: 20 } : { frame: clamp(10, W * .016, 24), bar: 108, edge: clamp(56, W * .06, 96), radius: clamp(22, W * .024, 36) };
    const vw = innerWidth, vh = innerHeight, ph = phone.matches, e = parseFloat(getComputedStyle($(".parts")).paddingLeft);
    let k, x, y, h = H;
    if (ph) { k = Math.min(.66, (vw - 2 * e) / W); h = Math.min(H, vh * .42 / k); x = (vw - W * k) / 2; y = 14; }
    else { const left = e + steps[0].offsetWidth + clamp(32, vw * .045, 72), w = vw - left - Math.min(e, 48), room = vh - (inBar() ? 64 : 118); k = Math.min(w / W, room / H); x = left + (w - W * k) / 2; y = (inBar() ? 32 : 24) + (room - H * k) / 2; }
    const last = $(".pt-c", steps[5]), end = topOf(bd) + bd.offsetHeight - vh;
    G = { W, H, h, k, x, y, ox, oy, from: topOf(last) + last.offsetHeight - vh * .6, to: end - vh * .15 };
    [["W", W], ["f", m.frame], ["b", m.bar], ["e", m.edge], ["r", m.radius]].forEach(([v, n]) => pg.style.setProperty("--" + v, n + "px"));
    tabs.forEach(b => { $("output", b).textContent = Math.round(m[b.dataset.sp]) + " px"; });
    /* the headline: as big as its place allows, smaller only if the words need it */
    let s = small ? clamp(34, W * .115, 60) : Math.min(W * .075, H * .132, 124); const most = ph ? s * 2.2 : H * .4;
    do { pg.style.setProperty("--hs", s + "px"); s *= .94; } while (head.offsetHeight > most && s > 22);
    [head, $(".pg-p p")].forEach((el, i) => {
      const cs = getComputedStyle(el), px = parseFloat(cs.fontSize), ls = parseFloat(cs.letterSpacing) || 0;
      specs[i].textContent = `${cs.fontFamily.split(",")[0].replace(/["']/g, "")} ${cs.fontWeight}, ${Math.round(px)} px` + (ls ? `, ${(ls / px).toFixed(2).replace("-", "−")} em` : "");
    });
    /* phones: the colour starts right under the words, and makes room for the paragraph once the page is full size */
    const low = head.offsetTop + head.offsetHeight + $(".pg-copy").offsetTop + 20 + 44 + 22; G.low = [low, low + $(".pg-p p").scrollHeight + 16];
    move(); track(); put(px, py);
  };
  const clip = $(".clip"), list = $(".bd-steps"), go = $(".pg-b");
  const move = () => {
    queued = false; const y = scrollY, p = Math.min(1, y / innerHeight);
    if (!still) {   /* the intro sinks and shrinks under the rising sheet */
      clip.classList.toggle("under", p >= 1); clip.classList.toggle("sink", p > 0);
      clip.style.transform = p > 0 && p < 1 ? `translateY(${-p * 9}%) scale(${1 - p * .09})` : "";
    }
    let g = clamp(0, (y - G.from) / (G.to - G.from), 1); g = still ? +(g > .5) : g * g * (3 - 2 * g);
    k0 = mix(G.k, 1, g);
    pg.style.transform = `translate(${mix(G.x, -G.ox, g).toFixed(2)}px,${mix(G.y, -G.oy, g).toFixed(2)}px) scale(${k0.toFixed(4)})`;
    pg.style.setProperty("--PH", mix(G.h, G.H, g).toFixed(1) + "px"); pg.style.borderRadius = mix(12 / G.k, 0, g) + "px";
    list.style.opacity = g > .04 ? 0 : ""; list.style.pointerEvents = g > .04 ? "none" : "";
    away = 1 - g; show(); full = g > .5; pg.classList.toggle("full", full); pg.style.setProperty("--mt", G.low[+full] + "px"); go.inert = g < .98;
  };
  addEventListener("scroll", () => { if (!queued) { queued = true; requestAnimationFrame(() => { move(); track(); }); } }, { passive: true });

  /* ---------- type: the visitor's own headline ---------- */
  const words = () => { head.replaceChildren(...(input.value.trim() || input.defaultValue).split(/\s+/).flatMap((w, i) => { const s = make("span", "<i></i>"); s.firstChild.textContent = w; s.firstChild.style.setProperty("--i", i); return [s, " "]; })); };
  input.addEventListener("input", () => { words(); gauge(); });

  /* ---------- space: each measure shown on the page; pressed again, it goes ---------- */
  tabs.forEach(b => b.addEventListener("click", () => { const off = pg.dataset.on === b.dataset.sp; press(tabs, off ? null : b); pg.dataset.on = off ? "" : b.dataset.sp; }));

  /* ---------- surface: the pane is dragged (or moved with the arrows) and stays on the page ---------- */
  const pane = $(".sf-pane"); let px = 0, py = 0, held = null;
  const show = () => { pane.style.setProperty("--x", px * away + "px"); pane.style.setProperty("--y", py * away + "px"); };   /* goes home as the page grows, so it never covers the finished words */
  const put = (x, y) => {
    const l = pane.offsetLeft, t = pane.offsetTop, f = 24;
    px = clamp(f - l, x, pg.offsetWidth - pane.offsetWidth - f - l); py = clamp(f - t, y, pg.offsetHeight - pane.offsetHeight - f - t);
    show();
  };
  pane.addEventListener("pointerdown", e => { held = [e.clientX / k0 - px, e.clientY / k0 - py]; pane.setPointerCapture(e.pointerId); pane.classList.add("held"); });
  pane.addEventListener("pointermove", e => { if (held) put(e.clientX / k0 - held[0], e.clientY / k0 - held[1]); });
  ["pointerup", "pointercancel"].forEach(t => pane.addEventListener(t, () => { held = null; pane.classList.remove("held"); }));
  pane.addEventListener("keydown", e => { const d = { ArrowLeft: [-32, 0], ArrowRight: [32, 0], ArrowUp: [0, -32], ArrowDown: [0, 32] }[e.key]; if (d) { e.preventDefault(); put(px + d[0], py + d[1]); } });

  /* ---------- motion: the whole page arrives again, on the house curve or at an even speed ---------- */
  const at = (t, a, b) => 3 * (1 - t) * (1 - t) * t * a + 3 * (1 - t) * t * t * b + t * t * t;
  const house = x => { let lo = 0, hi = 1, t = x; for (let i = 0; i < 24; i++) { t = (lo + hi) / 2; if (at(t, .2, .2) < x) lo = t; else hi = t; } return at(t, .7, 1); };
  const segS = $$(".seg-s button"), segE = $$(".seg-e button"), dot = $(".d-cv"); let secs = 1, ours = true, raf = 0;
  const curve = () => { $(".cv2").classList.toggle("use", ours); $(".ln").classList.toggle("use", !ours); };
  const run = () => {
    curve(); if (still) return; cancelAnimationFrame(raf);
    const ease = ours ? "cubic-bezier(.2,.7,.2,1)" : "linear", D = secs * 1000;
    [[".pg-bar", 0, -70], [".pg-h", 0, 130], [".pg-p", 0, 130], [".pg-b", 0, 130], [".pg-m.on", 320, 0], [".sf-pane", 0, 220]].forEach(([s, x, y], i) => {
      const el = $(s, pg); el.getAnimations().forEach(a => { if (a.id === "run") a.cancel(); });
      el.animate([{ transform: `translate(${x}px,${y}px)`, opacity: 0 }, { opacity: 1, offset: .5 }, { transform: "none", opacity: 1 }], { id: "run", duration: D, delay: i * D * .09, easing: ease, fill: "backwards" });
    });
    const t0 = performance.now(), f = n => { const u = clamp(0, (n - t0) / D, 1); dot.setAttribute("cx", u * 300); dot.setAttribute("cy", 200 - (ours ? house(u) : u) * 200); if (u < 1) raf = requestAnimationFrame(f); };
    raf = requestAnimationFrame(f);
  };
  $(".mo-run").addEventListener("click", run); curve();
  segS.forEach(b => b.addEventListener("click", () => { press(segS, b); secs = +b.dataset.s; run(); }));
  segE.forEach(b => b.addEventListener("click", () => { press(segE, b); ours = b.dataset.e === "1"; run(); }));

  /* ---------- sound: the scale and chords of sound.js, played on a glass tone. It obeys the site's sound switch ---------- */
  const SC = [1, 9 / 8, 6 / 5, 4 / 3, 3 / 2, 8 / 5, 9 / 5], hz = (k, oct) => 73.42 * SC[((k % 7) + 7) % 7] * Math.pow(2, oct + Math.floor(k / 7));
  let ctx = null, out = null; const say = $(".so-say"), eq = $(".pg-eq"), all = $(".so-all"); let bars = [], timer = 0;
  for (let i = 0; i < 8; i++) { const b = make("i", ""); b.style.setProperty("--v0", .26 + i * .055); eq.append(b); } bars = [...eq.children];
  const play = (degs, oct, v) => {
    let on = true; try { on = localStorage.getItem("ml-sound") !== "off"; } catch (e) {}
    say.replaceChildren();
    if (!on) {   /* the bar's switch is away down here, so the note carries it */
      const b = make("button", "Turn sound on", { type: "button" }); say.append("Sound is off. ", b);
      b.addEventListener("click", () => { let d = document; try { d = window.parent.document; } catch (e) {} const s = d.querySelector(".sound,.snd"); if (s) s.click(); say.replaceChildren(); play(degs, oct, v); });
    }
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
  const lift = degs => degs.forEach(d => { const b = bars[d > 7 ? d - 7 : (d + 7) % 7]; b.classList.add("up"); setTimeout(() => b.classList.remove("up"), 110); });
  const strike = (b, degs, oct, v) => { b.classList.remove("hit"); void b.offsetWidth; b.classList.add("hit"); lift(degs); play(degs, oct, v); };
  const key = (box, label, aria, fn, k) => { const b = make("button", label, { type: "button" }); b.setAttribute("aria-label", aria); if (k != null) b.style.setProperty("--k", k); b.addEventListener("click", () => fn(b)); box.append(b); };
  ["D", "E", "F", "G", "A", "B♭", "C", "D"].forEach((n, k) => key($(".so-keys"), n, `Play ${n.replace("♭", " flat")}${k === 7 ? ", an octave up" : ""}`, b => strike(b, [k], 2, .3), k));
  const CH = [["Dm9", [0, 2, 4, 8]], ["B♭maj7", [-2, 0, 2, 4]], ["Gm9", [-4, -2, 0, 3]], ["A7sus4", [-3, 0, 1, 3]]];
  CH.forEach(([n, c]) => key($(".so-ch"), n, `Play the chord ${n.replace("♭", " flat ")}`, b => strike(b, c, 2, .16)));
  /* the four chords in order, one bar each at 104 beats a minute, a note of the chord on every beat */
  const halt = () => { clearTimeout(timer); timer = 0; all.textContent = "Play the four chords"; };
  const beat = n => {
    if (n === 16) return halt();
    const c = CH[n >> 2][1]; n % 4 ? (lift([c[n % 4]]), play([c[n % 4]], 3, .16)) : strike($$(".so-ch button")[n >> 2], c, 2, .16);
    timer = setTimeout(beat, 60000 / 104, n + 1);
  };
  all.addEventListener("click", () => { if (timer) return halt(); all.textContent = "Stop"; beat(0); });
  document.addEventListener("visibilitychange", () => { if (document.hidden) halt(); });
  addEventListener("message", e => { if (e.source === window.parent && /stop/.test(typeof e.data === "string" ? e.data : JSON.stringify(e.data || ""))) halt(); });

  pg.addEventListener("step", e => { if (e.detail === 5) run(); if (e.detail < 6) halt(); });
  words(); gauge(); if (document.fonts) document.fonts.ready.then(gauge);
  new ResizeObserver(gauge).observe($(".parts")); addEventListener("resize", gauge);
})();
