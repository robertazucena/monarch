(() => {
  "use strict";
  const C = window.Courtly, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const buzz = (n = 6) => { try { navigator.vibrate && navigator.vibrate(n); } catch { /* not supported */ } };
  const page = document.body.dataset.page, q = new URLSearchParams(location.search);

  /* ---- arriving and leaving ---- */
  const pre = $("#preloader"), app = $(".app");
  let seen = false, opened;
  try { seen = sessionStorage.getItem("courtly:seen") === "1"; sessionStorage.setItem("courtly:seen", "1"); } catch { /* private mode */ }
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, arrived = new Promise(ok => { opened = ok; });
  /* the first visit plays the whole rally (2 s in styles.css) and the logo then moves into its place in the header; later pages only play the last shot */
  const reveal = () => {
    app && app.classList.add("page-loaded"); opened(); if (!pre) return;
    const art = $(".shot-logo", pre), home = $$(".brand .logo").find(x => x.getClientRects().length), to = home && home.getBoundingClientRect(), from = art.getBoundingClientRect();
    pre.style.pointerEvents = "none";
    if (seen || calm || !to || to.bottom < 0 || !art.animate) { pre.classList.add("fade"); setTimeout(() => pre.remove(), 260); return; }
    document.body.classList.add("logo-moving"); pre.classList.add("hide");
    const end = () => { document.body.classList.remove("logo-moving"); pre.remove(); };
    art.animate([{ transform: "none" }, { transform: `translate(${to.left - from.left}px,${to.top - from.top}px) scale(${to.width / from.width})` }], { duration: 620, easing: "cubic-bezier(.7,0,.2,1)", fill: "forwards" }).finished.then(end, end);
  };
  /* wait for the ball itself, not for a clock: on a slow start the shot begins late */
  const shot = pre && !calm && $(".fx", pre).getAnimations ? $(".fx", pre).getAnimations()[0] : null, nap = ms => new Promise(ok => setTimeout(ok, ms));
  Promise.race([shot ? shot.finished.then(() => nap(seen ? 90 : 0), () => {}) : nap(calm ? 300 : 0), nap(3500)]).then(reveal);
  const go = href => { document.body.classList.add("page-leaving"); setTimeout(() => { location.href = href; }, 220); };
  document.addEventListener("click", e => {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest("a[href]"), h = a && a.getAttribute("href");
    if (!a || a.target === "_blank" || a.hasAttribute("download") || !/^[\w-]+\.html([?#]|$)/.test(h)) return;
    e.preventDefault(); go(h);
  });
  addEventListener("pageshow", e => {
    if (!e.persisted) return;
    /* coming back with the Back button: bookings may have changed */
    location.reload();
  });

  /* ---- phone menu ---- */
  const side = $(".sidebar"), over = $(".sidebar-overlay"), burger = $("#menu-toggle");
  const menu = open => {
    [side, over, burger].forEach(x => x && x.classList.toggle("open", open));
    burger && burger.setAttribute("aria-expanded", open); document.body.style.overflow = open ? "hidden" : "";
  };
  burger && burger.addEventListener("click", () => menu(!side.classList.contains("open")));
  over && over.addEventListener("click", () => menu(false));
  document.addEventListener("keydown", e => { if (e.key === "Escape" && side && side.classList.contains("open")) menu(false); });

  /* ---- short message at the bottom, with one action ---- */
  let toastTimer;
  const toast = (text, label, act) => {
    let t = $("#toast");
    if (!t) { t = document.createElement("div"); t.id = "toast"; t.className = "save-toast live"; t.setAttribute("role", "status"); document.body.append(t); }
    t.replaceChildren(Object.assign(document.createElement("span"), { textContent: text }));
    if (label) { const b = Object.assign(document.createElement("button"), { textContent: label, type: "button" }); b.onclick = () => { t.classList.remove("show"); act(); }; t.append(b); }
    requestAnimationFrame(() => t.classList.add("show"));
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove("show"), label ? 7000 : 3200);
  };

  /* ---- shared pieces ---- */
  const sportOf = (c, s) => c.sports.includes(s) ? s : c.sports[0];
  const many = (n, one, more = one + "s") => n + " " + (n === 1 ? one : more);
  const line = b => C.dayName(C.parse(b.date)) + ", " + C.range(b);
  const first = id => C.person(id).name.split(" ")[0];
  const face = id => `<img src="photos/face-${id}.webp" alt="${first(id)}" width="160" height="160">`;
  const faces = (ids, extra = 0) => `<span class="faces">${ids.slice(0, 5).map(face).join("")}${extra > 0 ? `<i>+${extra}</i>` : ""}</span>`;
  const esc = s => String(s).replace(/[&<>"]/g, x => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[x]);
  const switchHtml = (on, name, attr) => `<button type="button" class="toggle-switch${on ? " on" : ""}" role="switch" aria-checked="${on}" aria-label="${name}" ${attr}></button>`;
  const title = g => (g.level === "All levels" ? "Friendly" : g.level) + " " + C.SPORTS[g.sport].toLowerCase();
  const mini = (b, cls) => {
    const c = C.find(b.court), p = b.friends && C.people(b), who = p ? [...p.coming, ...p.came] : b.who;
    return `<a class="${cls}" href="bookings.html"><span class="booking-icon-wrap icon-wrap">${C.ICON[b.sport]}</span><span class="booking-details"><span class="tag">${C.SPORTS[b.sport]}</span><span class="title">${c.name}</span><span class="time">${line(b)}</span>${cls === "upcoming-card" ? `<span class="time">${b.unit}</span><span class="with">${faces(who)}<span>${who.length ? many(who.length, "player") + " coming with you" : "Just you so far"}</span></span>` : ""}</span></a>`;
  };
  const quick = (c, date, sport, n = 3) => {
    const open = C.freeHours(c, date), show = C.best(c, date, n), more = C.url("court-details.html", { court: c.slug, date, sport });
    return `<div class="quick">${show.length ? show.map(t => `<a href="${C.url("booking.html", { court: c.slug, date, hour: t, sport })}" aria-label="Book ${c.name} at ${C.hourText(t)}">${C.hourShort(t)}</a>`).join("") + (open.length > show.length ? `<a class="rest" href="${more}" aria-label="${open.length - show.length} more times at ${c.name}">+${open.length - show.length}</a>` : "") : `<span class="none">No times left ${C.fromToday(C.parse(date)) === 0 ? "today" : "that day"}</span>`}</div>`;
  };
  const courtCard = (c, date, sport, i = 0) => `<article class="court-card enter" style="--n:${i}">
        <img class="court-image" src="${C.pic(c.slug, sport)}" alt="" loading="lazy" width="640" height="400">
        <div class="court-info">
          <h3><a class="cover" href="${C.url("court-details.html", { court: c.slug, date, sport })}">${c.name}</a></h3>
          <div class="court-meta-row"><div class="dist-rate"><span>${C.ICON.pin}${c.km.toFixed(1)} km</span><span class="rating">${C.ICON.star}${c.rating}</span></div><span class="court-price">$${c.price}/hr</span></div>
          ${quick(c, date, sport)}
        </div></article>`;

  /* ---- a sheet: slides up on phones, sits in the middle on desktop ---- */
  const sheet = (html, cls = "") => {
    const d = document.createElement("dialog"); d.className = "sheet " + cls;
    d.innerHTML = `<button type="button" class="sheet-x" aria-label="Close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button><div class="sheet-in">${html}</div>`;
    document.body.append(d); d.showModal(); document.body.style.overflow = "hidden";
    d.addEventListener("close", () => { document.body.style.overflow = ""; d.remove(); });
    d.addEventListener("click", e => { if (e.target === d || e.target.closest(".sheet-x,[data-close]")) d.close(); });
    return d;
  };

  /* ---- a game someone else hosts, or one of your bookings with open places ---- */
  const asGame = b => { const p = C.people(b); return { ...b, own: true, who: [...p.coming, ...p.came], going: b.players - p.spare, each: p.each }; };
  const openGames = () => [...C.upcoming().filter(b => b.open).map(asGame), ...C.games()].sort((a, b) => C.start(a) - C.start(b));
  const count = g => { const inIt = !g.own && C.isIn(g.id), going = g.going + (inIt ? 1 : 0); return { inIt, going, left: g.players - going }; };
  const gameCard = (g, small, inDay) => {
    const c = C.find(g.court), n = count(g);
    return `<article class="game${small ? " small" : ""}" data-game="${g.id}">
      <img class="game-pic" src="${C.pic(c.slug, g.sport)}" alt="" loading="lazy" width="640" height="400">
      <div class="game-in">
        <p class="bk-when">${inDay ? "" : C.dayName(C.parse(g.date)) + ", "}${C.hourText(g.hour)}${g.own ? `<span class="chip">You host</span>` : n.inIt ? `<span class="chip">You’re in</span>` : `<span class="fee">${C.usd(g.each)}</span>`}</p>
        <h3><button type="button" class="cover" data-open>${title(g)}</button></h3>
        <p class="game-at">${c.name}, ${c.km.toFixed(1)} km</p>
        <div class="game-foot">${faces(g.who.slice(0, 3), n.going - Math.min(g.who.length, 3))}<span class="left${n.left === 1 ? " few" : ""}">${n.left ? many(n.left, "place") + " left" : "Full"}</span></div>
      </div></article>`;
  };
  /* join a game, or answer an invite to it */
  const say = (g, yes) => {
    const from = C.invitedBy(g.id); if (from) C.answer(g.id, yes); else if (yes) C.join(g.id);
    if (yes) buzz([14, 40, 22]); refresh();
    toast(yes ? `You’re in. See you ${C.dayName(C.parse(g.date)).replace(/^T/, "t")} at ${C.hourText(g.hour)}.` : `We’ll tell ${first(from)} you can’t make it.`, "Undo", () => { if (from) C.answer(g.id); else C.leave(g.id); refresh(); });
  };
  const inviteText = x => `<b>${first(x.from)}</b> invited you to play ${C.SPORTS[x.g.sport].toLowerCase()} ${C.dayName(C.parse(x.g.date)).replace(/^T(?=od|om)/, "t")} at ${C.hourText(x.g.hour)}`;
  const inviteHtml = x => `${face(x.from)}<div><button type="button" class="inv-t" data-see="${x.game}">${inviteText(x)}</button><small>${C.find(x.g.court).name}. ${C.usd(x.g.each)}, ${many(count(x.g).left, "place")} left</small><div class="inv-act"><button type="button" class="btn btn-primary" data-yes-to="${x.game}">Join</button><button type="button" class="btn btn-outline" data-no-to="${x.game}">Can’t make it</button></div></div>`;
  const openGame = id => {
    const own = C.booking(id); if (own) return playersSheet(own);
    const g = C.game(id); if (!g) return; const from = C.invitedBy(id);
    const c = C.find(g.court), n = count(g), mine = C.me().level, order = C.LEVELS, hit = C.clash(g), gap = g.level === "All levels" ? 0 : order.indexOf(g.level) - order.indexOf(mine);
    const fit = gap === 0 ? "A good match for your level." : gap > 0 ? `A step up from your level (${mine.toLowerCase()}).` : `Easier than your level (${mine.toLowerCase()}).`;
    const d = sheet(`<img class="sheet-pic" src="${C.pic(c.slug, g.sport, true)}" alt="" width="1400" height="875"><h2>${title(g)}</h2><p class="lead">${line(g)}</p>${from ? `<p class="from">${face(from)}<span><b>${first(from)}</b> invited you to this game.</span></p>` : ""}
      <ul class="facts"><li>${C.ICON.pin}<span><a href="${C.url("court-details.html", { court: c.slug, date: g.date, sport: g.sport })}">${c.name}</a>, ${g.unit}. ${c.km.toFixed(1)} km away</span></li><li>${C.ICON.star}<span>${g.level}. ${fit}</span></li><li>${C.ICON[g.sport]}<span>${bringText(c)}</span></li></ul>
      <h3>${n.going} of ${g.players} players</h3><div class="who">${g.who.map((x, i) => `<span>${face(x)}<b>${first(x)}</b><small>${i ? C.person(x).level : "Host"}</small></span>`).join("")}${n.inIt ? `<span><img data-me="photo" alt="You" width="160" height="160"><b>You</b><small>${mine}</small></span>` : ""}${g.going > g.who.length ? `<span><i>+${g.going - g.who.length}</i><b>${g.going - g.who.length === 1 ? "Other" : "Others"}</b><small>${g.level === "All levels" ? "Mixed" : g.level}</small></span>` : ""}</div>
      ${hit && !n.inIt ? `<p class="warn">You already play at that time: ${C.SPORTS[hit.sport].toLowerCase()} at ${C.find(hit.court).name}.</p>` : ""}
      <div class="sheet-act">${n.inIt ? `<button type="button" class="btn btn-outline" data-leave>Leave the game</button><button type="button" class="btn btn-outline" data-cal>Add to calendar</button>` : `${from ? `<button type="button" class="btn btn-outline" data-no>Can’t make it</button>` : ""}<button type="button" class="btn btn-primary" data-join>Join for ${C.usd(g.each)}</button>`}</div><p class="fine">${n.inIt ? "Leave up to 6 hours before and you get your share back." : "That’s your share of the court. You get it back if you leave up to 6 hours before."}</p>`);
    paintMe(d);
    d.addEventListener("click", e => {
      if (e.target.closest("[data-join]")) { d.close(); say(g, true); }
      else if (e.target.closest("[data-no]")) { d.close(); say(g, false); }
      else if (e.target.closest("[data-leave]")) { C.leave(g.id); d.close(); refresh(); toast("You left the game.", "Undo", () => { C.join(g.id); refresh(); }); }
      else if (e.target.closest("[data-cal]")) calendar(g);
    });
  };
  const bringText = c => C.bring(c);

  /* ---- who is playing: places, friends, open places and the cost ---- */
  const playersBox = (box, st, total, sport, kept = 0) => {
    const max = C.PLAYERS[sport], pals = [...C.PEOPLE].sort((a, b) => b.sports.includes(sport) - a.sports.includes(sport));
    const draw = () => {
      const min = 1 + st.friends.length + kept, spare = st.players - 1 - st.friends.length - kept; if (!spare && !kept) st.open = false;
      const each = total / st.players, id = document.activeElement && box.contains(document.activeElement) ? document.activeElement.dataset.k : null;
      box.innerHTML = `<div class="pl-row"><div><h3>How many are playing?</h3><p>With you, up to ${max}</p></div><div class="counter"><button type="button" data-k="less" aria-label="One player fewer"${st.players <= Math.max(1, min) ? " disabled" : ""}>−</button><output aria-live="polite">${st.players}</output><button type="button" data-k="more" aria-label="One more player"${st.players >= max ? " disabled" : ""}>+</button></div></div>
        <div class="pl-pals"><h3>Invite friends</h3><div class="pals">${pals.map(p => { const on = st.friends.some(f => f.id === p.id); return `<button type="button" data-k="${p.id}" aria-pressed="${on}"${!on && spare < 1 && st.players >= max ? " disabled" : ""}>${`<img src="photos/face-${p.id}.webp" alt="" width="160" height="160">`}<span>${first(p.id)}</span></button>`; }).join("")}</div></div>
        ${spare > 0 || st.open ? `<div class="pl-row"><div><h3>${spare > 0 ? `Need players? ${many(spare, "place")} still free` : "All places are taken"}</h3><p>${st.open ? "Your game shows in Community. Anyone at this level can join." : "Let others from Community join your game"}</p></div>${switchHtml(st.open, "Let others join", 'data-k="open"')}</div>${st.open ? `<div class="day-switch lv" role="group" aria-label="Level">${C.LEVELS.map(l => `<button type="button" data-k="${l}" aria-pressed="${st.level === l}">${l}</button>`).join("")}</div>` : ""}` : ""}
        ${st.players > 1 ? `<div class="pl-row"><div><h3>Split the cost</h3><p>${st.split ? `${C.usd(each)} each. You pay now, and each player who joins pays you back.` : "You’re treating everyone"}</p></div>${switchHtml(st.split, "Split the cost", 'data-k="split"')}</div>` : ""}`;
      if (id) { const f = $(`[data-k="${id}"]`, box); f && !f.disabled && f.focus({ preventScroll: true }); }
    };
    box.addEventListener("click", e => {
      const b = e.target.closest("[data-k]"); if (!b || b.disabled) return; const k = b.dataset.k; buzz();
      if (k === "less") st.players--; else if (k === "more") st.players++;
      else if (k === "open") { st.open = !st.open; st.openAt = Date.now(); } else if (k === "split") st.split = !st.split;
      else if (C.LEVELS.includes(k)) st.level = k;
      else if (st.friends.some(f => f.id === k)) st.friends = st.friends.filter(f => f.id !== k);
      else { st.friends = [...st.friends, { id: k, at: Date.now() }]; st.players = Math.max(st.players, 1 + st.friends.length + kept); }
      draw();
    });
    draw();
  };
  const playersSheet = b => {
    const p = C.people(b), st = { players: b.players, friends: b.friends.slice(), open: b.open, openAt: b.openAt, level: b.level, split: b.split };
    const d = sheet(`<h2>Who’s playing</h2><p class="lead">${C.find(b.court).name}. ${line(b)}</p><div class="pl"></div><div class="sheet-act"><button type="button" class="btn btn-primary" data-save>Save</button></div>`);
    playersBox($(".pl", d), st, b.total, b.sport, p.came.length);
    $("[data-save]", d).onclick = () => {
      const asked = st.friends.filter(f => !b.friends.some(x => x.id === f.id)).length, opened = st.open && !b.open; C.change(b.id, st); d.close(); refresh();
      toast(opened ? "Your game is open. We’ll tell you when someone joins." : asked ? many(asked, "invite") + " sent." : "Saved.");
    };
  };

  /* ---- alerts ---- */
  const alerts = () => {
    const out = C.invites().map(x => ({ id: x.id, invite: x })), s = C.load();
    C.upcoming().forEach(b => {
      const p = C.people(b), sp = C.SPORTS[b.sport].toLowerCase(), when = C.dayName(C.parse(b.date)).replace(/^T(?=od|om)/, "t");
      p.came.forEach(x => out.push({ id: b.id + x, who: x, text: `<b>${first(x)}</b> joined your ${sp} game ${when}`, href: "bookings.html" }));
      p.coming.filter(x => b.friends.find(f => f.id === x).at).forEach(x => out.push({ id: b.id + "y" + x, who: x, text: `<b>${first(x)}</b> is coming to your ${sp} game ${when}`, href: "bookings.html" }));
      if (p.spare && !b.open) out.push({ id: b.id + "spare", icon: b.sport, text: `<b>${many(p.spare, "place")} still free</b> in your ${sp} game ${when}`, href: "bookings.html" });
    });
    const next = [...C.upcoming(), ...C.joined()].sort((a, b) => C.start(a) - C.start(b))[0];
    if (next && s.prefs.remind) out.push({ id: "next" + next.id, icon: next.sport, text: `<b>${C.SPORTS[next.sport]}</b> ${line(next).replace(/^T(?=od|om)/, "t")} at ${C.find(next.court).name}`, href: "bookings.html" });
    const near = C.games(2).find(g => C.me().sports.includes(g.sport) && !C.isIn(g.id) && !C.invitedBy(g.id));
    if (near && s.prefs.match) out.push({ id: "near" + near.id, icon: near.sport, text: `<b>${title(near)}</b> needs players ${line(near).replace(/^T(?=od|om)/, "t")}`, href: "community.html" });
    return out;
  };
  const dot = () => { const n = alerts().filter(a => !C.load().read.includes(a.id)).length; $$("[data-bell]").forEach(b => { b.classList.toggle("new", n > 0); b.setAttribute("aria-label", n ? "Alerts, " + n + " new" : "Alerts"); }); };
  document.addEventListener("click", e => {
    if (e.target.closest("[data-bell]")) {
      menu(false); const list = alerts(), read = C.load().read;
      sheet(`<h2>Alerts</h2>${list.length ? `<ul class="alerts">${list.map(a => a.invite ? `<li class="inv">${inviteHtml(a.invite)}</li>` : `<li${read.includes(a.id) ? "" : ' class="new"'}><a href="${a.href}">${a.who ? `<img src="photos/face-${a.who}.webp" alt="" width="160" height="160">` : `<i>${C.ICON[a.icon]}</i>`}<span>${a.text}</span></a></li>`).join("")}</ul>` : `<p class="quiet">Nothing new. We’ll tell you when someone invites you or joins your game.</p>`}`, "narrow");
      C.load().read = list.map(a => a.id); C.save(); dot();
    }
    const see = e.target.closest("[data-see]"), yes = e.target.closest("[data-yes-to]"), no = e.target.closest("[data-no-to]");
    if (see || yes || no) {
      const id = see ? see.dataset.see : yes ? yes.dataset.yesTo : no.dataset.noTo, g = C.game(id), d = e.target.closest("dialog"); d && d.close();
      if (see || yes && C.clash(g)) openGame(id); else say(g, !!yes);
    }
    const g = e.target.closest("[data-game]"); if (g && e.target.closest("[data-open]")) openGame(g.dataset.game);
  });

  /* ---- your name and photo, wherever they show ---- */
  const PHOTO = "photos/31111b16e0_photo-1580051706353-f037886dedac.webp";
  const initials = n => "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><rect width="80" height="80" fill="#e2f3ea"/><text x="40" y="50" text-anchor="middle" font-family="Arial,sans-serif" font-size="28" font-weight="700" fill="#0a7a4a">${esc(n.split(/\s+/).filter(Boolean).slice(0, 2).map(x => x[0]).join("").toUpperCase())}</text></svg>`);
  const photo = () => { const m = C.me(); return m.photo === "none" ? initials(m.name) : m.photo || PHOTO; };
  const paintMe = (r = document) => { const m = C.me(); $$("[data-me]", r).forEach(x => { const k = x.dataset.me; if (k === "photo") x.src = photo(); else x.textContent = k === "sport" ? "" : m[k]; }); };
  paintMe();

  /* every page can redraw itself; people keep answering while you look */
  let redrawPage = () => {};
  const refresh = () => { redrawPage(); paintMe(); dot(); };
  let last = null;
  const watch = () => {
    const now = C.upcoming().flatMap(b => { const p = C.people(b); return [...p.coming.map(x => [b, x, "is coming to"]), ...p.came.map(x => [b, x, "joined"])]; }), keys = now.map(([b, x]) => b.id + x);
    if (last) { const fresh = now.filter(([b, x]) => !last.includes(b.id + x)); if (fresh.length) { const [b, x, did] = fresh[0]; refresh(); if (!$(".success-layer.open")) toast(`${first(x)} ${did} your ${C.SPORTS[b.sport].toLowerCase()} game.`); } }
    last = keys;
    /* an invite arrives when nothing else needs you: no open sheet, no message, not while you pay */
    if (performance.now() > 1e4 && page !== "checkout" && !document.hidden && !$("dialog[open]") && !$("#toast.show")) {
      const x = C.getInvite(); if (x) { refresh(); toast(inviteText(x).replace(/<\/?b>/g, "") + ".", "See invite", () => openGame(x.game)); }
    }
  };
  watch(); setInterval(watch, 1000); dot();

  /* ================= HOME ================= */
  if (page === "home") {
    const PER = 6, st = { sport: "all", date: C.firstDay(), text: "", n: 1 };
    const hello = $("#hello"), h = new Date().getHours();
    hello.textContent = (h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening") + ", " + C.me().name.split(" ")[0];
    /* how many courts are free at the hour most people play */
    const late = new Date().getHours() >= 19, night = C.key(C.day(late ? 1 : 0)), open7 = C.COURTS.reduce((t, c) => t + C.free(c, night, 19).length, 0);
    $("#free-now").textContent = open7 ? `${many(open7, "court")} ${open7 === 1 ? "is" : "are"} free ${late ? "tomorrow" : "tonight"} at 7 PM. ${late ? "Where to?" : "Where are we playing?"}` : "Pick a court, or join a game that needs you.";

    /* the banner: every sport from court level, in turn, or the sport you pick. Each film is one whole play (a shot, a serve, a save): it runs once and holds its last frame while the next one fades in */
    const film = (() => {
      const box = $("#film"), stop = $("#film-stop"), label = $("#film-name"), order = ["basketball", "tennis", "badminton", "volleyball", "futsal"];
      const size = matchMedia("(max-width:640px)").matches ? "m" : "d", layers = {}, LONGEST = 14000;
      let now = "", only = null, timer = 0, seen = true, turn = 0, on = !matchMedia("(prefers-reduced-motion: reduce)").matches && !(navigator.connection && navigator.connection.saveData);
      const layer = s => {
        if (layers[s]) return layers[s];
        const el = document.createElement("div"); el.className = "shot " + s; el.innerHTML = `<img src="media/${s}-${size}.webp" alt="">`; box.append(el); return layers[s] = el;
      };
      const roll = (el, s) => {
        if (!on) return; let v = $("video", el);
        if (!v) { v = document.createElement("video"); Object.assign(v, { muted: true, playsInline: true, preload: "auto", src: `media/${s}-${size}.mp4` }); v.setAttribute("muted", ""); v.setAttribute("playsinline", ""); v.addEventListener("playing", () => v.classList.add("on"), { once: true }); v.addEventListener("ended", () => { if (now !== s || !on) return; if (only) v.play().catch(() => {}); else show(next()); }); el.append(v); }
        const p = v.play(); p && p.catch(() => { /* the still picture stays */ });
      };
      const next = () => order[(order.indexOf(now) + 1) % order.length];
      /* only for a film that cannot play */
      const wait = () => { clearTimeout(timer); if (on && !only && seen && !document.hidden) timer = setTimeout(() => show(next()), LONGEST); };
      const show = async s => {
        const id = ++turn, el = layer(s), img = $("img", el); try { await img.decode(); } catch { /* shown when it arrives */ } if (id !== turn) return;
        const old = layers[now]; now = s; const again = old !== el && $("video", el); if (again) again.currentTime = 0; label.textContent = C.SPORTS[s];
        Object.values(layers).forEach(x => x.classList.toggle("on", x === el)); roll(el, s);
        if (old && old !== el) setTimeout(() => { const v = $("video", old); if (v && now !== s && layers[now] === old) return; v && layers[now] !== old && v.pause(); }, 1300);
        if (!only && on) setTimeout(() => layer(next()), 1500); wait();
      };
      const set = () => { box.classList.toggle("paused", !on); stop.classList.toggle("off", !on); stop.setAttribute("aria-label", on ? "Pause the film" : "Play the film"); const v = layers[now] && $("video", layers[now]); if (!on || !seen || document.hidden) { v && v.pause(); clearTimeout(timer); } else { roll(layers[now], now); wait(); } };
      stop.addEventListener("click", () => { on = !on; buzz(); set(); });
      document.addEventListener("visibilitychange", set);
      new IntersectionObserver(([e]) => { if (e.isIntersecting !== seen) { seen = e.isIntersecting; if (now) set(); } }).observe(box);
      show(order[0]).then(set);
      arrived.then(() => { const v = layers[now] && $("video", layers[now]); if (v) v.currentTime = 0; if (on) wait(); });
      return { pick: s => { only = s === "all" ? null : s; if (only && now !== only) show(only); else wait(); } };
    })();
    const grid = $("#courts-grid"), empty = $("#courts-empty"), pager = $("#pager"), count = $("#courts-count"), days = $("#home-days");

    const draw = () => {
      const words = st.text.toLowerCase().split(/\s+/).filter(Boolean);
      const hit = C.COURTS.filter(c => (st.sport === "all" || c.sports.includes(st.sport)) && words.every(w => (c.name + " " + c.area + " " + c.surface + " " + c.sports.join(" ")).toLowerCase().includes(w)));
      const pages = Math.max(1, Math.ceil(hit.length / PER)); st.n = Math.min(st.n, pages);
      const from = (st.n - 1) * PER, part = hit.slice(from, from + PER);
      grid.innerHTML = part.map((c, i) => courtCard(c, st.date, st.sport === "all" ? c.sports[0] : st.sport, i)).join(""); count.textContent = hit.length || ""; empty.hidden = hit.length > 0;
      if (!hit.length) empty.textContent = st.text ? `No courts match “${st.text}”. Try a sport, an area or a shorter word.` : "No courts for this sport yet. Try another one.";
      if (pages < 2) { pager.innerHTML = hit.length ? `<p class="pager-info">Showing all ${hit.length} ${hit.length === 1 ? "court" : "courts"}</p>` : ""; return; }
      const btn = (n, label, inner, off, now) => `<button type="button" class="pager-btn" data-n="${n}" aria-label="${label}"${off ? " disabled" : ""}${now ? ' aria-current="page"' : ""}>${inner}</button>`;
      pager.innerHTML = `<p class="pager-info">Showing ${from + 1}–${from + part.length} of ${hit.length} courts</p><div class="pager-controls">${btn(st.n - 1, "Previous page", C.ICON.left, st.n === 1)}${Array.from({ length: pages }, (_, i) => btn(i + 1, "Page " + (i + 1), i + 1, false, st.n === i + 1)).join("")}${btn(st.n + 1, "Next page", C.ICON.right, st.n === pages)}</div>`;
    };
    const first = C.fromToday(C.parse(C.firstDay()));
    days.innerHTML = Array.from({ length: 5 }, (_, i) => { const d = C.day(first + i), k = C.key(d); return `<button type="button" data-day="${k}" aria-pressed="${k === st.date}">${C.dayName(d).split(",")[0]}</button>`; }).join("");
    days.addEventListener("click", e => { const b = e.target.closest("[data-day]"); if (!b) return; buzz(); st.date = b.dataset.day; $$("button", days).forEach(x => x.setAttribute("aria-pressed", x === b)); draw(); });
    $$(".sport-pill[data-sport]").forEach(p => p.addEventListener("click", () => {
      buzz(); st.sport = p.dataset.sport; st.n = 1; film.pick(st.sport);
      $$(".sport-pill[data-sport]").forEach(x => { x.classList.toggle("active", x === p); x.setAttribute("aria-pressed", x === p); }); draw();
    }));
    $$("[data-search]").forEach(i => i.addEventListener("input", () => { st.text = i.value.trim(); st.n = 1; $$("[data-search]").forEach(x => { if (x !== i) x.value = i.value; }); draw(); }));
    pager.addEventListener("click", e => {
      const b = e.target.closest("[data-n]"); if (!b || b.disabled) return;
      buzz(); st.n = +b.dataset.n; draw(); const top = grid.closest("section").getBoundingClientRect().top;
      if (top < 0) grid.closest("section").scrollIntoView({ behavior: "smooth", block: "start" });
    });
    draw();

    $("#host-note").hidden = !C.hosting;
    const side = redrawPage = () => {
      const up = [...C.upcoming(), ...C.joined()].sort((a, b) => C.start(a) - C.start(b)), old = C.past().slice(0, 2), z = C.stats(), gap = C.upcoming().find(b => !b.open && C.people(b).spare);
      $("#home-next").innerHTML = up.length ? mini(up[0], "upcoming-card") + (up.length > 1 ? `<a class="link-green all" href="bookings.html">See all ${up.length} bookings</a>` : "") : `<p class="quiet">Nothing booked yet. Pick a free time on any court to start.</p>`;
      $("#home-past").innerHTML = old.map(b => mini(b, "previous-card")).join(""); $("#home-past").closest("section").hidden = !old.length;
      const box = $("#home-gap"); box.hidden = !gap;
      if (gap) { const p = C.people(gap); box.innerHTML = `<h3>Need players? ${many(p.spare, "place")} free</h3><p>Let others join your ${C.SPORTS[gap.sport].toLowerCase()} game ${C.dayName(C.parse(gap.date)).replace(/^T(?=od|om)/, "t")} and share the cost.</p><div class="action-row"><button type="button" class="btn btn-primary">Find players</button></div>`; $("button", box).onclick = () => playersSheet({ ...gap, open: true, openAt: Date.now() }); }
      $("#home-games").innerHTML = openGames().filter(g => !g.own).slice(0, 4).map(g => gameCard(g)).join("");
      $("#h-month").textContent = many(z.month, "game"); $("#h-run").textContent = many(z.run, "week"); $("#h-bars").innerHTML = Array.from({ length: 8 }, (_, i) => `<i${i < z.run ? ' class="on"' : ""}></i>`).join(""); $("#h-more").textContent = z.run < 8 ? many(8 - z.run, "more week") + " to Rain or Shine" : "Rain or Shine badge earned";
    };
    side();
  }

  /* ================= ONE COURT ================= */
  if (page === "court") {
    const c = C.find(q.get("court")) || C.COURTS[0];
    const wanted = q.get("date"), ok = /^\d{4}-\d\d-\d\d$/.test(wanted || "") && wanted >= C.key(C.day()) && wanted <= C.lastDay();
    const st = { sport: sportOf(c, q.get("sport")), date: ok ? wanted : C.firstDay(), hours: q.get("hours") === "2" ? 2 : 1, hour: q.get("time") ? +q.get("time") : null };
    let week = Math.floor(C.fromToday(C.parse(st.date)) / 7);
    document.title = "Courtly — " + c.name;
    $("#crumb").textContent = c.name; $("#c-name").textContent = c.name;
    const img = $("#c-photo"); img.src = C.pic(c.slug, st.sport, true); img.alt = c.surface + " at " + c.name;
    $("#c-facts").innerHTML = `<span class="item">${C.ICON.star}<b class="rating-value">${c.rating}</b> (${c.reviews} reviews)</span><span class="item">${C.ICON.pin}${c.km.toFixed(1)} km away, ${c.area}</span>`;
    $("#c-price").innerHTML = `<span class="amount">$${c.price}</span><span class="unit">/hour</span>`;
    $("#c-has").innerHTML = [c.surface, ...c.has].map(x => `<li>${x}</li>`).join("");
    const sports = $("#c-sports"), len = $("#c-length"), days = $("#c-days"), slots = $("#c-slots"), next = $("#c-next");

    const draw = () => {
      if (st.hour != null && !C.free(c, st.date, st.hour, st.hours).length) st.hour = null;
      const shot = C.pic(c.slug, st.sport, true); if (img.getAttribute("src") !== shot) img.src = shot;
      sports.hidden = c.sports.length < 2;
      sports.innerHTML = c.sports.map(s => `<button type="button" class="sport-pill${s === st.sport ? " active" : ""}" data-s="${s}" aria-pressed="${s === st.sport}">${C.ICON[s]}${C.SPORTS[s]}</button>`).join("");
      $$("button", len).forEach(b => b.setAttribute("aria-pressed", +b.dataset.h === st.hours));
      const from = week * 7, list = Array.from({ length: 7 }, (_, i) => C.day(from + i));
      $("#c-week").textContent = C.dayShort(list[0]).split(", ")[1] + " – " + C.dayShort(list[6]).split(", ")[1];
      $("#c-prev").disabled = week === 0; $("#c-fwd").disabled = (week + 1) * 7 >= C.DAYS;
      days.innerHTML = list.map(d => {
        const k = C.key(d), n = C.freeHours(c, k, st.hours).length, name = C.fromToday(d) === 0 ? "Today" : d.toLocaleDateString("en-US", { weekday: "short" });
        return `<button type="button" data-d="${k}" aria-pressed="${k === st.date}"${n ? "" : " disabled"} aria-label="${C.dayLong(d)}, ${n ? n + " times free" : "full"}"><span>${name}</span><b>${d.getDate()}</b></button>`;
      }).join("");
      const groups = [["Morning", 0, 12], ["Afternoon", 12, 17], ["Evening", 17, 24]].map(([name, a, b]) => {
        const hs = C.hours().filter(h => h >= a && h < b && h + st.hours <= C.CLOSE && !C.gone(st.date, h)); if (!hs.length) return "";
        return `<div class="slot-group"><h3>${name}</h3><div class="slots-grid">${hs.map(h => {
          const n = C.free(c, st.date, h, st.hours).length, own = C.mine(c.slug, st.date, h), on = st.hour === h;
          return `<button type="button" class="time-slot${on ? " selected" : n ? "" : " booked"}" data-t="${h}" aria-pressed="${on}"${n ? "" : " disabled"}><span class="t">${C.hourText(h)}</span><span class="s">${on ? "Selected" : own ? "Yours" : !n ? "Full" : n === 1 ? "1 court left" : n + " courts"}</span></button>`;
        }).join("")}</div></div>`;
      }).join("");
      slots.innerHTML = groups || `<p class="quiet">No times left today. Try tomorrow.</p>`;
      const day = C.parse(st.date), has = st.hour != null, p = C.price(c, st.hours), unit = has ? C.free(c, st.date, st.hour, st.hours)[0] : null;
      $("#c-chosen").textContent = "Times for " + C.dayLong(day);
      $("#c-sum").innerHTML = [["Sport", C.SPORTS[st.sport]], ["Day", C.dayName(day)], ["Time", has ? C.range(st) : "Pick a time"], ["Court", unit || "–"]].map(([k, v]) => `<div class="meta-row"><span class="k">${k}</span><span class="v">${v}</span></div>`).join("");
      $("#c-bill").innerHTML = bill(c, st.hours, p);
      next.disabled = !has; $(".lbl", next).textContent = has ? "Continue" : "Pick a time first";
      $("#c-bar-text").innerHTML = has ? `<b>${C.usd(p.total)}</b><span>${C.dayName(day)}, ${C.hourText(st.hour)}</span>` : `<b>$${c.price}/hour</b><span>Pick a time</span>`;
      $("#c-bar-next").disabled = !has;
      history.replaceState(null, "", C.url(location.pathname.split("/").pop(), { court: c.slug, date: st.date, hour: st.hour, hours: st.hours, sport: st.sport }));
    };
    const about = redrawPage = () => {
      const m = C.MORE[c.slug], here = C.games(14).filter(g => g.court === c.slug).slice(0, 2), alike = C.COURTS.filter(x => x !== c).sort((x, y) => y.sports.includes(st.sport) - x.sports.includes(st.sport) || x.km - y.km).slice(0, 3);
      $("#c-know").innerHTML = `<div><h3>Getting there</h3><p>${m.how}</p></div><div><h3>What to bring</h3><p>${C.bring(c)}</p></div><div><h3>Open</h3><p>Every day, 7 AM to 10 PM</p></div><div><h3>If plans change</h3><p>Cancel up to 6 hours before and get your money back.</p></div>`;
      $("#c-said").innerHTML = m.said.map(([who, t]) => `<figure><blockquote>${t}</blockquote><figcaption>${face(who)}<span>${C.person(who).name}</span></figcaption></figure>`).join("");
      $("#c-games").innerHTML = here.map(g => gameCard(g, true)).join(""); $("#c-games").closest("section").hidden = !here.length;
      $("#c-alike").innerHTML = alike.map((x, i) => courtCard(x, st.date, sportOf(x, st.sport), i)).join("");
    };
    const redraw = (box, sel) => { buzz(); draw(); const f = $(sel, box); f && f.focus({ preventScroll: true }); };
    sports.addEventListener("click", e => { const b = e.target.closest("[data-s]"); if (b) { st.sport = b.dataset.s; redraw(sports, `[data-s="${st.sport}"]`); } });
    len.addEventListener("click", e => { const b = e.target.closest("[data-h]"); if (b) { st.hours = +b.dataset.h; redraw(len, `[data-h="${st.hours}"]`); } });
    days.addEventListener("click", e => { const b = e.target.closest("[data-d]"); if (b && !b.disabled) { st.date = b.dataset.d; redraw(days, `[data-d="${st.date}"]`); } });
    slots.addEventListener("click", e => { const b = e.target.closest("[data-t]"); if (b && !b.disabled) { st.hour = +b.dataset.t; redraw(slots, `[data-t="${st.hour}"]`); } });
    [["#c-prev", -1], ["#c-fwd", 1]].forEach(([s, n]) => $(s).addEventListener("click", () => { week += n; buzz(); draw(); }));
    [next, $("#c-bar-next")].forEach(b => b.addEventListener("click", () => { if (st.hour != null) go(C.url("booking.html", { court: c.slug, date: st.date, hour: st.hour, hours: st.hours, sport: st.sport })); }));
    draw(); about();
  }

  function bill(c, hours, p) {
    return `<div class="breakdown-row"><span class="k">$${c.price} × ${hours} ${hours === 1 ? "hour" : "hours"}</span><span class="v">${C.usd(p.court)}</span></div>
      <div class="breakdown-row"><span class="k">Premium, 15% off</span><span class="v off">−${C.usd(p.off)}</span></div>
      <div class="breakdown-row"><span class="k">Service fee</span><span class="v">${C.usd(p.fee)}</span></div>
      <div class="breakdown-total"><span class="k">Total</span><span class="v">${C.usd(p.total)}</span></div>`;
  }

  /* ================= CHECKOUT ================= */
  if (page === "checkout") {
    const done = $("#success"), pay = $("#confirm-btn");
    const celebrate = b => {
      const c = C.find(b.court);
      $("#ok-text").textContent = `${c.name}, ${b.unit}. ${C.dayName(C.parse(b.date))}, ${C.range(b)}.`;
      $("#ok-paid").textContent = `${C.usd(b.total)} paid. Booking ${b.id}.${b.friends.length ? " " + many(b.friends.length, "invite") + " sent." : ""}${b.open ? " Your game is open in Community." : ""}`;
      $("#ok-cal").onclick = () => calendar(b);
      done.classList.add("open"); done.setAttribute("aria-hidden", "false"); app.inert = true; document.body.style.overflow = "hidden";
      $("a", done).focus({ preventScroll: true });
    };
    const c = C.find(q.get("court")) || C.COURTS[0], hours = q.get("hours") === "2" ? 2 : 1, sport = sportOf(c, q.get("sport"));
    const kept = q.get("done") && C.booking(q.get("done"));
    let date = q.get("date"), hour = q.get("time") == null ? NaN : +q.get("time");
    if (!/^\d{4}-\d\d-\d\d$/.test(date || "")) { date = C.firstDay(); hour = C.best(c, date, 1)[0]; }
    const b = kept || { court: c.slug, date, hour, hours, sport }, units = kept ? [kept.unit] : C.free(c, date, hour, hours);
    const back = C.url("court-details.html", { court: b.court, date: b.date, sport: b.sport, hours: b.hours });
    const shown = C.find(b.court);
    $("#k-back").href = $("#k-change").href = C.url("court-details.html", b);
    $("#k-photo").src = C.pic(shown.slug, b.sport); $("#k-name").textContent = shown.name;

    if (!units.length) {
      /* someone got there first, or it is an old link */
      $(".checkout-layout").hidden = true; const g = $("#k-gone"); g.hidden = false;
      const day = date >= C.key(C.day()) && date <= C.lastDay() ? date : C.firstDay(), near = C.freeHours(c, day, hours).sort((x, y) => Math.abs(x - hour) - Math.abs(y - hour)).slice(0, 3).sort((x, y) => x - y);
      $("#g-text").textContent = near.length ? `These times are still free at ${c.name} (${C.dayName(C.parse(day))}):` : `There’s nothing else free at ${c.name} that day.`;
      $("#g-times").innerHTML = near.map(h => `<a class="btn btn-outline-green" href="${C.url("booking.html", { court: c.slug, date: day, hour: h, hours, sport })}">${C.hourText(h)}</a>`).join("");
      $("#g-all").href = back;
    } else {
      b.unit = units[0]; let card = kept ? kept.card : C.card();
      const who = kept || { players: C.hosting ? C.PLAYERS[b.sport] : Math.min(4, C.PLAYERS[b.sport]), friends: [], open: C.hosting, openAt: Date.now(), level: "All levels", split: true };
      const p = C.price(shown, b.hours); b.total = p.total;
      $("#k-what").textContent = `${C.SPORTS[b.sport]}, ${b.unit}. ${shown.surface}.`;
      $("#k-when").textContent = C.dayLong(C.parse(b.date)); $("#k-time").textContent = `${C.range(b)} (${b.hours} ${b.hours === 1 ? "hour" : "hours"})`;
      $("#k-bill").innerHTML = bill(shown, b.hours, p); $("#k-rule").textContent = C.cancelText(b) + "."; $(".lbl", pay).textContent = "Pay " + C.usd(p.total);
      playersBox($("#k-people"), who, p.total, b.sport); $("#k-bring").textContent = C.bring(shown); $("#k-how").textContent = C.MORE[shown.slug].how;
      const cards = () => { $("#k-cards").innerHTML = C.CARDS.map(x => `<label class="pay-card"><input type="radio" name="card" value="${x.id}"${x.id === card ? " checked" : ""}><span class="card-logo ${x.id}">${x.logo}</span><span class="card-details"><span class="num">${x.name} ending in ${x.end}</span><span class="exp">Expires ${x.exp}</span></span></label>`).join(""); };
      $("#k-cards").addEventListener("change", e => { card = e.target.value; buzz(); }); cards();
      pay.addEventListener("click", () => {
        if (pay.classList.contains("loading")) return;
        pay.classList.add("loading"); pay.setAttribute("aria-busy", "true"); buzz(10);
        setTimeout(() => {
          const made = { id: "CT-" + (3000 + C.hash(b.court + b.date + b.hour + Date.now()) % 6000), court: b.court, date: b.date, hour: b.hour, hours: b.hours, unit: b.unit, sport: b.sport, players: who.players, friends: who.friends.map(f => ({ id: f.id, at: Date.now() })), open: who.open, openAt: Date.now(), level: who.level, split: who.split, card, total: p.total };
          C.add(made); history.replaceState(null, "", location.pathname.split("/").pop() + "?done=" + made.id);
          pay.classList.remove("loading"); pay.removeAttribute("aria-busy"); buzz([14, 40, 22]); celebrate(made);
        }, 800);
      });
      if (kept) celebrate(kept);
    }
  }

  /* a real calendar file, so the booking lands in the phone's calendar */
  function calendar(b) {
    const c = C.find(b.court), t = d => d.toISOString().replace(/[-:]|\.\d+/g, "");
    const text = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Courtly//EN", "BEGIN:VEVENT", "UID:" + b.id + "@courtly", "DTSTAMP:" + t(new Date()), "DTSTART:" + t(C.start(b)), "DTEND:" + t(C.end(b)), "SUMMARY:" + C.SPORTS[b.sport] + " at " + c.name, "LOCATION:" + c.name + "\\, " + b.unit, "END:VEVENT", "END:VCALENDAR"].join("\r\n");
    const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(new Blob([text], { type: "text/calendar" })), download: "courtly-" + b.id + ".ics" });
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }

  /* ================= MY BOOKINGS ================= */
  if (page === "bookings") {
    let asking = null;
    const row = (b, old) => {
      const c = C.find(b.court), pic = `<img src="${C.pic(c.slug, b.sport)}" alt="" width="640" height="400">`, when = `<p class="bk-when">${line(b)}</p><h3>${c.name}</h3>`;
      if (b.game) { const n = count(b); return `<article class="card bk" data-game="${b.id}">${pic}<div class="bk-main">${when}<p class="bk-what">${title(b)}, ${b.unit}. ${C.usd(b.each)} paid.</p><div class="with">${faces(b.who, n.going - 1 - b.who.length)}<span>You joined ${first(b.who[0])}’s game</span></div></div><div class="bk-act"><button type="button" class="btn btn-outline" data-open>See the game</button></div></article>`; }
      if (old) return `<article class="card bk" data-id="${b.id}">${pic}<div class="bk-main">${when}<p class="bk-what">${C.SPORTS[b.sport]}, ${b.unit}, ${many(b.players, "player")}. ${C.usd(b.total)} paid.</p></div><div class="bk-act"><a class="btn btn-outline" href="${C.url("court-details.html", { court: b.court, date: C.firstDay(), sport: b.sport })}">Book again</a></div></article>`;
      const p = C.people(b), who = [...p.coming, ...p.came], refund = C.canRefund(b);
      const state = [who.length ? many(who.length, "player") + " coming" : "Just you so far", p.waiting.length ? p.waiting.length + " invited" : "", p.spare ? many(p.spare, "place") + (b.open ? " open to others" : " free") : ""].filter(Boolean).join(", ");
      return `<article class="card bk" data-id="${b.id}">${pic}<div class="bk-main">${when}<p class="bk-what">${C.SPORTS[b.sport]}, ${b.unit}. ${C.usd(b.total)} paid${p.back ? `, ${C.usd(p.back)} paid back by players` : ""}.</p><div class="with">${faces(who)}<span>${state}</span></div><p class="bk-rule">${C.cancelText(b)}</p></div>
        <div class="bk-act">${asking === b.id ? `<p>${refund ? `Cancel and get ${C.usd(b.total - p.back)} back?${p.back ? " Players get their share back too." : ""}` : "Cancel with no refund?"}</p><button type="button" class="btn btn-danger" data-yes>Yes, cancel</button><button type="button" class="btn btn-outline" data-no>Keep it</button>`
          : `<button type="button" class="btn ${p.spare && !b.open ? "btn-primary" : "btn-outline"}" data-players>${p.spare && !b.open ? "Find players" : "Players"}</button><button type="button" class="btn btn-outline" data-cal>Add to calendar</button><button type="button" class="btn btn-quiet" data-cancel>Cancel</button>`}</div></article>`;
    };
    const draw = redrawPage = () => {
      const up = [...C.upcoming(), ...C.joined()].sort((a, b) => C.start(a) - C.start(b)), old = C.past(), s = C.stats();
      $("#b-up").innerHTML = up.length ? up.map(b => row(b)).join("") : `<div class="card none-yet"><h3>Nothing booked yet</h3><p>Pick a free time on any court, or join a game that needs players.</p><div class="g-times"><a class="btn btn-primary" href="index.html">Find a court</a><a class="btn btn-outline" href="community.html">See open games</a></div></div>`;
      $("#b-old").innerHTML = old.map(b => row(b, true)).join(""); $("#b-old").closest("section").hidden = !old.length; $("#b-count").textContent = up.length || "";
      const often = {}; C.bookings().forEach(b => { often[b.court] = (often[b.court] || 0) + 1; });
      const usual = Object.keys(often).sort((a, b) => often[b] - often[a]).slice(0, 3).map(C.find), day = C.key(C.day(1));
      $("#b-usual").innerHTML = usual.map(c => `<div class="usual"><div><h3><a href="${C.url("court-details.html", { court: c.slug, date: day })}">${c.name}</a></h3><span>$${c.price}/hr</span></div>${quick(c, day, c.sports[0])}</div>`).join("") || `<p class="quiet">Courts you book will show here.</p>`;
      $("#b-stats").innerHTML = `<div><b>${s.month}</b><span>games in the last 30 days</span></div><div><b>${s.run}</b><span>${s.run === 1 ? "week" : "weeks"} in a row</span></div>`;
    };
    document.addEventListener("click", e => {
      const box = e.target.closest(".bk[data-id]"); if (!box) return; const b = C.booking(box.dataset.id), at = s => { const x = $(`[data-id="${b.id}"] ${s}`); x && x.focus({ preventScroll: true }); };
      if (e.target.closest("[data-cal]")) calendar(b);
      else if (e.target.closest("[data-players]")) playersSheet(b);
      else if (e.target.closest("[data-cancel]")) { asking = b.id; draw(); at("[data-no]"); }
      else if (e.target.closest("[data-no]")) { asking = null; draw(); at("[data-cancel]"); }
      else if (e.target.closest("[data-yes]")) {
        const back = C.canRefund(b), sum = b.total - C.people(b).back; asking = null; C.remove(b.id); buzz(10); refresh();
        toast(back ? `Cancelled. ${C.usd(sum)} is on its way back.` : "Booking cancelled.", "Undo", () => { C.add(b); refresh(); });
        const h = $("h1"); h.tabIndex = -1; h.focus({ preventScroll: true });
      }
    });
    draw();
  }

  /* ================= COMMUNITY ================= */
  if (page === "community") {
    const st = { sport: "all", fit: false, text: "", all: false }, list = $("#g-list"), fit = $("#g-fit");
    const draw = redrawPage = () => {
      const words = st.text.toLowerCase().split(/\s+/).filter(Boolean), mine = C.me().level;
      const hit = openGames().filter(g => (st.sport === "all" || g.sport === st.sport) && (!st.fit || g.own || ["All levels", mine].includes(g.level)) && words.every(w => { const c = C.find(g.court); return (title(g) + " " + g.level + " " + c.name + " " + c.area).toLowerCase().includes(w); }));
      const every = [...new Set(hit.map(g => g.date))], narrow = st.sport !== "all" || st.fit || st.text, days = st.all || narrow ? every : every.slice(0, 3);
      list.innerHTML = days.map(d => `<section><h2 class="section-title">${C.dayName(C.parse(d))}</h2><div class="game-grid">${hit.filter(g => g.date === d).map(g => gameCard(g, false, true)).join("")}</div></section>`).join("") + (every.length > days.length ? `<button type="button" class="btn btn-outline more-days" data-more>Show ${many(every.length - days.length, "more day")}</button>` : "") || `<div class="card none-yet"><h3>No games match</h3><p>Try another sport, or host one and let players come to you.</p><button type="button" class="btn btn-primary" data-host>Host a game</button></div>`;
      const yours = [...C.upcoming().filter(b => b.open).map(asGame), ...C.joined()].sort((a, b) => C.start(a) - C.start(b));
      $("#g-mine").innerHTML = yours.length ? yours.map(g => gameCard(g, true)).join("") : `<p class="quiet">Games you join or host will show here.</p>`;
      const inv = C.invites(); $("#g-inv").hidden = !inv.length; $("#g-inv").innerHTML = inv.length ? `<h2>${inv.length === 1 ? "You’re invited" : many(inv.length, "invite")}</h2>${inv.map(x => `<div class="inv">${inviteHtml(x)}</div>`).join("")}` : "";
      const next = C.upcoming().find(b => C.people(b).spare);
      $("#g-near").innerHTML = C.PEOPLE.slice(0, 6).map(p => { const f = next && next.friends.find(x => x.id === p.id), inIt = next && C.people(next).came.includes(p.id); return `<li>${`<img src="photos/face-${p.id}.webp" alt="" width="160" height="160">`}<span><b>${p.name}</b><small>${p.level}. ${p.sports.map(s => C.SPORTS[s]).slice(0, 2).join(", ")}</small></span>${!next ? "" : f || inIt ? `<em>${inIt || C.people(next).coming.includes(p.id) ? "Coming" : "Invited"}</em>` : `<button type="button" class="btn btn-outline" data-ask="${p.id}" aria-label="Invite ${p.name}">Invite</button>`}</li>`; }).join("");
      $("#g-for").textContent = next ? `Invite them to your ${C.SPORTS[next.sport].toLowerCase()} game ${C.dayName(C.parse(next.date)).replace(/^T(?=od|om)/, "t")}` : "Book a court and you can invite them";
    };
    $$("[data-gs]").forEach(p => p.addEventListener("click", () => { buzz(); st.sport = p.dataset.gs; $$("[data-gs]").forEach(x => { x.classList.toggle("active", x === p); x.setAttribute("aria-pressed", x === p); }); draw(); }));
    fit.addEventListener("click", () => { st.fit = !st.fit; fit.classList.toggle("active", st.fit); fit.setAttribute("aria-pressed", st.fit); buzz(); draw(); });
    $("#g-search").addEventListener("input", e => { st.text = e.target.value.trim(); draw(); });
    document.addEventListener("click", e => {
      if (e.target.closest("[data-more]")) { st.all = true; draw(); const f = $$("#g-list > section")[3]; f && $("[data-open]", f).focus({ preventScroll: true }); }
      const ask = e.target.closest("[data-ask]");
      if (ask) { const b = C.upcoming().find(x => C.people(x).spare); C.change(b.id, { friends: [...b.friends, { id: ask.dataset.ask, at: Date.now() }] }); refresh(); toast(`${first(ask.dataset.ask)} is invited.`); }
      if (e.target.closest("[data-host]")) {
        const mine = C.upcoming().filter(b => !b.open);
        const d = sheet(`<h2>Host a game</h2><p class="lead">You book the court, others fill the places and share the cost.</p>${mine.length ? `<h3>Use a court you already booked</h3><div class="host-list">${mine.map(b => { const p = C.people(b); return `<button type="button" data-use="${b.id}"><span class="booking-icon-wrap icon-wrap">${C.ICON[b.sport]}</span><span><b>${C.find(b.court).name}</b><small>${line(b)}. ${p.spare ? many(p.spare, "place") + " free" : "Full, add places to open it"}</small></span></button>`; }).join("")}</div>` : ""}<div class="sheet-act"><a class="btn ${mine.length ? "btn-outline" : "btn-primary"}" href="index.html?host=1">Book a court for a new game</a></div>`);
        d.addEventListener("click", x => { const u = x.target.closest("[data-use]"); if (u) { d.close(); const b = C.booking(u.dataset.use); playersSheet({ ...b, open: C.people(b).spare > 0, openAt: Date.now() }); } });
      }
    });
    draw();
  }

  /* ================= PROFILE ================= */
  if (page === "profile") {
    const draw = redrawPage = () => {
      const m = C.me(), s = C.stats(), w = C.weeks(), top = Math.max(4, ...w.map(x => x.h));
      $("#u-stats").innerHTML = [[s.bookings, "Bookings"], [s.hours, "Hours played"], [21 + C.joined().length, "Games with others"], ["4.8", "Player rating"]].map(([n, l]) => `<div><b>${n}</b><span>${l}</span></div>`).join("");
      $("#u-chart").innerHTML = w.map((x, i) => `<div class="bar${i > 7 - s.run ? " on" : ""}"><b>${x.h || ""}</b><i style="height:${x.h / top * 100}%"></i><span>${i === 7 ? "Now" : x.from.toLocaleDateString("en-US", { month: "short", day: "numeric" })}</span></div>`).join("");
      $("#u-chart").setAttribute("aria-label", "Hours played in the last eight weeks: " + w.map(x => x.h).join(", "));
      $("#u-run").textContent = s.run ? `${many(s.run, "week")} in a row. ${8 - s.run > 0 ? many(8 - s.run, "more week") + " to Rain or Shine." : ""}` : "Play this week to start a new streak.";
      const badges = [["again", s.run, 3], ["desk", s.bookings, 25], ["extra", 21 + C.joined().length, 10], ["rain", s.run, 8], ["soles", s.bookings, 100], ["bag", 3, 4]];
      const won = badges.filter(([, n, of]) => n >= of), next = badges.filter(([, n, of]) => n < of).sort((a, b) => b[1] / b[2] - a[1] / a[2]);
      $("#u-count").textContent = `${won.length} of ${badges.length} earned`;
      $("#u-won").innerHTML = won.map(([k]) => { const [name, text, art] = C.BADGES[k]; return `<li><div class="tile" aria-hidden="true">${art}</div><div><b>${name}</b><small>${text}</small></div></li>`; }).join("");
      $("#u-next").closest("div").hidden = !next.length;
      $("#u-next").innerHTML = next.map(([k, n, of]) => { const [name, text, art] = C.BADGES[k]; return `<li><div class="tile" aria-hidden="true">${art}</div><div><b>${name}</b><small>${text}</small></div><div class="far"><span>${n} of ${of}</span><progress value="${n}" max="${of}" aria-label="${name}, ${n} of ${of}"></progress></div></li>`; }).join("");
      const row = (b, soon) => {
        const c = C.find(b.court), p = b.game ? { coming: b.who, came: [] } : C.people(b), who = b.game ? b.who : soon ? [...p.coming, ...p.came] : b.friends.map(f => f.id);
        return `<li><img class="shot-s" src="${C.pic(c.slug, b.sport)}" alt="" loading="lazy" width="640" height="400"><div><b>${C.SPORTS[b.sport]} at ${c.name}</b><small>${line(b)}</small></div>${who.length ? faces(who.slice(0, 4), who.length - 4) : "<span></span>"}<a class="btn btn-outline" href="${soon ? "bookings.html" : C.url("court-details.html", { court: b.court, sport: b.sport })}" aria-label="${soon ? "See" : "Book"} ${C.SPORTS[b.sport].toLowerCase()} at ${c.name}${soon ? "" : " again"}">${soon ? "See booking" : "Book again"}</a></li>`;
      };
      const soon = [...C.upcoming(), ...C.joined()].sort((a, b) => C.start(a) - C.start(b)).slice(0, 3), done = C.past().slice(0, 3);
      $("#u-act").innerHTML = [["Coming up", soon, true], ["Played", done, false]].filter(x => x[1].length).map(([t, l, s]) => `<h3>${t}</h3><ul>${l.map(b => row(b, s)).join("")}</ul>`).join("");
      $("#u-sports").innerHTML = m.sports.map(x => `<li>${C.ICON[x]}${C.SPORTS[x]}</li>`).join("");
      $("#u-info").innerHTML = [["Email", m.email], ["Phone", m.phone], ["Home district", m.district], ["Level", m.level], ["Membership", "Premium, renews January"]].map(([k, v]) => `<div class="info-row"><span class="k">${k}</span><span class="v">${esc(v)}</span></div>`).join("");
      $("#u-pals").innerHTML = C.PEOPLE.slice(0, 4).map(p => `<li><img src="photos/face-${p.id}.webp" alt="" width="160" height="160"><span><b>${p.name}</b><small>${many(p.games, "game")} together</small></span></li>`).join("");
    };
    $("#u-cards").innerHTML = C.CARDS.map(x => `<label class="pay-card"><input type="radio" name="card" value="${x.id}"${x.id === C.card() ? " checked" : ""}><span class="card-logo ${x.id}">${x.logo}</span><span class="card-details"><span class="num">${x.name} ending in ${x.end}</span><span class="exp">Expires ${x.exp}</span></span></label>`).join("");
    $("#u-cards").addEventListener("change", e => { C.card(e.target.value); buzz(); toast("You’ll pay with this card from now on."); });
    draw();
  }

  /* ---- switches that remember ---- */
  $$("[data-pref]").forEach(t => {
    const k = t.dataset.pref, show = () => { const on = C.prefs()[k]; t.classList.toggle("on", on); t.setAttribute("aria-checked", on); };
    show(); t.addEventListener("click", () => { C.set("prefs", { [k]: !C.prefs()[k] }); buzz(); show(); dot(); });
  });

  /* ================= EDIT PROFILE ================= */
  if (page === "edit-profile") {
    const m = C.me(), F = { name: "#full-name", user: "#username", email: "#email", phone: "#phone", district: "#district", level: "#skill", bio: "#bio" };
    let pic = m.photo, favs = m.sports.slice();
    Object.entries(F).forEach(([k, s]) => { $(s).value = m[k]; });
    const file = $("#avatar-file-input"), show = $("#avatar-preview"), bio = $("#bio"), left = $(".char-count"), n = () => { left.textContent = `${bio.value.length} / 160`; };
    show.src = photo(); n(); bio.addEventListener("input", n);
    $$("[data-fav]").forEach(b => { const s = () => { const on = favs.includes(b.dataset.fav); b.classList.toggle("selected", on); b.setAttribute("aria-pressed", on); }; s(); b.addEventListener("click", () => { favs = favs.includes(b.dataset.fav) ? favs.filter(x => x !== b.dataset.fav) : [...favs, b.dataset.fav]; s(); }); });
    ["#avatar-camera-btn", "#change-photo-btn"].forEach(s => $(s).addEventListener("click", () => file.click()));
    $(".btn-remove-photo").addEventListener("click", () => { pic = "none"; show.src = initials($(F.name).value || "?"); });
    file.addEventListener("change", async () => {
      const f = file.files[0]; if (!f) return;
      try { const i = await createImageBitmap(f), c = document.createElement("canvas"), z = Math.min(i.width, i.height); c.width = c.height = 240; c.getContext("2d").drawImage(i, (i.width - z) / 2, (i.height - z) / 2, z, z, 0, 0, 240, 240); pic = show.src = c.toDataURL("image/jpeg", .85); }
      catch { toast("That file isn’t a picture we can read. Try a JPG or PNG."); }
    });
    $("#edit-profile-form").addEventListener("submit", e => {
      e.preventDefault(); C.set("me", { ...Object.fromEntries(Object.entries(F).map(([k, s]) => [k, $(s).value.trim()])), sports: favs, photo: pic });
      paintMe(); toast("Saved."); setTimeout(() => go("profile.html"), 900);
    });
    $("#deactivate").addEventListener("click", () => {
      const up = C.upcoming().length, d = sheet(`<h2>Pause your account?</h2><p class="lead">Your profile is hidden from Community${up ? ` and your ${many(up, "coming booking")} will be cancelled and refunded where the rules allow` : ""}. Log in again any time to come back.</p><div class="sheet-act"><button type="button" class="btn btn-danger" data-yes>Yes, pause it</button><button type="button" class="btn btn-outline" data-close>Keep my account</button></div>`, "narrow");
      $("[data-yes]", d).onclick = () => { C.upcoming().forEach(b => C.remove(b.id)); C.set("prefs", { show: false }); $(".sheet-in", d).innerHTML = `<h2>Your account is paused</h2><p class="lead">We’ll keep your history safe. Come back whenever you like.</p><div class="sheet-act"><button type="button" class="btn btn-primary" data-back>Log in again</button></div>`; $("[data-back]", d).onclick = () => { C.set("prefs", { show: true }); d.close(); go("index.html"); }; };
    });
  }
})();
