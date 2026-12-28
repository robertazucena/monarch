/* Sentron Ops · console app (concept). Works from file://. Routes are #pagename.
   One loop: plant reading -> alarm -> call -> dispatch -> visit -> signed report -> reading back to normal.
   Client names: sentron.com.sg. Readings, equipment, jobs and reports: SAMPLE data, simulated live. */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pad = n => String(n).padStart(2, "0");
  const hm = h => { const m = Math.round(h * 60); return `${pad(Math.floor(m / 60))}:${pad(m % 60)}`; };
  const esc = v => String(v).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  let seed = 11; const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const jit = a => (rnd() - .5) * 2 * a;
  const f1 = v => v.toFixed(1), f2 = v => v.toFixed(2);

  /* ---------- pages ---------- */
  const FLOORS = [
    { id: "overview", nav: 1, n: "Now" }, { id: "dispatch", nav: 1, n: "Crews" }, { id: "buildings", nav: 1, n: "Buildings" }, { id: "reports", nav: 1, n: "Reports" }, { id: "about", n: "About" }
  ];
  const byId = Object.fromEntries(FLOORS.map(f => [f.id, f]));

  /* ---------- clock: real SGT in working hours, otherwise a demo morning ---------- */
  const sgt = () => new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Singapore" }));
  const r0 = sgt(), realH = r0.getHours() + r0.getMinutes() / 60;
  const DEMO = realH >= 8.75 && realH <= 16.5 ? null : 9 + 40 / 60;
  const t0 = Date.now();
  const nowH = () => DEMO === null ? (d => d.getHours() + d.getMinutes() / 60)(sgt()) : DEMO + (Date.now() - t0) / 3.6e6;
  const P = h => Math.min(1, Math.max(0, (h - 8) / 10));
  const q15 = h => Math.ceil(h * 4 - 1e-6) / 4;
  const hmd = h => hm(((h % 24) + 24) % 24);

  /* ---------- event log: every BMS read and every step of the loop ---------- */
  const FEED = [];
  let feedOn = false, feedN = 0;
  const log = (k, t, h = nowH()) => { FEED.unshift({ h, k, t, n: ++feedN }); if (FEED.length > 80) FEED.pop(); if (feedOn) onLog(); };

  /* ---------- regions and travel ---------- */
  const REG = { w: "West", n: "North", ne: "North-East", c: "Central", e: "East" };
  const TR = { c: { c: 15, w: 30, n: 30, ne: 30, e: 30 }, w: { w: 15, c: 30, n: 40, ne: 60, e: 60 }, n: { n: 15, c: 30, w: 40, ne: 30, e: 45 }, ne: { ne: 15, c: 30, n: 30, e: 30, w: 60 }, e: { e: 15, c: 30, ne: 30, n: 45, w: 60 } };
  const travel = (a, b) => (a && b ? TR[a][b] : 0) / 60;

  /* ---------- crews and skills ---------- */
  const CREWS = [
    { id: "C01", n: "Crew 01", size: 3, sk: ["AHU", "DX", "CLN"] },
    { id: "C02", n: "Crew 02", size: 3, sk: ["AHU", "DX"] },
    { id: "C03", n: "Crew 03", size: 4, sk: ["AHU", "CHW"] },
    { id: "C04", n: "Crew 04", size: 2, sk: ["CLN", "DX"] },
    { id: "C05", n: "Crew 05", size: 6, sk: ["DX"] },
    { id: "C06", n: "Crew 06", size: 3, sk: ["SMK", "AHU"] }
  ];
  const crew = id => CREWS.find(c => c.id === id);
  const TYPES = { svc: { n: "Servicing", c: "t-svc" }, cln: { n: "Cleaning", c: "t-cln" }, flt: { n: "Call-out", c: "t-flt" }, ins: { n: "Installation", c: "t-ins" }, smk: { n: "Smoke control", c: "t-smk" } };

  /* ---------- buildings, plants and equipment ---------- */
  const LIM = { satOver: 2, dp: 250, vib: 4.5, eff: .72, dt: 4.5 };
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const B = [
    { id: "t4", n: "Changi Airport Terminal 4", short: "Changi T4", reg: "e", sec: "Airport", crit: true, plan: 12, done: 10, start: 0, renew: "Jun 2027", chillers: [2, 3], load: 1450, eff: .61, dt: 5.6, sp: 14,
      zones: ["Departure hall", "Arrival hall", "Gates G1–G9", "Gates G10–G21", "Baggage hall", "Retail level 2", "Food court", "Offices level 3"] },
    { id: "rh", n: "Raffles Hospital", short: "Raffles Hospital", reg: "c", sec: "Healthcare", crit: true, plan: 12, done: 10, start: 0, renew: "Sep 2027", chillers: [2, 3], load: 980, eff: .64, dt: 5.4, sp: 13,
      zones: ["Emergency", "Operating theatres", "Wards level 5", "Wards level 6", "Clinic B", "Lobby"] },
    { id: "mah", n: "Mount Alvernia Hospital", short: "Mount Alvernia", reg: "c", sec: "Healthcare", crit: true, plan: 6, done: 5, start: 0, renew: "Dec 2026", chillers: [1, 2], load: 620, eff: .66, dt: 5.2, sp: 13,
      zones: ["Ward 3", "Ward 4", "Day surgery", "Imaging", "Lobby", "Kitchen"] },
    { id: "mandai", n: "SMRT Mandai Depot", short: "Mandai Depot", reg: "n", sec: "Transport", plan: 4, done: 3, start: 1, renew: "Mar 2027", chillers: [2, 2], load: 540, eff: .63, dt: 5.5, sp: 14,
      zones: ["Operations control", "Workshop", "Offices", "Stores", "Canteen"] },
    { id: "wdl", n: "SMRT Woodlands Transport Hub", short: "Woodlands Hub", reg: "n", sec: "Transport", plan: 6, done: 5, start: 0, renew: "Jan 2027", chillers: [1, 2], load: 410, eff: .62, dt: 5.7, sp: 14,
      zones: ["Bus concourse", "Interchange level 1", "Offices", "Retail", "Staff rest"] },
    { id: "srr", n: "St. Regis Residences", short: "St. Regis Residences", reg: "c", sec: "Residential", plan: 6, done: 5, start: 1, renew: "Aug 2027", chillers: [1, 2], load: 260, eff: .68, dt: 5.3, sp: 15,
      zones: ["Lobby", "Clubhouse", "Gym", "Function room"] },
    // contracts without a BMS link: split and VRV units, serviced on visits, problems come in by phone
    { id: "pv", n: "Parc Vista Condominium", reg: "w", sec: "Residential", plan: 6, done: 5, start: 1, renew: "Apr 2027", dx: 6, zones: ["Clubhouse", "Gym", "Function room", "Guardhouse", "Management office", "Lobby A"] },
    { id: "jd", n: "Jardine Condo, Dunearn Road", reg: "c", sec: "Residential", plan: 4, done: 3, start: 2, renew: "May 2027", dx: 4, zones: ["Clubhouse", "Gym", "Lobby", "Management office"] },
    { id: "ur", n: "Urban Resorts, Cairnhill Road", reg: "c", sec: "Residential", plan: 6, done: 5, start: 0, renew: "Jan 2027", dx: 4, zones: ["Lobby", "Gym", "Sky lounge", "Management office"] },
    { id: "ms", n: "8 @ Mount Sophia", reg: "c", sec: "Residential", plan: 4, done: 3, start: 0, renew: "Oct 2027", dx: 4, zones: ["Clubhouse", "Lobby", "Gym", "Function room"] },
    { id: "gg", n: "Gallop Green Condominium", reg: "c", sec: "Residential", plan: 4, done: 3, start: 2, renew: "Mar 2027", dx: 3, zones: ["Clubhouse", "Lobby", "Management office"] },
    { id: "rr", n: "Roland Restaurant", reg: "c", sec: "Commercial", plan: 4, done: 3, start: 1, renew: "Feb 2027", dx: 3, zones: ["Dining room", "Private room", "Kitchen"] }
  ];
  const bOf = id => B.find(b => b.id === id);
  const bByName = n => B.find(b => b.n === n);
  const live = b => !b.dx;
  const dstr = daysAgo => { const d = new Date(Date.now() - daysAgo * 864e5); return `${d.getDate()} ${MONTHS[d.getMonth()]}`; };

  // equipment register
  B.forEach(b => {
    b.units = b.zones.map((z, i) => {
      const tag = live(b) ? `AHU-${pad(i + 1)}` : `FCU-${pad(i + 1)}`;
      const u = { tag, type: live(b) ? "AHU" : "FCU", kind: live(b) ? "Chilled-water AHU" : "Split unit, R410A", zone: z, b: b.id,
        sp: b.sp, base: { sat: (b.sp || 0) + jit(.3), dp: 140 + rnd() * 70, vib: 1.4 + rnd() * 1.4 }, svc: 6 + Math.floor(rnd() * 20), filt: 20 + Math.floor(rnd() * 60), hist: [] };
      Object.assign(u, { sat: u.base.sat, dp: u.base.dp, vib: u.base.vib });
      const crews = ["Crew 01", "Crew 02", "Crew 03", "Crew 04"];
      u.hist.push({ d: dstr(u.svc), t: "Service", x: `Routine servicing · ${crews[i % 4]}` });
      u.hist.push({ d: dstr(u.filt), t: "Filters", x: live(b) ? "Bag filters changed (F7)" : "Filters washed" });
      if (!live(b) && rnd() > .5) u.hist.push({ d: dstr(40 + Math.floor(rnd() * 90)), t: "Refrigerant", x: `R410A top-up ${f1(.4 + rnd())} kg · leak test passed` });
      u.hist.push({ d: dstr(u.svc + 30 * (12 / b.plan)), t: "Service", x: `Routine servicing · ${crews[(i + 1) % 4]}` });
      return u;
    });
  });
  // the faults behind today's alarms
  const unit = (bid, tag) => bOf(bid).units.find(u => u.tag === tag);
  Object.assign(unit("t4", "AHU-07").base, { sat: 17.9 });
  Object.assign(unit("rh", "AHU-05").base, { dp: 318 });
  Object.assign(unit("mah", "AHU-03").base, { vib: 7.2 });
  ["t4:AHU-07", "rh:AHU-05", "mah:AHU-03"].forEach(k => { const [b, t] = k.split(":"); const u = unit(b, t); Object.assign(u, { sat: u.base.sat, dp: u.base.dp, vib: u.base.vib }); });
  Object.assign(bOf("mandai"), { eff: .84, dt: 3.6, faultFrom: 3 }); // low ΔT since 03:00
  unit("rh", "AHU-02").hist.unshift({ d: dstr(1), t: "Call-out", x: "Supply air 16.4 °C vs 13 °C · valve actuator replaced · R-2611" });
  unit("wdl", "AHU-03").hist.unshift({ d: dstr(2), t: "Call-out", x: "Filter pressure 296 Pa · filters changed · R-2609" });

  // plant readings, simulated live
  function plant(b, h = nowH()) {
    const day = .72 + .28 * Math.max(0, Math.sin(((h - 6) / 14) * Math.PI));
    const load = b.load * day * (1 + jit(.015));
    const eff = b.eff + jit(.008);
    const chws = 6.7 + jit(.08), dt = b.dt + jit(.1);
    return { load, kw: load * eff, eff, chws, chwr: chws + dt, dt };
  }
  function tick() {
    B.filter(live).forEach(b => {
      b.now = plant(b);
      b.units.forEach(u => { u.sat = u.base.sat + jit(.15); u.dp = u.base.dp + jit(3); u.vib = Math.max(.6, u.base.vib + jit(.12)); });
    });
  }
  tick();
  // 24 h efficiency history for the trend (hourly)
  B.filter(live).forEach(b => {
    b.trend = Array.from({ length: 25 }, (_, i) => {
      const hh = nowH() - 24 + i, hod = ((hh % 24) + 24) % 24;
      const bad = b.faultFrom != null && hh >= b.faultFrom && hh > 0;
      return { h: hh, v: (bad ? b.eff : (bOf(b.id).id === "mandai" ? .63 : b.eff)) + (hod < 6 ? .03 : 0) + jit(.012) };
    });
  });

  /* ---------- alarms (from rules) and calls ---------- */
  const ALARMS = new Map(); // key -> { key, b, tag, kind, p, since, status, call }
  const SEED_SINCE = { "t4:AHU-07:sat": 7.8, "rh:AHU-05:dp": 6.5, "mah:AHU-03:vib": 8.3, "mandai:plant:plant": 3 };
  function evaluate() {
    const h = nowH(), seen = new Set();
    B.filter(live).forEach(b => {
      const add = (tag, kind, p, read, lim, issue, skill, dur) => {
        const key = `${b.id}:${tag}:${kind}`; seen.add(key);
        const a = ALARMS.get(key);
        if (a) Object.assign(a, { read, lim });
        else {
          ALARMS.set(key, { key, b: b.id, tag, kind, p, read, lim, issue, skill, dur, since: Math.min(h, SEED_SINCE[key] ?? h), status: "new", call: null });
          if (feedOn) log("Alarm", `${plainA(ALARMS.get(key))}`);
        }
      };
      b.units.forEach(u => {
        if (u.sat > u.sp + LIM.satOver) add(u.tag, "sat", b.crit && u.sat > u.sp + 3 ? 1 : 2, `Supply air ${f1(u.sat)} °C`, `Setpoint ${u.sp} °C`, "Supply air too warm", "AHU", 2);
        if (u.dp > LIM.dp) add(u.tag, "dp", b.crit ? 2 : 3, `Filter pressure ${Math.round(u.dp)} Pa`, `Limit ${LIM.dp} Pa`, "Filters blocked", "AHU", 1);
        if (u.vib > LIM.vib) add(u.tag, "vib", 2, `Fan vibration ${f1(u.vib)} mm/s`, `Limit ${LIM.vib} mm/s`, "Fan bearing wearing", "AHU", 2);
      });
      if (b.now.eff > LIM.eff || b.now.dt < LIM.dt) add("plant", "plant", 3, `${f2(b.now.eff)} kW per ton`, `Limit ${LIM.eff} kW per ton`, "Chillers wasting power", "CHW", 1.5);
    });
    ALARMS.forEach(a => { if (!seen.has(a.key) && a.status !== "cleared") { a.status = "cleared"; a.cleared = h; if (feedOn) log("Restored", `${bOf(a.b).short}. ${back(asCase(a))}`); } });
  }

  let callNo = 1040;
  const CALLS = [];
  function raise(key) {
    const a = ALARMS.get(key); if (!a || a.call) return;
    const b = bOf(a.b), c = { id: `C-${++callNo}`, src: "alarm", alarm: key, b: b.id, site: b.n, reg: b.reg, unit: a.tag === "plant" ? "Chiller plant" : a.tag, issue: a.issue, read: a.read, lim: a.lim, p: a.p, at: nowH(), dur: a.dur, skill: a.skill, status: "To schedule", job: null };
    a.call = c.id; a.status = "raised"; CALLS.unshift(c);
    return c;
  }
  // phoned-in calls already waiting
  [["ms", "FCU-03", "Water dripping from ceiling grille", 2, 8.9], ["gg", "FCU-01", "No cooling in the clubhouse", 2, 9.1]].forEach(([bid, u, d, p, at]) => {
    const b = bOf(bid); CALLS.push({ id: `C-${++callNo}`, src: "phone", b: bid, site: b.n, reg: b.reg, unit: u, issue: d, read: "Phoned in by the managing agent", p, at: Math.min(at, nowH()), dur: 1.5, skill: "DX", status: "To schedule", job: null });
  });

  /* ---------- today's jobs ---------- */
  let jobNo = 100;
  const JOBS = [
    { c: "C01", t: "svc", s: 8.5, e: 10.5, b: "pv", what: "Visit 6 of 6 · all fan coils" },
    { c: "C01", t: "svc", s: 11.5, e: 13.5, b: "ur", what: "Visit 6 of 6 · lobby and gym" },
    { c: "C02", t: "svc", s: 8, e: 12, b: "mandai", what: "Visit 4 of 4 · AHU servicing" },
    { c: "C02", t: "svc", s: 13, e: 16.5, b: "wdl", what: "Visit 6 of 6 · AHU servicing" },
    { c: "C03", t: "svc", s: 11, e: 15, b: "t4", what: "Visit 11 of 12 · departure hall AHUs" },
    { c: "C04", t: "cln", s: 9, e: 12, b: "srr", what: "Chemical cleaning · 4 AHU coils" },
    { c: "C04", t: "cln", s: 13.5, e: 15.5, b: "jd", what: "Steam cleaning · clubhouse units" },
    { c: "C05", t: "ins", s: 8, e: 18, site: "Changi Airport Terminal 5", reg: "e", what: "VRV indoor units, level 2" },
    { c: "C06", t: "smk", s: 8.5, e: 12.5, site: "Changi Airport Terminal 2", reg: "e", what: "Smoke control · commissioning tests" },
    { c: "C06", t: "smk", s: 14, e: 17, site: "Gardens by the Bay", reg: "c", what: "Smoke damper cycling" }
  ].map(j => ({ ...j, id: `J${++jobNo}`, site: j.site || bOf(j.b).n, reg: j.reg || bOf(j.b).reg }));
  // the Changi T4 alarm was raised before 08:00 and is already on Crew 03
  evaluate();
  { const c = raise("t4:AHU-07:sat"); c.at = 7.85; const j = { id: `J${++jobNo}`, c: "C03", t: "flt", s: 8.5, e: 10.5, b: "t4", site: c.site, reg: "e", what: `${c.unit} · ${c.issue}`, call: c.id }; JOBS.push(j); c.job = j.id; c.status = "Booked"; }
  const jobState = j => j.done ? "done" : j.inAt != null ? "live" : (j.t !== "flt" && j.e <= nowH()) ? "done" : j.s <= nowH() ? (j.e <= nowH() ? "over" : "live") : "";

  /* ---------- visits due, not yet booked ---------- */
  const VISITS = [
    { id: "V1", b: "ms", what: "Visit 4 of 4 · clubhouse units", dur: 2, skill: "DX", t: "svc" },
    { id: "V2", b: "rh", what: "Visit 11 of 12 · AHU servicing", dur: 3, skill: "AHU", t: "svc" },
    { id: "V3", b: "rr", what: "Visit 4 of 4 · kitchen exhaust and fan coils", dur: 2, skill: "DX", t: "svc" }
  ].map(v => ({ ...v, site: bOf(v.b).n, reg: bOf(v.b).reg, booked: false }));

  /* ---------- reports ---------- */
  let repNo = 2613;
  const REPORTS = [
    { no: "R-2613", b: "mandai", site: "SMRT Mandai Depot", unit: "AHU-02", kind: "Servicing", date: "Yesterday", crew: "Crew 02", status: "Awaiting signature",
      chain: [["Visit", "Yesterday 13:00–16:00", "Visit 3 of 4 · Crew 02"], ["Report", "Yesterday 16:20", "Filters washed, coils checked, drain cleared"]] },
    { no: "R-2611", b: "rh", site: "Raffles Hospital", unit: "AHU-02", kind: "Call-out", date: "Yesterday", crew: "Crew 03", status: "Signed",
      chain: [["Reading", "Yesterday 10:42", "Supply air 16.4 °C · setpoint 13 °C"], ["Alarm", "Yesterday 10:47", "P1 · supply air too warm"], ["Call", "Yesterday 10:51", "C-1037 raised by the ops desk"], ["Visit", "Yesterday 12:15–13:45", "Crew 03 · valve actuator replaced"], ["Report", "Yesterday 14:02", "Signed by the hospital's facilities manager"]] },
    { no: "R-2609", b: "wdl", site: "SMRT Woodlands Transport Hub", unit: "AHU-03", kind: "Call-out", date: "2 days ago", crew: "Crew 02", status: "Signed",
      chain: [["Reading", "Wed 08:05", "Filter pressure 296 Pa · limit 250 Pa"], ["Alarm", "Wed 08:05", "P3 · filters blocked"], ["Call", "Wed 08:30", "C-1031 raised by the ops desk"], ["Visit", "Wed 14:00–15:00", "Crew 02 · bag filters changed"], ["Report", "Wed 15:12", "Signed by SMRT depot engineer"]] },
    { no: "R-2605", b: "ur", site: "Urban Resorts, Cairnhill Road", unit: "FCU-02", kind: "Call-out", date: "3 days ago", crew: "Crew 04", status: "Signed",
      chain: [["Call", "Tue 09:20", "C-1026 · phoned in: noisy fan in the gym"], ["Visit", "Tue 13:30–14:30", "Crew 04 · fan motor replaced"], ["Report", "Tue 14:41", "Signed by the managing agent"]] }
  ];

  /* ---------- preloader ---------- */
  const boot = $("#boot"), bar = $("#bootBar");
  function load(ms) {
    boot.classList.remove("off", "spin");
    bar.style.transition = "none"; bar.style.setProperty("--p", 0); void bar.offsetWidth;
    bar.style.transition = `transform ${ms}ms cubic-bezier(.4,0,.2,1)`; bar.style.setProperty("--p", 1);
    setTimeout(() => boot.classList.add("spin"), ms * .35);
    setTimeout(() => boot.classList.add("off"), ms + 120);
  }

  /* ---------- menu + router ---------- */
  function paintFloors() {
    $("#aboutL").removeAttribute("aria-current");
    if (current === "about") $("#aboutL").setAttribute("aria-current", "page");
    $("#floors").innerHTML = FLOORS.filter(f => f.nav).map(f => `<li><a class="flr" href="#${f.id}"${f.id === current ? ' aria-current="page"' : ""}>${f.n}</a></li>`).join("");
  }
  const phone = () => innerWidth <= 860;
  let current = null, first = true, toDet = false;      // toDet: a link that names one building or report opens it straight away on a phone
  const route = () => { const h = location.hash.slice(1); if (h === "main" && current) return; show(byId[h] || byId.overview); };
  function show(f) {
    if (current === f.id && !first) return;
    current = f.id;
    $$("[data-view]").forEach(v => (v.hidden = v.dataset.view !== f.id));
    document.title = `${f.n} · Sentron Ops (concept)`;
    document.body.dataset.v = f.id; document.body.classList.toggle("det", toDet && phone()); toDet = false;
    render(); paintFloors();
    if (first) load(RM ? 150 : 900); else { scrollTo(0, 0); $("#main").focus({ preventScroll: true }); }
    first = false;
    setTimeout(scrollNow, 80);
  }
  addEventListener("hashchange", route);
  const go = id => { if (current === id) return render(); location.hash = id; };
  // on a phone, a list opens one thing at a time and the phone's own back button returns to the list
  function detail() {
    if (!phone()) return;
    if (!document.body.classList.contains("det")) { document.body.classList.add("det"); history.pushState({ det: 1 }, ""); }
    scrollTo(0, 0);
  }
  addEventListener("popstate", () => document.body.classList.remove("det"));

  /* ---------- shared bits ---------- */
  const txt = s => esc(String(s).replace(/ · /g, ", "));
  const bName = b => b.short || b.n.replace(/,.*$| Condominium$/, "");
  const siteName = s => { const b = bByName(s); return b ? bName(b) : s.replace("Changi Airport Terminal ", "Changi T"); };
  const tEl = Object.assign(document.createElement("div"), { className: "toast", role: "status" });
  document.body.append(tEl);
  let tT;
  function toast(m) { tEl.textContent = m; tEl.classList.add("on"); clearTimeout(tT); tT = setTimeout(() => tEl.classList.remove("on"), 3600); }
  const LIVE = B.filter(live);
  const ago = h => { const m = Math.max(0, Math.round((nowH() - h) * 60)); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${pad(m % 60)} min`; };
  function redraw(el, html) {        // only touch the page when something changed, and keep the keyboard where it was
    if (el.dataset.h === html) return;
    const a = document.activeElement, k = a && el.contains(a) && a.dataset.k;
    el.innerHTML = el.dataset.h = html;
    if (k) { const x = $$("[data-k]", el).find(e => e.dataset.k === k); x && x.focus({ preventScroll: true }); }
  }

  $("#siteList").innerHTML = B.map(b => `<option value="${esc(b.n)}">`).join("");
  $("#callForm").addEventListener("submit", e => {
    e.preventDefault();
    const f = e.target, site = f.site.value.trim(), u = f.unit.value.trim().toUpperCase(), d = f.d.value.trim(), p = +f.p.value;
    const miss = [!site && "site", !u && "unit tag", !d && "what the caller said"].filter(Boolean);
    $("#callErr").textContent = miss.length ? `Add the ${miss.join(", ")}.` : "";
    if (miss.length) { f[!site ? "site" : !u ? "unit" : "d"].focus(); return; }
    const b = bByName(site);
    const c = { id: `C-${++callNo}`, src: "phone", b: b ? b.id : null, site, reg: b ? b.reg : "c", unit: u, issue: d, read: "Phoned in", p, at: nowH(), dur: p === 1 ? 2 : 1.5, skill: /^AHU/.test(u) ? "AHU" : "DX", status: "To schedule", job: null };
    CALLS.unshift(c); f.reset(); $("#callDlg").close(); nSel = c.id; log("Call", `${c.id} phoned in · ${site} ${u}: ${d}`); render(); paintFloors();
    openCase(c.id);
  });

  /* =====================================================================
     CREWS: put waiting work on a crew, with skills, clashes and travel checked
     ===================================================================== */
  function pool() {
    return [
      ...CALLS.filter(c => c.status === "To schedule").map(c => ({ id: c.id, kind: "call", t: "flt", site: c.site, reg: c.reg, unit: c.unit, what: `${c.unit} · ${c.issue}`, read: c.read, p: c.p, dur: c.dur, skill: c.skill, call: c })),
      ...VISITS.filter(v => !v.booked).map(v => ({ id: v.id, kind: "visit", t: v.t, site: v.site, reg: v.reg, what: v.what, dur: v.dur, skill: v.skill, p: 9, visit: v }))
    ].sort((a, b) => a.p - b.p);
  }
  const lane = cid => JOBS.filter(j => j.c === cid).sort((a, b) => a.s - b.s);
  function fits(cid, s, dur, reg) {
    if (s < q15(nowH()) || s + dur > 18) return false;
    return lane(cid).every(j => s + dur + travel(reg, j.reg) <= j.s || s >= j.e + travel(j.reg, reg));
  }
  function earliest(cid, from, dur, reg) {
    for (let s = Math.max(q15(nowH()), q15(from)); s + dur <= 18; s += .25) if (fits(cid, s, dur, reg)) return s;
    return null;
  }
  function suggestions(it) {
    return CREWS.filter(c => c.sk.includes(it.skill)).map(c => {
      const s = earliest(c.id, nowH(), it.dur, it.reg); if (s == null) return null;
      const prev = lane(c.id).filter(j => j.e <= s).pop();
      return { c, s, tr: prev ? travel(prev.reg, it.reg) : 0, from: prev ? REG[prev.reg] : null };
    }).filter(Boolean).sort((a, b) => a.s - b.s).slice(0, 3);
  }
  let poolSel = null, freshJob = null;
  function book(it, cid, s) {
    const j = { id: `J${++jobNo}`, c: cid, t: it.t, s, e: s + it.dur, site: it.site, reg: it.reg, what: it.what, b: it.call ? it.call.b : it.visit.b };
    if (it.call) { j.call = it.call.id; it.call.job = j.id; it.call.status = "Booked"; }
    else it.visit.booked = true;
    JOBS.push(j); freshJob = j.id; poolSel = null;
    log("Dispatch", `${it.call ? it.call.id : it.what.split(" · ")[0]} · ${it.site} booked on ${crew(cid).n}, ${hm(s)}–${hm(s + it.dur)}`);
    if (it.call && it.call.alarm) fold("mtc", (nowH() - ALARMS.get(it.call.alarm).since) * 60);
    render(); paintFloors();
    toast(`${it.site} booked on ${crew(cid).n}, ${hm(s)}–${hm(s + it.dur)}`);
  }
  const SKP = { AHU: "air units", CHW: "chillers", DX: "split units", SMK: "smoke fans", CLN: "coil cleaning" };
  const jobW = s => txt(s).replace(/, ([A-Z])(?=[a-z])/g, m => m.toLowerCase());
  const cap = s => s[0].toUpperCase() + s.slice(1);
  function dispatchView() {
    const items = pool(), row = it => {
      const open = poolSel === it.id, sug = open ? suggestions(it) : [];
      return `<li class="pc${open ? " open" : ""}" data-pool="${it.id}"><button class="pc__b nr" type="button" aria-expanded="${open}" data-k="p:${it.id}"><i class="nr__m ${it.kind === "call" ? "" : "fixed"}" aria-hidden="true"></i><b>${esc(siteName(it.site))}</b><span>${txt(it.kind === "call" ? it.call.issue : it.what)}</span><em>${it.dur} h</em></button>
        ${open ? `<div class="sug">${sug.length ? `<p>Best times</p>${sug.map(x => `<button type="button" data-book="${it.id}" data-c="${x.c.id}" data-s="${x.s}"><b>${x.c.n}</b><span>${x.from ? `${Math.round(x.tr * 60)} min drive` : "First job today"}</span><em>${hm(x.s)}</em></button>`).join("")}` : `<p>No trained crew is free for ${it.dur} h before 18:00.</p>`}</div>` : ""}</li>`;
    };
    const calls = items.filter(i => i.kind === "call"), vis = items.filter(i => i.kind === "visit");
    redraw($("#pool"), items.length ? (calls.length ? `<li><h2>Problems waiting<span>${calls.length}</span></h2></li>${calls.map(row).join("")}` : "") + (vis.length ? `<li><h2>Visits due<span>${vis.length}</span></h2></li>${vis.map(row).join("")}` : "") : `<li class="nl__0">Nothing is waiting. Every problem and visit is on a crew.</li>`);
    $("#poolHow").hidden = !items.length;
    lanes(items.find(i => i.id === poolSel));
  }
  function lanes(pick) {
    const sug = pick ? suggestions(pick) : [];
    $("#hours").innerHTML = Array.from({ length: 10 }, (_, i) => `<span>${Math.abs(8.2 + i - nowH()) < .42 ? "" : `${pad(8 + i)}:00`}</span>`).join("");
    $("#lanesBody").innerHTML = CREWS.map(c => {
      const js = lane(c.id), booked = js.reduce((t, j) => t + (j.e - j.s), 0), sl = sug.find(x => x.c.id === c.id);
      let trv = "";
      js.forEach((j, i) => { const p = js[i - 1]; if (p && p.reg !== j.reg) { const t = travel(p.reg, j.reg); trv += `<i class="trv" style="--s:${(j.s - t - 8) / 10};--w:${t / 10}" title="${Math.round(t * 60)} min drive from the ${REG[p.reg]}"></i>`; } });
      return `<div class="lane${pick && !c.sk.includes(pick.skill) ? " no" : ""}" data-lane="${c.id}"><div class="lane__lbl"><b>${c.n}</b><span>${cap(c.sk.map(k => SKP[k]).join(", "))}</span><span>${c.size} people, ${booked} h booked</span></div>${trv}
        ${js.map(j => {
          const st = jobState(j), w = { done: "Done", live: "On site", over: "Running over" }[st];
          return `<button class="job ${j.t === "flt" ? "flt" : ""} ${st}${freshJob === j.id ? " new" : ""}" type="button" data-job="${j.id}" style="--s:${(j.s - 8) / 10};--w:${(j.e - j.s) / 10}" title="${esc(j.site)}"><em>${hm(j.s)}–${hm(j.e)}${w ? `<i>, ${w.toLowerCase()}</i>` : ""}</em><b>${esc(siteName(j.site))}</b><span>${jobW(j.what)}</span></button>`;
        }).join("")}${sl ? `<button class="slot" type="button" data-book="${pick.id}" data-c="${c.id}" data-s="${sl.s}" style="--s:${(sl.s - 8) / 10};--w:${pick.dur / 10}"><b>Book ${hm(sl.s)}</b></button>` : ""}</div>`;
    }).join("");
    freshJob = null;
  }
  $("#lanes").addEventListener("scroll", e => $(".lanes__in").style.setProperty("--sx", e.target.scrollLeft + "px"), { passive: true });
  const scrollNow = () => { const L = $("#lanes"); if (L.offsetParent && L.scrollWidth > L.clientWidth) L.scrollLeft = Math.max(0, P(nowH()) * (L.scrollWidth - 168) - L.clientWidth / 2 + 168); };
  $("#pool").addEventListener("click", e => {
    const b = e.target.closest(".pc__b"); if (!b || dragMoved) return;
    const id = b.closest("[data-pool]").dataset.pool; poolSel = poolSel === id ? null : id; dispatchView();
    const nb = $(`[data-pool="${id}"] .pc__b`); nb && nb.focus();
  });

  // drag a pool card onto a lane
  const ghost = $("#ghost");
  let drag = null, dragMoved = false;
  $("#pool").addEventListener("pointerdown", e => {
    const card = e.target.closest(".pc__b"); if (!card || e.button !== 0) return;
    const it = pool().find(i => i.id === card.closest("[data-pool]").dataset.pool);
    drag = { it, x: e.clientX, y: e.clientY, on: false }; dragMoved = false;
  });
  addEventListener("pointermove", e => {
    if (!drag) return;
    if (!drag.on && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 6) {
      drag.on = dragMoved = true; ghost.hidden = false; document.body.classList.add("dragging");
      ghost.innerHTML = `<b>${esc(drag.it.site)}</b><span>${drag.it.dur} h · ${SKP[drag.it.skill]}</span>`;
    }
    if (!drag.on) return;
    e.preventDefault();
    ghost.style.transform = `translate(${e.clientX + 12}px,${e.clientY + 12}px)`;
    $$(".lane").forEach(l => l.classList.remove("over", "nope"));
    const ln = document.elementFromPoint(e.clientX, e.clientY)?.closest("[data-lane]");
    if (ln) {
      const ok = crew(ln.dataset.lane).sk.includes(drag.it.skill);
      ln.classList.add(ok ? "over" : "nope");
      const r = $(".lanes__body").getBoundingClientRect();
      const s = Math.round((8 + ((e.clientX - r.left) / (r.width)) * 10) * 4) / 4;
      ghost.querySelector("span").textContent = ok ? `Drop at about ${hm(Math.max(8, s))}` : `${crew(ln.dataset.lane).n} isn't trained for ${SKP[drag.it.skill]}`;
      drag.lane = ln.dataset.lane; drag.s = s; drag.ok = ok;
    } else drag.lane = null;
  }, { passive: false });
  addEventListener("pointercancel", () => { if (drag) { drag = null; ghost.hidden = true; document.body.classList.remove("dragging"); $$(".lane").forEach(l => l.classList.remove("over", "nope")); } });
  addEventListener("pointerup", () => {
    if (!drag) return;
    const d = drag; drag = null; ghost.hidden = true; document.body.classList.remove("dragging");
    $$(".lane").forEach(l => l.classList.remove("over", "nope"));
    if (!d.on || !d.lane) return setTimeout(() => (dragMoved = false), 0);
    setTimeout(() => (dragMoved = false), 0);
    if (!d.ok) return toast(`${crew(d.lane).n} isn't trained for ${SKP[d.it.skill]}`);
    const s = earliest(d.lane, Math.max(d.s, 8), d.it.dur, d.it.reg);
    if (s == null) return toast(`${crew(d.lane).n} has no room for ${d.it.dur} h before 18:00`);
    book(d.it, d.lane, s);
    if (Math.abs(s - d.s) > .2) toast(`Moved to ${hm(s)} on ${crew(d.lane).n} to clear other jobs and travel`);
  });

  /* =====================================================================
     BUILDINGS: every client, its visits, chillers, equipment and reports
     ===================================================================== */
  let ctSel = 0;
  const planned = b => Array.from({ length: b.plan }, (_, k) => (b.start + Math.round((k * 12) / b.plan)) % 12).sort((a, c) => a - c);
  const nextVisit = b => {
    const m = planned(b)[b.done], t = sgt().getMonth();
    if (m == null) return { m: null, s: "all done" };
    const job = JOBS.some(j => j.b === b.id && j.t === "svc" && !j.done);
    return { m: Math.max(m, t), s: job ? "today" : m <= t ? "due now" : MONTHS[m] };
  };
  const kinds = b => (live(b) ? `${b.units.length} air units, ${b.chillers[1]} chillers` : `${b.units.length} split units`);
  const pvs = b => { const p = b.now; return [["Cooling now", Math.round(p.load), "tons"], ["Power used", Math.round(p.kw), "kW"], ["Power per ton", f2(p.eff), "kW", p.eff > LIM.eff, `Limit ${LIM.eff}`], ["Water going out", f1(p.chws), "°C"], ["Water coming back", f1(p.chwr), "°C", p.dt < LIM.dt, "Too cold"]]; };
  const uBad = u => ({ sat: u.sat > u.sp + LIM.satOver, dp: u.dp > LIM.dp, vib: u.vib > LIM.vib });
  function trend(b) {
    const W = 720, H = 190, L = 34, R = 8, T = 16, Bm = 26, lo = .5, hi = .9, x = i => L + (i / 24) * (W - L - R), y = v => T + (H - T - Bm) * (1 - (Math.min(hi, v) - lo) / (hi - lo));
    return `<div class="tr" id="trend"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Power per ton over the last 24 hours, now ${f2(b.trend[24].v)} kW">
      ${[.5, .6, .7, .8, .9].map(v => `<line class="gl" x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}"/><text x="0" y="${y(v) + 4}">${v.toFixed(1)}</text>`).join("")}
      ${[0, 6, 12, 18, 24].map(i => `<text x="${x(i)}" y="${H - 4}" text-anchor="${i === 24 ? "end" : i ? "middle" : "start"}">${i === 24 ? "Now" : hmd(b.trend[i].h)}</text>`).join("")}
      <line class="lim" x1="${L}" x2="${W - R}" y1="${y(LIM.eff)}" y2="${y(LIM.eff)}"/><text class="lim-t" x="${W - R}" y="${y(LIM.eff) - 6}" text-anchor="end">Limit ${LIM.eff}</text>
      <polyline points="${b.trend.map((d, i) => `${x(i).toFixed(1)},${y(d.v).toFixed(1)}`).join(" ")}"${b.now.eff > LIM.eff ? ' class="bad"' : ""}/><circle class="xd" r="5" hidden/><rect class="hit" x="${L}" y="0" width="${W - L - R}" height="${H}"/></svg><div class="tip" hidden></div></div>`;
  }
  function bindTrend(b) {
    const box = $("#trend"); if (!box) return;
    const svg = $("svg", box), tip = $(".tip", box), dot = $(".xd", box);
    svg.addEventListener("pointermove", e => {
      const r = svg.getBoundingClientRect(), i = Math.max(0, Math.min(24, Math.round(((((e.clientX - r.left) / r.width) * 720 - 34) / 678) * 24))), d = b.trend[i], cx = 34 + (i / 24) * 678, cy = 16 + 148 * (1 - (Math.min(.9, d.v) - .5) / .4);
      dot.setAttribute("cx", cx); dot.setAttribute("cy", cy); dot.removeAttribute("hidden"); tip.hidden = false;
      tip.textContent = `${i === 24 ? "Now" : hmd(d.h)}: ${f2(d.v)} kW`; tip.style.left = `${Math.min(r.width - 60, Math.max(60, (cx / 720) * r.width))}px`; tip.style.top = `${(cy / 190) * r.height}px`;
    });
    svg.addEventListener("pointerleave", () => { tip.hidden = true; dot.setAttribute("hidden", ""); });
  }
  function buildingsView() {
    const all = cases(), row = (b, i) => {
      const ks = all.filter(k => k.b === b && k.st !== "fixed"), nw = ks.find(k => k.st === "new");
      return `<li><button class="nr" type="button" data-bld="${i}" data-k="b:${b.id}" aria-current="${i === ctSel}"><i class="nr__m ${nw ? "" : ks.length ? "site" : "none"}" aria-hidden="true"></i><b>${esc(bName(b))}</b><span>${ks.length ? esc(say(nw || ks[0])[0]) : `${b.sec}, ${b.units.length} units`}</span></button></li>`;
    }, grp = f => B.map((b, i) => (f(b) ? row(b, i) : "")).join("");
    redraw($("#ctList"), `<h2>With sensors<span>${LIVE.length}</span></h2><ul>${grp(live)}</ul><h2>Checked on visits<span>${B.length - LIVE.length}</span></h2><ul>${grp(b => !live(b))}</ul>`);
    const b = B[ctSel], nx = nextVisit(b), ms = planned(b).map((m, i) => (i === b.done ? nx.m : m)), reps = REPORTS.filter(r => r.b === b.id), ks = all.filter(k => k.b === b && k.st !== "fixed"), lv = live(b);
    const last = (u, t) => { const h = u.hist.find(x => x.t === t || (t === "Service" && x.t === "Call-out")); return h ? h.d : "–"; };
    $("#ctDet").innerHTML = `<header class="dh"><div><h2>${esc(b.n)}</h2><p>${b.sec}, ${REG[b.reg].toLowerCase()} Singapore. ${kinds(b)}. Contract renews ${b.renew}.</p></div><button class="nbtn nbtn--line" type="button" data-case="${esc(ks.length ? ks[0].id : `b:${b.id}`)}">See it on Now</button></header>
      ${ks.length ? `<ul class="bk">${ks.map(k => `<li><button type="button" data-case="${esc(k.id)}"><i class="nr__m ${k.st}" aria-hidden="true"></i><b>${esc(say(k)[0])}</b><span>${k.st === "new" ? "Needs a crew" : k.st === "site" ? `${crew(k.job.c).n} is on site` : `${crew(k.job.c).n} arrives ${hm(k.job.s)}`}</span></button></li>`).join("")}</ul>` : ""}
      <section><h3>Visits this year</h3><p class="dp">${b.done} of ${b.plan} done${nx.m == null ? "" : `, the next one is ${/today|now/.test(nx.s) ? nx.s : `in ${nx.s}`}`}.</p>
        <ol class="yr">${MONTHS.map((m, i) => { const n = ms.indexOf(i); return `<li class="${n < 0 ? "" : n < b.done ? "done" : n === b.done ? "next" : "plan"}"><span>${m}</span><i class="vh">${n < 0 ? "no visit" : n < b.done ? "done" : "planned"}</i></li>`; }).join("")}</ol></section>
      ${lv ? `<section><h3>Chillers</h3><p class="dp">Live, read every 5 seconds. ${b.chillers[0]} of ${b.chillers[1]} running.</p><dl class="pv">${pvs(b).map(([n, v, u, bad, why]) => `<div class="${bad ? "bad" : ""}"><dt>${n}</dt><dd><b data-pv="${n}">${v}</b> ${u}</dd>${bad ? `<dd class="pv__w">${why}</dd>` : ""}</div>`).join("")}</dl>
        <h4>Power per ton, last 24 hours</h4><p class="dp">Lower is better.</p>${trend(b)}</section>` : ""}
      <section><h3>Equipment</h3><p class="dp">Pick a unit to see its history.</p>
        <table class="eq${lv ? "" : " eq--v"}"><thead><tr><th scope="col">Room</th><th scope="col">Unit</th>${lv ? `<th scope="col">Air out</th><th scope="col">Filter</th><th scope="col">Fan</th>` : ""}<th scope="col">Serviced</th><th scope="col">Filters done</th></tr></thead><tbody>${b.units.map(u => { const x = uBad(u); return `<tr><th scope="row"><button type="button" data-unit="${b.id}:${u.tag}" data-k="u:${u.tag}">${u.zone}</button></th><td>${u.tag}</td>${lv ? `<td data-l="Air out" class="${x.sat ? "bad" : ""}" data-u="${u.tag}:sat">${f1(u.sat)} °C</td><td data-l="Filter" class="${x.dp ? "bad" : ""}" data-u="${u.tag}:dp">${Math.round(u.dp)} Pa</td><td data-l="Fan" class="${x.vib ? "bad" : ""}" data-u="${u.tag}:vib">${f1(u.vib)} mm/s</td>` : ""}<td data-l="Serviced">${last(u, "Service")}</td><td data-l="Filters">${last(u, "Filters")}</td></tr>`; }).join("")}</tbody></table></section>
      <section><h3>Reports</h3>${reps.length ? `<ul class="rl">${reps.map(r => `<li><button type="button" data-rep="${r.no}"><b>${r.no}</b><span>${r.kind}, ${esc(r.unit)}</span><em>${r.date}</em></button></li>`).join("")}</ul>` : `<p class="dp">None this week.</p>`}</section>`;
    bindTrend(b);
  }
  function bldLive() {               // numbers only, so nothing jumps while you read
    const b = B[ctSel]; if (!live(b)) return;
    pvs(b).forEach(([n, v]) => { const e = $(`[data-pv="${n}"]`); if (e) e.textContent = v; });
    b.units.forEach(u => [["sat", `${f1(u.sat)} °C`], ["dp", `${Math.round(u.dp)} Pa`], ["vib", `${f1(u.vib)} mm/s`]].forEach(([k, v]) => { const e = $(`[data-u="${u.tag}:${k}"]`); if (e) e.textContent = v; }));
  }

  /* =====================================================================
     REPORTS: each report traced back to what started it, plus how the week is going
     ===================================================================== */
  let rpSel = null;                  // "week", "log" or a report number
  const line = m => {
    const W = 360, H = 84, vs = m.hist.concat(m.tgt), lo = Math.min(...vs), hi = Math.max(...vs), x = i => 4 + (i / 11) * (W - 10), y = v => 8 + (H - 16) * (1 - (v - lo) / (hi - lo));
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Last 12 weeks, from ${fmtM(m, m.hist[0])} to ${fmtM(m, m.hist[11])}. Target ${m.tgt}."><line x1="0" x2="${W}" y1="${y(m.tgt)}" y2="${y(m.tgt)}"/><polyline points="${m.hist.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ")}"/><circle cx="${x(11)}" cy="${y(m.hist[11])}" r="4.500"/></svg>`;
  };
  function weekH() {
    const U = { vis: "visits", mtc: "min", rep: "%", mtr: "h" };
    return `<header class="dh"><div><h2>How we're doing</h2><p>This week, next to the last 12 weeks. The dashed line is the target.</p></div></header><div class="wk">${MET.map(m => {
      const v = m.hist[11], p = m.hist[7], ok = m.up ? v >= m.tgt : v <= m.tgt, d = Math.abs(v - p), flat = d < (m.d ? .05 : .5), better = m.up ? v > p : v < p;
      return `<section><div><h3>${m.n}</h3><p class="dp">${m.how}.</p></div><p class="wk__v"><b>${fmtM(m, v)}</b> ${U[m.id]}</p><p class="wk__t"><b>${ok ? "On target" : "Not there yet"}</b><span>Target ${m.up ? "at least" : "under"} ${m.tgt}${m.id === "rep" ? "" : " "}${U[m.id]}. ${flat ? "Same as 4 weeks ago." : `${better ? "Better" : "Worse"} than 4 weeks ago (${fmtM(m, p)}).`}</span></p>${line(m)}</section>`;
    }).join("")}</div>`;
  }
  const KW = { Alarm: "Problem spotted", Restored: "Back to normal", Call: "Call", Dispatch: "Crew booked", Visit: "Visit", Report: "Report" };
  function logH() {
    const ev = FEED.filter(e => e.k !== "BMS"), n = k => ev.filter(e => e.k === k).length, P1 = (c, a, b) => `${c} ${c === 1 ? a : b}`;
    return `<header class="dh"><div><h2>Today's activity</h2><p>${P1(n("Alarm"), "problem", "problems")} spotted, ${P1(n("Restored"), "reading", "readings")} back to normal, ${P1(n("Report"), "report", "reports")} filed or signed.</p></div></header>
      <ol class="lg">${ev.map(e => `<li><time>${hmd(e.h)}</time><i class="nr__m ${e.k === "Alarm" ? "" : e.k === "Restored" || e.k === "Report" ? "fixed" : "site"}" aria-hidden="true"></i><b>${KW[e.k]}</b><span>${txt(e.t)}</span></li>`).join("")}</ol>`;
  }
  const STEP = { Reading: "What the sensor saw", Alarm: "Problem spotted", Call: "Call logged", Visit: "Crew on site", Report: "Report filed" };
  function reportsView() {
    const sign = REPORTS.filter(r => r.status !== "Signed"), done = REPORTS.filter(r => r.status === "Signed");
    if (!rpSel) rpSel = sign.length ? sign[0].no : "week";
    const row = r => `<li><button class="nr" type="button" data-rep="${r.no}" data-k="r:${r.no}" aria-current="${r.no === rpSel}"><i class="nr__m ${r.status === "Signed" ? "none" : "sent"}" aria-hidden="true"></i><b>${esc(siteName(r.site))}</b><span>${r.kind}, ${esc(r.unit)}</span><em>${r.no}</em></button></li>`;
    const top = (id, n, s) => `<li><button class="nr" type="button" data-rep="${id}" data-k="r:${id}" aria-current="${id === rpSel}"><i class="nr__m none" aria-hidden="true"></i><b>${n}</b><span>${s}</span></button></li>`;
    redraw($("#rpList"), `${sign.length ? `<h2>Waiting for a signature<span>${sign.length}</span></h2><ul>${sign.map(row).join("")}</ul>` : ""}<h2>Signed this week<span>${done.length}</span></h2><ul>${done.map(row).join("")}</ul><h2>Summaries</h2><ul>${top("week", "How we're doing", "Visits, speed and repeat faults")}${top("log", "Today's activity", "Everything, newest first")}</ul>`);
    const r = REPORTS.find(x => x.no === rpSel), el = $("#rpDet");
    if (!r) { el.innerHTML = rpSel === "log" ? logH() : weekH(); return; }
    const sg = r.status === "Signed", b = r.b && bOf(r.b), has = b && b.units.some(u => u.tag === r.unit), who = (r.chain.find(x => /^Signed by/.test(x[2])) || [])[2];
    const steps = r.chain.filter(c => c[0] !== "Reading" || !r.chain.some(x => x[0] === "Alarm")), rd = r.chain.find(c => c[0] === "Reading");
    el.innerHTML = `<article class="sh"><header><svg aria-hidden="true"><use href="#mark"/></svg><p>Service report<b>${r.no}</b></p></header>
        <h2>${esc(r.site)}</h2>
        <dl class="sh__f"><div><dt>Job</dt><dd>${r.kind}</dd></div><div><dt>Unit</dt><dd>${esc(r.unit)}</dd></div><div><dt>Crew</dt><dd>${r.crew}</dd></div><div><dt>Date</dt><dd>${r.date}</dd></div></dl>
        <h3>What happened</h3><ol class="ntl sh__s">${steps.map(c => `<li class="on"><div><b>${STEP[c[0]]}</b><p>${txt(c[0] === "Alarm" && rd ? `${c[2].replace(/^P\d · /, "")}. ${rd[2]}` : c[2]).replace(/^./, x => x.toUpperCase())}</p></div><span>${txt(c[1])}</span></li>`).join("")}</ol>
        ${r.checks ? `<h3>What was done</h3><ul class="sh__c">${r.checks.map(x => `<li><svg viewBox="0 0 16 16" aria-hidden="true"><path d="m3 8.500 3.200 3.200L13 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>${x}</li>`).join("")}</ul>` : ""}
        <footer><p>${sg ? (who || "Signed by the client") : "Waiting for the client's signature"}</p></footer></article>
      <div class="sh__a">${sg ? "" : `<button class="nbtn" type="button" data-sign="${r.no}">Mark as signed</button>`}<button class="nbtn nbtn--line" type="button" id="prn">Print or save as PDF</button>${has ? `<button class="nbtn nbtn--line" type="button" data-unit="${r.b}:${r.unit}">See ${r.unit}</button>` : ""}</div>`;
  }

  /* =====================================================================
     SIDE PANEL: one job (finish the visit) or one unit (readings and history)
     ===================================================================== */
  const drawer = $("#drawer"), scrim = $("#scrim");
  let lastFocus;
  const CHECK = { svc: ["Filters washed or changed", "Coil and fins checked", "Drain tray cleared", "Readings logged"], cln: ["Chemical applied to coil", "Ten-minute condensation cycle", "Tray emptied, drain flushed", "Steam rinse"], flt: ["Fault found", "Part replaced or repaired", "Unit re-tested, reading back in range", "Site briefed"], ins: ["Permit to work", "Units hung and levelled", "Day log submitted"], smk: ["Fans run on fire mode", "Dampers cycled", "Witness signed"] };
  function openDrawer(html) {
    lastFocus = document.activeElement; $("#drBody").innerHTML = html;
    drawer.hidden = scrim.hidden = false;
    requestAnimationFrame(() => { drawer.classList.add("on"); scrim.classList.add("on"); $(".drawer__x").focus(); });
  }
  function closeDrawer() {
    if (drawer.hidden) return;
    drawer.classList.remove("on"); scrim.classList.remove("on");
    setTimeout(() => (drawer.hidden = scrim.hidden = true), RM ? 0 : 400);
    lastFocus && document.contains(lastFocus) && lastFocus.focus();
  }
  function openJob(id) {
    const j = JOBS.find(x => x.id === id), c = crew(j.c), st = jobState(j), call = j.call && CALLS.find(x => x.id === j.call);
    const can = (j.t === "flt" || j.t === "svc" || j.t === "cln") && !j.done && j.b;
    openDrawer(`<h2 class="dr__h" id="drH">${esc(siteName(j.site))}</h2><p class="np__s">${TYPES[j.t].n}. ${jobW(j.what)}.</p>
      <dl class="nd"><div><dt>Crew</dt><dd>${c.n}, ${c.size} people</dd></div><div><dt>Time</dt><dd>${hm(j.s)} to ${hm(j.e)}</dd></div><div><dt>Status</dt><dd>${{ live: "On site", over: "Running over", done: "Done" }[st] || "Booked"}</dd></div>${call ? `<div><dt>Why</dt><dd>${txt(call.src === "alarm" ? `${call.read} (${call.lim.toLowerCase()})` : `Phoned in at ${hm(call.at)}`)}</dd></div>` : ""}</dl>
      ${can && st === "" ? `<button class="nbtn" type="button" data-checkin="${j.id}">Skip ahead to ${hm(j.s)}</button><p class="np__n">Skipping ahead is only in this demo. The checklist opens when the crew is on site.</p>`
      : can ? `<fieldset class="nk" id="ck"><legend>What ${c.n} has done</legend>${CHECK[j.t].map(x => `<label><input type="checkbox">${x}</label>`).join("")}</fieldset><button class="nbtn" type="button" data-complete="${j.id}" disabled>Finish and file the report</button><p class="np__n" id="ckHint">Tick every step to finish the job.</p>` : ""}`);
  }
  function openUnit(key) {
    const [bid, tg] = key.split(":"), b = bOf(bid), u = b.units.find(x => x.tag === tg); if (!u) return;
    const k = cases().find(x => x.b === b && x.tag === tg && x.st !== "fixed"), x = live(b) && uBad(u);
    openDrawer(`<h2 class="dr__h" id="drH">${u.zone}</h2><p class="np__s">${u.tag} at ${esc(bName(b))}. ${live(b) ? "A large air unit fed by the chillers." : "A split unit. It has no sensors, so readings are taken on visits."}</p>
      ${live(b) ? `<dl class="nd"><div class="${x.sat ? "bad" : ""}"><dt>Air coming out</dt><dd>${f1(u.sat)} °C, set to ${u.sp}</dd></div><div class="${x.dp ? "bad" : ""}"><dt>Pressure across the filters</dt><dd>${Math.round(u.dp)} Pa, limit ${LIM.dp}</dd></div><div class="${x.vib ? "bad" : ""}"><dt>Fan vibration</dt><dd>${f1(u.vib)} mm/s, limit ${LIM.vib}</dd></div></dl>` : ""}
      ${k ? `<button class="nbtn" type="button" data-case="${esc(k.id)}">${esc(say(k)[0])}: open it</button>` : ""}
      <h3 class="dr__k">History</h3><ol class="ntl">${u.hist.map(h => `<li class="on"><div><b>${h.t}</b><p>${txt(h.x)}</p></div><span>${h.d}</span></li>`).join("")}</ol>`);
  }
  // completing a visit closes the loop
  function complete(id) {
    const j = JOBS.find(x => x.id === id); if (!j || j.done) return;
    const h = nowH(); j.done = true;
    const c = crew(j.c), call = j.call && CALLS.find(x => x.id === j.call), b = bOf(j.b);
    const no = `R-${++repNo}`, chain = [];
    let unitTag = call ? call.unit : "All units";
    if (call) {
      call.status = "Done";
      if (call.alarm) {
        const a = ALARMS.get(call.alarm);
        chain.push(["Reading", `Today ${hm(a.since)}`, `${a.read} · ${a.lim}`], ["Alarm", `Today ${hm(a.since)}`, `P${a.p} · ${a.issue}`]);
        // fix the cause, so the reading falls back in range
        fold("mtr", h - a.since);
        if (a.tag === "plant") Object.assign(b, { eff: .63, dt: 5.5 });
        else { const u = b.units.find(x => x.tag === a.tag); Object.assign(u.base, a.kind === "sat" ? { sat: u.sp + .1 } : a.kind === "dp" ? { dp: 150 } : { vib: 1.8 }); }
      }
      chain.push(["Call", `Today ${hm(call.at)}`, `${call.id} · ${call.src === "alarm" ? "raised by the ops desk" : `phoned in: ${call.issue}`}`]);
    }
    chain.push(["Visit", j.inAt != null ? `Today, checked in ${hm(j.inAt)} · booked ${hm(j.s)}` : `Today ${hm(j.s)}–${hm(j.e)}`, `${c.n} · ${j.what}`], ["Report", `Today ${hm(h)}`, "Filed from site, waiting for signature"]);
    const u = b && b.units.find(x => x.tag === unitTag);
    if (u) u.hist.unshift({ d: dstr(0), t: call ? "Call-out" : "Service", x: `${j.what} · ${c.n} · ${no}` });
    else if (b) b.units.forEach(x => x.hist.unshift({ d: dstr(0), t: "Service", x: `Routine servicing · ${c.n} · ${no}` }));
    REPORTS.unshift({ no, b: j.b, site: j.site, unit: unitTag, kind: call ? "Call-out" : TYPES[j.t].n, date: "Today", crew: c.n, status: "Awaiting signature", chain, checks: CHECK[j.t] });
    if (j.t === "svc") b.done = Math.min(b.plan, b.done + 1);
    MET[0].hist[11]++;
    log("Report", `${no} filed from site · ${j.site} · ${c.n}`);
    tick(); evaluate(); closeDrawer(); render(); paintFloors();
    toast(`${no} filed for ${j.site}${call && call.alarm ? ". Alarm cleared." : ""}`);
  }

  /* ---------- clicks shared by every page ---------- */
  document.addEventListener("click", e => {
    const t = e.target, on = k => { const x = t.closest(`[data-${k}]`); return x && x.dataset[k]; }; let v;
    if ((v = on("case"))) { closeDrawer(); if (current !== "overview") { nSel = v; toDet = true; return go("overview"); } return openCase(v); }
    if ((v = on("book"))) { const x = t.closest("[data-book]"); return book(pool().find(i => i.id === v), x.dataset.c, +x.dataset.s); }
    if ((v = on("job"))) return openJob(v);
    if ((v = on("unit"))) return openUnit(v);
    if ((v = on("bld"))) { ctSel = +v; buildingsView(); $("#ctDet").scrollTop = 0; return detail(); }
    if ((v = on("ctgo"))) { ctSel = +v; toDet = true; return go("buildings"); }
    if ((v = on("rep"))) { rpSel = v; if (current !== "reports") { toDet = true; return go("reports"); } reportsView(); $("#rpDet").scrollTop = 0; return detail(); }
    if ((v = on("checkin"))) { const j = JOBS.find(x => x.id === v); j.inAt = nowH(); log("Visit", `${crew(j.c).n} checked in on site · ${j.site}`); render(); return openJob(v); }
    if ((v = on("complete"))) return complete(v);
    if ((v = on("sign"))) { REPORTS.find(x => x.no === v).status = "Signed"; log("Report", `${v} signed by the client`); render(); return toast(`${v} is signed`); }
    if (t.closest("#prn")) return print();
    if (t.closest("[data-back]")) return history.state && history.state.det ? history.back() : document.body.classList.remove("det");
    if (t.closest("[data-close]") || t === scrim) closeDrawer();
  });
  document.addEventListener("change", e => {
    if (!e.target.closest("#ck")) return;
    const all = $$("#ck input"), n = all.filter(i => i.checked).length;
    $("[data-complete]").disabled = n < all.length; $("#ckHint").textContent = n < all.length ? `${n} of ${all.length} done.` : "Ready to file.";
  });
  addEventListener("keydown", e => {
    if (drawer.hidden) return;
    if (e.key === "Escape") closeDrawer();
    if (e.key === "Tab") {
      const f = $$("a,button:not([disabled]),input", drawer), a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    }
  });

  /* =====================================================================
     THIS WEEK'S NUMBERS and the activity log
     ===================================================================== */
  // weekly delivery metrics, oldest first (SAMPLE history). This week's point also takes in what happens in this session.
  const MET = [
    { id: "vis", n: "Visits completed", u: "this week", up: true, d: 0, hist: [41, 44, 43, 46, 45, 48, 47, 50, 49, 52, 51, 54], tiers: [50, 40, 30], tgt: 50, how: "Servicing, cleaning and call-outs closed with a report" },
    { id: "mtc", n: "Alarm to crew", u: "min, median", d: 0, hist: [64, 61, 58, 57, 52, 55, 49, 46, 44, 42, 40, 38], tiers: [30, 60, 120], tgt: 30, how: "From the alarm to a crew booked on it" },
    { id: "rep", n: "Repeat faults", u: "% of call-outs", d: 1, hist: [9.8, 9.1, 9.4, 8.7, 8.2, 8.5, 7.6, 7.4, 7.1, 6.8, 6.6, 6.2], tiers: [5, 10, 15], tgt: 5, how: "Same unit back with the same fault within 30 days" },
    { id: "mtr", n: "Time to restore", u: "h, median", d: 1, hist: [5.6, 5.2, 5.4, 4.9, 4.6, 4.8, 4.1, 4.0, 3.8, 3.7, 3.5, 3.4], tiers: [2, 4, 8], tgt: 2, how: "From the alarm to the reading back in range" }
  ];
  const fmtM = (m, v) => (m.d ? v.toFixed(m.d) : String(Math.round(v)));
  // fold one new case into this week's median (about 20 cases a week)
  function fold(id, x) { const m = MET.find(k => k.id === id); m.hist[11] = (m.hist[11] * 20 + x) / 21; }
  const H0 = nowH();

  const beat = b => `${b.short} read`;
  const onLog = () => { if (current === "reports" && rpSel === "log") reportsView(); };
  function seedFeed() {
    const ev = [];
    ALARMS.forEach(a => ev.push({ h: a.since, k: "Alarm", t: plainA(a) }));
    CALLS.forEach(c => ev.push({ h: c.at, k: "Call", t: c.src === "alarm" ? `${c.id} raised for ${c.site} · ${c.unit}` : `${c.id} phoned in · ${c.site} ${c.unit}: ${c.issue}` }));
    CALLS.filter(c => c.job).forEach(c => { const j = JOBS.find(x => x.id === c.job); ev.push({ h: c.at + .08, k: "Dispatch", t: `${c.id} · ${c.site} booked on ${crew(j.c).n}, ${hm(j.s)}–${hm(j.e)}` }); });
    JOBS.filter(j => j.s <= H0).forEach(j => ev.push({ h: j.s, k: "Visit", t: `${crew(j.c).n} on site · ${j.site}` }));
    JOBS.filter(j => j.e <= H0 && jobState(j) === "done").forEach(j => ev.push({ h: j.e, k: "Visit", t: `${crew(j.c).n} finished · ${j.site}` }));
    for (let m = 2; m >= 1; m--) ev.push({ h: H0 - (m * 30) / 3600, k: "BMS", t: beat(LIVE[m % LIVE.length]) });
    ev.filter(e => e.h <= H0).sort((a, b) => a.h - b.h).forEach(e => log(e.k, e.t, e.h));
  }

  /* =====================================================================
     NOW: what needs someone, where it is in the building, and who to send
     ===================================================================== */
  let nSel = null, nCrew = null, healing = false, drawn = "";
  const low = t => /^(AHU|FCU)/.test(t) ? t : t.charAt(0).toLowerCase() + t.slice(1);
  // one case = one problem, from a sensor or from a phone call
  function cases() {
    const out = [];
    ALARMS.forEach(a => {
      const c = a.call && CALLS.find(x => x.id === a.call), b = bOf(a.b);
      if (a.status === "cleared" && !c) return;
      out.push({ id: a.key, a, c, b, kind: a.kind, tag: a.tag, p: a.p, since: a.since, skill: a.skill, dur: a.dur, reg: b.reg, zone: a.tag === "plant" ? "Chiller plant" : b.units.find(u => u.tag === a.tag).zone });
    });
    CALLS.filter(c => c.src === "phone").forEach(c => {
      const b = c.b && bOf(c.b), u = b && b.units.find(x => x.tag === c.unit);
      out.push({ id: c.id, c, b, kind: /drip|leak|water/i.test(c.issue) ? "drip" : "warm", tag: c.unit, p: c.p, since: c.at, skill: c.skill, dur: c.dur, reg: c.reg, zone: u ? u.zone : c.unit, site: c.site });
    });
    out.forEach(k => {
      k.job = k.c && k.c.job && JOBS.find(j => j.id === k.c.job);
      const st = k.job && jobState(k.job);
      k.st = (k.a && k.a.status === "cleared") || (k.c && k.c.status === "Done") ? "fixed" : !k.job ? "new" : st === "live" || st === "over" ? "site" : "sent";
    });
    return out.sort((x, y) => x.p - y.p || x.since - y.since);
  }
  const say = k => ({
    sat: [`${k.zone} is too warm`, `Air from ${k.tag} should come out at ${k.b && k.b.sp}\u00a0°C. The room warms up until it does.`],
    dp: [`${k.zone} is short of air`, `The filters in ${k.tag} are blocked, so less cool air gets through to the room.`],
    vib: [`The fan above ${k.zone} is shaking`, `A bearing in ${k.tag} is wearing out. The room is still cool, but the fan could stop.`],
    plant: ["The chiller plant is wasting power", "The water comes back too cold, so the chillers use more power for the same cooling."],
  })[k.kind] || [k.c.issue, `Phoned in at ${hm(k.c.at)}. ${k.zone === k.tag ? k.tag : `${k.tag}, ${low(k.zone)}`}. This site has no sensors, so the crew will check on arrival.`];
  const asCase = a => { const b = bOf(a.b); return { kind: a.kind, tag: a.tag, b, zone: a.tag === "plant" ? "Chiller plant" : b.units.find(u => u.tag === a.tag).zone }; };
  const plainA = a => `${bOf(a.b).short}. ${say(asCase(a))[0]}`;
  const back = k => ({ sat: `${k.zone} is cool again`, dp: `${k.zone} has full air again`, vib: `The fan above ${k.zone} runs smoothly`, plant: "The chiller plant is back on target" })[k.kind] || "Fixed on site";
  const gau = k => {
    if (!k.a) return null;
    const u = k.kind === "plant" ? null : k.b.units.find(x => x.tag === k.tag);
    return { sat: () => ({ n: "Air coming out", v: u.sat, lo: u.sp - 2, hi: u.sp + 6, lim: u.sp + LIM.satOver, u: "°C", f: f1 }), dp: () => ({ n: "Pressure across the filters", v: u.dp, lo: 0, hi: 400, lim: LIM.dp, u: "Pa", f: v => String(Math.round(v)) }),
      vib: () => ({ n: "Fan vibration", v: u.vib, lo: 0, hi: 10, lim: LIM.vib, u: "mm/s", f: f1 }), plant: () => ({ n: "Power for each ton of cooling", v: k.b.now.eff, lo: .4, hi: 1, lim: LIM.eff, u: "kW", f: f2 }) }[k.kind]();
  };
  // the last 12 hours of the reading behind a problem: quiet, over the limit, and back again once it's fixed
  const GW = 312, GH = 92, gy = (g, v) => 8 + (GH - 16) * (1 - (Math.max(g.lo, Math.min(g.hi, v)) - g.lo) / (g.hi - g.lo));
  function past(k, g) {
    const n = nowH(), calm = { sat: g.lim - 1.8, dp: g.lim * .8, vib: g.lim * .45, plant: .63 }[k.kind], top = k.a.pk || g.v, slow = k.kind === "dp" || k.kind === "vib";
    return Array.from({ length: 49 }, (_, i) => {
      const t = n - 12 + i / 4, w = Math.sin(i * 2.3) * .5 + Math.sin(i * 1.1) * .5, nz = (g.hi - g.lo) * .008 * w, d = t - k.since;
      const v = i === 48 ? g.v : d < 0 ? calm + (g.lim - calm) * Math.pow(Math.max(0, 1 + d / (slow ? 7 : 2)), 2) : g.lim + (top - g.lim) * Math.min(1, slow ? .25 + .75 * d / Math.max(.5, n - k.since) : .3 + d * 1.4);
      return [i / 48 * (GW - 8), gy(g, v + (i === 48 ? 0 : nz)), t];
    });
  }
  const gaugeH = k => {
    const g = gau(k); if (!g) return "";
    if (k.st !== "fixed") k.a.pk = g.v;
    const p = past(k, g), x = Math.max(0, Math.min(1, (k.since - nowH() + 12) / 12)) * (GW - 8), ly = gy(g, g.lim), line = p.slice(0, 48).map(q => `${q[0].toFixed(1)},${q[1].toFixed(1)}`).join(" ");
    return `<div class="gz${g.v > g.lim ? " bad" : ""}"><p><span>${g.n}</span><b><i data-gv>${g.f(g.v)}</i> ${g.u}</b></p>
      <svg viewBox="0 0 ${GW} ${GH + 18}" role="img" aria-label="Last 12 hours. Over the limit of ${g.f(g.lim)} ${g.u} since ${hm(k.since)}."><rect class="gz__o" width="${GW}" height="${ly}"/><rect class="gz__n" y="${ly}" width="${GW}" height="${GH - ly}"/><line class="gz__s" x1="${x}" x2="${x}" y1="0" y2="${GH}"/>
        <text x="6" y="${GH - 7}">Normal, up to ${g.f(g.lim)} ${g.u}</text><polyline data-gl="${line}" points="${line} ${p[48][0].toFixed(1)},${p[48][1].toFixed(1)}"/><circle data-gp cx="${p[48][0]}" cy="${p[48][1]}" r="5"/>
        <text x="${Math.min(GW - 74, Math.max(38, x))}" y="${GH + 15}" text-anchor="middle">${hm(k.since)}</text><text x="${GW}" y="${GH + 15}" text-anchor="end">Now</text></svg></div>`;
  };
  const gset = (g, v) => {
    const n = $("[data-gv]"), c = $("[data-gp]"), l = $("[data-gl]"); if (!n) return;
    n.textContent = g.f(v); c.setAttribute("cy", gy(g, v)); l.setAttribute("points", `${l.dataset.gl} ${c.getAttribute("cx")},${gy(g, v).toFixed(1)}`);
  };
  const WAIT = { sat: "The room keeps getting warmer", dp: "Less air every day, and the fan uses more power", vib: "The fan can stop without warning", plant: "Every hour costs more power", drip: "The ceiling can be damaged and the floor gets slippery", warm: "The room stays warm" };
  function moreH(k) {
    if (!k.b) return "";
    const u = k.b.units.find(x => x.tag === k.tag), d = t => { const h = u && u.hist.find(x => x.t === t); return h && h.d; }, due = VISITS.find(v => v.b === k.b.id && !v.booked);
    return `<h3 class="dr__k">Good to know</h3><dl class="nd nd--t"><div><dt>If it waits</dt><dd>${WAIT[k.kind]}</dd></div>${u ? `<div><dt>Last serviced</dt><dd>${d("Service") || d("Call-out")}</dd></div><div><dt>Filters done</dt><dd>${d("Filters")}</dd></div>` : `<div><dt>Running now</dt><dd>${k.b.chillers[0]} of ${k.b.chillers[1]} chillers</dd></div>`}${due ? `<div><dt>Also due here</dt><dd>${txt(due.what)}. <a class="nw" href="#dispatch">Plan it</a></dd></div>` : ""}</dl>${u ? `<button class="nbtn nbtn--line" type="button" data-unit="${k.b.id}:${u.tag}">See ${u.tag}'s history</button>` : ""}`;
  }
  const cur = () => {
    const all = cases();
    if (nSel && nSel.startsWith("b:")) return { all, b: bOf(nSel.slice(2)) };
    const k = all.find(x => x.id === nSel) || all.find(x => x.st === "new") || all.find(x => x.st !== "fixed");
    if (!k) { nSel = "b:t4"; return { all, b: B[0] }; }
    nSel = k.id; return { all, k, b: k.b };
  };

  function nowList(all) {
    const row = k => `<li><button class="nr" type="button" data-case="${esc(k.id)}" aria-current="${k.id === nSel}"><i class="nr__m ${k.st}" aria-hidden="true"></i><b>${esc(k.b ? bName(k.b) : k.site)}</b><span>${esc(k.st === "fixed" ? back(k) : say(k)[0])}</span><em>${k.st === "new" ? ago(k.since) : k.st === "fixed" ? "Fixed" : k.st === "site" ? "On site" : hm(k.job.s)}</em></button></li>`;
    const sec = (h, ks) => ks.length ? `<h2>${h}<span>${ks.length}</span></h2><ul>${ks.map(row).join("")}</ul>` : "";
    const busy = new Set(all.filter(k => k.b).map(k => k.b.id)), calm = B.filter(b => !busy.has(b.id)), nw = all.filter(k => k.st === "new");
    const html = (nw.length ? sec("Needs a crew", nw) : `<h2>Needs a crew<span>0</span></h2><p class="nl__0">Nothing is waiting. Every problem has a crew.</p>`) + sec("Crew on it", all.filter(k => k.st === "site" || k.st === "sent")) + sec("Fixed today", all.filter(k => k.st === "fixed"))
      + `<h2>Running normally<span>${calm.length}</span></h2><ul class="nl__c">${calm.map(b => `<li><button class="nr nr--c" type="button" data-case="b:${b.id}" aria-current="${nSel === "b:" + b.id}"><b>${esc(bName(b))}</b></button></li>`).join("")}</ul>`;
    const el = $("#nl");
    if (el.dataset.h === html) return;
    const f = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.case : null;
    el.innerHTML = el.dataset.h = html;
    if (f) { const x = $$("[data-case]", el).find(e => e.dataset.case === f); x && x.focus({ preventScroll: true }); }
  }

  function nowDraw(all, b, k) {
    const box = $("#draw");
    $("#nsH").textContent = b ? b.n : k.site;
    $("#nsS").textContent = !b ? "New site" : live(b) ? `${b.units.length} air units and ${b.chillers[1]} chillers, read every 5 seconds` : `${b.units.length} split units, checked on visits`;
    if (!b) { drawn = ""; $("#mode").hidden = $("#nsF").hidden = true; box.innerHTML = `<p class="ns__no">There's no drawing for this site yet.</p>`; return; }
    const st = {}; let on = false, who;
    all.filter(x => x.b === b && x.st !== "fixed").forEach(x => { st[x.tag] = x.kind; if (x.st === "site") { on = true; if (!who || x === k) who = x.tag; } });
    const key = b.id + JSON.stringify(st) + who + (phone() ? k && k.id : "");
    if (key !== drawn && !healing) {
      let vb = Cutaway.view(b);
      if (phone()) { const r = Cutaway.box(b, k ? k.tag : ""), w = k ? 420 : 800, h = k ? 300 : 700; vb = [Math.max(k ? 60 : 0, Math.min(800 - w, r[0] + r[2] / 2 - w / 2)), k ? Math.min(700 - h, r[1] + r[3] / 2 - h / 2) : 0, w, h]; }
      box.innerHTML = `<svg class="cut" viewBox="${vb.join(" ")}" preserveAspectRatio="xMidYMax meet" role="group" aria-label="${esc(b.n)}, cut open to show its rooms and air units">${Cutaway(b, st, who)}</svg>`;
      drawn = key;
      const sv = $("svg", box), sc = Math.min(sv.clientWidth / vb[2], sv.clientHeight / vb[3]) || 1;
      sv.style.setProperty("--ts", `${Math.min(21, Math.max(14, 12.5 / sc)).toFixed(1)}px`);   // room names stay readable on a small laptop
    }
    box.classList.toggle("van-on", on); box.classList.toggle("m-dp", nMode === "dp"); box.classList.toggle("m-vib", nMode === "vib"); $("#mode").hidden = !live(b);
    nowNums(b, k);
    // a narrow room with a long name keeps the name; its temperature is one click away
    $$(".rm:not(.pr):not(.hot)", box).forEach(m => { const n = $(".rt", m), v = $(".rv", m); v.style.display = ""; if (+n.getAttribute("x") + n.getComputedTextLength() > +v.getAttribute("x") - v.getComputedTextLength() - 5) v.style.display = "none"; });
  }
  // what each room shows, so the desk can spot the next problem before it is one
  let nMode = "sat";
  const MODE = { sat: { f: u => `${f1(u.sat)} °C` }, dp: { lim: LIM.dp, f: u => `${Math.round(u.dp)} Pa` }, vib: { lim: LIM.vib, f: u => `${f1(u.vib)} mm/s` } };
  $("#mode").addEventListener("click", e => {
    const x = e.target.closest("[data-m]"); if (!x) return; nMode = x.dataset.m;
    $$("[data-m]", $("#mode")).forEach(y => y.setAttribute("aria-pressed", y === x)); drawn = ""; nowView();
  });
  function facts(b, k) {
    const f = $("#nsF"); f.hidden = !b; f.classList.toggle("has", !!k); if (!b) return;
    const nx = nextVisit(b).s, row = (t, v, s = "") => `<div><dt>${t}</dt><dd>${v}${s ? `<span>${s}</span>` : ""}</dd></div>`;
    if (!live(b)) { const last = b.units.map(u => u.hist.find(h => h.t === "Service")).filter(Boolean)[0]; f.innerHTML = row("Units here", b.units.length, "no sensors") + row("Last service", last ? last.d : "–") + row("Next visit", cap(nx), `${b.done} of ${b.plan} done`) + row("Contract renews", b.renew); return; }
    // the healthy unit closest to a limit
    const w = b.units.filter(u => !Object.values(uBad(u)).some(Boolean)).map(u => ({ u, d: u.dp / LIM.dp, v: u.vib / LIM.vib })).map(x => ({ u: x.u, r: Math.max(x.d, x.v), n: x.d >= x.v ? "filters" : "fan" })).sort((p, q) => q.r - p.r)[0];
    f.innerHTML = row("Cooling now", `${Math.round(b.now.load)} tons`, `${b.chillers[0]} of ${b.chillers[1]} chillers on`) + row("Power per ton", `${f2(b.now.eff)} kW`, `limit ${LIM.eff}`) + row("Next to watch", w.u.zone, `${w.n} at ${Math.round(w.r * 100)}% of the limit`) + row("Next visit", cap(nx), `${b.done} of ${b.plan} done`);
  }
  function nowNums(b, k) {
    facts(b, k);
    if (!b || !live(b)) return;
    $$("[data-rt]", $("#draw")).forEach(t => {
      const g = t.dataset.rt, u = b.units.find(u => u.tag === g), x = cases().find(c => c.b === b && c.tag === g && c.st !== "fixed"), q = x && gau(x), m = MODE[nMode];
      t.textContent = g === "plant" ? (q ? `${q.f(q.v)} kW per ton` : `${f1(b.now.chws)} °C out, ${f1(b.now.chwr)} °C back`) : q && x.kind !== nMode && nMode === "sat" ? `${q.f(q.v)} ${q.u}` : m.f(u);
      const br = u && $(`[data-bar="${g}"]`, $("#draw")); if (br && nMode !== "sat") { const r = u[nMode] / m.lim; br.setAttribute("width", (Math.min(1, r) * br.dataset.w).toFixed(1)); br.setAttribute("class", `bar1${r > 1 ? " out" : r > .75 ? " near" : ""}`); }
    });
    if (k && k.a && !healing) gset(gau(k), gau(k).v);
  }

  const nextUp = (all, k) => { const n = all.find(x => x.st === "new" && x !== k); return n ? `<button class="nbtn" type="button" data-case="${esc(n.id)}">Next: ${esc(bName(n.b || { n: n.site }))}</button>` : ""; };
  function nowPanel(all, b, k) {
    const el = $("#np");
    if (!k) {
      const lv = live(b), pc = u => u.dp / LIM.dp, us = lv ? b.units.slice().sort((p, q) => pc(q) - pc(p)) : b.units;
      const row = u => { const h = u.hist.find(x => x.t === (lv ? "Filters" : "Service")); return `<li><button type="button" data-unit="${b.id}:${u.tag}"><b>${u.zone}</b><em>${lv ? `${Math.round(pc(u) * 100)}%` : h ? h.d : "–"}</em>${lv ? `<i aria-hidden="true"><i class="${pc(u) > .75 ? "near" : ""}" style="width:${Math.min(100, pc(u) * 100)}%"></i></i>` : ""}</button></li>`; };
      el.innerHTML = `<h2>${lv ? "Everything is in range" : "No problems reported"}</h2><p class="np__s">${lv ? "Every air unit and the chiller plant are reading normally." : "This site has no sensors. Problems come in by phone or on a visit."}</p>
        <h3 class="dr__k">${lv ? "Filters to plan for" : "Last serviced"}</h3><p class="dp">${lv ? "How close each one is to its limit, fullest first." : "Pick a room to see its unit and history."}</p><ul class="rm-l">${us.map(row).join("")}</ul>
        <button class="nbtn nbtn--line" type="button" data-ctgo="${B.indexOf(b)}">${lv ? "See all readings" : "See the building's record"}</button>${lv ? "" : `<button class="nbtn nbtn--line" type="button" data-logfor="${esc(b.n)}">Log a call from here</button>`}`;
      return;
    }
    const [t, s] = say(k);
    let h = `<h2>${esc(k.st === "fixed" ? back(k) : t)}</h2>`;
    if (k.st === "fixed") {
      const r = REPORTS.find(x => k.c && x.chain.some(c => c[2].startsWith(k.c.id)));
      h += `<p class="np__s">${k.job ? `${crew(k.job.c).n} finished the job and filed ${r ? r.no : "the report"} from site. It now needs the client's signature.` : "The reading came back by itself."}</p>${gaugeH(k)}<div class="np__a">${nextUp(all, k)}${r ? `<button class="nbtn nbtn--line" type="button" data-rep="${r.no}">Open the report</button>` : ""}</div>${k.job ? `<h3 class="dr__k">How it went</h3><ol class="ntl"><li class="on"><b>${k.a ? "Spotted by the sensors" : "Phoned in"}</b><span>${hm(k.since)}</span></li><li class="on"><b>${crew(k.job.c).n} sent</b><span>${hm(k.c.at)}</span></li><li class="on"><b>On site</b><span>${hm(k.job.s)}</span></li><li class="on"><b>Fixed and reported</b></li></ol>` : ""}`;
    } else {
      h += `<p class="np__s">${esc(s)}</p>${gaugeH(k)}`;
      if (k.st === "new") {
        const sug = suggestions({ skill: k.skill, dur: k.dur, reg: k.reg });
        if (!sug.some(x => x.c.id === nCrew)) nCrew = sug.length ? sug[0].c.id : null;
        h += sug.length ? `<fieldset class="nc"><legend>Who can go</legend>${sug.map(x => `<label><input type="radio" name="ncrew" value="${x.c.id}"${x.c.id === nCrew ? " checked" : ""}><b>${x.c.n}</b><span>${x.from ? `${Math.round(x.tr * 60)} min drive, ${x.c.size} people` : `First job today, ${x.c.size} people`}</span><em>${hm(x.s)}</em></label>`).join("")}</fieldset>
          <button class="nbtn" type="button" data-send>Send ${crew(nCrew).n}</button><p class="np__n">Only crews trained for this job are listed, with the time they can be on site.</p>`
          : `<p class="np__n">No trained crew is free before 18:00 today.</p><a class="nbtn nbtn--line" href="#dispatch">Open the crew schedule</a>`;
      } else {
        const c = crew(k.job.c), site = k.st === "site";
        h += `<ol class="ntl"><li class="on"><b>${k.a ? "Spotted by the sensors" : "Phoned in"}</b><span>${hm(k.since)}</span></li><li class="on"><b>${c.n} sent</b><span>${hm(k.c.at)}</span></li><li class="${site ? "on" : "nx"}"><b>${site ? "On site" : "Arrives"}</b><span>${hm(k.job.s)}</span></li></ol>`;
        h += site ? `<fieldset class="nk" id="nk"><legend>What ${c.n} has done</legend>${CHECK.flt.map(x => `<label><input type="checkbox">${x}</label>`).join("")}</fieldset><button class="nbtn" type="button" data-fix="${k.job.id}" disabled>Finish and file the report</button><p class="np__n">The crew ticks these on their phone. Tick all four to finish the job.</p>`
          : `<div class="np__a"><button class="nbtn" type="button" data-arrive="${k.job.id}">Skip ahead to ${hm(k.job.s)}</button>${nextUp(all, k).replace("nbtn", "nbtn nbtn--line")}</div><p class="np__n">Skipping ahead is only in this demo, so you can see the visit.</p>`;
      }
    }
    el.innerHTML = h + (k.st === "fixed" ? "" : moreH(k));
  }

  function nowView() {
    if (healing) return;
    const { all, k, b } = cur();
    nowList(all); nowDraw(all, b, k); nowPanel(all, b, k);
  }
  function nowLive() { if (healing) return; const { all, k, b } = cur(); nowList(all); nowDraw(all, b, k); }
  function openCase(id) {
    nSel = id; nCrew = null; nowView();
    detail();
    $("#np").scrollTop = 0;
  }
  $("#logCall").addEventListener("click", () => $("#callDlg").showModal());
  $("#np").addEventListener("click", e => { const x = e.target.closest("[data-logfor]"); if (x) { $("#callForm").site.value = x.dataset.logfor; $("#callDlg").showModal(); $("#callForm").unit.focus(); } });
  $("#callX").addEventListener("click", () => $("#callDlg").close());
  const drawPick = t => {
    const r = t.closest("[data-room]"); if (!r) return false;
    const { all, b } = cur(), k = all.find(x => x.b === b && x.tag === r.dataset.room && x.st !== "fixed");
    if (k) openCase(k.id); else if (r.dataset.room === "plant") { ctSel = B.indexOf(b); toDet = true; go("buildings"); } else openUnit(`${b.id}:${r.dataset.room}`);
    return true;
  };
  $("#draw").addEventListener("click", e => drawPick(e.target));
  $("#draw").addEventListener("keydown", e => { if ((e.key === "Enter" || e.key === " ") && drawPick(e.target)) e.preventDefault(); });
  $("#np").addEventListener("change", e => {
    if (e.target.name === "ncrew") { nCrew = e.target.value; $("[data-send]").textContent = `Send ${crew(nCrew).n}`; }
    if (e.target.closest("#nk")) $("[data-fix]").disabled = !$$("#nk input").every(i => i.checked);
  });
  $("#np").addEventListener("click", e => {
    const t = e.target, ar = t.closest("[data-arrive]"), fx = t.closest("[data-fix]");
    if (t.closest("[data-send]")) {
      const { k } = cur(), x = suggestions({ skill: k.skill, dur: k.dur, reg: k.reg }).find(s => s.c.id === nCrew);
      if (!x) return nowView();
      const c = k.c || raise(k.id);
      book(pool().find(i => i.id === c.id), x.c.id, x.s); $("#np").focus({ preventScroll: true });
    }
    if (ar) {
      const j = JOBS.find(x => x.id === ar.dataset.arrive); j.inAt = nowH(); log("Visit", `${crew(j.c).n} checked in on site · ${j.site}`);
      const d = $("#draw"); d.classList.add("van-in"); setTimeout(() => d.classList.remove("van-in"), 2600);
      nowView(); $("#np").focus({ preventScroll: true });
    }
    if (fx) {
      const { k } = cur(), from = gau(k), d = $("#draw"), j = fx.dataset.fix;
      healing = true; fx.disabled = true; if (phone()) scrollTo({ top: 0, behavior: RM ? "auto" : "smooth" }); complete(j);          // the engine files the report and clears the alarm; the screen catches up below
      const to = gau(k), t0 = performance.now(), ms = RM ? 0 : 2200; d.classList.add("heal");
      const done = () => { healing = false; drawn = ""; d.classList.remove("heal"); nowView(); $("#np").focus({ preventScroll: true }); };
      if (!from || !ms) return setTimeout(done, ms ? 1200 : 0);
      const rt = $(`#draw [data-rt="${k.tag}"]`);
      (function step(n) {
        const q = Math.min(1, (n - t0) / ms), x = from.v + (to.v - from.v) * (1 - Math.pow(1 - q, 3));
        gset(from, x); if (rt) rt.textContent = `${from.f(x)} ${from.u}`;
        $(".gz").classList.toggle("bad", x > from.lim);
        q < 1 && current === "overview" ? requestAnimationFrame(step) : setTimeout(done, 300);
      })(t0);
    }
  });


  /* ---------- about: the same drawing, used to explain the parts ---------- */
  function aboutView() {
    const box = $("#abDraw"); if (box.firstChild) return;
    const b = bOf("mah");
    box.innerHTML = `<svg class="cut" viewBox="${Cutaway.view(b).join(" ")}" preserveAspectRatio="xMidYMax meet" role="img" aria-label="A building cut open: chillers in the basement, pipes up the side, an air unit and a duct in every ceiling">${Cutaway(b).replace(/ tabindex="0" role="button" aria-label="[^"]*"/g, "")}</svg>`;
  }
  $("#abParts").addEventListener("click", e => {
    const b = e.target.closest("[data-hi]"); if (!b) return;
    $$("[data-hi]", $("#abParts")).forEach(x => x.setAttribute("aria-pressed", x === b)); $("#abDraw").dataset.hi = b.dataset.hi;
  });

  /* ---------- clock, render, live readings ---------- */
  const dateF = new Intl.DateTimeFormat("en-SG", { timeZone: "Asia/Singapore", weekday: "short", day: "numeric", month: "short" });
  function clock() {
    const h = nowH();
    $("#clock").textContent = hm(h); $("#date").textContent = dateF.format(new Date());
    const n = $("#now"); n.style.setProperty("--p", P(h)); n.hidden = h < 8 || h > 18; $("b", n).textContent = hm(h);
  }
  const VIEW = { overview: nowView, dispatch: dispatchView, buildings: buildingsView, reports: reportsView, about: aboutView };
  function render() { VIEW[current](); }

  clock(); evaluate(); seedFeed(); route(); feedOn = true;
  let rzT; addEventListener("resize", () => { clearTimeout(rzT); rzT = setTimeout(() => { drawn = ""; current === "overview" && nowView(); }, 200); });
  // readings every 5 s (numbers only), the clock every 20 s
  setInterval(() => { tick(); evaluate(); if (current === "overview") nowLive(); if (current === "buildings") bldLive(); }, 5000);
  setInterval(() => { clock(); if (current === "dispatch" && !drag && !poolSel) dispatchView(); }, 20000);
})();
