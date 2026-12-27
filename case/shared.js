/* What every project page shares: its opening, the next project waiting at the end, the slide into it, and the menu. */
(() => {
  "use strict";
  const ORDER = ["halyard", "howely", "jollibee", "american-club", "pelorus", "courtly", "capture", "sentron", "dfa", "steady", "dost", "deped", "helion-energy", "cipher", "nowhere"];
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches, root = document.documentElement;
  const link = id => `/work/${id}/`;
  /* the service a project belongs to first; case.js puts the one the visitor came from in its place */
  const HOME = { "helion-energy": "Strategy", cipher: "Strategy", nowhere: "Strategy" }, home = id => HOME[id] || "Experience";
  const cover = id => { const p = PAGES[id]; return `<figure class="cover c-hero c-photo"><img src="/case/img/${id}-hero.webp" alt="${p.alt || `${p.n}’s home page on a computer`}"${p.at ? ` style="object-position:${p.at[0]}% 50%"` : ""} decoding="sync"></figure>`; };
  const START = { cipher: "index.html#control", sentron: "index.html?theme=light#overview" };   /* where work.js starts them */
  const live = id => `<a class="try" href="/prototype/${id}/${START[id] || "index.html"}" data-view="${PAGES[id].n}" target="_blank" rel="noopener">View live prototype</a>`;
  const opening = id => `<header class="top name"><a class="p-back" href="/services/${home(id).toLowerCase()}/"><span aria-hidden="true">←</span> <b>${home(id)}</b></a><h1>${PAGES[id].n}</h1><div class="name-row"><p>${PAGES[id].h}</p>${live(id)}</div></header>${cover(id)}`;
  const next = id => { const n = ORDER[(ORDER.indexOf(id) + 1) % ORDER.length]; return `<a class="next" href="${link(n)}" data-next="${n}"><p class="nl">Next case study</p><h2>${PAGES[n].n} <i aria-hidden="true">→</i></h2>${cover(n)}</a>`; };

  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], top = e => e.getBoundingClientRect().top;

  /* clicked on the picture, the title may be off screen: glide to it first */
  const reach = (pg, a) => new Promise(go => {
    const y = top(a) - top(pg);
    if (y >= 60 && top($("h2", a)) < innerHeight * .7) return go();
    const to = Math.max(0, Math.min(pg.scrollTop + y - innerHeight * .25, pg.scrollHeight - pg.clientHeight)), t0 = performance.now();
    pg.scrollTo({ top: to, behavior: "smooth" });
    (function wait() { if (Math.abs(pg.scrollTop - to) < 2) return setTimeout(go, 80); if (performance.now() - t0 > 1200) { pg.scrollTo({ top: to, behavior: "instant" }); return go(); } requestAnimationFrame(wait); })();
  });
  /* the next opening, right where it stands: title and picture slide up and become the page */
  let flying = false;
  const fly = async a => {
    if (flying) return; flying = true;
    const pg = $("#pg"), hold = e => e.preventDefault(); ["wheel", "touchmove"].forEach(t => addEventListener(t, hold, { passive: false }));
    /* the project being left goes at the click, so only the next one is on screen while it slides */
    [...a.parentElement.children].forEach(x => x === a || x.animate({ opacity: [getComputedStyle(x).opacity, 0] }, { duration: 260, easing: "ease-out", fill: "both" }));
    await reach(pg, a);
    const ease = { duration: 820, easing: "cubic-bezier(.65,0,.15,1)", fill: "both" };
    const fr = document.createElement("div"); $(".try-foot").classList.add("off"); fr.className = "nx-fly"; fr.inert = true; fr.innerHTML = `<div class="nx-in"><div class="wrap">${opening(a.dataset.next)}</div></div>`;
    document.body.append(fr);
    const box = fr.firstElementChild, start = top(a) - top(fr), moves = [["h1", "h2"], [".c-hero", ".c-hero"]].map(([to, from]) => [$(to, box), top($(from, a)) - top(a) - (top($(to, box)) - top(box))]);
    ["h2 i", ".nl"].forEach(s => { const was = $(s, a), r = was.getBoundingClientRect(), c = document.createElement("span"), f = getComputedStyle(was); c.textContent = was.textContent; c.style.cssText = `position:absolute;white-space:nowrap;font:${f.font};letter-spacing:${f.letterSpacing};color:${f.color};left:${r.left - fr.getBoundingClientRect().left}px;top:${r.top - top(a)}px`; box.append(c); c.animate({ opacity: [1, 0] }, { duration: 220, fill: "both" }); });
    [".p-back", ".name p", ".try"].forEach(s => $(s, box).animate({ opacity: [0, 1] }, { duration: 420, delay: 640, fill: "both" }));
    moves.forEach(([e, y]) => e.animate({ transform: [`translateY(${y}px)`, "none"] }, ease));
    const slide = box.animate({ transform: [`translateY(${start}px)`, "none"] }, ease);
    setTimeout(() => { const b = $(".p-bar"); b.classList.remove("away"); b.classList.add("at-top"); }, 420);
    await slide.finished; await new Promise(r => setTimeout(r, 340));
    location.href = a.href;
  };
  document.addEventListener("click", e => {
    const a = e.target.closest("a.next");
    if (!a || still || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault(); fly(a);
  });
  /* leaving for the rest of the site, which is another document: a service comes back the quick way (fade out here, fade in there: ml-soft,
     index.html), everything else goes under the site's panel, which rises here and is still up when the next page arrives */
  const pre = $("#pre"); let going = false;
  const leave = (a, on) => {
    going = true;
    if (still) { on(); return; }
    if (/^\/services\//.test(a.pathname)) { try { sessionStorage.setItem("ml-soft", Date.now()); } catch {} root.classList.add("pg-out"); setTimeout(on, 280); return; }
    pre.firstElementChild.innerHTML = PreRest;
    pre.className = "pre snap from-below done"; void pre.offsetWidth;
    pre.classList.remove("snap"); pre.classList.add("leave");
    requestAnimationFrame(() => pre.classList.remove("from-below", "done"));
    setTimeout(on, 760);
  };
  document.addEventListener("click", e => {
    const a = e.target.closest("a[href]");
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target || a.matches(".next,[data-view]") || a.origin !== location.origin || (a.pathname === location.pathname && a.hash)) return;
    e.preventDefault(); if (going || flying) return;
    leave(a, () => { if ("step" in a.dataset && history.length > 1) history.back(); else location.href = a.href; });
  });
  /* the project being left, however it is left: a service opens at its block (place, preload.js) */
  addEventListener("pagehide", () => { try { sessionStorage.setItem("ml-last", JSON.stringify({ id: location.pathname.split("/")[2], t: Date.now() })); } catch {} });
  /* kept by the browser for Back: put away as it leaves, so it returns as a plain page */
  addEventListener("pagehide", () => { if (going) { going = false; pre.className = "pre snap done gone"; root.classList.remove("pg-out"); } });
  addEventListener("pageshow", e => { if (e.persisted && flying) location.reload(); });   /* Back: not the page as the slide left it */

  /* the site's menu, as in preload.js */
  const b = $(".menu"), menu = $("#menu"), set = up => {
    if (up === root.classList.contains("menu-open")) return;
    root.classList.toggle("menu-open", up); b.setAttribute("aria-expanded", up); b.setAttribute("aria-label", up ? "Close the menu" : "Open the menu"); $("#pg").inert = up;
    if (up && !still) [...menu.children].forEach((el, n) => el.animate([{ opacity: 0, translate: "0 24px" }, {}], { duration: 600, delay: 120 + n * 70, easing: "cubic-bezier(.22,.7,.25,1)", fill: "backwards" }));
  };
  b.addEventListener("click", () => set(!root.classList.contains("menu-open")));
  addEventListener("keydown", e => { if (e.key === "Escape" && root.classList.contains("menu-open")) { set(false); b.focus(); } });
  /* the services dropdown, as in work.js, with links: the six with their colours (the 2nd and 4th of MLMesh, preload.js) and how many projects each has */
  const wm = $(".work-menu"), wb = $(".work-menu-btn", wm), drop = $(".work-drop", wm), rows = () => [...drop.querySelectorAll("a")];
  drop.innerHTML = "<small>Services</small>" + [["Strategy", "#0c9aa6", "#1fae9a"], ["Experience", "#ff6a3d", "#ff4f9e"], ["Intelligence", "#f045b4", "#a84dff"], ["Knowledge", "#b98a12", "#14a86f"], ["Automation", "#ff6f4a", "#e8508c"], ["Creative", "#ff5f8f", "#6f5bff"]]
    .map(([s, a, z], k) => `<a role="menuitem" href="/services/${s.toLowerCase()}/" style="--n:${k};--sw:linear-gradient(135deg,${a},${z})"><i aria-hidden="true"></i><span>${s}</span><em>${String(MLCards.counts[k]).padStart(2, "0")}</em></a>`).join("");
  const wmSet = on => { wm.classList.toggle("open", on); wb.setAttribute("aria-expanded", on); if (on) setTimeout(() => rows()[0].focus({ preventScroll: true }), 60); };
  wb.addEventListener("click", () => wmSet(!wm.classList.contains("open")));
  document.addEventListener("pointerdown", e => { if (!wm.contains(e.target)) wmSet(false); });
  wm.addEventListener("keydown", e => {
    if (!wm.classList.contains("open")) return;
    if (e.key === "Escape") { e.stopPropagation(); wmSet(false); wb.focus(); }
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { const all = rows(), i = all.indexOf(document.activeElement); e.preventDefault(); all[(i + (e.key === "ArrowDown" ? 1 : all.length - 1)) % all.length].focus(); }
  });
  window.Project = { opening, next, link };
})();
