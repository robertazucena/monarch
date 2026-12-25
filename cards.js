/* Monarch — the service pages' project displays. Every project gets its own small scene instead of a browser frame:
   the idea behind the project, moving. Markup here, looks and movement in cards.css. All movement is CSS and paused until
   a scene is on screen (.run, set below), so nothing plays, or costs anything, off screen. The resting styles are the finished
   picture: with reduced motion the animations are off and each scene is simply there. */
(() => {
  "use strict";
  const pic = (f, c = "") => `<img src="/work/x/${f}.webp" alt="" loading="lazy" decoding="async"${c ? ` class="${c}"` : ""}>`;
  const each = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");

  /* Halyard: the Logistics page's laptop (its frame: .lg-mb in studio.css) with the real site running on it. The page is one tall
     picture that scrolls; the quote's three states and the shipment bar's four lie over it in their true places. */
  const halyard = `<span class="lg-mb"><span class="lg-scr"><span class="hl-view">
      <span class="hl-page">${pic("hl-page")}${each(3, i => pic("hl-q" + i, "hl-q q" + i))}</span>${each(4, i => pic("hl-b" + i, "hl-b b" + i))}
      <svg class="hl-cur" viewBox="0 0 24 24"><path d="M5 3l14 8.2-6.2 1.3L9.5 18.5z"/></svg></span></span><i class="lg-mb-base"></i></span>`;

  /* Jollibee: its own hero (prototype/jollibee, .lh): a dish is served, the colour follows it, and "Langhap-sarap." condenses out of the steam */
  const say = i => `<b class="jb-say" style="--i:${i}">${[..."Langhap-sarap."].map((l, n) => `<span style="--n:${n}"${l === "-" ? ' class="dash"' : ""}>${l}</span>`).join("")}</b>`;
  const jollibee = `${each(3, i => `<i class="jb-bg" style="--i:${i}"></i>`)}<span class="jb-bar"><img src="/prototype/jollibee/media/logo.svg" alt=""></span>${each(3, say)}
    <span class="jb-steam">${each(4, i => pic("jb-steam" + i % 2))}</span>
    ${[["cj", "1-pc Chickenjoy"], ["spag", "Jolly Spaghetti"], ["palabok", "Palabok Fiesta"]].map(([f, n], i) => `<span class="jb-dish" style="--i:${i}">${pic("jb-" + f)}</span><span class="jb-name" style="--i:${i}">${n}</span>`).join("")}`;

  /* Pelorus: one message in, the quote comes down on the crane */
  const pelorus = `<img class="pl-ph" src="/work/lg-pelorus.webp" alt="" loading="lazy" decoding="async">
    <span class="pl-hoist"><span class="pl-quote"><em>Best fit</em><span>Sea LCL</span><b>S$ 486</b><span>Tuas → Jakarta</span><span>Lands 16 Dec</span></span></span>
    <span class="pl-ask"><span><u>6 pallets to Jakarta by the 18th</u></span><i><svg viewBox="0 0 16 16"><path d="M8 13V3M4 7l4-4 4 4"/></svg></i></span>`;

  /* The American Club: the founding year, with the club's photographs passing inside the numbers (as on its own site).
     The white sheet with black numbers is screened over the photographs, so only the numbers show them. */
  const club = `${["pool", "lanterns", "court", "laps"].map((f, i) => `<span class="ac-pic" style="--i:${i}">${pic("ac-" + f)}</span>`).join("")}<b class="ac-year">1948</b>${pic("ac-logo", "ac-logo")}`;

  /* Capture: the strip moves on, the viewfinder sees one picture properly, and takes it */
  const ROLL = [0, 1, 2, 3, 4, 5], strip = () => `<span class="ca-strip">${[4, 5, ...ROLL, 0, 1, 2].map(n => pic("ca-" + n)).join("")}</span>`;
  const capture = `<span class="ca-dim">${strip()}</span><span class="ca-find"><span class="ca-in">${strip()}</span><i class="ca-flash"></i><i class="ca-c a"></i><i class="ca-c b"></i><i class="ca-c c"></i><i class="ca-c d"></i></span>`;

  /* DFA: the passport opens and the stamps land */
  const dfa = `<span class="df-book"><span class="df-page"><small>Visas</small>
      <span class="df-st s1"><b>Manila</b>14 Nov 2026<em>Departed</em></span><span class="df-st s2"><b>Singapore</b>14 Nov 2026</span><span class="df-st s3"><b>Tokyo</b>02 Dec 2026<em>Landed</em></span><span class="df-st s4"><b>Dubai</b>19 Dec 2026</span></span>
    <span class="df-cover"><span class="df-front"><small>Pilipinas</small><svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="9"/><path d="${each(8, i => { const a = i * Math.PI / 4, p = r => (30 + Math.cos(a) * r).toFixed(1) + " " + (30 + Math.sin(a) * r).toFixed(1); return `M${p(13)}L${p(24)}`; })}"/></svg><b>Pasaporte</b><i></i></span></span><span class="df-left"></span></span>`;

  /* Howely: the parcel passes between the two pillars, one leg at a time */
  const howely = `<svg viewBox="0 0 48 48"><path class="hw-p a" d="M10 10h6.5v28H10z"/><path class="hw-p b" d="M31.5 10H38v28h-6.5z"/><rect class="hw-box" x="18.5" y="18.5" width="11" height="11" rx="1.5"/></svg>`;

  /* Courtly: the court (true proportions: the three-point line runs round the free-throw circle) draws itself, the shot drops, the hour is yours */
  const courtly = `<span class="ct-in"><svg class="ct-court" viewBox="0 0 500 500"><g><path pathLength="1" d="M20 20H480V480H20Z"/><path pathLength="1" d="M176 20V195H324V20"/><path pathLength="1" d="M195 195A55 55 0 0 0 305 195"/><path pathLength="1" d="M47.6 20V157A218 218 0 0 0 452.4 157V20"/><path pathLength="1" d="M190 480A60 60 0 0 1 310 480"/><path pathLength="1" d="M222 58H278"/></g><circle class="ct-ring" cx="250" cy="76" r="17"/><path class="ct-path" pathLength="1" d="M96 392Q120 130 250 76"/></svg>
    <span class="ct-ball"><svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="19"/><path d="M1 20H39M20 1V39M6.500 6.500Q18 20 6.500 33.500M33.500 6.500Q22 20 33.500 33.500"/></svg></span></span>
    <span class="ct-slot"><b>7:00 PM</b><em><u>Open</u><u>Booked</u></em></span>`;

  /* Sentron Ops: the console, one number lifted out, the jobs coming in */
  const sentron = `<span class="sn-win"><i></i><img src="/work/sentron-0.webp" alt="" loading="lazy" decoding="async"><span class="sn-scan"></span></span>
    <span class="sn-feed">${[["Alarm", "Chiller 2, high pressure", "a"], ["Crew sent", "On site in 24 min", "b"], ["Restored", "Report signed", "c"]].map(([t, s, c], i) => `<span class="${c}" style="--i:${i}"><i></i><b>${t}</b><small>${s}</small></span>`).join("")}</span>`;

  /* DOST: a lens over the lab */
  const dost = `${pic("do-lab", "do-base")}<span class="do-lens"><span class="do-in">${pic("do-lab")}</span></span><span class="do-rim"><svg class="do-ring" viewBox="0 0 100 100"><circle cx="50" cy="50" r="47" pathLength="120"/></svg></span>`;

  /* DepEd: the alphabet, in chalk */
  const a = x => `<path pathLength="1" d="M${x + 27} 14C${x + 20} 5 ${x + 3} 8 ${x + 4} 25C${x + 5} 42 ${x + 21} 42 ${x + 27} 30"/><path pathLength="1" d="M${x + 28} 9C${x + 27} 20 ${x + 26} 34 ${x + 34} 39"/>`;
  const B = { b: `<path pathLength="1" d="M5 -18C4 2 4 22 5 39"/><path pathLength="1" d="M5 20C12 6 31 8 30 25C29 42 11 43 5 33"/>`, k: `<path pathLength="1" d="M6 -18C5 2 5 22 6 40"/><path pathLength="1" d="M28 8C20 16 13 20 7 24C15 25 22 34 31 39"/>`, d: `<path pathLength="1" d="M27 14C20 5 3 8 4 25C5 42 21 42 27 30"/><path pathLength="1" d="M29 -18C28 4 27 32 34 39"/>` };
  const deped = `<svg class="de-chalk" viewBox="0 0 200 250"><g class="de-rule"><path d="M14 70H186M14 156H186"/></g>
      <g style="--r:0" transform="translate(22 30)">${a(0)}</g><g style="--r:1" transform="translate(112 30)">${B.b}${a(42)}</g><g style="--r:2" transform="translate(22 116)">${B.k}${a(38)}</g><g style="--r:3" transform="translate(112 116)">${B.d}${a(42)}</g>
      <path class="de-star" pathLength="1" d="M100 176l9 20 21 2-16 14 5 21-19-11-19 11 5-21-16-14 21-2z"/></svg>`;

  /* Steady: a day passes */
  const steady = `${["morning", "lunch", "dinner", "midnight"].map((t, i) => `<span class="sd-sky" style="--i:${i}">${pic("st-" + t)}</span>`).join("")}<span class="sd-arc"><i></i></span>
    <span class="sd-say">${["Good morning, Sarah.", "Time for a proper meal.", "The day slows down.", "Rested, mostly."].map((t, i) => `<b style="--i:${i}">${t}</b>`).join("")}</span>`;

  /* Helio Energy: the floating island from its home page, through one whole day: sunrise, noon on the panels, sunset, stars */
  const helio = `<span class="he-sky"></span><span class="he-sky k"></span><span class="he-sky n"></span><span class="he-orb"><i></i><u></u></span>
    <span class="he-isl"><span>${pic("he-island")}${pic("he-island", "dark")}${pic("he-lit", "lit")}</span></span>`;

  /* Cipher: an objective comes in, the decoder wheel turns until it locks onto the divisions it needs, and the decision waits for you */
  const at = (r, d) => [r * Math.cos(d * Math.PI / 180), r * Math.sin(d * Math.PI / 180)].map(n => n.toFixed(1)).join(" ");
  const arc = (i, c) => `<path class="${c}" d="M${at(262, 60 * i - 116)}A262 262 0 0 1 ${at(262, 60 * i - 64)}"/>`;
  const dial = (c, s) => `<svg class="${c}" viewBox="-330 -330 660 660">${s}</svg>`;
  const cipher = `<span class="cp-wheel">${dial("cp-ring", each(6, i => arc(i, "seg")) + each(72, i => `<path class="tick" d="M${at(224, i * 5 - 87.5)}L${at(242, i * 5 - 87.5)}"/>`) + each(6, i => { const [x, y] = at(300, 60 * i - 90).split(" "); return `<text class="num" x="${x}" y="${+y + 10}">0${i + 1}</text>`; }))}
      ${dial("cp-letters", [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"].map((l, i) => { const d = i * 360 / 26; return `<text transform="rotate(${d.toFixed(2)}) translate(0 -193)">${l}</text>`; }).join(""))}
      ${dial("cp-lit a", arc(1, "lit"))}${dial("cp-lit b", arc(2, "lit"))}${dial("cp-lit c", `<path class="link" d="M${at(214, -30)}Q110 0 ${at(214, 30)}"/>`)}
      ${dial("cp-core", `<path d="M${at(86, -40)}A86 86 0 1 0 ${at(86, 40)}"/><circle r="24"/><circle cx="132" r="7"/>`)}</span>
    <span class="cp-card ask"><small>Objective</small><b><u>Plan the Q1 product launch</u></b></span>
    <span class="cp-card yes"><small>Operations and Technology agree</small><b>Launch on 3 March?</b><em><u>Approve</u><u>Approved</u></em></span>`;

  /* Nowhere: pin the places in your week and the best home moves to sit between them. Order, scores and minutes are the prototype's own (core.js, the first sample buyer);
     the map is a sketch, with north at the top. */
  const PIN = [["Work", "M4 8h16v11H4zM9 8V5h6v3M4 13h16"], ["Parents", "M4 11l8-7 8 7M6 9.500V20h12V9.500M10 20v-5h4v5"], ["School", "M2 9l10-5 10 5-10 5zM6 11v5c0 1.500 3 3 6 3s6-1.500 6-3v-5"]];
  const HOUSE = PIN[1][1], icon = d => `<i><svg viewBox="0 0 24 24"><path d="${d}"/></svg></i>`;
  const way = (c, d) => `<path class="way ${c}" pathLength="1" d="${d}"/>`;
  const nowhere = `<svg class="nw-map" viewBox="0 0 500 312.5" preserveAspectRatio="xMidYMid slice">
      <path class="park" d="M196 -10H322L306 58Q258 82 206 52ZM20 128L82 118 94 176 34 190ZM420 262L510 236V322H404Z"/>
      <path class="sea" d="M-10 286Q70 262 142 292T330 292Q380 300 402 322H-10ZM452 -10H510V122Q470 108 474 66T452 -10Z"/>
      <path class="lane" d="M-10 60L196 30M-10 206L180 182 318 206 510 176M60 -10L96 290M182 -10L168 296M322 -10L300 130 318 206 352 322M214 138L230 290M300 130L510 108M366 124L384 284M96 104L206 96M168 236L430 236"/>
      <path class="road" d="M-10 150Q120 100 248 138T510 138M248 -10V138Q254 220 300 322M420 -10Q404 120 440 322"/>
    </svg>
    <span class="nw-week"><svg viewBox="0 0 500 312.5">
        ${way("a c0", "M128 214Q200 262 300 256")}
        ${way("b c0", "M400 172Q392 250 300 256")}${way("b c1", "M400 172Q420 116 392 62")}
        ${way("c c0", "M248 138Q300 180 300 256")}${way("c c1", "M248 138Q330 130 392 62")}${way("c c2", "M248 138Q170 138 112 84")}
      </svg>
      ${PIN.map(([t, d], i) => `<span class="nw-pin p${i}">${icon(d)}${t}</span>`).join("")}
      ${[24, 15, 15].map((m, i) => `<span class="nw-min m${i}">${m} min</span>`).join("")}
      <span class="nw-home">${icon(HOUSE)}<em>${[["Tiong Bahru", 98], ["Kallang", 98], ["Toa Payoh", 85]].map(([n, v], i) => `<u class="h${i}"><b>${n}</b>Fit ${v}</u>`).join("")}</em></span></span>`;

  /* id → [shape, scene, one line about it] */
  const SHOW = {
    halyard: ["wide", halyard, "Every shipment flies a flag, from the quote to the door."],
    howely: ["square", howely, "One parcel carries you from port to porch."],
    jollibee: ["tall", jollibee, "A menu you can almost smell, and an order in a few taps."],
    "american-club": ["wide", club, "A members’ club since 1948, with its life on the first screen."],
    pelorus: ["tall", pelorus, "Book freight in one message. It prices, books and tracks in the same thread."],
    courtly: ["square", courtly, "From “I want to play” to a booked court in a few taps."],
    capture: ["wide", capture, "A photography studio where the pictures do the talking."],
    sentron: ["square", sentron, "Live jobs, dispatch and signed reports in one console."],
    dfa: ["tall", dfa, "Passports, visas and help abroad, without the guesswork."],
    steady: ["wide", steady, "Your health in one calm view that follows the time of day."],
    dost: ["tall", dost, "Scholarships, grants and weather warnings in one place."],
    deped: ["square", deped, "Programs, orders and help for learners, parents and schools."],
    "helion-energy": ["wide", helio, "One day of sunlight, from the panel on the roof to the peso saved."],
    cipher: ["tall", cipher, "Six AI divisions at work, and every decision still waits for you."],
    nowhere: ["wide", nowhere, "Homes ranked by your week, not by their price."]
  };
  /* Each service page is a loose collage on 12 columns: the first column, how many columns, how far down (in steps of --u, cards.css)
     and how far the card drifts from the scroll. One table per service, in the order of BY in work.js. */
  const PLACE = [
    { "helion-energy": [1, 6, 0, 0.04], cipher: [8, 4, 6, -0.08], nowhere: [2, 5, 23, 0.07] },
    { halyard: [1, 6, 0, 0.04],
      howely: [9, 3, 6, -0.1],
      jollibee: [2, 4, 23, 0.09],
      "american-club": [7, 6, 26, -0.04],
      pelorus: [1, 3, 51, -0.07],
      courtly: [5, 3, 56, 0.11],
      capture: [1, 6, 76, 0.05],
      sentron: [9, 4, 48, -0.02],
      dfa: [9, 3, 72, -0.1],
      steady: [9, 4, 96, 0.02],
      dost: [1, 3, 100, -0.05],
      deped: [5, 3, 106, 0.11] },
    { cipher: [1, 4, 0, 0.04], halyard: [6, 6, 5, -0.07], pelorus: [9, 3, 27, 0.09], nowhere: [2, 6, 27, -0.04], steady: [6, 5, 50, 0.06], sentron: [1, 3, 51, -0.08], dost: [5, 3, 70, 0.08] },
    { capture: [1, 6, 0, 0.04], dost: [9, 3, 6, -0.1], nowhere: [1, 4, 24, 0.08], "helion-energy": [6, 6, 29, -0.04] },
    { cipher: [1, 4, 0, 0.04], "helion-energy": [6, 6, 6, -0.08], sentron: [2, 3, 28, 0.09], courtly: [7, 4, 30, -0.04] },
    { "american-club": [1, 6, 0, 0.04], jollibee: [9, 4, 5, -0.09], howely: [2, 3, 22, 0.09], capture: [6, 6, 32, -0.04], steady: [1, 4, 43, 0.06], nowhere: [7, 5, 55, -0.08] }
  ];
  const card = (id, d, k) => {
    const [shape, scene, line] = SHOW[id], [c, s, y, z] = PLACE[k][id];
    return `<article class="w-card x-card x-${shape}" id="c-${id}" data-z="${z}" style="--c:${c};--s:${s};--y:${y + 1}">
      <a href="/work/${id}/" data-open="${id}" aria-label="Open the ${d.name} project">
        <span class="x x-${id}" aria-hidden="true">${scene}</span>
        <span class="x-name">${d.name}<span class="w-view" aria-hidden="true">View <i>→</i></span></span><span class="x-line">${line}</span>
        <span class="x-tags">${d.field.split(" · ")[1]}</span>
      </a></article>`;
  };

  /* play a scene while it is on screen, once its card has faded in (preload.js marks that with .pc-on) */
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const live = new Map();   /* scroller: what stops the scenes watched in it (the work view is watched anew for every service) */
  /* the drift: each card runs a little ahead of the scroll or behind it, easing into place; it stops when nothing moves */
  const DRIFT = 2;   /* strength of the scroll parallax on every card; much above 2 and stacked cards start to touch */
  const drifting = (inner, scroll) => {
    const cards = [...inner.querySelectorAll(".x-card")].map(el => ({ el, b: el.firstElementChild, z: +el.dataset.z, at: null }));
    const wide = matchMedia("(min-width:1101px)");
    if (!cards.length || still) return { ask() {}, stop() {} };
    let raf = 0;
    const step = () => {
      raf = 0;
      if (!cards[0].el.isConnected || !scroll.clientHeight) return;
      const mid = scroll.clientHeight / 2; let more = false;
      const to = cards.map(c => { const r = c.el.getBoundingClientRect(); return wide.matches ? Math.max(-140, Math.min(140, (r.top + r.height / 2 - mid) * c.z * DRIFT)) : 0; });
      cards.forEach((c, i) => {
        if (c.at === null) c.at = to[i];
        const d = to[i] - c.at; c.at += Math.abs(d) < .1 ? d : d * .12; if (Math.abs(d) >= .1) more = true;
        c.b.style.translate = wide.matches ? `0 ${c.at.toFixed(2)}px` : "";
      });
      if (more) ask();
    };
    const ask = () => { if (!raf) raf = requestAnimationFrame(step); };
    scroll.addEventListener("scroll", ask, { passive: true }); addEventListener("resize", ask); ask();
    return { ask, stop() { cancelAnimationFrame(raf); scroll.removeEventListener("scroll", ask); removeEventListener("resize", ask); } };
  };
  const watch = (inner, scroll) => {
    if (live.has(scroll)) live.get(scroll)();
    const drift = drifting(inner, scroll);
    live.set(scroll, drift.stop);
    const all = [...inner.querySelectorAll(".x")];
    if (!all.length || still) return;
    const set = (x, on) => {
      clearTimeout(x._t);
      const c = x.closest(".pc");
      if (on && c && !c.classList.contains("pc-on")) { x._t = setTimeout(() => set(x, true), 120); return; }
      x.classList.toggle("run", on); if (on) drift.ask();
    };
    const io = new IntersectionObserver(es => es.forEach(e => set(e.target, e.isIntersecting && e.intersectionRatio > .2)), { root: scroll, threshold: [0, .25, .5] });
    all.forEach(x => io.observe(x));
    live.set(scroll, () => { drift.stop(); io.disconnect(); });
    /* the scene leans a little towards the pointer */
    if (matchMedia("(hover:hover)").matches) all.forEach(x => {
      x.addEventListener("pointermove", e => { const r = x.getBoundingClientRect(); x.style.setProperty("--mx", ((e.clientX - r.left) / r.width * 2 - 1).toFixed(3)); x.style.setProperty("--my", ((e.clientY - r.top) / r.height * 2 - 1).toFixed(3)); });
      x.addEventListener("pointerleave", () => { x.style.setProperty("--mx", 0); x.style.setProperty("--my", 0); });
    });
  };
  window.MLCards = { card, watch, counts: PLACE.map(p => Object.keys(p).length) };

  /* the Logistics page: its four cards are written in index.html (their own words, links and places); only the scene goes in here */
  const logistics = () => { const lg = document.querySelector(".lg-work"); if (!lg || lg.dataset.on) return; lg.dataset.on = 1; lg.querySelectorAll("[data-x]").forEach(x => { x.innerHTML = SHOW[x.dataset.x][1]; }); watch(lg, lg.closest(".studio")); };
  logistics(); document.addEventListener("ml:mount", logistics);
})();
