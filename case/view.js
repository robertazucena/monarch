/* The live prototype opens over the project page, in a slim bar of our own (the same window as robertazucena.com's case studies).
   Back steps through the prototype's pages, then closes; Close goes straight back to the project. */
(() => {
  "use strict";
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const icon = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  const view = (name, src, from) => {
    const box = document.createElement("dialog");
    box.className = "pv"; box.setAttribute("aria-label", name + ", live prototype");
    box.innerHTML = `<div class="pv-bar"><p>${name}</p><div class="pv-size" role="group" aria-label="Screen size"><button type="button" aria-pressed="true">Desktop</button><button type="button" aria-pressed="false">iPad</button><button type="button" aria-pressed="false">Mobile</button></div>
      <div class="pv-do"><button type="button" class="pv-again" aria-label="Start again" title="Start again">${icon("M20 12a8 8 0 1 1-2.6-5.9L20 8.5M20 4v4.5h-4.5")}</button><button type="button" class="pv-x" aria-label="Close" autofocus>${icon("M5 5l14 14M19 5L5 19")}<span>Close</span></button></div></div><div class="pv-stage"><p role="status">Opening the prototype…</p></div>`;
    const stage = box.querySelector(".pv-stage"), sizes = [...box.querySelectorAll(".pv-size button")];
    const fit = new ResizeObserver(() => stage.style.setProperty("--fit", Math.min(1, (stage.clientHeight - 136) / 768, (stage.clientWidth - 80) / 1024))); fit.observe(stage);   /* the whole iPad stays in view */
    let frame, step = 0, tip = 0, len, gone = false;   /* step: how many moves into the prototype we are; tip: the furthest one */
    const load = () => {
      frame?.remove(); step = 0; box.classList.remove("on"); frame = document.createElement("iframe"); frame.title = name + " prototype"; frame.src = src; const f = frame; let first = true;
      const ready = () => {
        box.classList.add("on");
        const w = f.contentWindow; if (w.pvOn) return; w.pvOn = true;   /* once for every page of the prototype */
        const h = w.history, push = h.pushState.bind(h), swap = h.replaceState.bind(h);
        /* a page with no number is new: a real step if history grew, or if we had gone back; otherwise the prototype only swapped its address */
        const mark = () => { if (h.state?.pv == null) { if (!first && (h.length !== len || step < tip)) tip = ++step; swap({ ...h.state, pv: step }, ""); } step = h.state.pv; len = h.length; first = false; };
        h.pushState = (st, ...a) => { push({ ...st, pv: tip = ++step }, ...a); len = h.length; }; h.replaceState = (st, ...a) => swap({ ...st, pv: step }, ...a);
        mark(); w.addEventListener("hashchange", mark); w.addEventListener("popstate", mark);
        w.addEventListener("beforeunload", e => { if (gone) e.stopImmediatePropagation(); }, true);   /* no "Leave site?" question on Close */
        /* Esc closes the prototype's own panel first */
        let own = false; const open = () => [...w.document.querySelectorAll("[role=dialog],dialog[open]")].some(d => d.getClientRects().length);
        w.addEventListener("keydown", e => { if (e.key === "Escape") own = open(); }, true);
        w.addEventListener("keydown", e => { if (e.key === "Escape" && !own) close(); });
      };
      /* show a page as soon as it can be read, not when its last picture is in */
      const look = () => { if (gone || f !== frame) return; try { const d = f.contentDocument; if (d.URL !== "about:blank" && d.readyState !== "loading" && !f.contentWindow.pvOn) ready(); } catch {} setTimeout(look, 120); };
      f.addEventListener("load", () => { try { ready(); } catch { box.classList.add("on"); } }); stage.append(f); look();   /* a link out of the prototype: the browser keeps us out, plain Close is left */
    };
    const slide = (keys, ms, easing) => box.animate({ transform: keys }, { duration: calm.matches ? 0 : ms, easing, fill: "both" }).finished.catch(() => {});
    const shut = back => {
      if (gone) return; gone = true; removeEventListener("popstate", left);
      slide(["none", "translateY(100%)"], 480, "cubic-bezier(.6,0,.2,1)").then(() => { fit.disconnect(); box.close(); if (back) history.go(-step - 1); setTimeout(() => box.remove(), 300); from.focus({ preventScroll: true }); });
    };
    const left = () => shut(false), close = () => shut(true);
    history.pushState({ pv: 1 }, ""); addEventListener("popstate", left);
    box.addEventListener("cancel", e => { e.preventDefault(); close(); });
    box.addEventListener("close", close);   /* a browser may close it by itself on a second Esc */
    box.querySelector(".pv-x").addEventListener("click", close);
    box.querySelector(".pv-again").addEventListener("click", () => { if (step) history.go(-step); setTimeout(() => gone || load(), step ? 120 : 0); });
    sizes.forEach((b, i) => b.addEventListener("click", () => { sizes.forEach(x => x.setAttribute("aria-pressed", x === b)); stage.className = "pv-stage" + ["", " ipad", " phone"][i]; }));
    document.body.append(box); box.showModal(); slide(["translateY(100%)", "none"], 520, "cubic-bezier(.32,.72,0,1)").then(() => gone || load());
  };
  document.addEventListener("click", e => {
    const a = e.target.closest("a[data-view]"); if (!a || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault(); view(a.dataset.view, a.getAttribute("href"), a);
  });
  /* phones: the button waits at the foot of the screen instead, until the next project comes up */
  addEventListener("DOMContentLoaded", () => {
    const a = document.querySelector(".name a[data-view]").cloneNode(true); a.className = "try-foot"; document.body.append(a);
    const pg = document.querySelector("#pg"); pg.addEventListener("scroll", () => a.classList.toggle("off", document.querySelector(".next").getBoundingClientRect().top < innerHeight - 60), { passive: true });
  });
})();
