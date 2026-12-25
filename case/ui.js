/* The small animation beside the two phones: one of its own for every project, drawn from what that product does best.
   say: for screen readers · n: how many steps · ms: how long a step lasts (a number, or by step) · art: drawn on 400 × 408
   at(k) shows a thing during step k only; from(k) shows it from step k on. Figures come from each prototype. */
window.UI = (() => {
  const each = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join(""), at = k => `data-at="${k}"`, from = k => `data-from="${k}"`;
  const T = (x, y, s, c = "", a = "") => `<text x="${x}" y="${y}" class="${c}" ${a}>${s}</text>`;
  const img = (h, x, y, w, ht = w, a = "") => `<image href="/prototype/${h}" x="${x}" y="${y}" width="${w}" height="${ht}" ${a}/>`;

  /* Pelorus: the bearing plot its name comes from. Distance is on a log scale, as in the prototype */
  const PORT = [["Jakarta", 161, 482], ["Manila", 52, 1290], ["Shanghai", 30, 2200], ["Rotterdam", 305, 8300]], far = nm => 38 + 92 * Math.log(nm / 400) / Math.log(8300 / 400);
  const pelorus = `<g transform="translate(200 172)">${[44, 87, 130].map(r => `<circle r="${r}" class="pe-ring"/>`).join("")}${each(72, i => `<path d="M0-130V${i % 6 ? -136 : -142}" transform="rotate(${i * 5})" class="pe-tick"/>`)}
    ${PORT.map(([, b, nm]) => `<circle r="4" cy="${-far(nm)}" transform="rotate(${b})" fill="#a9bac9"/>`).join("")}
    <g class="pe-hand"><path d="M0 0V-130"/><circle class="pe-ship" r="9"/></g><circle r="6" fill="#0F2A3F"/></g>
    ${PORT.map(([n, b, nm], i) => `<g ${at(i)}>${T(200, 358, n, "big mid")}${T(200, 386, `${String(b).padStart(3, "0")}° · ${nm.toLocaleString("en")} nautical miles`, "mid soft")}</g>`).join("")}`;

  /* The American Club: the card turns over to each membership */
  const club = `${[["Ordinary", "$32,530", "#00205B"], ["Service", "$19,057.50", "#8E1F33"], ["Term", "$10,286", "#3D5E8C"], ["Corporate", "From $54,500", "#17181C"]].map(([n, p, c], i) => `<g class="cl-card" ${at(i)}><rect x="42" y="66" width="316" height="196" rx="5.5" fill="${c}"/>${img("american-club/media/eagle.webp", 52, 78, 116, 78, 'preserveAspectRatio="xMidYMid meet"')}${T(64, 216, n, "cl-n")}${T(64, 240, "The American Club Singapore", "cl-s")}</g><g ${at(i)}>${T(200, 326, p, "big mid")}</g>`).join("")}${T(200, 354, "Singapore dollars, GST included", "mid soft")}`;

  /* Helio: a bigger bill, more panels on the roof */
  const BILL = [["₱4,000", 4, "₱2,800"], ["₱8,000", 8, "₱5,570"], ["₱12,000", 12, "₱8,400"], ["₱20,000", 20, "₱14,000"]];
  const helio = `${T(40, 56, "Monthly bill", "soft")}${BILL.map(([b], i) => T(360, 56, b, "end med", at(i))).join("")}<path d="M44 82H356" class="he-rail"/><circle class="he-knob" cx="44" cy="82" r="11"/>
    ${each(20, i => `<g transform="translate(${40 + i % 5 * 65} ${118 + (i / 5 | 0) * 46})"><rect width="60" height="41" rx="4" fill="#e9eef0"/><g class="he-pan" style="--d:${i % 5 * 70}ms" ${from(BILL.findIndex(b => b[1] > i))}><rect width="60" height="41" rx="4" fill="#12395c"/><path d="M20 0V41M40 0V41M0 20.500H60" stroke="#4d7ea8"/></g></g>`)}
    ${BILL.map(([, n, s], i) => `<g ${at(i)}>${T(40, 354, s, "big")}${T(360, 354, n + " panels", "end med")}</g>`).join("")}${T(40, 380, "saved a month, estimated", "soft")}`;

  /* Cipher: three decisions, and nothing moves until you approve it */
  const ASK = [["Approve the Q1 launch", "date: 3 March", "Operations"], ["Grant Technology access", "to the production server", "Technology"], ["Choose a direction for the", "studio brand refresh", "Creative Studio"]];
  const cipher = `${["Three decisions await you", "Two decisions await you", "One decision awaits you", "No decisions await you"].map((s, i) => `<g data-at="${i < 3 ? `${2 * i} ${2 * i + 1}` : 6}">${T(200, 64, s, "mid med")}</g>`).join("")}
    <path class="ci-ok" pathLength="1" d="M168 214l24 24 44-50" ${from(6)}/>
    ${[2, 1, 0].map(i => `<g class="ci-card" data-gone="${2 * i + 2}" style="--i:${i}"><rect x="42" y="100" width="316" height="212" rx="5.5"/>${T(66, 140, ASK[i][2], "soft")}${T(66, 176, ASK[i][0], "ci-h")}${T(66, 202, ASK[i][1], "ci-h")}<g class="ci-btn" data-at="${2 * i + 1}"><rect x="66" y="244" width="124" height="44" rx="5.5"/>${T(128, 271, "Approve", "mid")}</g></g>`).join("")}`;

  /* Howely: one parcel through the real floor plan */
  const Z = [[0, 0, 1, 2], [1, 0, 2, 1], [1, 1, 3, 2], [4, 0, 2, 1], [4, 1, 1, 2], [5, 1, 1, 2], [0, 2, 1, 2], [1, 3, 5, 1]], WAY = [0, 1, 2, 4, 5, 7], u = 56;
  const NAME = ["Inbound dock", "Inspection", "Storage", "", "Pick & pack", "Labelling", "", "Outbound dock"];
  const howely = `<g transform="translate(32 62)">${Z.map(([x, y, w, h], i) => `<g transform="translate(${x * u + 3} ${y * u + 3})"><rect width="${w * u - 6}" height="${h * u - 6}" rx="5.5" fill="#eff0f1"/>${WAY.includes(i) ? `<rect width="${w * u - 6}" height="${h * u - 6}" rx="5.5" fill="#FFD9C8" ${at(WAY.indexOf(i))}/>` : ""}${T(9, 20, "Z" + (i + 1), "ho-z")}</g>`).join("")}
    <g class="ho-box"><rect x="-13" y="-13" width="26" height="26" rx="4"/><path d="M-13-3H13M0-13V-3"/></g></g>
    ${WAY.map((z, i) => T(200, 344, NAME[z].replace("&", "&amp;"), "big mid", at(i))).join("")}${T(200, 372, "One order, dock to dock", "mid soft")}`;

  /* DFA: what time it is at the post, right now */
  const dfa = [["Tokyo", "Asia/Tokyo"], ["Dubai", "Asia/Dubai"], ["London", "Europe/London"], ["New York", "America/New_York"]].map(([n, z], i) => `<g transform="translate(${110 + i % 2 * 180} ${92 + (i >> 1) * 188})" data-zone="${z}"><circle r="58" class="df-dial"/>${each(12, k => `<path d="M0-50V${k % 3 ? -46 : -41}" transform="rotate(${k * 30})"/>`)}<path class="df-h" d="M0 0V-29"/><path class="df-m" d="M0 0V-43"/><path class="df-s" d="M0 10V-46"/><circle r="3.500" fill="#C8102E"/>${T(0, 84, n, "mid med")}<text y="104" class="mid soft df-t"></text></g>`).join("");

  /* Sentron: a real fault from its log, as the sensor saw it. Hours run 10:00 to 14:12, the limit is 2 °C over the setpoint */
  const X = h => 30 + (h - 10) * 81, Y = c => 250 - (c - 12) * 34, LOG = [["10:42", "Supply air at 16.4 °C", X(10.7)], ["10:47", "Alarm raised", X(10.78)], ["12:15", "Crew 03 on site", X(12.25)], ["14:02", "Fixed, report signed", X(14.03)]];
  const sentron = `<rect x="30" y="${Y(15)}" width="340" height="${Y(13) - Y(15)}" fill="#e6f3f3"/><path d="M30 ${Y(15)}H370" class="se-lim"/>${T(370, Y(15) - 9, "Limit 15 °C", "end se-l")}${T(370, Y(13) + 20, "Setpoint 13 °C", "end soft se-l")}
    <g clip-path="url(#se-c)"><path class="se-line" d="M30 ${Y(13.1)}L50 ${Y(12.9)}L66 ${Y(13.3)}L78 ${Y(14.9)}L${X(10.7)} ${Y(16.4)}L112 ${Y(16.2)}L136 ${Y(16.5)}L160 ${Y(16.3)}L186 ${Y(16.5)}L${X(12.25)} ${Y(16.4)}L250 ${Y(16.2)}L276 ${Y(15.4)}L304 ${Y(13.9)}L${X(13.75)} ${Y(13.1)}L${X(14.03)} ${Y(13)}"/></g><clipPath id="se-c"><rect class="se-c" x="0" y="0" width="360" height="300"/></clipPath>
    ${LOG.map(([t, s, x], i) => `<circle class="se-dot${i > 0 && i < 3 ? " hot" : ""}" cx="${x}" cy="${Y([16.4, 16.36, 16.4, 13][i])}" r="7" ${at(i)}/><g ${at(i)}>${T(30, 336, s, "big sm")}${T(30, 366, t + ", Raffles Hospital", "soft")}</g>`).join("")}`;

  /* Capture: the iris closes on one picture and opens on the next */
  const capture = `<clipPath id="ca-c"><circle cx="200" cy="176" r="140"/></clipPath><g clip-path="url(#ca-c)">${["w4c", "cw2", "ce1"].map((f, i) => `<g class="ca-ph" data-at="${2 * i} ${2 * i + 1}">${img(`capture/media/${f}.webp`, 60, 36, 280, 280, 'preserveAspectRatio="xMidYMid slice"')}</g>`).join("")}
    <g transform="translate(200 176)">${each(7, i => `<g transform="rotate(${i * 360 / 7})"><path class="ca-leaf" d="M-190 0H190V200H-190Z"/></g>`)}</g></g><circle cx="200" cy="176" r="146" class="ca-rim"/>
    ${["Brands", "Weddings", "Events"].map((s, i) => T(200, 368, s, "big mid", `data-at="${2 * i} ${2 * i + 1}"`)).join("")}`;

  /* DOST: the department in the middle, its agencies around it: six service institutes, then councils, institutes and advisers */
  const AG = [["PAGASA", "PHIVOLCS", "PSHS", "SEI", "STII", "TAPI"], ["PCAARRD", "PCHRD", "PCIEERD", "ASTI", "FNRI", "FPRDI", "ITDI", "MIRDC", "PNRI", "PTRI", "NAST", "NRCP"]], SIDE = [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]];
  const cells = [[0, 0, "DOST", -1]];
  AG.forEach((names, k) => { const r = k + 1; let q = 0, s = -r, n = 0; SIDE.forEach(([dq, ds]) => { for (let j = 0; j < r; j++) { cells.push([q, s, names[n], k ? (n < 3 ? 1 : n < 10 ? 2 : 3) : 0]); q += dq; s += ds; n++; } }); });
  const hex = (r) => "M" + each(6, i => `${i ? "L" : ""}${(r * Math.sin(i * Math.PI / 3)).toFixed(1)} ${(-r * Math.cos(i * Math.PI / 3)).toFixed(1)}`) + "Z", GR = [["6 service institutes", "#0B6FA8"], ["3 sectoral councils", "#C2410C"], ["7 research institutes", "#0F766E"], ["2 advisory bodies", "#6D28D9"]];
  const dost = `<g transform="translate(200 178)">${cells.map(([q, s, n, g]) => `<g transform="translate(${(40 * Math.sqrt(3) * (q + s / 2)).toFixed(1)} ${s * 60})"><path d="${hex(37)}" fill="${g < 0 ? "#12263f" : "#eef2f6"}"/>${T(0, 4.5, n, "mid do-n" + (g < 0 ? " w" : ""))}${g < 0 ? "" : `<g ${at(g)}><path d="${hex(37)}" fill="${GR[g][1]}"/>${T(0, 4.5, n, "mid do-n w")}</g>`}</g>`).join("")}</g>${GR.map(([s], i) => T(200, 382, s, "big sm mid", at(i))).join("")}`;

  /* DepEd: the thirteen steps from Kindergarten to Grade 12 */
  const ST = [["Kindergarten", 0, 0, "#E0A100"], ["Elementary", 1, 6, "#2E8B57"], ["Junior High School", 7, 10, "#1F6FB2"], ["Senior High School", 11, 12, "#B3372B"]], stage = i => ST.find(s => i <= s[2]);
  const deped = `${each(13, i => { const h = 40 + i * 17, x = 31 + i * 26; return `<rect x="${x}" y="${310 - h}" width="24" height="${h}" rx="3" fill="#edf1ee"/><rect class="de-bar" x="${x}" y="${310 - h}" width="24" height="${h}" rx="3" fill="${stage(i)[3]}" ${from(i)}/>${T(x + 12, 302, i || "K", "mid de-g")}${T(x + 12, 302, i || "K", "mid de-g w", from(i))}`; })}
    <g class="de-cap"><path d="M-17 0L0-8 17 0 0 8Z"/><path d="M-9 5V11Q0 17 9 11V5M14 1V11" class="ln"/></g>
    ${ST.map(([s, a, b]) => `<g data-at="${each(b - a + 1, i => a + i + " ").trim()}">${T(200, 352, s, "big sm mid")}${T(200, 380, a ? `Grades ${a} ${b - a > 1 ? "to" : "and"} ${b}` : "The first step", "mid soft")}</g>`).join("")}`;

  /* Nowhere: one home, and the minutes to every place in your week */
  const RO = [["Work", "Raffles Place", 24, "#3d5a8a", "M66 178C120 178 110 84 164 84H360", 84], ["Parents", "Bishan", 15, "#a0522d", "M66 178H360", 178], ["School", "Catholic High School", 15, "#6a5590", "M66 178C120 178 110 272 164 272H360", 272]];
  const nowhere = `${RO.map(([k, p, m, c, d, y], i) => `<path d="${d}" class="no-bed"/><path d="${d}" class="no-go" pathLength="1" stroke="${c}" ${from(i)}/>${T(172, y - 16, k, "med", from(i))}${T(172, y + 27, p, "soft", from(i))}${T(360, y - 16, m + " min", "end med", from(i))}<circle class="no-end" cx="360" cy="${y}" r="9" stroke="${c}" ${from(i)}/>`).join("")}
    <circle cx="66" cy="178" r="29" fill="#1E1C1A"/><path d="M54 178l12-11 12 11M58 176v12h16v-12" class="no-home"/><g ${from(3)}>${T(40, 354, "7.0 hours a week", "big sm")}${T(40, 380, "on the road from Toa Payoh", "soft")}</g><g data-at="0 1 2">${T(40, 354, "Your week from here", "big sm")}</g>`;

  /* Courtly: a game fills up, player by player */
  const courtly = `${T(200, 62, "Basketball Game Tonight", "mid med")}${T(200, 86, "Downtown Sports Center, 7:00 PM", "mid soft")}
    ${each(10, i => `<g transform="translate(${56 + i % 5 * 72} ${152 + (i / 5 | 0) * 86})"><circle r="30" class="co-seat"/><g class="co-in" ${from(i + 1)}><circle r="31" fill="${i < 5 ? "#178446" : "#14231b"}"/><path d="M-9-15Q0-7 9-15L15-12 13 0V15H-13V0L-15-12Z" fill="#fff"/>${T(0, 10, [4, 7, 11, 23, 8, 5, 10, 14, 21, 9][i], "mid co-n")}</g></g>`)}
    ${each(11, i => T(200, 338, i + "/10", "big mid", at(i)))}${T(200, 366, "joined, all levels welcome", "mid soft", `data-at="${each(10, i => i + " ").trim()}"`)}${T(200, 366, "Game on", "mid med co-on", at(10))}`;

  /* Jollibee: the order lands dish by dish, then the bill splits five ways */
  const jollibee = `${[["m/bucket", 38, 22, 160, "1"], ["m/spag", 206, 40, 156, "2"], ["menu/rice", 44, 172, 142, "5"], ["menu/drink", 214, 164, 142, "5"]].map(([f, x, y, w, n], i) => `<g class="jo-dish" ${from(i)}>${img(`jollibee/media/${f}.webp`, x, y, w)}<circle cx="${x + w - 16}" cy="${y + 26}" r="17" fill="#FFC72C"/>${T(x + w - 16, y + 31.500, n + "×", "mid jo-n")}</g>`).join("")}
    ${["₱499", "₱629", "₱754", "₱929"].map((s, i) => T(200, 354, s, "big mid", at(i))).join("")}${T(200, 382, "6-pc bucket", "mid soft", at(0))}${T(200, 382, "with Jolly Spaghetti", "mid soft", at(1))}${T(200, 382, "with extra rice", "mid soft", at(2))}${T(200, 382, "with drinks", "mid soft", at(3))}
    <g ${at(4)}>${T(200, 354, "₱196 each", "big mid jo-r")}${T(200, 382, "₱978 with delivery, split five ways", "mid soft")}</g>`;

  /* Steady: the two-minute pause. Breathe with it */
  const steady = `<g transform="translate(200 204)"><g class="st-air"><circle r="150" opacity=".12"/><circle r="122" opacity=".18"/><circle r="94"/></g>${["Breathe in", "Hold", "Breathe out"].map((s, i) => T(0, 8, s, "mid st-t", at(i))).join("")}</g>`;

  return {
    pelorus: { say: "A bearing plot turns from Singapore to Jakarta, Manila, Shanghai and Rotterdam", n: 4, ms: 2800, art: pelorus, css: i => ({ "--b": [161, 52, 30, -55][i] + "deg", "--r": -far(PORT[i][2]) + "px" }) },
    "american-club": { say: "A membership card turns to Ordinary, Service, Term and Corporate, each with its price", n: 4, ms: 2800, art: club },
    "helion-energy": { say: "Solar panels fill a roof as the monthly bill goes up: a ₱20,000 bill needs 20 panels and saves ₱14,000 a month, estimated", n: 4, ms: 2600, art: helio, css: i => ({ "--x": [0, 78, 156, 312][i] + "px" }) },
    cipher: { say: "Three decisions wait on cards and leave one by one as each is approved", n: 7, rest: 0, ms: i => i === 6 ? 2400 : i % 2 ? 700 : 1900, art: cipher },
    howely: { say: "A parcel crosses the warehouse plan, from the inbound dock to the outbound dock", n: 6, ms: 1700, art: howely, css: i => { const [x, y, w, h] = Z[WAY[i]]; return { "--x": (x + w / 2) * u + "px", "--y": (y + h / 2) * u + 4 + "px" }; } },
    dfa: { say: "Four clocks show the time now in Tokyo, Dubai, London and New York", n: 1, ms: 1000, art: dfa, tick: fig => { const now = new Date(); fig.querySelectorAll("[data-zone]").forEach(g => {
      const [h, m] = new Intl.DateTimeFormat("en-GB", { timeZone: g.dataset.zone, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(now).split(":").map(Number);
      g.style.setProperty("--h", (h % 12 + m / 60) * 30 + "deg"); g.style.setProperty("--mi", m * 6 + "deg"); g.style.setProperty("--s", Math.floor(now / 1000) % 86400 * 6 + "deg");
      g.querySelector(".df-t").textContent = `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`; }); } },
    sentron: { say: "A supply air reading climbs to 16.4 °C, raises an alarm, a crew fixes it and the report is signed", n: 4, ms: i => i ? 2600 : 1800, art: sentron, css: i => ({ "--w": LOG[i][2] / 360 }) },
    capture: { say: "A camera iris closes and opens on three photographs", n: 6, rest: 0, ms: i => i % 2 ? 750 : 2600, art: capture, css: i => ({ "--o": (i % 2 ? 0 : 150) + "px", "--t": (i % 2 ? 0 : 38) + "deg" }) },
    dost: { say: "Eighteen agencies sit around DOST: six service institutes, three councils, seven research institutes and two advisory bodies", n: 4, ms: 2400, art: dost },
    deped: { say: "Thirteen steps rise from Kindergarten to Grade 12", n: 13, ms: i => i === 12 ? 2800 : 620, art: deped, css: i => ({ "--x": 43 + i * 26 + "px", "--y": 256 - i * 17 + "px" }) },
    nowhere: { say: "From one home in Toa Payoh: work is 24 minutes away, parents 15 and school 15, 7 hours a week in all", n: 4, ms: i => i === 3 ? 3600 : 1300, art: nowhere },
    courtly: { say: "Ten players join a basketball game until it is full", n: 11, ms: i => i === 10 ? 3000 : 480, art: courtly },
    jollibee: { say: "A bucket, spaghetti, rice and drinks land on the order, and ₱978 splits five ways", n: 5, ms: i => i === 4 ? 3400 : 1300, art: jollibee },
    steady: { say: "A circle grows and shrinks to pace your breathing: in, hold, out, four seconds each", n: 3, ms: 4000, first: 2, rest: 0, art: steady, css: i => ({ "--k": [1, 1, .74][i] }) }
  };
})();
