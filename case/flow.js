/* One low-fidelity drawing per project: a user flow (nodes, links), a wireframe with notes (shot, notes), a site map (tree) or paths by reader (lanes).
   Every box is a real screen of the prototype, redrawn in grey on 168 × 112.
   to: [column, row] on a laptop · m: the same on a phone (two columns) · links: [from, to, word on the line] */
window.Flow = (() => {
  const W = 168, H = 112;
  const R = c => (x, y, w, h, r = 2) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" class="${c}"/>`;
  const text = R("wt"), box = R("wb"), fill = R("wf"), key = R("wk"), P = (d, c) => `<path d="${d}" class="${c}"/>`, O = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" class="${c}"/>`;
  const nav = text(8, 7, 20, 5) + text(66, 7.5, 36, 4) + fill(136, 5, 24, 9) + P("M0 19H168", "wl");
  const side = fill(0, 0, 36, 112, 0) + text(7, 9, 18, 5) + [24, 34, 44, 54, 64].map(y => text(7, y, 20, 3.5)).join("");
  const halyard = {
    say: "User flow. From the home page, someone with a shipment already types its reference and sees where it is in the 3D world. Everyone else prices a lane, books it in four steps, and follows it in the shipper portal, which leads to the same tracking page.",
    cta: "#D93A14", cols: 5, rows: 2,
    nodes: [
      { t: "Home", to: [0, 0], m: [0, 0], art: nav + text(10, 30, 52, 8) + text(10, 42, 62, 8) + P("M62 70L140 48L150 54L146 62L70 82Z", "wf") + fill(84, 54, 14, 9) + fill(101, 50, 14, 9) + fill(118, 46, 14, 9) + P("M132 24V58M132 26L104 34", "wl") + box(10, 88, 148, 17) + text(16, 95, 20, 4) + text(46, 95, 20, 4) + text(76, 95, 12, 4) + text(100, 95, 22, 4) + key(130, 91, 24, 11) },
      { ask: "Shipment|on its way?", to: [1, 0], m: [1, 0] },
      { t: "Price a lane", to: [2, 0], m: [1, 1], art: text(20, 12, 40, 5) + box(20, 22, 128, 14) + P("M136 27l4 4 4-4", "wl") + box(20, 42, 128, 13) + fill(22, 44, 30, 9) + P("M52 42V55M84 42V55M116 42V55", "wl") + box(20, 61, 60, 13) + box(88, 61, 60, 13) + text(20, 85, 62, 9) + text(20, 98, 44, 3.5) + key(114, 84, 34, 15) },
      { t: "Book in four steps", to: [3, 0], m: [0, 1], art: side + text(44, 9, 46, 6) + [44, 62, 80, 98].map((x, i) => (i ? box : key)(x, 21, 14, 7)).join("") + box(44, 34, 74, 68) + box(50, 42, 62, 10) + [[50, 58], [83, 58], [50, 78], [83, 78]].map(([x, y]) => box(x, y, 29, 16)).join("") + box(124, 34, 36, 50) + text(129, 40, 22, 4) + P("M129 50H155", "wl") + text(129, 56, 26, 3) + text(129, 63, 20, 3) + text(129, 72, 26, 6) },
      { t: "Shipper portal", to: [4, 0], m: [0, 2], art: side + text(44, 9, 40, 6) + key(138, 8, 22, 9) + box(44, 22, 116, 26) + text(50, 28, 50, 4) + key(136, 26, 18, 7) + text(50, 39, 42, 4) + box(136, 37, 18, 7) + box(44, 53, 116, 50) + [60, 71, 82, 93].map(y => text(50, y, 38, 3.5)).join("") + fill(100, 59, 54, 38) + P("M112 68Q122 90 142 88", "wr") + O(142, 88, 3, "wk") },
      { t: "See where it is", to: [3, 1], m: [1, 2], art: nav + P("M52 52L126 32L136 38L132 46L60 64Z", "wf") + fill(74, 38, 13, 8) + fill(90, 34, 13, 8) + fill(106, 30, 13, 8) + box(14, 68, 140, 36) + text(20, 74, 44, 5) + text(92, 74, 24, 5) + P("M22 92H146", "wl") + [22, 53, 84].map(x => O(x, 92, 3, "wk")).join("") + [115, 146].map(x => O(x, 92, 3, "wb")).join("") }],
    links: [[0, 1], [1, 2, "No"], [2, 3], [3, 4], [1, 5, "Yes"], [4, 5]]
  };

  const many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join(""), pic = (x, y, w, h) => fill(x, y, w, h) + P(`M${x} ${y}L${x + w} ${y + h}M${x + w} ${y}L${x} ${y + h}`, "wl"), ring = (x, y, r) => O(x, y, r, "wb");
  const lines = (x, y, w, n, gap = 7) => many(n, i => text(x, y + i * gap, w - (i === n - 1 ? w * .35 : 0), 3.5));

  const pelorus = { say: "User flow. A shipper says what is moving. If the message is clear, Pelorus offers three options and books one. If anything is unclear, a coordinator steps in. Both ways the shipment is followed on the bearing dial.", cta: "#B87400", cols: 4,
    nodes: [
      { t: "Say what’s moving", to: [0, 0], m: [0, 0], art: nav + text(12, 34, 66, 9) + text(12, 48, 54, 9) + pic(96, 30, 60, 38) + box(30, 84, 108, 15, 7) + text(38, 89.500, 60, 4) + O(130, 91.500, 5, "wk") },
      { ask: "Anything|unclear?", to: [1, 0], m: [1, 0] },
      { t: "Three options", to: [2, 0], m: [1, 1], art: side + fill(96, 9, 62, 12, 5) + text(102, 13, 44, 3.5) + box(46, 28, 92, 18) + key(50, 33, 8, 8) + text(63, 35, 34, 4) + text(116, 34, 17, 6) + box(46, 50, 92, 18) + text(63, 57, 28, 4) + text(116, 56, 17, 6) + box(46, 72, 92, 18) + text(63, 79, 30, 4) + text(116, 78, 17, 6) + box(46, 97, 112, 9, 4) },
      { t: "Booked, papers filed", to: [3, 0], m: [0, 1], art: side + key(98, 9, 60, 11, 5) + lines(46, 28, 84, 3) + box(46, 54, 52, 22) + text(52, 60, 26, 4) + P("M86 64l3 3 6-7", "wr2") + box(104, 54, 52, 22) + text(110, 60, 26, 4) + P("M144 64l3 3 6-7", "wr2") + lines(46, 84, 90, 2) + box(46, 98, 112, 8, 4) },
      { t: "Followed on the dial", to: [3, 1], m: [0, 2], art: nav + text(10, 28, 46, 7) + lines(10, 42, 40, 2) + many(4, i => O(13, 64 + i * 11, 2.500, i < 2 ? "wk" : "wt") + text(20, 62.500 + i * 11, 32, 3.5)) + ring(114, 66, 40) + ring(114, 66, 22) + P("M114 66L132 96", "wr") + O(114, 66, 3, "wd") + O(132, 96, 4, "wk") },
      { t: "A coordinator steps in", to: [1, 1], m: [1, 2], art: side + ring(56, 24, 9) + text(70, 18, 40, 5) + text(70, 27, 28, 3.5) + fill(46, 42, 78, 18, 5) + lines(52, 47, 60, 2) + key(92, 66, 66, 12, 5) + fill(46, 84, 62, 10, 5) + box(46, 99, 112, 8, 4) }],
    links: [[0, 1], [1, 2, "No"], [2, 3], [3, 4], [1, 5, "Yes"], [5, 4]] };

  const helion = { say: "User flow in the shape of a day. A visitor arrives on the home page, sees where the power goes, enters a monthly bill, reads the estimate and sends a three-step enquiry.", cta: "#0B7A2E", cols: 5,
    nodes: [
      { t: "Home", to: [0, 1.1], m: [0, 0], art: fill(0, 0, 168, 112, 0) + text(10, 8, 16, 4) + text(72, 7, 24, 6) + key(132, 6, 26, 9) + text(12, 42, 62, 8) + text(12, 54, 52, 8) + key(94, 66, 28, 10) + many(5, i => O(16 + i * 32, 98, 3, "wd") + text(22 + i * 32, 96, 16, 3.5)) },
      { t: "Where the power goes", to: [1, .55], m: [1, 0], art: many(6, i => (i ? text : key)(10, 14 + i * 13, 34, 4)) + fill(54, 10, 104, 62) + O(72, 24, 6, "wk") + P("M94 34l18-8 18 8-18 8zM112 42v18M112 60l22 0", "wr2") + box(100, 54, 24, 13) + box(134, 52, 12, 14) + text(54, 80, 52, 6) + lines(54, 92, 90, 2) },
      { t: "Enter your bill", to: [2, 0], m: [1, 1], art: text(14, 14, 44, 4) + text(14, 25, 62, 14) + P("M14 54H154", "wl2") + O(58, 54, 6, "wk") + many(3, i => box(14 + i * 48, 70, 44, 26) + O(36 + i * 48, 79, 4, i ? "wt" : "wk") + text(24 + i * 48, 87, 24, 3.5)) },
      { t: "Your estimate", to: [3, .55], m: [0, 1], art: key(12, 12, 58, 12) + many(4, i => text(12 + i % 2 * 48, 34 + (i / 2 | 0) * 20, 24, 3.5) + text(12 + i % 2 * 48, 41 + (i / 2 | 0) * 20, 34, 6)) + P("M112 100H160", "wl") + many(9, i => (i < 3 ? fill : text)(14 + i * 16, 102 - 6 - i * 3, 11, 6 + i * 3)) },
      { t: "Three-step enquiry", to: [4, 1.1], m: [0, 2], art: pic(0, 0, 60, 112) + many(3, i => (i ? text : key)(72 + i * 30, 12, 26, 3)) + text(72, 24, 72, 7) + many(4, i => box(72 + i % 2 * 45, 40 + (i / 2 | 0) * 24, 41, 20) + O(80 + i % 2 * 45, 50 + (i / 2 | 0) * 24, 3, "wt") + text(87 + i % 2 * 45, 48 + (i / 2 | 0) * 24, 18, 3.5)) + key(72, 94, 28, 11) }],
    links: [[0, 1], [1, 2], [2, 3], [3, 4]] };

  const wheel = (x, y, r) => ring(x, y, r) + ring(x, y, r * .62) + `<path d="M${x + r * .3} ${y - r * .22}A${r * .37} ${r * .37} 0 1 0 ${x + r * .3} ${y + r * .22}" class="wk2"/>`;
  const cipher = { say: "User flow. An objective goes in, the wheel picks the divisions, and the decision comes to you. Approve it and it is logged and the dashboard moves. Defer it and it goes back in the deck.", cta: "#5B2BC4", cols: 5,
    nodes: [
      { t: "State the objective", to: [0, 0], m: [0, 0], art: nav + text(10, 32, 50, 8) + text(10, 44, 38, 8) + box(10, 64, 72, 16) + text(16, 70, 38, 4) + O(73, 72, 5, "wk") + wheel(124, 64, 32) },
      { t: "The wheel picks a team", to: [1, 0], m: [1, 0], art: wheel(84, 56, 42) + many(6, i => { const a = i * Math.PI / 3 - Math.PI / 2; return O(84 + 42 * Math.cos(a), 56 + 42 * Math.sin(a), 6, i === 1 || i === 2 ? "wk" : "wt"); }) },
      { ask: "Your|judgement", to: [2, 0], m: [1, 1] },
      { t: "Logged in the ledger", to: [3, 0], m: [0, 1], art: text(12, 11, 56, 7) + many(4, i => box(12, 28 + i * 20, 144, 16) + `<circle cx="22" cy="${36 + i * 20}" r="4.500" class="${i ? "wb" : "wk"}"/>` + text(33, 34 + i * 20, 62 - i * 7, 4) + text(132, 34 + i * 20, 16, 4)) },
      { t: "The dashboard moves", to: [4, 0], m: [0, 2], art: nav + fill(8, 26, 48, 78) + wheel(32, 56, 17) + many(6, i => box(62 + i % 3 * 20, 26 + (i / 3 | 0) * 18, 17, 15)) + box(62, 64, 57, 40) + many(4, i => text(67, 70 + i * 8, 40, 3.5)) + box(125, 26, 35, 34) + key(129, 48, 14, 7) + box(125, 64, 35, 40) + many(4, i => text(129, 70 + i * 8, 24, 3.5)) },
      { t: "Back in the deck", to: [2, 1], m: [1, 2], art: box(40, 20, 88, 62) + box(34, 27, 100, 62) + box(28, 34, 112, 62) + text(38, 43, 34, 4) + text(38, 53, 82, 7) + text(38, 64, 58, 7) + key(38, 79, 30, 11) + box(73, 79, 30, 11) }],
    links: [[0, 1], [1, 2], [2, 3, "Yes"], [3, 4], [2, 5, "Not yet"]] };

  const parcel = (x, y) => key(x, y, 22, 18) + P(`M${x + 11} ${y}v18`, "ww"), rail = fill(0, 0, 26, 112, 0) + key(6, 7, 9, 9) + many(5, i => text(6, 28 + i * 9, 14, 3)) + key(5, 97, 16, 8);
  const howely = { say: "User flow. From the home page a visitor ticks services, watches the chain build in a bar, and finds the booking form already filled in before the free consultation.", cta: "#D9430F", cols: 5,
    nodes: [
      { t: "Home", to: [0, 0], m: [0, 0], art: rail + text(36, 24, 52, 9) + text(36, 37, 40, 9) + lines(36, 54, 48, 3) + fill(36, 82, 40, 12, 6) + pic(108, 0, 60, 112) + parcel(94, 48) },
      { t: "Tick the services", to: [1, .75], m: [1, 0], art: rail + text(36, 11, 58, 7) + many(10, i => { const x = 36 + i % 2 * 64, y = 27 + (i / 2 | 0) * 16; return ([0, 3, 5].includes(i) ? key : box)(x, y, 9, 9) + text(x + 14, y + 3, 38, 3.5); }) },
      { t: "The chain builds", to: [2, 0], m: [1, 1], art: rail + lines(36, 14, 110, 4, 10) + pic(36, 56, 120, 24) + fill(26, 88, 142, 24, 0) + P("M44 100H122", "wr") + many(3, i => O(44 + i * 32, 100, 6, "wk")) + key(134, 94, 26, 12) },
      { t: "Booking, pre-filled", to: [3, .75], m: [0, 1], art: rail + box(36, 8, 78, 98) + text(43, 15, 46, 6) + many(4, i => P(`M${43 + i % 2 * 34} ${38 + (i / 2 | 0) * 13}h28`, "wl")) + many(6, i => (i % 3 ? box : key)(43 + i % 2 * 34, 62 + (i / 2 | 0) * 13, 7, 7) + text(53 + i % 2 * 34, 64 + (i / 2 | 0) * 13, 18, 3)) + pic(122, 8, 38, 46) + lines(122, 64, 36, 3) },
      { t: "Free consultation", to: [4, 0], m: [0, 2], art: rail + box(56, 18, 82, 76) + P("M56 72H138", "wr") + text(64, 27, 40, 6) + lines(64, 41, 62, 3) + P("M64 84h10M80 84h22M108 84h8M121 84h10", "wd3") + parcel(118, 10) }],
    links: [[0, 1], [1, 2], [2, 3], [3, 4]] };

  const gov = fill(0, 0, 168, 40, 0) + text(10, 7, 40, 4) + text(100, 7, 58, 3.5);
  const dfa = { say: "User flow. A citizen arrives with one errand. Someone in trouble abroad goes straight to the 24/7 help line. Everyone else sees the requirements and fee, finds the nearest office and books, for free.", cta: "#C8102E", cols: 5,
    nodes: [
      { t: "Home, one errand", to: [0, 0], m: [0, 0], art: fill(0, 0, 168, 62, 0) + key(124, 5, 36, 6) + text(10, 6, 40, 4) + text(12, 24, 72, 8) + text(12, 36, 58, 8) + many(4, i => box(10 + i * 38, 54, 34, 46) + O(18 + i * 38, 63, 3.500, "wd") + lines(15 + i * 38, 73, 24, 3)) },
      { ask: "In trouble|abroad?", to: [1, 0], m: [1, 0] },
      { t: "Requirements and fee", to: [2, 0], m: [1, 1], art: gov + text(10, 20, 66, 8) + lines(10, 50, 30, 5, 9) + many(4, i => box(52, 48 + i * 14, 8, 8) + P(`M54 ${52 + i * 14}l2 2 4-5`, "wr2") + text(65, 50 + i * 14, 40, 3.5)) + box(116, 48, 44, 52) + text(122, 55, 22, 3.5) + key(122, 63, 30, 9) + lines(122, 80, 32, 2) },
      { t: "Nearest office", to: [3, 0], m: [0, 1], art: gov + text(10, 20, 58, 8) + box(10, 48, 58, 10) + many(3, i => box(10, 63 + i * 15, 58, 12) + text(15, 67 + i * 15, 34, 3.5)) + pic(74, 48, 86, 57) + O(112, 74, 6, "wk") + O(136, 88, 4, "wd") },
      { t: "Book, for free", to: [4, 0], m: [0, 2], art: text(14, 11, 56, 7) + many(28, i => (i === 17 ? key : fill)(14 + i % 7 * 14, 28 + (i / 7 | 0) * 17, 11, 13)) + box(118, 28, 38, 64) + lines(123, 36, 28, 4) + key(123, 76, 28, 10) },
      { t: "24/7 help line", to: [1, 1], m: [1, 2], art: gov + text(10, 20, 62, 8) + key(10, 50, 148, 24) + P("M22 56c-3 6 3 14 9 13l1-4-4-2-2 1-3-4 2-2-1-3z", "ww2") + `<rect x="42" y="58" width="70" height="8" rx="2" fill="#fff"/>` + many(3, i => box(10 + i * 51, 82, 46, 22) + lines(16 + i * 51, 88, 32, 2)) }],
    links: [[0, 1], [1, 2, "No"], [2, 3], [3, 4], [1, 5, "Yes"]] };

  const strip = key(6, 5, 5, 5) + text(14, 5.500, 14, 4) + many(4, i => (i ? text : fill)(38 + i * 20, 5.500, 14, 4)) + P("M0 15H168", "wl"), probs = many(5, i => (i === 1 ? fill(3, 21 + i * 17, 38, 14) : "") + key(6, 26 + i * 17, 3.500, 3.500, 1) + text(13, 25 + i * 17, 24, 3.500) + text(13, 30.500 + i * 17, 17, 2.500)) + P("M44 15V112", "wl");
  const block = (x, y, w, h, hot) => box(x, y, w, h, 0) + many(3, i => many(2, j => ((i * 2 + j) === hot ? key : fill)(x + 3 + j * (w / 2 - 1), y + 3 + i * (h / 4), w / 2 - 5, h / 4 - 3, 0))) + P(`M${x} ${y + h * .77}H${x + w}`, "wl2") + many(3, i => fill(x + 6 + i * 14, y + h * .84, 10, h * .1));
  const sentron = { say: "A job in six steps: pick a problem, see the room, choose a crew, follow the day’s schedule, tick off the work on site and sign the report. The job ends when the reading is back in range.", cta: "#0B5F73", cols: 3,
    nodes: [
      { t: "Pick a problem", to: [0, 0], m: [0, 0], art: strip + probs + text(52, 23, 44, 5) + block(66, 38, 78, 66, -1) },
      { t: "See the room", to: [1, 0], m: [1, 0], art: strip + text(8, 23, 44, 5) + block(8, 38, 82, 66, 3) + P("M100 15V112", "wl") + text(107, 23, 46, 5) + lines(107, 34, 50, 2, 6) + fill(107, 50, 54, 26) + P("M107 68L120 67 132 68 141 60 150 55 158 54", "wr2") + O(158, 54, 3, "wk") + lines(107, 84, 50, 3, 7) },
      { t: "Choose a crew", to: [2, 0], m: [1, 1], art: text(20, 10, 50, 6) + many(3, i => P(`M20 ${22 + i * 21}H148`, "wl") + O(27, 32.500 + i * 21, 4, i ? "wb" : "wk") + text(38, 28 + i * 21, 34, 4) + text(38, 35 + i * 21, 52, 3) + text(128, 30 + i * 21, 20, 5)) + key(20, 88, 128, 15) },
      { t: "Crews today", to: [2, 1], m: [1, 2], art: strip + many(5, i => text(6, 25 + i * 17, 20, 4) + P(`M34 ${35 + i * 17}H162`, "wl")) + many(5, i => P(`M${34 + i * 32} 17V106`, "wl")) + fill(42, 21, 36, 11) + fill(98, 21, 30, 11) + fill(34, 38, 48, 11) + fill(110, 38, 40, 11) + key(42, 55, 34, 11) + fill(90, 55, 44, 11) + fill(52, 72, 42, 11) + fill(34, 89, 118, 11) },
      { t: "Tick off the work", to: [1, 1], m: [0, 2], art: `<rect x="56" y="5" width="56" height="102" rx="8" class="wb"/>` + block(63, 13, 42, 34, 1) + many(4, i => (i < 3 ? key : box)(63, 54 + i * 9, 5.500, 5.500, 1) + text(73, 55 + i * 9, 28, 3)) + key(63, 93, 42, 8) },
      { t: "Signed report", to: [0, 1], m: [0, 1], art: fill(0, 0, 168, 112, 0) + box(36, 7, 96, 98, 1) + key(43, 13, 7, 7) + text(104, 14, 21, 4) + P("M43 25H125", "wl2") + text(43, 31, 46, 6) + P("M46 47V77", "wl2") + many(3, i => O(46, 47 + i * 15, 2.800, "wk") + text(54, 45 + i * 15, 46, 3.500) + text(54, 51 + i * 15, 30, 2.500)) + P("M44 95q6-10 10 0t10-4 8 2", "wk2") + P("M43 99H90", "wl") }],
    links: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0, "Next problem"]] };

  const app = fill(0, 0, 32, 112, 0) + key(6, 8, 8, 8) + many(5, i => (i ? text : key)(6, 26 + i * 11, 20, 4));
  const courtly = { say: "User flow. From the dashboard a player either opens a court, picks a slot and pays, or joins a game that is already on. Both end with a game to play.", cta: "#178446", cols: 5,
    nodes: [
      { t: "Dashboard", to: [0, 0], m: [0, 0], art: app + text(40, 9, 44, 6) + many(4, i => (i ? box : key)(40 + i * 19, 21, 16, 7, 3)) + many(6, i => pic(40 + i % 3 * 27, 34 + (i / 3 | 0) * 36, 24, 20) + text(40 + i % 3 * 27, 57 + (i / 3 | 0) * 36, 18, 3)) + fill(125, 21, 35, 28) + box(125, 54, 35, 46) },
      { t: "The court", to: [1, 0], m: [1, 0], art: app + pic(40, 9, 78, 52) + text(40, 68, 48, 6) + many(4, i => box(40 + i * 20, 81, 17, 9, 3)) + lines(40, 97, 62, 2, 6) + box(124, 9, 36, 92) + lines(129, 17, 26, 5, 10) + key(129, 84, 26, 10) },
      { t: "Pick a slot", to: [2, 0], m: [1, 1], art: app + text(40, 10, 50, 6) + many(7, i => (i === 3 ? key : box)(40 + i * 17, 24, 14, 17)) + many(12, i => (i === 6 ? key : [1, 4, 9].includes(i) ? fill : box)(40 + i % 4 * 30, 50 + (i / 4 | 0) * 18, 26, 13)) },
      { t: "Join a game", to: [1, 1], m: [0, 1], art: app + many(3, i => box(40 + i * 41, 9, 37, 20) + text(45 + i * 41, 16, 16, 6)) + many(3, i => box(40 + i * 41, 38, 37, 64) + text(45 + i * 41, 45, 24, 4) + lines(45 + i * 41, 55, 24, 2) + many(3, j => O(49 + i * 41 + j * 7, 77, 4, "wd")) + (i ? box : key)(45 + i * 41, 88, 27, 9)) },
      { t: "Game on", to: [4, 0], m: [0, 2], art: app + box(56, 18, 88, 76) + O(100, 38, 11, "wk") + P("M94 38l4 5 9-10", "ww2") + text(74, 58, 52, 7) + lines(78, 72, 44, 2) },
      { t: "Confirm and pay", to: [3, 0], m: [1, 2], art: app + many(4, i => O(48 + i * 20, 16, 5, i < 3 ? "wk" : "wt") + (i < 3 ? P(`M${54 + i * 20} 16h8`, "wl2") : "")) + box(40, 30, 72, 70) + lines(47, 39, 54, 5, 11) + box(118, 30, 42, 70) + lines(124, 39, 30, 3, 9) + key(124, 80, 30, 11) }],
    links: [[0, 1], [1, 2], [2, 5], [5, 4], [0, 3], [3, 4]] };

  const red = fill(0, 0, 168, 14, 0) + text(8, 5, 18, 5) + text(74, 5.500, 56, 3.5) + key(138, 3, 22, 8), dish = (x, y, r) => ring(x, y, r) + ring(x, y, r * .62);
  const jollibee = { say: "User flow. From the home page the site asks Ilan kayo, how many are eating. One person goes through the full menu to the bag. A barkada builds a group order that splits the bill. Both meet at checkout.", cta: "#D6101F", cols: 5,
    nodes: [
      { t: "Home", to: [0, .7], m: [0, 0], art: red + text(46, 28, 76, 11) + dish(84, 70, 27) + text(12, 90, 30, 5) + key(12, 99, 26, 8) },
      { ask: "Ilan kayo?", to: [1, .7], m: [1, 0] },
      { t: "Full menu", to: [2, 0], m: [1, 1], art: red + text(10, 22, 50, 7) + many(6, i => text(10, 40 + i * 11, 26, 3.5)) + many(6, i => box(46 + i % 3 * 38, 38 + (i / 3 | 0) * 35, 34, 31) + dish(63 + i % 3 * 38, 49 + (i / 3 | 0) * 35, 7) + text(50 + i % 3 * 38, 61 + (i / 3 | 0) * 35, 14, 4) + key(70 + i % 3 * 38, 60 + (i / 3 | 0) * 35, 7, 6)) },
      { t: "Your bag", to: [3, 0], m: [0, 1], art: red + fill(0, 14, 168, 98, 0) + `<rect x="78" y="14" width="90" height="98" class="wb"/>` + text(86, 22, 34, 6) + many(3, i => dish(94, 43 + i * 18, 6) + text(105, 38 + i * 18, 34, 4) + text(105, 45 + i * 18, 20, 3.5) + text(147, 40 + i * 18, 13, 5)) + key(86, 95, 74, 11) },
      { t: "Checkout", to: [4, .7], m: [0, 2], art: red + many(3, i => box(10, 24 + i * 28, 88, 24) + O(19, 36 + i * 28, 4, i ? "wt" : "wk") + lines(29, 32 + i * 28, 56, 2)) + box(106, 24, 52, 80) + lines(112, 32, 38, 4, 10) + text(112, 76, 26, 7) + key(112, 89, 40, 10) },
      { t: "Group order, split", to: [2, 1.4], m: [1, 2], art: red + text(10, 22, 40, 6) + many(5, i => ring(17 + i * 17, 42, 6.500)) + many(3, i => dish(24 + i * 28, 72, 11)) + text(10, 94, 46, 5) + box(106, 22, 52, 82) + text(112, 30, 26, 5) + many(5, i => text(112, 43 + i * 9, 18, 3.5) + text(140, 43 + i * 9, 12, 3.5)) + key(112, 91, 40, 8) }],
    links: [[0, 1], [1, 2, "Just me"], [2, 3], [3, 4], [1, 5, "Barkada"], [5, 4]] };

  /* wireframes with notes: one real screen on 760 × 470 */
  const big = (x, y, w, h = 9) => text(x, y, w, h), plaque = (x, y, w, h) => `<path d="M${x + 14} ${y}H${x + w - 14}a14 14 0 0 0 14 14V${y + h - 14}a14 14 0 0 0-14 14H${x + 14}a14 14 0 0 0-14-14V${y + 14}a14 14 0 0 0 14-14Z" class="wb"/>`;
  const year = (x, y, t) => `<text x="${x}" y="${y}" class="wy">${t}</text>`;
  const club = { say: "Wireframe of The American Club home page: three plaque-shaped panels, 1948 split across them, a tour button beside the headline, and a poster row for this week.", cta: "#B31942",
    shot: big(30, 24, 74, 14) + many(3, i => big(290 + i * 74, 27, 48, 7)) + key(646, 18, 86, 26, 4) + P("M0 62H760", "wl")
      + big(30, 190, 230, 17) + big(30, 217, 186, 17) + big(30, 250, 200, 7) + big(30, 264, 150, 7) + key(30, 288, 92, 28, 4) + box(132, 288, 98, 28, 4)
      + plaque(300, 82, 140, 238) + plaque(450, 82, 140, 238) + plaque(600, 82, 140, 238) + pic(316, 206, 108, 96) + pic(466, 100, 108, 90) + pic(616, 100, 108, 200) + year(370, 176, "19") + year(520, 282, "48")
      + P("M0 342H760", "wl") + big(30, 362, 130, 11) + many(7, i => (i === 1 ? key : fill)(420 + i * 45, 358, 34, 17, 4)) + many(5, i => pic(30 + i * 144, 392, 130, 78)),
    notes: [[370, 96, "Three panels", "Seven rooms of the Club take turns here, each cut like an engraved plaque."], [520, 304, "1948", "The founding year is split across the panels and filled with photos."], [76, 302, "Book a tour", "The first button on the page, before any mention of fees."], [95, 431, "This week", "Nine events across seven days, each ready to add to a calendar."]] };
  const capture = { say: "Wireframe of a shoot on Capture: a full-screen frame, then photos, the brief and the facts running sideways into the next shoot.", cta: "#C2553A",
    shot: pic(0, 0, 330, 470) + big(28, 372, 180, 26) + big(28, 410, 120, 26) + big(28, 26, 60, 8) + big(262, 26, 40, 8) + pic(356, 60, 118, 168) + big(356, 240, 74, 7) + `${lines(356, 286, 118, 6, 16)}` + pic(498, 150, 92, 240) + box(498, 60, 92, 70, 4) + lines(508, 74, 70, 4, 13) + fill(616, 0, 144, 470, 0) + pic(616, 0, 144, 470) + big(636, 392, 100, 20) + P("M28 448H732", "wl2") + key(28, 445, 250, 6, 3) + P("M660 214h56M700 198l18 16-18 16", "wk2"),
    notes: [[165, 210, "Opens full screen", "A shutter opens and the first frame fills the page."], [415, 330, "The brief", "What the client asked for sits beside the photographs."], [544, 96, "The facts", "Client, place, date and practice, where you can find them."], [688, 158, "Into the next shoot", "The last frame grows until it becomes the next story."]] };
  const nowhere = { say: "Wireframe of the Nowhere search page: your places on the left, homes on a map, results ranked by minutes, and the cash left to pay after CPF.", cta: "#A0522D",
    shot: big(30, 22, 92, 13) + many(3, i => big(470 + i * 76, 25, 50, 7)) + key(696, 16, 34, 24, 4) + P("M0 56H760M232 56V470", "wl")
      + big(30, 78, 130, 13) + many(3, i => box(30, 108 + i * 60, 176, 50, 4) + key(40, 121 + i * 60, 24, 24, 4) + big(74, 122 + i * 60, 60, 7) + big(74, 136 + i * 60, 92, 7)) + big(30, 304, 84, 11) + P("M30 344H206", "wl2") + O(96, 344, 9, "wk") + many(4, i => box(30 + i % 2 * 92, 368 + (i / 2 | 0) * 44, 84, 34, 4) + big(40 + i % 2 * 92, 381 + (i / 2 | 0) * 44, 46, 7))
      + big(256, 78, 170, 15) + fill(256, 108, 480, 122, 4) + P("M256 190C340 150 400 230 500 170S660 140 736 180M330 108C340 160 420 190 430 230M600 108C590 150 640 200 630 230", "wl2") + [[330, 150], [404, 186], [470, 144], [540, 196], [660, 160]].map(([x, y], i) => i ? O(x, y, 8, "wd") : O(x, y, 11, "wk")).join("")
      + many(3, i => pic(256 + i * 164, 250, 152, 112) + big(256 + i * 164, 374, 104, 9) + big(256 + i * 164, 391, 70, 7) + big(256 + i * 164, 412, 60, 12) + P(`M${256 + i * 164} 440h152`, "wl2") + key(256 + i * 164, 437, 118 - i * 26, 6, 3)),
    notes: [[190, 133, "Your places", "Pin work, parents and school, and say how often you go."], [470, 144, "On the map", "Homes and places sit together, so distance is plain."], [332, 306, "Ranked for you", "The best fit comes first, by door-to-door minutes across the week."], [96, 318, "Your money", "Income and CPF turn each price into the cash you would pay a month."]] };
  const steady = { say: "Wireframe of Steady’s Today screen: the sky and the sun’s arc on top, the greeting, one card with today’s answer, and the breathing pause.", cta: "#2F6B5E",
    shot: fill(0, 0, 760, 214, 0) + box(150, 18, 460, 36, 8) + big(168, 31, 52, 10) + many(5, i => (i ? text : key)(272 + i * 54, 32, 38, 8)) + P("M380 196C450 86 640 86 716 196", "wr") + O(500, 125, 13, "wk") + big(60, 104, 250, 18) + big(60, 134, 150, 9) + big(376, 200, 40, 6) + big(690, 200, 40, 6)
      + box(60, 176, 400, 270, 8) + big(84, 200, 150, 15) + big(84, 224, 110, 15) + big(84, 268, 96, 28) + big(84, 306, 130, 7) + many(4, i => P(`M84 ${336 + i * 26}h130`, "wl") + big(84, 344 + i * 26, 50, 6) + big(170, 344 + i * 26, 38, 6)) + many(3, i => ring(344, 320, 88 - i * 28)) + P("M344 246L408 292 392 372 306 380 286 300Z", "wk2")
      + box(480, 232, 220, 124, 8) + many(3, i => ring(546, 294, 44 - i * 13)) + many(3, i => big(612, 272 + i * 18, 64, 7)) + box(480, 372, 220, 74, 8) + ring(516, 409, 20) + big(548, 398, 112, 9) + big(548, 414, 78, 7),
    notes: [[608, 113, "The time of day", "The sun or moon sits on its arc, over a quiet film of the hour."], [310, 108, "One plain answer", "A sentence says how today is going before any number does."], [430, 262, "The day in one shape", "Steps, sleep and meals are read together."], [516, 409, "A pause", "Two minutes of breathing, always within reach."]] };

  const dost = { say: "Site map. The home page leads to programs and services, agencies and councils, announcements, and regional offices, and one search box reaches all of them.", cta: "#0B6FA8", root: "Home", foot: "One search box reaches every page",
    tree: [["Programs & services", ["S&T Scholarships", "SETUP for small business", "Research grants", "Laboratory services"]], ["Agencies & councils", ["3 sectoral councils", "7 research institutes", "6 service institutes", "2 advisory bodies"]], ["Announcements", ["Calls", "Guidelines", "Notices"]], ["Regional offices", ["16 offices by region", "Open now or closed", "Map for each office"]]] };
  const deped = { say: "Four paths by reader. Out-of-school learners go from the home card to the learning system page to enrolment. Senior High students go to the K to 12 page and its four stages. Teachers go to training and their records. Parents with a concern go to learner protection and the help line.", cta: "#1D5A3A",
    lanes: [["Learners outside school", ["Alternative Learning card", "What ALS is", "How to enrol"]], ["Senior High students", ["Senior High card", "K to 12 page", "The four stages"]], ["Teachers", ["Teacher growth card", "NEAP training", "Records and certificates"]], ["Parents", ["Learner protection card", "What to report", "Call the help line"]]] };

  const draw = (f, phone) => {
    const cols = phone ? 2 : f.cols, rows = Math.max(...f.nodes.map(n => (phone ? n.m : n.to)[1])) + 1, w = phone ? 360 : f.cols * 240, s = phone ? .8 : 1, pw = w / cols, ph = phone ? 160 : 232, top = 4, bw = W * s, bh = H * s, lab = phone ? 26 : 30;
    const at = f.nodes.map(n => { const [c, r] = phone ? n.m : n.to, x = pw * (c + .5), y = top + ph * r; return { c, r, x, y: y + bh / 2, l: x - bw / 2, r2: x + bw / 2, t: y, b: y + bh + (n.ask ? 0 : lab) }; });
    const taken = (c, r) => at.some(a => a.c === c && a.r === r), g = 9;
    const line = ([i, j, word]) => {
      const a = at[i], b = at[j], right = b.x > a.x, down = b.r > a.r; let d, tx, ty, end = "middle";
      const from = right ? a.r2 : a.l, into = right ? b.l - g : b.r2 + g;
      if (a.r === b.r) { d = `M${from} ${a.y}H${into}`; tx = (from + into) / 2; ty = a.y - 10; }
      else if (a.c === b.c && Math.abs(a.r - b.r) > 1) { const lane = a.x > w / 2 ? w - 5 : 5; d = `M${a.x > w / 2 ? a.r2 : a.l} ${a.y}H${lane}V${b.y}H${a.x > w / 2 ? b.r2 + g : b.l - g}`; tx = lane; ty = a.y - 28; end = a.x > w / 2 ? "end" : "start"; }
      else if (a.c === b.c) { d = `M${a.x} ${down ? a.b : a.t}V${down ? b.t - g : b.b + g}`; tx = a.x + 12; ty = ((down ? a.b + b.t : a.t + b.b) / 2) + 2; end = "start"; }
      else if (taken(b.c, a.r)) { d = `M${a.x} ${down ? a.b : a.t}V${b.y}H${into}`; tx = a.x + 12; ty = (a.b + b.y) / 2; end = "start"; }
      else { d = `M${from} ${a.y}H${b.x}V${down ? b.t - g : b.b + g}`; tx = b.x + 12; ty = (a.y + (down ? b.t : b.b)) / 2 + 5; end = "start"; }
      return `<path d="${d}" class="fl-line" marker-end="url(#fl-tip${phone ? "m" : ""})"/>${word ? `<text x="${tx}" y="${ty}" text-anchor="${end}" class="fl-word">${word}</text>` : ""}`;
    };
    const node = (n, i) => { const a = at[i];
      if (n.ask) { const ls = n.ask.split("|"); return `<path d="M${a.x} ${a.t}L${a.r2} ${a.y}L${a.x} ${a.t + bh}L${a.l} ${a.y}Z" class="fl-ask"/>${ls.map((t, k) => `<text x="${a.x}" y="${a.y + 5 + (k - (ls.length - 1) / 2) * (phone ? 16 : 19)}" text-anchor="middle" class="fl-q">${t}</text>`).join("")}`; }
      const id = `fl-${phone ? "m" : "d"}${i}`;
      return `<g transform="translate(${a.l} ${a.t}) scale(${s})"><clipPath id="${id}"><rect width="${W}" height="${H}" rx="6"/></clipPath><rect width="${W}" height="${H}" rx="6" fill="#fff"/><g clip-path="url(#${id})">${n.art}</g><rect width="${W}" height="${H}" rx="6" class="fl-frame"/></g><text x="${a.x}" y="${a.b - (phone ? 6 : 6)}" text-anchor="middle" class="fl-t">${n.t}</text>`; };
    const h = top + ph * (rows - 1) + bh + lab + 4;
    return `<svg class="${phone ? "fl-phone" : "fl-wide"}" viewBox="0 0 ${w} ${h}" aria-hidden="true"><marker id="fl-tip${phone ? "m" : ""}" viewBox="0 0 10 10" refX="1" refY="5" markerWidth="8" markerHeight="8" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0L10 5L0 10Z" class="fl-tip"/></marker>${f.links.map(line).join("")}${f.nodes.map(node).join("")}</svg>`;
  };
  /* the wide wireframe: numbers on the drawing, the words beside it */
  const noted = f => `<svg class="fl-shot" viewBox="0 0 760 470" aria-hidden="true"><clipPath id="fl-shot"><rect width="760" height="470" rx="8"/></clipPath><rect width="760" height="470" rx="8" fill="#fff"/><g clip-path="url(#fl-shot)">${f.shot}</g><rect x=".75" y=".75" width="758.5" height="468.5" rx="8" class="fl-frame"/>${f.notes.map(([x, y], i) => `<g class="fl-n"><circle cx="${x}" cy="${y}" r="14"/><text x="${x}" y="${y + 5}" text-anchor="middle">${i + 1}</text></g>`).join("")}</svg>
    <ol class="fl-notes">${f.notes.map(([, , t, d]) => `<li><b>${t}</b>${d}</li>`).join("")}</ol>`;
  const tree = f => `<div class="fl-tree"><p class="fl-box fl-root">${f.root}</p><ul>${f.tree.map(([t, ls]) => `<li><b class="fl-box">${t}</b><ul>${ls.map(l => `<li>${l}</li>`).join("")}</ul></li>`).join("")}</ul><p class="fl-foot">${f.foot}</p></div>`;
  const lanes = f => `<ul class="fl-lanes">${f.lanes.map(([who, ls]) => `<li><b>${who}</b><ol>${ls.map(l => `<li class="fl-box">${l}</li>`).join("")}</ol></li>`).join("")}</ul>`;
  const all = { halyard, pelorus, "american-club": club, "helion-energy": helion, cipher, howely, dfa, sentron, capture, dost, deped, nowhere, courtly, jollibee, steady };
  return id => { const f = all[id], words = f.notes || f.tree || f.lanes;   /* drawings are one picture to a screen reader; lists are read as lists */
    return `<figure class="cover wide c-flow${f.notes ? " c-notes" : ""}"${words ? "" : ` role="img" aria-label="${f.say}"`} style="--cta:${f.cta}">${f.nodes ? draw(f, false) + draw(f, true) : f.notes ? noted(f) : f.tree ? tree(f) : lanes(f)}</figure>`; };
})();
