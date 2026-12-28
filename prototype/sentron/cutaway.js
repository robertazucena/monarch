/* Sentron: a building drawn as a cutaway section, from its list of rooms.
   Cutaway(building, state) returns the SVG inside. One room = one air unit in the ceiling, its duct, its grilles and the air it blows.
   Everything is grey on purpose. Colour is only ever a problem (hot) or a crew (crew). */
(() => {
  "use strict";
  const W = 800, H = 700, GY = 578;                       // the drawing, and street level inside it
  const n1 = v => Math.round(v * 10) / 10;
  const R = (x, y, w, h, c, r = 0) => `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}"${r ? ` rx="${r}"` : ""} class="${c}"/>`;
  const C = (x, y, r, c) => `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(r)}" class="${c}"/>`;
  const L = (d, c) => `<path d="${d}" class="${c}"/>`;
  const rep = (n, f) => Array.from({ length: Math.max(0, n) }, (_, i) => f(i)).join("");

  /* ---------- people and furniture: x is the left edge, y the floor ---------- */
  const man = (x, y, c = "g3", h = 34) => C(x, y - h + 4, 4, c) + L(`M${n1(x - 5)} ${n1(y - h + 14)}q0-5 5-5t5 5v${n1(h * .34)}h-2.400V${y}h-5.200V${n1(y - h + 14 + h * .34)}h-2.400z`, c);
  const sat = (x, y, c = "g3") => C(x, y - 28, 4, c) + L(`M${x - 4} ${y - 22}q4-3 7 0l1 9h7v13h-4v-9h-11z`, c);
  const bag = (x, y) => R(x, y - 14, 9, 13, "g2", 2) + L(`M${x + 2} ${y - 14}v-6h5v6`, "l2");
  const desk = (x, y, w = 40) => R(x, y - 19, w, 3, "g2") + R(x + 2, y - 16, 2.500, 16, "g2") + R(x + w - 4.500, y - 16, 2.500, 16, "g2") + R(x + w * .42, y - 34, 17, 11, "g3", 1.500) + R(x + w * .42 + 7, y - 23, 3, 4, "g3");
  const bed = (x, y) => R(x, y - 17, 50, 7, "g2", 2) + R(x + 2, y - 23, 12, 6, "g1", 2.500) + L(`M${x + 14} ${y - 17}q14-9 34 0z`, "g1") + R(x - 2, y - 30, 3, 26, "g3") + R(x + 49, y - 22, 3, 18, "g3") + C(x + 3, y - 2.500, 2.500, "g3") + C(x + 47, y - 2.500, 2.500, "g3") + C(x + 8, y - 26, 3.600, "g3");
  const pot = (x, y) => R(x - 5, y - 11, 10, 11, "g3", 1.500) + L(`M${x} ${y - 11}q-14-9-10-24q9 5 10 17q-2-17 6-24q7 12 0 24q4-8 11-8q-1 12-17 15z`, "g2");
  const table = (x, y, w = 34) => R(x, y - 20, w, 3, "g2") + R(x + w / 2 - 1.500, y - 17, 3, 17, "g2") + R(x + w / 2 - 8, y - 2, 16, 2, "g2");
  const fill = (x0, x1, step, f) => { const n = Math.max(1, Math.floor((x1 - x0) / step)), pad = (x1 - x0 - n * step) / 2; return rep(n, i => f(x0 + pad + i * step, i)); };

  const SCENE = {
    hall: (x, y, w) => fill(x + 8, x + w - 8, 74, (a, i) => R(a, y - 21, 34, 21, "g2", 1.500) + R(a + 5, y - 36, 14, 10, "g3", 1.500) + man(a + 26, y - 0, "g4", 40) + man(a + 50, y, i % 2 ? "g3" : "g4") + bag(a + 57, y)),
    arrive: (x, y, w) => fill(x + 10, x + w - 6, 48, (a, i) => man(a + 8, y, i % 3 ? "g3" : "g4") + (i % 2 ? bag(a + 16, y) : man(a + 24, y, "g2", 30))),
    gates: (x, y, w) => fill(x + 8, x + w - 8, 78, (a, i) => rep(4, k => R(a + k * 14, y - 13, 12, 3, "g2", 1) + R(a + k * 14, y - 25, 3, 13, "g2", 1)) + R(a, y - 10, 56, 2, "g3") + R(a + 6, y - 9, 2, 9, "g3") + R(a + 46, y - 9, 2, 9, "g3") + sat(a + 7 + (i % 2) * 28, y - 1) + (i % 2 ? man(a + 68, y, "g3") : bag(a + 62, y))),
    bags: (x, y, w) => R(x + 14, y - 15, w - 60, 8, "g3", 4) + R(x + 20, y - 7, 6, 7, "g3") + R(x + w - 62, y - 7, 6, 7, "g3") + fill(x + 20, x + w - 52, 25, (a, i) => R(a, y - 15 - [13, 10, 16][i % 3], [15, 19, 12][i % 3], [13, 10, 16][i % 3], i % 2 ? "g2" : "g4", 2)) + man(x + w - 32, y) + man(x + w - 18, y, "g4", 38),
    shop: (x, y, w) => fill(x + 8, x + w - 8, 62, (a, i) => R(a, y - 46, 34, 46, "g1", 1) + rep(3, k => R(a, y - 34 + k * 13, 34, 1.600, "g3") + rep(4, m => R(a + 3 + m * 8, y - 42 + k * 13 + (m % 2) * 2, 5, 8 - (m % 2) * 2, m % 3 ? "g2" : "g3"))) + man(a + 47, y, i % 2 ? "g3" : "g4")),
    eat: (x, y, w) => fill(x + 8, x + w - 8, 66, (a, i) => sat(a + 6, y) + table(a + 15, y, 28) + R(a + 24, y - 24, 6, 4, "g4", 1) + `<g transform="translate(${n1(a * 2 + 58)} 0) scale(-1 1)">${sat(a + 6, y, "g4")}</g>`),
    work: (x, y, w) => fill(x + 10, x + w - 6, 66, (a, i) => desk(a + 8, y) + (i % 3 === 2 ? "" : sat(a + 8, y, i % 2 ? "g4" : "g3"))),
    ward: (x, y, w) => fill(x + 12, x + w - 8, 82, (a, i) => bed(a, y) + L(`M${n1(a + 64)} ${y}v-46q0-4 5-4`, "l2") + R(a + 65, y - 50, 7, 11, "g1", 2) + (i % 2 ? man(a + 60, y, "g4") : "")),
    theatre: (x, y, w) => { const m = x + w / 2; return R(m - 32, y - 24, 64, 5, "g3", 2) + R(m - 5, y - 19, 10, 19, "g3") + L(`M${n1(m - 28)} ${y - 24}q26-13 56 0z`, "g1") + L(`M${n1(m + 20)} ${y - 66}v10`, "l2") + L(`M${n1(m + 3)} ${y - 48}q17-15 34 0z`, "g4") + man(m - 44, y, "g4", 39) + man(m + 46, y, "g4", 39) + (w > 190 ? man(m + 64, y) + R(m - 84, y - 34, 20, 34, "g2", 2) + R(m - 81, y - 30, 14, 9, "g4", 1) : ""); },
    lobby: (x, y, w) => R(x + 16, y - 25, 58, 25, "g2", 2) + R(x + 13, y - 28, 64, 3, "g3") + man(x + 34, y - 4, "g4", 40) + (w > 150 ? fill(x + 92, x + w - 26, 52, (a, i) => i % 2 ? man(a + 14, y) : R(a, y - 13, 40, 9, "g3", 3) + R(a, y - 26, 5, 20, "g3", 2) + sat(a + 12, y, "g4")) : "") + pot(x + w - 18, y),
    scan: (x, y, w) => { const m = x + w / 2; return R(m - 4, y - 58, 52, 58, "g2", 9) + C(m + 22, y - 31, 14, "g0") + R(m - 62, y - 27, 84, 5, "g3", 2) + R(m - 44, y - 22, 8, 22, "g3") + L(`M${n1(m - 54)} ${y - 27}q22-10 56 0z`, "g1") + man(m - 76, y, "g4", 38); },
    cook: (x, y, w) => L(`M${n1(x + 16)} ${y - 62}h${n1(w - 60)}l-10 13h${n1(-w + 80)}z`, "g2") + fill(x + 12, x + w - 40, 40, (a, i) => R(a, y - 21, 36, 21, i % 2 ? "g2" : "g1", 1.500) + R(a + 7, y - 29, 20, 8, "g3", 1.500) + R(a + 4, y - 16, 28, 9, "g3", 1)) + man(x + w - 26, y, "g4", 39),
    control: (x, y, w) => fill(x + 10, x + w - 10, 42, (a, i) => R(a, y - 60, 38, 20, i % 3 === 1 ? "g4" : "g3", 2)) + fill(x + 12, x + w - 6, 68, (a, i) => desk(a + 8, y) + sat(a + 8, y, "g4")),
    train: (x, y, w) => { const t = Math.min(w - 40, 330); return L(`M${n1(x + 16)} ${y - 7}v-44q0-9 9-9h${n1(t - 34)}q16 2 25 24v29z`, "g2") + fill(x + 24, x + t - 28, 38, (a, i) => R(a, y - 51, i % 3 === 2 ? 15 : 28, i % 3 === 2 ? 42 : 18, i % 3 === 2 ? "g3" : "g0", 2)) + fill(x + 26, x + t - 10, 58, a => C(a + 7, y - 4.500, 4.500, "g4") + C(a + 21, y - 4.500, 4.500, "g4")) + man(x + t + 24, y, "g4", 39) + (w > t + 90 ? R(x + t + 40, y - 20, 34, 20, "g3", 2) : ""); },
    stores: (x, y, w) => fill(x + 10, x + w - 8, 58, (a, i) => rep(3, k => R(a, y - 22 - k * 22, 48, 2, "g3") + R(a + 3, y - 14 - k * 22 - (k ? 0 : 0), 13, 14 - 2, "g2", 1) + R(a + 18, y - 17 - k * 22, 11, 15, i % 2 ? "g3" : "g1", 1) + R(a + 32, y - 11 - k * 22, 13, 9, "g2", 1)) + R(a - 1, y - 72, 2, 72, "g3") + R(a + 48, y - 72, 2, 72, "g3")),
    bus: (x, y, w) => fill(x + 20, x + w - 20, 200, (a, i) => R(a, y - 56, 150, 50, "g2", 7) + rep(5, k => R(a + 8 + k * 27, y - 49, 23, 19, k === 1 || k === 4 ? "g3" : "g0", 2)) + R(a + 35, y - 49, 23, 42, "g3", 2) + C(a + 26, y - 6, 7, "g4") + C(a + 122, y - 6, 7, "g4") + man(a + 164, y, "g3") + man(a + 178, y, "g4")),
    gym: (x, y, w) => fill(x + 14, x + w - 8, 72, (a, i) => i % 2 ? L(`M${n1(a)} ${y}h36M${n1(a + 18)} ${y}v-46M${n1(a + 4)} ${y - 40}h28`, "l3") + R(a - 1, y - 48, 6, 16, "g4", 2) + R(a + 31, y - 48, 6, 16, "g4", 2) + man(a + 52, y, "g3") : R(a, y - 7, 46, 5, "g3", 2) + L(`M${n1(a + 40)} ${y - 7}l6-34h-11`, "l3") + man(a + 20, y - 7, "g4", 37)),
    seats: (x, y, w) => R(x + 10, y - 9, 44, 9, "g2") + R(x + 22, y - 32, 15, 23, "g3", 1.500) + man(x + 44, y - 9, "g4", 37) + fill(x + 66, x + w - 6, 25, (a, i) => sat(a + 6, y, i % 3 ? "g3" : "g4") + R(a - 1, y - 24, 2.500, 24, "g2")),
    lounge: (x, y, w) => fill(x + 12, x + w - 26, 92, (a, i) => R(a, y - 14, 58, 10, "g3", 4) + R(a, y - 28, 58, 16, "g2", 4) + sat(a + 14, y, "g4") + (i % 2 ? "" : sat(a + 36, y)) + table(a + 64, y, 20)) + pot(x + w - 16, y)
  };
  const sceneOf = z => {
    const t = z.toLowerCase();
    return SCENE[/departure/.test(t) ? "hall" : /arrival|interchange/.test(t) ? "arrive" : /gates/.test(t) ? "gates" : /baggage/.test(t) ? "bags" : /retail/.test(t) ? "shop" : /food|canteen|dining|private/.test(t) ? "eat" : /office|management/.test(t) ? "work"
      : /ward|emergency|day surgery|clinic/.test(t) ? "ward" : /operating/.test(t) ? "theatre" : /imaging/.test(t) ? "scan" : /kitchen/.test(t) ? "cook" : /control/.test(t) ? "control" : /workshop/.test(t) ? "train" : /stores/.test(t) ? "stores" : /bus/.test(t) ? "bus" : /gym/.test(t) ? "gym" : /function/.test(t) ? "seats" : /clubhouse|lounge|rest/.test(t) ? "lounge" : "lobby"];
  };

  /* ---------- the back wall: glass for halls, windows for rooms people sit in, panels for work rooms ---------- */
  const wall = (z, x, y, w, h, cv) => {
    const t = z.toLowerCase(), top = y + cv + 8, bot = y + h - 7;
    if (/hall|gates|lobby|concourse|interchange|clubhouse|lounge/.test(t) && !/baggage/.test(t)) return R(x + 2, top, w - 4, bot - top, "glass") + rep(Math.floor(w / 44), k => R(x + 22 + k * 44, top, 1.600, bot - top, "mull")) + R(x + 2, top + (bot - top) * .55, w - 4, 1.600, "mull") + (/gates/.test(t) ? jet(x + w * .5, bot - 6, .62) : /hall/.test(t) && !/baggage/.test(t) ? rep(3, k => R(x + w * .3 + k * 40, top + 26 - k * 5, 24, bot - top - 26 + k * 5, "view")) : "");
    if (/ward|office|food|canteen|dining|private|gym|function|clinic|emergency|day surgery|retail|rest/.test(t)) return fill(x + 10, x + w - 10, 74, (a, i) => i % 4 === 3 ? R(a + 16, bot - 50, 30, 50, "door") + R(a + 40, bot - 26, 2.500, 5, "mull") : R(a + 6, bot - 66, 50, 34, "glass") + R(a + 30, bot - 66, 1.600, 34, "mull") + R(a + 3, bot - 32, 56, 2.500, "mull"));
    return R(x + 2, bot - 30, w - 4, 1.500, "mull") + fill(x + 6, x + w - 6, 60, a => R(a + 29, bot - 30, 1.200, 30, "mull")) + R(x + w - 44, bot - 52, 32, 52, "door") + R(x + w - 28.500, bot - 52, 1.200, 52, "mull");
  };
  const jet = (x, y, s) => `<g transform="translate(${n1(x)} ${n1(y)}) scale(${s})">${L("M-92 -24q4-15 28-15H66q26 0 34 12q-8 9-34 9H-60q-26 0-32-6z", "view")}${L("M-86 -36l-18-32h15l30 30z", "view2")}${L("M-6 -20l-36 20h15l50-20z", "view2")}${rep(9, k => R(-46 + k * 12, -33, 5, 4, "glass"))}${R(-52, -18, 3, 16, "view2")}${R(56, -18, 3, 16, "view2")}${C(-50, -3, 4, "view2")}${C(58, -3, 4, "view2")}</g>`;

  /* ---------- how each building stacks up: rows of room numbers from the top floor down ---------- */
  const PLAN = {
    t4: { w: 676, rows: [[7, 5, 6], [0, 2, 3], [1, 4]], wt: { 0: 1.25, 1: 1.15 }, roof: "wave", side: "plane" },
    rh: { w: 540, rows: [[3], [2], [1, 4], [0, 5]], roof: "tower" },
    mah: { w: 600, rows: [[0, 1], [2, 3], [4, 5]], roof: "pitch" },
    mandai: { w: 676, rows: [[0, 2, 4], [1, 3]], wt: { 1: 2.1 }, roof: "saw" },
    wdl: { w: 640, rows: [[2, 4], [1, 3], [0]], roof: "canopy" },
    srr: { w: 470, rows: [[2, 3], [1, 0]], flats: 5 },
    pv: { w: 560, rows: [[4, 2], [1, 0], [5, 3]], flats: 2 }, jd: { w: 480, rows: [[1, 0], [2, 3]], flats: 5 }, ur: { w: 470, rows: [[2, 1], [0, 3]], flats: 5 },
    ms: { w: 520, rows: [[0, 2], [1, 3]], flats: 4 }, gg: { w: 520, rows: [[0], [1, 2]], flats: 4 }, rr: { w: 560, rows: [[0, 1, 2]], flats: 2, shop: true }
  };

  function layout(b) {
    const p = PLAN[b.id], n = p.rows.length, ahu = b.units[0].type === "AHU";
    const fh = Math.min(150, (n === 4 ? 468 : 450) / n), x0 = Math.max(92, (W - p.w) / 2 + 14), sh = ahu ? 40 : 0;
    const rooms = [];
    p.rows.forEach((row, r) => {
      const y = GY - (n - r) * fh, inner = p.w - sh, sum = row.reduce((t, i) => t + (p.wt?.[i] || 1), 0); let x = x0 + sh;
      row.forEach(i => { const w = inner * (p.wt?.[i] || 1) / sum; rooms.push({ i, x, y, w, h: fh, r }); x += w; });
    });
    return { p, n, fh, x0, sh, ahu, rooms, top: GY - n * fh, w: p.w };
  }

  const tree = (x, s = 1) => `<g transform="translate(${x} ${GY}) scale(${s})">${R(-2, -34, 4, 34, "t2")}${C(0, -52, 21, "t1")}${C(-13, -41, 14, "t1")}${C(13, -40, 15, "t1")}</g>`;
  const palm = (x, s = 1) => `<g transform="translate(${x} ${GY}) scale(${s})">${L("M-2 0q5-34 0-68h4q5 34 3 68z", "t2")}${[-1, 1].map(k => L(`M0 -68q${k * 18} -20 ${k * 36} 4q${-k * 18} -8 ${-k * 36} -4zM0 -69q${k * 10} -26 ${k * 28} -20q${-k * 16} 4 ${-k * 28} 20zM0 -67q${k * 18} -4 ${k * 24} 20q${-k * 10} -14 ${-k * 24} -20z`, "t1")).join("")}</g>`;
  function around(b, g) {
    let q = b.id.charCodeAt(0) * 7 + b.id.charCodeAt(1); const rn = () => ((q = (q * 16807) % 2147483647) / 2147483647);
    const { x0, w, top } = g, air = b.id === "t4", rail = b.sec === "Transport", hi = Math.min(GY - top + 30, 380); let s = "", x = -720;
    while (x < 1500) {                                       // the city behind, always lower than the building itself
      const bw = 46 + rn() * 58, h = (air || rail ? .28 : .42) * hi + rn() * hi * (air || rail ? .2 : .5), far = rn() > .5, y = GY - h;
      s += R(x, y, bw, h, far ? "sk1" : "sk2") + (rn() > .6 ? R(x + bw * .3, y - 10, bw * .3, 10, far ? "sk1" : "sk2") : "") + rep(Math.floor((h - 14) / 17), k => R(x + 7, y + 10 + k * 17, bw - 14, 6, "skw"));
      x += bw + 3 + rn() * 26;
    }
    if (air) { const a = x0 + w + 42; s += R(a, GY - 268, 13, 268, "sk3") + L(`M${a - 15} ${GY - 268}l7-27h29l7 27z`, "sk3") + R(a - 9, GY - 291, 31, 12, "glass") + R(a + 5, GY - 318, 3, 24, "sk3") + jet(x0 + w + 210, GY, 1.25) + jet(x0 - 250, GY, 1.25); }
    if (rail) { const y = GY - 62; s += R(-900, y, 2600, 8, "sk3") + rep(17, k => R(-880 + k * 150, y + 8, 15, 54, "sk3")) + rep(7, k => R(x0 + w + 30 + k * 82, y - 30, 78, 28, "g2", 5) + rep(4, m => R(x0 + w + 37 + k * 82 + m * 17, y - 25, 13, 11, "glass", 1.500))) + rep(5, k => R(x0 - 120 - k * 82, y - 30, 78, 28, "g2", 5) + rep(4, m => R(x0 - 113 - k * 82 + m * 17, y - 25, 13, 11, "glass", 1.500))); }
    return s;
  }
  const lamp = x => R(x, GY - 74, 2.500, 74, "g3") + L(`M${x + 1} ${GY - 73}q2-9 17-8`, "l2") + R(x + 13, GY - 83, 13, 3, "g3", 1.500);

  function roofOf(g) {
    const { x0: x, w, top: y, p, fh, ahu } = g; let s = ahu && !/tower|pitch/.test(p.roof) ? "" : "";
    const tower = cx => `<g class="ct">${R(cx, y - 27, 42, 27, "g2", 1)}${rep(4, k => R(cx + 5, y - 20 + k * 5, 32, 1.600, "g3"))}<g class="fan" style="transform-origin:${cx + 21}px ${y - 30}px">${R(cx + 6, y - 31.500, 30, 3, "g4", 1.500)}</g>${rep(3, k => `<circle cx="${cx + 13 + k * 8}" cy="${y - 38}" r="${4 + k}" class="steam" style="animation-delay:${k * .9}s"/>`)}</g>`;
    if (p.flats) {
      const f = 34, m = Math.min(p.flats, Math.floor((y - 66) / f));
      s += rep(m, k => { const yy = y - (k + 1) * f; return R(x + 34, yy, w - 68, f, "room") + fill(x + 44, x + w - 44, 46, (a, i) => R(a + 4, yy + 8, 22, 17, (i * 7 + k * 5) % 4 ? "g1" : "g2") + R(a + 29, yy + 8, 9, 23, "g1")) + R(x + 34, yy - 1.500, w - 68, 4, "slab"); }) + R(x + 34, y - m * f, 4, m * f, "slab") + R(x + w - 38, y - m * f, 4, m * f, "slab");
      if (!ahu) s += rep(3, k => R(x + 70 + k * 46, y - m * f - 21, 32, 19, "g2", 2) + C(x + 86 + k * 46, y - m * f - 11.500, 6.500, "g3"));
      return s;
    }
    if (p.roof === "wave") s += L(`M${x - 26} ${y - 12}Q${x + w * .22} ${y - 66} ${x + w * .5} ${y - 28}T${x + w + 30} ${y - 38}l0 8Q${x + w * .76} ${y - 2} ${x + w * .5} ${y - 19}T${x - 26} ${y - 5}z`, "slab") + rep(6, k => R(x + 60 + k * (w - 110) / 5, y - 34, 3, 34, "g3")) + R(x + w * .68, y - 13, 60, 13, "g2", 1) + R(x + w * .68 + 70, y - 11, 44, 11, "g3", 1) + rep(3, k => R(x + w * .68 + 7 + k * 18, y - 10, 12, 2, "g3") + R(x + w * .68 + 7 + k * 18, y - 6, 12, 2, "g3"));
    if (p.roof === "saw") s += rep(6, k => L(`M${n1(x + k * w / 6)} ${y}v-32l${n1(w / 6)} 32z`, "room") + L(`M${n1(x + k * w / 6)} ${y}v-32l${n1(w / 6)} 32`, "roofl"));
    if (p.roof === "tower") s += tower(x + w - 120) + tower(x + w - 68) + R(x + 46, y - 34, 86, 34, "g2", 1) + R(x + 80, y - 26, 18, 6, "g0") + R(x + 86, y - 32, 6, 18, "g0");
    if (p.roof === "pitch") s += L(`M${x - 14} ${y}L${x + w / 2} ${y - 74}L${x + w + 14} ${y}z`, "room") + L(`M${x - 14} ${y}L${x + w / 2} ${y - 74}L${x + w + 14} ${y}`, "roofl") + tower(x + w / 2 - 48) + tower(x + w / 2 + 6);
    if (p.roof === "canopy") s += L(`M${x - 30} ${y - 16}L${x + w + 30} ${y - 34}v8L${x - 30} ${y - 8}z`, "slab") + rep(5, k => R(x + 30 + k * (w - 60) / 4, y - 28, 3, 28, "g3"));
    return s;
  }

  /* ---------- one room ---------- */
  function room(g, q, b, st, who) {
    const u = b.units[q.i], { x, y, w, h } = q, cv = g.ahu ? 32 : 24, fy = y + h - 7, f = st[u.tag];
    const uw = g.ahu ? 50 : 40, uy = y + 11, dy = uy + 6, x1 = x + w - 16;
    const outs = Math.max(2, Math.round((w - uw) / 62)), step = (x1 - x - uw - 14) / outs;
    const air = rep(outs, k => { const a = x + uw + 18 + step * (k + .35), t = y + cv + 7, d = h - cv - 22; return [-1, 0, 1].map(s => L(`M${n1(a + 6 + s * 5)} ${n1(t)}q${s * 3} ${n1(d * .5)} ${s * 21} ${n1(d)}`, "air")).join(""); });
    const cx = x + 8 + uw / 2, cy = uy + 9;
    return `<g class="rm${f ? " hot k-" + f : ""}" data-room="${u.tag}" tabindex="0" role="button" aria-label="${u.zone}, ${u.tag}">
      ${R(x, y, w, h, "room")}${wall(u.zone, x, y, w, h, cv)}${f ? R(x, y, w, h, "heat") : ""}${R(x, fy, w, 7, "flo")}${rep(outs, k => R(x + uw - 12 + step * (k + .35), y + cv + 6, 20, 3, "lite", 1.500))}
      <g class="airs">${air}</g>${sceneOf(u.zone)(x + 2, fy, w - 4)}
      ${f === "drip" ? rep(3, k => `<circle cx="${n1(x + uw + 60 + k * 5)}" cy="${n1(y + cv + 10)}" r="2.200" class="drop" style="animation-delay:${k * .45}s"/>`) + `<ellipse cx="${n1(x + uw + 64)}" cy="${fy}" rx="22" ry="2.600" class="pool"/>` : ""}
      ${R(x + 8 + uw, dy, w - uw - 24, 9, "duct")}${rep(outs, k => R(x + uw + 18 + step * (k + .35), dy + 9, 12, 5, "duct"))}
      ${L(`M${n1(x)} ${n1(y + cv + 6)}H${n1(x + w)}`, "ceil")}
      <g class="unit" style="transform-origin:${n1(cx)}px ${n1(cy)}px">${R(x + 8, uy - 1, uw, 19, "ubox", 2)}<g class="fan" style="transform-origin:${n1(x + 19)}px ${n1(cy - .5)}px">${C(x + 19, cy - .5, 6, "fan0")}${L(`M${n1(x + 19)} ${n1(cy - 5.500)}v10M${n1(x + 14)} ${n1(cy - .5)}h10`, "fan1")}</g>${L(`M${n1(x + 31)} ${n1(uy + 3)}v11M${n1(x + 36)} ${n1(uy + 3)}v11M${n1(x + 41)} ${n1(uy + 3)}v11`, "fan1")}</g>
      <text x="${n1(x + 12)}" y="${n1(y + cv + 24)}" class="rt">${u.zone}</text><text x="${n1(x + w - 12)}" y="${n1(y + cv + 24)}" class="rv" text-anchor="end" data-rt="${u.tag}"></text>
      <g class="bar">${R(x + 12, y + cv + 31, w - 24, 4, "bar0", 2)}<rect x="${n1(x + 12)}" y="${n1(y + cv + 31)}" height="4" rx="2" width="0" data-w="${n1(w - 24)}" data-bar="${u.tag}" class="bar1"/></g>
      ${who === u.tag ? tech(x + Math.max(uw + 34, w * .5), fy, h - cv - 6) : ""}
    </g>`;
  }

  // a technician up a ladder, under the unit they're fixing
  const tech = (x, y, h) => `<g class="tech">${L(`M${n1(x)} ${y}L${n1(x + 9)} ${n1(y - h)}M${n1(x + 25)} ${y}L${n1(x + 16)} ${n1(y - h)}${rep(Math.floor(h / 11), k => { const t = (k + .6) * 11 / h; return `M${n1(x + 9 * t)} ${n1(y - h * t)}H${n1(x + 25 - 9 * t)}`; })}`, "lad")}<g class="tech__m">${man(x + 13, y - h * .3, "who", 40)}${L(`M${n1(x + 8)} ${n1(y - h * .3 - 36)}a5.500 5.500 0 0 1 11 0h2v1.500h-15v-1.500z`, "hat")}${L(`M${n1(x + 12)} ${n1(y - h * .3 - 24)}L${n1(x + 3)} ${n1(y - h * .3 - 42)}`, "arm")}</g>${R(x + 32, y - 9, 18, 9, "who", 1.500)}${L(`M${n1(x + 37)} ${y - 9}v-4h8v4`, "arm2")}</g>`;

  /* ---------- the plant under the building ---------- */
  function plantRoom(g, b, st, who) {
    if (!g.ahu) return "";
    const x = g.x0, w = g.w, y = GY + 8, h = 92, f = y + h - 10, bad = st.plant, tot = b.chillers[1], run = b.chillers[0], tx = x + 66 + tot * 92 + 6;
    const pump = a => R(a, f - 4, 40, 4, "g4") + R(a + 2, f - 22, 20, 17, "pbox", 4) + `<g class="fan" style="transform-origin:${a + 31}px ${f - 15}px">${C(a + 31, f - 15, 9, "pbox")}${L(`M${a + 31} ${f - 22}v14M${a + 24} ${f - 15}h14`, "seam")}</g>` + L(`M${a + 31} ${f - 24}V${y + 14}`, "pipe s");
    let a = tx + 172, kit = "";
    while (a + 46 < x + w - 62) { kit += pump(a); a += 52; }
    if (a - tx > 176) kit += L(`M${tx + 203} ${y + 14}H${a - 21}`, "pipe s");
    const bx = x + w - 52; if (bx > tx + 150) kit += R(bx, f - 58, 40, 58, "g2", 1.500) + R(bx + 19.500, f - 58, 1.200, 58, "g3") + rep(2, k => R(bx + 5 + k * 20, f - 50, 10, 7, "g0", 1) + C(bx + 8 + k * 20, f - 36, 1.800, "lamp") + C(bx + 13 + k * 20, f - 36, 1.800, "g3"));
    return `<g class="rm pr${bad ? " hot k-plant" : ""}" data-room="plant" tabindex="0" role="button" aria-label="Chiller plant">
      ${R(x, y, w, h, "room")}${bad ? R(x, y, w, h, "heat") : ""}${R(x, f, w, 10, "flo")}${rep(Math.floor(w / 120), k => R(x + 78 + k * 120, y + 1, 30, 3, "lite", 1.500))}
      ${rep(tot, k => { const a = x + 66 + k * 92, on = k < run; return `<g class="ch${on ? " on" : ""}">${R(a, f - 22, 74, 20, "ubox", 9)}${R(a + 6, f - 42, 60, 17, "ubox", 8)}${R(a + 26, f - 52, 22, 11, "ubox", 3)}${L(`M${a + 14} ${f - 22}v20M${a + 60} ${f - 22}v20M${a + 18} ${f - 42}v17M${a + 54} ${f - 42}v17`, "seam")}${R(a + 8, f - 3, 8, 5, "g4")}${R(a + 58, f - 3, 8, 5, "g4")}${on ? C(a + 37, f - 46.500, 2.600, "lamp") : ""}</g>`; })}
      ${L(`M${x + 14} ${GY - 4}V${f - 12}H${x + 66}`, "pipe s")}${L(`M${x + 27} ${GY - 4}V${f - 33}H${x + 72}`, "pipe r")}${L(`M${x + 66} ${f - 12}H${x + 14}V${GY - 4}`, "flow")}${L(`M${x + 27} ${GY - 4}V${f - 33}H${x + 72}`, "flow")}${kit}
      <text x="${tx}" y="${y + 25}" class="rt">Chiller plant</text><text x="${tx}" y="${y + 48}" class="rv" data-rt="plant"></text>${who === "plant" ? man(tx + 20, f, "who", 38) + L(`M${tx + 14.500} ${f - 34}a5.500 5.500 0 0 1 11 0h2v1.500h-15v-1.500z`, "hat") : ""}
    </g>${R(x - 5, y + h - 4, w + 10, 7, "slab")}${R(x - 5, y - 8, 5, h + 8, "slab")}${R(x + w, y - 8, 5, h + 8, "slab")}`;
  }

  /* st: { "AHU-07": "sat" | "dp" | "vib" | "drip" | "warm", plant: true } */
  window.Cutaway = (b, st = {}, who) => {
    const g = layout(b), { x0, w, top, fh, n, sh, rooms } = g;
    const pipes = g.ahu ? R(x0, top, sh, n * fh, "shaft") + L(`M${x0 + 14} ${top + 9}V${GY + 4}`, "pipe s") + L(`M${x0 + 27} ${top + 4}V${GY + 4}`, "pipe r") + [...Array(n).keys()].map(r => { const y = top + r * fh, last = rooms.filter(q => q.r === r).pop(); return L(`M${x0 + 14} ${n1(y + 9)}H${n1(last.x + 22)}`, "pipe s"); }).join("") + L(`M${x0 + 14} ${GY + 4}V${top + 9}`, "flow") + L(`M${x0 + 27} ${top + 4}V${GY + 4}`, "flow") + [...Array(n).keys()].map(r => { const y = top + r * fh, last = rooms.filter(q => q.r === r).pop(); return L(`M${x0 + 14} ${n1(y + 9)}H${n1(last.x + 22)}`, "flow"); }).join("") : "";
    return `<defs><linearGradient id="heatG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="h0"/><stop offset="1" class="h1"/></linearGradient></defs>
      <g class="site">${around(b, g)}${R(-900, GY, W + 1800, H - GY + 500, "earth")}${R(-900, GY + 26, W + 1800, 2, "strat")}${R(-900, GY + 66, W + 1800, 2, "strat")}${(g.p.flats ? palm : tree)(x0 - 112, .9)}${(g.p.flats ? palm : tree)(x0 + w + 40, 1.05)}${tree(x0 + w + 96, .8)}${tree(x0 - 190, 1)}${lamp(x0 - 146)}${lamp(x0 + w + 66)}</g>
      ${roofOf(g)}
      <g class="rooms">${rooms.slice().sort((a, c) => !!st[b.units[a.i].tag] - !!st[b.units[c.i].tag]).map(q => room(g, q, b, st, who)).join("")}</g>${pipes}
      ${[...Array(n + 1).keys()].map(r => R(x0 - 5, top + r * fh - 4, w + 10, 7, "slab")).join("")}${R(x0 - 5, top, 6, n * fh, "slab")}${R(x0 + w - 1, top, 6, n * fh, "slab")}
      ${rooms.filter(q => q.x > x0 + sh + 1).map(q => R(q.x - 1.500, q.y, 3, q.h, "wall")).join("")}
      ${[...Array(n).keys()].map(r => `<text x="${x0 - 13}" y="${n1(top + r * fh + fh / 2 - 6)}" class="lv" text-anchor="end">${n - r}</text>`).join("")}
      ${R(-900, GY - 1, x0 + 896, 3, "street")}${R(x0 + w + 4, GY - 1, W + 900, 3, "street")}${plantRoom(g, b, st, who)}
      <g class="van" transform="translate(${x0 - 82} ${GY})"><g class="van__in">${L("M0 -7V-33q0-4 4-4H42q3 0 5 3l9 12q5 1 7 4t1 11z", "vb")}${L("M43 -32h-6v11h15z", "g0")}${C(14, -6, 6, "vw")}${C(50, -6, 6, "vw")}<use href="#mark" x="8" y="-31" width="15" height="17"/></g></g>`;
  };
  window.Cutaway.view = b => {              // just the building and its street, up to the very top of its roof
    const g = layout(b), p = g.p, up = p.flats ? Math.min(p.flats, Math.floor((g.top - 66) / 34)) * 34 + 26 : { wave: 60, pitch: 80 }[p.roof] || 42, y = g.top - up;
    return [g.x0 - 104, y, g.w + 184, H + 24 - y];
  };
  window.Cutaway.box = (b, key) => {         // where a room sits, so a phone can look at just that part
    const g = layout(b); if (key === "plant") return [g.x0 - 10, GY - 70, 420, 200];
    const q = g.rooms.find(r => b.units[r.i].tag === key); return q ? [q.x, q.y, q.w, q.h] : [0, 0, W, H];
  };
})();
