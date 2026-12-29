/* Courtly: the one place for courts, prices, free times and bookings.
   Every page reads from here, so the same booking looks the same everywhere. */
window.Courtly = (() => {
  "use strict";
  const COURTS = [
    { slug: "downtown", name: "Downtown Sports Center", area: "Downtown District", km: 1.2, rating: 4.8, reviews: 120, price: 25, sports: ["basketball", "volleyball", "futsal"], surface: "Indoor wood court", courts: ["Court A", "Court B", "Court C"], has: ["Parking", "Changing rooms", "Water", "Wi-Fi"], thumb: "6bf59beb19_photo-1572454181157-0b40dd7667fe" },
    { slug: "greenvalley", name: "Arena Green Valley", area: "Green Valley", km: 3.4, rating: 4.6, reviews: 86, price: 20, sports: ["futsal", "tennis"], surface: "Indoor sports floor", courts: ["Court A", "Court B"], has: ["Parking", "Changing rooms", "Water"], thumb: "484e909927_photo-1763775594018-4a84eeadd83d" },
    { slug: "olympia", name: "Olympia Badminton Hall", area: "City Center", km: 2.1, rating: 4.9, reviews: 204, price: 18, sports: ["badminton"], surface: "Indoor badminton court", courts: ["Court 1", "Court 2", "Court 3", "Court 4"], has: ["Racket rental", "Changing rooms", "Water", "Wi-Fi"], thumb: "e82a317bb0_photo-1764173040188-8194f7738e49" },
    { slug: "beach", name: "Beach Arena West", area: "Beach Arena West", km: 4.0, rating: 4.7, reviews: 97, price: 22, sports: ["volleyball"], surface: "Outdoor sand court", courts: ["Court 1", "Court 2"], has: ["Showers", "Floodlights", "Water"], thumb: "bac7d4a185_photo-1612872087720-bb876e2e67d1" },
    { slug: "city", name: "City Indoor Arena", area: "City Center", km: 2.8, rating: 4.5, reviews: 73, price: 24, sports: ["basketball", "futsal"], surface: "Indoor wood court", courts: ["Court 1", "Court 2", "Court 3"], has: ["Parking", "Changing rooms", "Wi-Fi"], thumb: "6f428b82e1_photo-1546519638-68e109498ffc" },
    { slug: "clay", name: "Clay Club Riverside", area: "Riverside", km: 5.1, rating: 4.8, reviews: 58, price: 28, sports: ["tennis"], surface: "Outdoor clay court", courts: ["Court 1", "Court 2"], has: ["Racket rental", "Changing rooms", "Parking"], thumb: "13e8acc6b1_photo-1604259011171-2343696f776b" },
    { slug: "harbor", name: "Harbor Hoops Club", area: "Harbor", km: 3.9, rating: 4.4, reviews: 41, price: 15, sports: ["basketball"], surface: "Indoor wood court", courts: ["Court 1", "Court 2"], has: ["Changing rooms", "Water"], thumb: "88b09eae61_photo-1540712260984-d701320a8909" },
    { slug: "skyline", name: "Skyline Badminton Club", area: "North Hills", km: 3.0, rating: 4.7, reviews: 112, price: 16, sports: ["badminton"], surface: "Indoor badminton court", courts: ["Court 1", "Court 2", "Court 3"], has: ["Racket rental", "Water", "Parking"], thumb: "a47dd5a9a4_photo-1780233689933-c2f805b3ed36" },
    { slug: "northgate", name: "Northgate Volleyball Park", area: "North Hills", km: 6.2, rating: 4.6, reviews: 64, price: 20, sports: ["volleyball"], surface: "Outdoor volleyball court", courts: ["Court 1", "Court 2"], has: ["Floodlights", "Parking", "Water"], thumb: "c35e40c2db_photo-1601512986351-9b0e01780eef" }
  ];
  const MORE = {
    downtown: { how: "Two minutes from Central station. Parking is under the building, free for two hours.", said: [["marco", "The floor is quick and the hoops are the right height. Court C is the quiet one."], ["ana", "Booked at lunch, played at seven. Showers were clean too."]] },
    greenvalley: { how: "Bus 14 stops at the gate. Parking on the left as you drive in.", said: [["sam", "Good grip and proper goals. Bring your own ball."], ["nina", "Friendly staff. It gets warm in summer, so take water."]] },
    olympia: { how: "On the second floor of the City Center sports building. Take the side lift.", said: [["leo", "Best light of any hall nearby. You never lose the shuttle."], ["maya", "Four courts, so there is nearly always one free."]] },
    beach: { how: "Follow the boardwalk west for five minutes. The courts are past the café.", said: [["ana", "Playing at sunset here is hard to beat."], ["tom", "Soft, clean sand. Rinse off at the showers after."]] },
    city: { how: "Next to the library. Use the entrance on Mill Street after 6 PM.", said: [["eli", "A bit dark in the stands, but the court itself is well lit."], ["marco", "Easy to park, easy to find. My weekly game is here."]] },
    clay: { how: "Ten minutes by bike along the river path. There are racks by the clubhouse.", said: [["nina", "Beautifully kept clay. They sweep it between games."], ["leo", "Worth the extra distance. Rental rackets are decent."]] },
    harbor: { how: "Tram 3 to Harbor Gate, then a short walk along the quay.", said: [["sam", "Cheapest full court around, and the floor is fine."], ["eli", "Small place, good people. No showers, so plan for that."]] },
    skyline: { how: "Top of the North Hills escalator. Free parking after 5 PM.", said: [["maya", "Great for a quick game after work."], ["ana", "Rackets for rent at the desk, and they are good ones."]] },
    northgate: { how: "Take the North Hills line to the last stop. The nets are behind the park café.", said: [["tom", "Nets are always tight and the lights come on at dusk."], ["nina", "Relaxed place. Strangers often ask to join in."]] }
  };
  const PEOPLE = [
    { id: "marco", name: "Marco Silva", level: "Intermediate", sports: ["basketball", "futsal"], games: 9 },
    { id: "ana", name: "Ana Ruiz", level: "Intermediate", sports: ["volleyball", "badminton", "basketball"], games: 7 },
    { id: "leo", name: "Leo Martin", level: "Beginner", sports: ["badminton", "tennis", "basketball"], games: 5 },
    { id: "maya", name: "Maya Cole", level: "Advanced", sports: ["volleyball", "badminton", "basketball"], games: 4 },
    { id: "sam", name: "Sam Haddad", level: "Intermediate", sports: ["futsal", "basketball"], games: 4 },
    { id: "nina", name: "Nina Clarke", level: "Beginner", sports: ["tennis", "volleyball", "futsal"], games: 3 },
    { id: "eli", name: "Eli Novak", level: "Advanced", sports: ["basketball", "futsal", "tennis"], games: 2 },
    { id: "tom", name: "Tom Becker", level: "Intermediate", sports: ["volleyball", "tennis", "badminton"], games: 2 }
  ];
  const LEVELS = ["All levels", "Beginner", "Intermediate", "Advanced"];
  const BRING = { wood: "Clean indoor shoes, no black soles.", badminton: "Clean indoor shoes. Shuttles are sold at the desk.", sand: "Bare feet or sand socks. Leave shoes at the rack.", clay: "Clay shoes if you have them. Sweep your court after.", floor: "Flat indoor shoes and shin pads.", outdoor: "Trainers and a layer for when the sun goes." };
  const bring = c => BRING[Object.keys(BRING).find(k => c.surface.includes(k)) || "outdoor"];
  const SPORTS = { basketball: "Basketball", volleyball: "Volleyball", futsal: "Futsal", badminton: "Badminton", tennis: "Tennis" };
  const PLAYERS = { basketball: 10, volleyball: 12, futsal: 10, badminton: 4, tennis: 4 };
  const CARDS = [
    { id: "visa", logo: "VISA", name: "Visa", end: "4242", exp: "12/28" },
    { id: "mc", logo: "MC", name: "Mastercard", end: "8890", exp: "03/27" }
  ];
  const OPEN = 7, CLOSE = 22, FEE = 1.5, MEMBER_OFF = 0.15, CANCEL_HOURS = 6, DAYS = 28;

  /* ---- dates ---- */
  const pad = n => String(n).padStart(2, "0");
  const key = d => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  const day = (n = 0, from = new Date()) => new Date(from.getFullYear(), from.getMonth(), from.getDate() + n);
  const parse = k => { const [y, m, d] = k.split("-").map(Number); return new Date(y, m - 1, d); };
  const start = b => { const d = parse(b.date); d.setHours(b.hour); return d; };
  const end = b => { const d = parse(b.date); d.setHours(b.hour + b.hours); return d; };
  const hourText = h => ((h + 11) % 12 + 1) + ":00 " + (h % 24 < 12 ? "AM" : "PM");
  const hourShort = h => ((h + 11) % 12 + 1) + " " + (h % 24 < 12 ? "AM" : "PM");
  const range = b => hourText(b.hour) + " – " + hourText(b.hour + b.hours);
  const fmt = (d, o) => d.toLocaleDateString("en-US", o);
  const dayShort = d => fmt(d, { weekday: "short", month: "short", day: "numeric" });
  const dayLong = d => fmt(d, { weekday: "long", month: "long", day: "numeric" });
  const fromToday = d => Math.round((day(0, d) - day()) / 864e5);
  const dayName = d => { const n = fromToday(d); return n === 0 ? "Today" : n === 1 ? "Tomorrow" : n === -1 ? "Yesterday" : dayShort(d); };
  const lastDay = () => key(day(DAYS - 1));
  /* late in the evening, start from tomorrow */
  const firstDay = () => new Date().getHours() >= 20 ? key(day(1)) : key(day());

  /* a hall with several sports has a photo for each; the first sport uses the court's own */
  const pic = (slug, sport, big) => { const c = find(slug), own = !sport || !c.sports.includes(sport) || sport === c.sports[0]; return "photos/" + (own ? (big ? "court-" + slug : c.thumb) : "court-" + slug + "-" + sport + (big ? "" : "-s")) + ".webp"; };

  /* ---- what the person has saved ---- */
  const STORE = "courtly:v4";
  let memory = null;
  const seed = () => {
    const b = (id, n, hour, hours, court, unit, sport, players, friends) => {
      const x = { id, date: key(day(n)), hour, hours, court, unit, sport, players, card: "visa", split: true, open: false, level: "All levels", friends: friends.map(f => ({ id: f, at: 0 })) };
      x.total = price(find(court), hours).total; return x;
    };
    return { card: "visa", games: [], read: [], invites: [], prefs: { invites: true, remind: true, match: true, promo: false, show: true, history: false },
      me: { name: "Richard Young", user: "@richardyoung", email: "richard.young@email.com", phone: "+1 (555) 012-3456", district: "Downtown District", level: "Intermediate", bio: "Weekend baller, weekday grinder. Always down for a pickup game after 6 PM.", sports: ["basketball", "volleyball"], photo: "" },
      bookings: [
      b("CT-2047", 1, 19, 1, "downtown", "Court A", "basketball", 8, ["marco", "ana", "leo", "sam", "eli"]),
      b("CT-1986", -5, 18, 2, "northgate", "Court 2", "volleyball", 10, ["ana", "maya", "nina", "tom"]),
      b("CT-1911", -12, 20, 2, "city", "Court 3", "futsal", 10, ["marco", "sam", "nina", "eli"]),
      b("CT-1874", -16, 19, 1, "harbor", "Court 1", "basketball", 10, ["marco", "leo", "ana"]),
      b("CT-1852", -19, 18, 1, "downtown", "Court B", "volleyball", 12, ["ana", "maya", "nina"])
    ] };
  };
  const load = () => {
    if (memory) return memory;
    try { memory = JSON.parse(localStorage.getItem(STORE)); } catch { /* private mode: keep it for this page */ }
    if (!memory || !Array.isArray(memory.bookings)) memory = seed();
    /* the sample bookings follow today's date until the person changes something */
    if (!memory.touched) memory.bookings = seed().bookings;
    if (!memory.invites) { memory.invites = []; memory.prefs.invites = true; }
    return memory;
  };
  const save = () => { try { localStorage.setItem(STORE, JSON.stringify(load())); } catch { /* nothing to do */ } };
  const bookings = () => load().bookings.slice().sort((a, b) => start(a) - start(b));
  const upcoming = () => bookings().filter(b => end(b) > new Date());
  const past = () => bookings().filter(b => end(b) <= new Date()).reverse();
  const add = b => { const s = load(); s.touched = true; s.bookings.push(b); save(); };
  const remove = id => { const s = load(); s.touched = true; s.bookings = s.bookings.filter(b => b.id !== id); save(); };
  const change = (id, x) => { const s = load(), b = s.bookings.find(y => y.id === id); s.touched = true; Object.assign(b, x); save(); };
  const set = (k, x) => { const s = load(); s.touched = true; s[k] = { ...s[k], ...x }; save(); };
  const me = () => load().me, prefs = () => load().prefs;
  const booking = id => load().bookings.find(b => b.id === id);
  const card = id => id ? (load().card = id, load().touched = true, save(), id) : load().card;

  /* ---- free times ---- */
  const find = slug => COURTS.find(c => c.slug === slug);
  const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); return (h ^ h >>> 13) >>> 0; };
  const busy = (slug, unit, date, h) => {
    const weekend = [0, 6].includes(parse(date).getDay());
    const chance = h >= 18 && h < 21 ? 66 : weekend ? 48 : h < 9 ? 20 : 34;
    return hash([slug, unit, date, h].join("|")) % 100 < chance;
  };
  /* ---- games other people host: four a day, moving round all nine courts ---- */
  const gamesOn = date => {
    const n = Math.round(Date.UTC(...date.split("-").map((x, i) => i === 1 ? x - 1 : +x)) / 864e5);
    return [0, 1, 2, 3].map(i => {
      const c = COURTS[(n * 4 + i) % COURTS.length], h = hash("game" + date + i), sport = c.sports[h % c.sports.length], players = PLAYERS[sport];
      const room = 1 + (h >>> 5) % Math.min(3, players - 2), fits = PEOPLE.filter(p => p.sports.includes(sport)), turn = (h >>> 9) % fits.length;
      const all = [...fits.slice(turn), ...fits.slice(0, turn)], unit = c.courts[1 + (h >>> 3) % (c.courts.length - 1)];
      /* the host sets the level, and only players of that level are in it */
      const level = (h >>> 11) % 3 ? all[0].level : "All levels", fit = all.filter(p => level === "All levels" || p.level === level);
      return { id: "G" + date + "_" + c.slug, game: true, court: c.slug, unit, sport, date, hour: 17 + (h >>> 7) % 5, hours: 1, level, players, going: players - room, who: fit.slice(0, Math.min(4, players - room)).map(p => p.id), each: Math.round((c.price + FEE) / players * 100) / 100 };
    });
  };
  const game = id => gamesOn(id.slice(1, 11)).find(g => g.id === id);
  const games = (n = 7) => Array.from({ length: n }, (_, i) => gamesOn(key(day(i)))).flat().filter(g => start(g) > new Date()).sort((a, b) => start(a) - start(b));
  const isIn = id => load().games.includes(id);
  const join = id => { const s = load(); s.touched = true; if (!isIn(id)) s.games.push(id); save(); };
  const leave = id => { const s = load(); s.touched = true; s.games = s.games.filter(x => x !== id); save(); };
  const joined = () => load().games.map(game).filter(g => g && end(g) > new Date()).sort((a, b) => start(a) - start(b));
  /* anything else you play at the same time */
  const clash = g => [...upcoming(), ...joined()].find(b => b.id !== g.id && b.date === g.date && b.hour < g.hour + g.hours && g.hour < b.hour + b.hours);

  /* ---- invites from other players: one at a time, for a sport you play, at your level, when you are free ---- */
  const invites = () => load().invites.map(x => ({ ...x, g: game(x.game) })).filter(x => !x.no && x.g && !isIn(x.game) && start(x.g) > new Date()).sort((a, b) => b.at - a.at);
  const invitedBy = id => { const x = invites().find(y => y.game === id); return x && x.from; };
  const getInvite = () => {
    const s = load(), m = me(); if (!s.prefs.invites || !s.prefs.show || invites().length) return null;
    const old = s.invites[s.invites.length - 1]; if (old && Date.now() - (old.done || old.at) < 6e5) return null;
    const g = games().find(x => m.sports.includes(x.sport) && ["All levels", m.level].includes(x.level) && !isIn(x.id) && !clash(x) && !s.invites.some(y => y.game === x.id));
    if (!g) return null;
    const x = { id: "I" + g.id, from: g.who[0], game: g.id, at: Date.now() }; s.invites.push(x); save(); return { ...x, g };
  };
  /* yes: you join the game. no: the host is told. undefined: back to waiting */
  const answer = (id, yes) => { const x = load().invites.find(y => y.game === id); if (x) { x.no = yes === false; x.done = Date.now(); } if (yes) join(id); else if (yes === undefined) leave(id); save(); };

  /* ---- who is coming: friends say yes after a few seconds, then open places fill ---- */
  const person = id => PEOPLE.find(p => p.id === id);
  const people = b => {
    const now = Date.now(), friends = b.friends || [], coming = [], waiting = [];
    friends.forEach((f, i) => (now - f.at > 5000 + i * 6000 ? coming : waiting).push(f.id));
    const spare = Math.max(0, b.players - 1 - friends.length), others = PEOPLE.filter(p => p.sports.includes(b.sport) && !friends.some(f => f.id === p.id));
    const came = b.open ? others.slice(0, Math.min(2, spare)).filter((_, i) => now - b.openAt > 9000 + i * 15000).map(p => p.id) : [];
    const each = Math.round(b.total / b.players * 100) / 100;
    return { coming, waiting, came, spare: spare - came.length, each, back: b.split ? each * (coming.length + came.length) : 0 };
  };

  /* ---- the last eight weeks ---- */
  const weeks = () => {
    const recent = [21, 14, 7].map(n => past().filter(b => { const d = -fromToday(parse(b.date)); return d < n && d >= n - 7; }).reduce((t, b) => t + b.hours, 0));
    return [4, 2, 3, 1, 0, ...recent].map((h, i) => ({ h, from: day(-7 * (8 - i) + 1) }));
  };
  const stats = () => {
    const old = past(), w = weeks(); let run = 0; while (run < 8 && w[7 - run].h) run++;
    return { bookings: 44 + old.length, hours: 70 + old.reduce((t, b) => t + b.hours, 0), month: old.filter(b => -fromToday(parse(b.date)) <= 30).length, run };
  };
  const taken = (slug, unit, date, h) => gamesOn(date).some(g => g.court === slug && g.unit === unit && g.hour === h) || busy(slug, unit, date, h);
  const mine = (slug, date, h) => load().bookings.find(b => b.court === slug && b.date === date && h >= b.hour && h < b.hour + b.hours);
  const gone = (date, h) => { const d = parse(date); d.setHours(h); return d <= new Date(); };
  /* the courts free for the whole booking, not only its first hour */
  const free = (c, date, h, hours = 1) => {
    if (h < OPEN || h + hours > CLOSE || gone(date, h) || date > lastDay()) return [];
    const each = Array.from({ length: hours }, (_, i) => h + i);
    if (each.some(x => mine(c.slug, date, x))) return [];
    return c.courts.filter(u => each.every(x => !taken(c.slug, u, date, x)));
  };
  const hours = () => Array.from({ length: CLOSE - OPEN }, (_, i) => OPEN + i);
  const freeHours = (c, date, len = 1) => hours().filter(h => free(c, date, h, len).length);
  /* the times to offer first: evenings, when most people play */
  const best = (c, date, n = 3) => {
    const all = freeHours(c, date), late = all.filter(h => h >= 17);
    return (late.length >= n ? late.slice(0, n) : all.slice(-n));
  };

  /* ---- money ---- */
  const price = (c, len) => {
    const court = c.price * len, off = Math.round(court * MEMBER_OFF * 100) / 100;
    return { court, off, fee: FEE, total: Math.round((court - off + FEE) * 100) / 100 };
  };
  const usd = n => "$" + n.toFixed(2);

  /* ---- cancelling ---- */
  const cancelBy = b => new Date(start(b) - CANCEL_HOURS * 36e5);
  const canRefund = b => cancelBy(b) > new Date();
  const cancelText = b => {
    const d = cancelBy(b);
    return canRefund(b) ? "Free to cancel until " + dayName(d).replace(/^(Today|Tomorrow)$/, x => x.toLowerCase()) + ", " + hourText(d.getHours())
      : "Starts in less than " + CANCEL_HOURS + " hours, so it can’t be refunded";
  };

  const hosting = /[?&]host=1/.test(location.search);
  const url = (page, b) => page + "?" + new URLSearchParams({ ...(hosting ? { host: 1 } : {}), court: b.court, date: b.date, ...(b.hour != null ? { time: b.hour } : {}), ...(b.hours > 1 ? { hours: b.hours } : {}), ...(b.sport ? { sport: b.sport } : {}) });

  /* ---- icons ---- */
  const svg = (p, w = 2) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const ICON = {
    basketball: svg('<circle cx="12" cy="12" r="10"/><path d="M12 2a15 15 0 0 0 0 20M2 12h20M4 6.5c2.5 2 5 3 8 3s5.5-1 8-3M4 17.5c2.5-2 5-3 8-3s5.5 1 8 3"/>'),
    volleyball: svg('<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2c3 3 3 17 0 20M6 4c2 4 2 12 0 16M18 4c-2 4-2 12 0 16"/>'),
    tennis: svg('<circle cx="12" cy="12" r="9"/><path d="M4 7c3 2 3 8 0 10M20 7c-3 2-3 8 0 10"/>'),
    badminton: svg('<circle cx="12" cy="5" r="2"/><path d="M9.5 7L5 20h14L14.5 7z"/><path d="M7.6 13.5h8.8M6.6 16.5h10.8"/>'),
    futsal: svg('<circle cx="12" cy="12" r="9"/><path d="M12 8l3.6 2.6-1.4 4.3H9.800l-1.400-4.300zM12 3v5M15.600 10.600l4.800-1.500M14.200 14.900l3 4M9.800 14.900l-3 4M8.400 10.600L3.600 9.100"/>'),
    pin: svg('<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>'),
    star: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l3 7 7 .5-5 5 1.500 7.500-6.500-4-6.500 4L7 14.500l-5-5L9 9z"/></svg>',
    left: svg('<path d="M15 18l-6-6 6-6"/>', 2.2),
    right: svg('<path d="M9 18l6-6-6-6"/>', 2.2),
    check: svg('<path d="M20 6L9 17l-5-5"/>', 3)
  };

  /* ---- badges: each one a painted court tile. name, how you get it, drawing ---- */
  const tile = (ground, art) => `<svg style="background:${ground}" viewBox="0 0 96 96" fill="none" stroke-linecap="round" stroke-linejoin="round"><rect width="96" height="96" fill="${ground}"/>${art}<rect x="6" y="6" width="84" height="84" stroke="#fff" stroke-width="2"/></svg>`;
  const BADGES = {
    again: ["Same Time Next Week", "Play three weeks in a row", tile("#bf4f2a", '<path d="M6 68h84" stroke="#fff" stroke-width="2"/><path d="M12 68Q24 22 36 68Q48 22 60 68Q70 26 78 36" stroke="#fff" stroke-width="2" stroke-dasharray="1 5"/><circle cx="24" cy="45" r="6" fill="#e2906f"/><circle cx="48" cy="45" r="7" fill="#efbda6"/><circle cx="74" cy="34" r="11" fill="#e4f04c"/><path d="M66 27c5 3 7 9 5 17M83 40c-5-3-7-9-5-17" stroke="#fff" stroke-width="2"/>')],
    desk: ["Knows the Front Desk", "Book 25 courts", tile("#e0a95f", '<path d="M6 30h84M6 54h84M30 6v24M62 30v24M40 54v36" stroke="#cd934a" stroke-width="2"/><path d="M22 64a26 26 0 0 1 52 0z" fill="#d9581f"/><path d="M48 38v26M30 45c7 5 9 12 9 19M66 45c-7 5-9 12-9 19" stroke="#2a1a12" stroke-width="2"/><path d="M17 64h62v8H17z" fill="#2a1a12"/><circle cx="48" cy="34" r="5" fill="#2a1a12"/><path d="M27 31l-6-6M69 31l6-6M48 22v-6" stroke="#2a1a12" stroke-width="3"/>')],
    extra: ["The Missing Player", "Fill a free place in 10 games", tile("#1f62b0", '<path d="M48 6v84M6 30h14v36H6M90 30H76v36h14" stroke="#fff" stroke-width="2"/><circle cx="48" cy="48" r="13" stroke="#fff" stroke-width="2"/><g fill="#fff"><circle cx="30" cy="22" r="5"/><circle cx="31" cy="48" r="5"/><circle cx="30" cy="74" r="5"/><circle cx="64" cy="24" r="5"/></g><path d="M82 86C82 81 80 77 78 74" stroke="#ffd23c" stroke-width="3" stroke-dasharray="1 6"/><circle cx="67" cy="70" r="10" fill="#ffd23c"/><path d="M67 65v10M62 70h10" stroke="#143f73" stroke-width="3"/>')],
    rain: ["Rain or Shine", "Play eight weeks in a row", tile("#f4b52e", '<path d="M96 0v96H0z" fill="#27476c"/><path d="M34 13v8M17 20l5 6M12 38h8M17 56l5-4" stroke="#fff" stroke-width="3"/><path d="M76 34l-4 9M84 50l-4 9M74 62l-4 9M60 76l-3 8M80 74l-3 8" stroke="#8fc1ee" stroke-width="3"/><circle cx="48" cy="48" r="21" fill="#fff"/><path d="M48 27c-3 9-1 16 5 21s8 13 5 20M28 42c9-2 16 1 21 6s12 7 20 5M35 32c2 8 7 14 14 16M61 64c-8-1-13-7-12-16" stroke="#27476c" stroke-width="2"/>')],
    soles: ["Worn-Out Soles", "Book 100 courts", tile("#0a7a4a", '<path d="M6 48h84" stroke="#fff" stroke-width="2"/><g transform="rotate(14 48 48)"><path d="M46 13c13-1 20 10 18 24-1 8-4 12-3 20 1 12-2 26-13 26S35 73 36 60c1-9-5-14-6-24-1-13 5-22 16-23z" fill="#fff"/><path d="M36 25l6-4 6 4 6-4 5 4M34 34l5-3M56 34l6-3M36 45l6-3M54 46l7-3M40 62l5-3 6 3 6-3M40 70l5-3 6 3 5-3M43 77l4-2 5 2" stroke="#0a7a4a" stroke-width="3"/><path d="M42 33c5-5 13-2 13 5s-6 10-11 7-6-8-2-12z" fill="#ffd23c"/></g>')],
    bag: ["Needs a Bigger Bag", "Play four different sports", tile("#e9cf9f", '<path d="M36 52L29 38" stroke="#7a2e18" stroke-width="5"/><ellipse cx="25" cy="27" rx="11" ry="14" transform="rotate(-26 25 27)" fill="#fff" stroke="#bf4f2a" stroke-width="3"/><path d="M18 22l13 12M16 30l14 5M22 16l9 14M29 16l-9 22" stroke="#bf4f2a" stroke-width="1"/><circle cx="51" cy="42" r="13" fill="#d9581f"/><path d="M51 29v20M39 38c8 3 16 3 24 0" stroke="#2a1a12" stroke-width="2"/><path d="M66 24l14 5-6 21-10-3z" fill="#fff" stroke="#27476c" stroke-width="2"/><path d="M71 28l-3 18M75 29l-5 18" stroke="#27476c" stroke-width="1.500"/><path d="M16 50h64l4 30H12z" fill="#27476c"/><path d="M32 50v30M64 50v30" stroke="#e9cf9f" stroke-width="3"/><path d="M32 60c0 10 32 10 32 0" stroke="#e9cf9f" stroke-width="3"/>')]
  };

  return { pic, BADGES, invites, invitedBy, getInvite, answer, MORE, PEOPLE, LEVELS, bring, change, set, me, prefs, load, save, game, games, isIn, join, leave, joined, clash, person, people, weeks, stats, hosting, COURTS, SPORTS, PLAYERS, CARDS, CLOSE, DAYS, ICON, day, key, parse, start, end, hourText, hourShort, range, dayShort, dayLong, dayName, fromToday, firstDay, lastDay, bookings, upcoming, past, add, remove, booking, card, find, hash, mine, gone, free, hours, freeHours, best, price, usd, canRefund, cancelText, url };
})();
