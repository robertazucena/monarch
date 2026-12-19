/* Monarch — design system intro clip. One continuous cut scored at 104 bpm: every scene is one bar, and every move
   lands on the music because both run off the same clock (the audio clock when there is sound).
   Count-in (a lime dot on the beat) · Colour (six orbs on the eighths, then a flood) · Type (the camera pulls back out of
   a letter) · Space (hairlines on the sixteenths, the measures slam in on the beats) · Surface (glass rises over light,
   the button is pressed and its arrow launches) · Motion (the arrow draws the house curve) · Sound (the bars are the
   music, read live) · the break (everything folds to a line) · the hit (the Wings, the title).
   The score is synthesised here, in the studio's D minor: sub-bass impacts, glass bells, a driving bass line and a
   riser into the drop. It follows the site's remembered sound switch ("ml-sound"). */
(() => {
  "use strict";
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const stage = $("#stage");

  /* ---------- colour data (the values preload.js gives the home page) ---------- */
  const MESH = [["#1f4fd8", "#0c9aa6", "#7a5cf5", "#1fae9a", "#2f7bff"], ["#e0368f", "#ff6a3d", "#7a45ff", "#ff4f9e", "#3f5bff"], ["#7a3df0", "#f045b4", "#3f63ff", "#a84dff", "#ff5fa8"],
    ["#0a8f80", "#b98a12", "#0a7fb0", "#14a86f", "#3f6fe0"], ["#c93a6a", "#ff6f4a", "#7d55f0", "#e8508c", "#f08a2c"], ["#c53ad8", "#ff5f8f", "#f58a1f", "#6f5bff", "#ff4fc0"]];
  const TINT = [["#cfd3da", "#e3e0e6", "#ffffff"], ["#a9c6ff", "#c9f0ee", "#e6dcff"], ["#ffc79f", "#ffb6cf", "#fff0c9"], ["#c2a8ff", "#ffb0dc", "#a8d8ff"], ["#9fe3d6", "#cfe9b8", "#ffe6b0"],
    ["#ffab9c", "#c3b6ff", "#ffd9c2"], ["#ffb7e4", "#ffd08f", "#b9d2ff"], ["#d2fb8c", "#cfd2ff", "#fff1cf"]];
  $$("[data-m]").forEach(el => MESH[+el.dataset.m].forEach((c, n) => el.style.setProperty("--m" + n, c)));
  const tint = k => TINT[k].forEach((c, n) => document.body.style.setProperty("--c" + (n + 1), c));

  /* ---------- the score ---------- */
  const B = 60 / 104, BAR = 4 * B;
  const D = 73.42, SC = [1, 9 / 8, 6 / 5, 4 / 3, 3 / 2, 8 / 5, 9 / 5];            /* D natural minor from D2 */
  const note = (k, oct = 0) => D * SC[((k % 7) + 7) % 7] * Math.pow(2, oct + Math.floor(k / 7));
  const chord = (degs, oct) => degs.map(k => note(k, oct));

  const KEY = "ml-sound";
  let on = true; try { on = localStorage.getItem(KEY) !== "off"; } catch (e) {}
  /* the music is rendered ahead, offline, into one finished track (renderScore, under the site's preloader), so playing it
     costs nothing and nothing can stall it: the live context only plays that track back and reads it for the bars */
  let ctx = null, master = null, an = null, freq = null, noiseBuf = null, irBuf = null, ac = null;
  /* framed in the site, the site plays the music: browsers let a page make sound once it has been clicked, and the click on
     the Systems icon is the site's, not this frame's. The finished track is handed over (sound.js) and this frame only says
     when to play it, keeping time on the page clock; the site sends the levels back for the bars (rfreq) */
  const EMB = window.parent !== window;
  const remote = m => { try { window.parent.postMessage(m, "*"); } catch (e) {} };
  let rfreq = null;
  const audio = () => {
    if (ctx) return ctx;
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = on ? 1 : 0; master.connect(ctx.destination);
    an = ctx.createAnalyser(); an.fftSize = 256; an.smoothingTimeConstant = .55; master.connect(an); freq = new Uint8Array(an.frequencyBinCount);
    return ctx;
  };
  const SR = 44100, LEAD = .05;
  const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  /* one offline pass: the same bus, room, compressor and limiter the live mix had, written into a buffer */
  const offline = (secs, write) => {
    const oc = new OAC(2, Math.ceil(SR * secs), SR); ac = oc;
    if (!noiseBuf) {
      noiseBuf = oc.createBuffer(1, SR * 2, SR); const nd = noiseBuf.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
      /* a dark, wide room: 2.6s of decaying stereo noise, darker as it goes */
      const len = SR * 2.6; irBuf = oc.createBuffer(2, len, SR);
      for (let c = 0; c < 2; c++) { const d = irBuf.getChannelData(c); let lp = 0; for (let i = 0; i < len; i++) { const k = i / len; lp += (Math.random() * 2 - 1 - lp) * (.5 - .42 * k); d[i] = lp * Math.pow(1 - k, 2.6); } }
    }
    const comp = oc.createDynamicsCompressor(); comp.threshold.value = -18; comp.knee.value = 6; comp.ratio.value = 4; comp.attack.value = .004; comp.release.value = .2;
    const lim = oc.createDynamicsCompressor(); lim.threshold.value = -2; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = .001; lim.release.value = .08;
    comp.connect(lim); lim.connect(oc.destination);
    bus = oc.createGain(); bus.connect(comp);
    const cv = oc.createConvolver(); cv.buffer = irBuf; const wet = oc.createGain(); wet.gain.value = .9; cv.connect(wet); wet.connect(bus); verbIn = cv;
    Q.length = 0; write(); Q.sort((x, y) => x[0] - y[0]);
    let i = 0;
    const due = until => { while (i < Q.length && Q[i][0] < until) Q[i++][1](); };
    if (oc.suspend) {                                    /* a second at a time: build what starts in the next 1.5s, render on */
      for (let w = 0; w < secs - 1; w += 1) oc.suspend(w).then(() => { try { due(w + 1.5); } catch (e) { console.error(e); } finally { oc.resume(); } });
    } else due(Infinity);
    const r = oc.startRendering();
    return r && r.then ? r : new Promise((res, rej) => { oc.oncomplete = e => res(e.renderedBuffer); oc.onerror = rej; });
  };
  let scoreBuf = null, hitBuf = null;
  const compose = () => offline(40 * B + 7, () => score(LEAD)).then(buf => { scoreBuf = buf; return offline(6, () => hit(LEAD)); }).then(buf => { hitBuf = buf; });
  /* the soundtrack as files: compose() recorded once (sound/system-*.m4a), because rendering it here held the page back for seconds
     on every visit. After a change to the music above, record it again; without the files (or opened from disk) it is composed live */
  const track = k => fetch(`sound/system-${k}.m4a?v=1`).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); })
    .then(d => new Promise((res, rej) => { const p = new OAC(2, 1, SR).decodeAudioData(d, res, rej); if (p && p.catch) p.catch(rej); }));
  const renderScore = () => OAC ? Promise.all([track("score"), track("hit")]).then(([a, b]) => { scoreBuf = a; hitBuf = b; }).catch(compose).catch(() => {}) : Promise.resolve();
  /* the live side: a rendered track into its own gain, so Skip or Replay can fade one take out cleanly */
  let take = null, takeSrc = null;
  const stopTake = () => {
    if (!take) return; const g = take, sr = takeSrc; take = takeSrc = null;
    g.gain.setTargetAtTime(0, ctx.currentTime, .06); setTimeout(() => { try { sr.stop(); } catch (e) {} g.disconnect(); }, 600);
  };
  const playTake = (buf, when, offset = 0) => {
    stopTake(); if (!buf) return;
    take = ctx.createGain(); take.connect(master); takeSrc = ctx.createBufferSource(); takeSrc.buffer = buf; takeSrc.connect(take); takeSrc.start(Math.max(when, ctx.currentTime), offset);
  };

  let bus = null, verbIn = null;
  /* route a voice: dry to the bus with a pan, some of it into the room */
  const send = (node, { pan = 0, wet = .15 } = {}) => {
    const p = ac.createStereoPanner(); p.pan.value = pan; node.connect(p); p.connect(bus);
    if (wet > 0) { const w = ac.createGain(); w.gain.value = wet; p.connect(w); w.connect(verbIn); }
    return p;
  };
  const env = (g, t, v, a, d) => { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + d); };
  const noise = (t, d) => { const s = ac.createBufferSource(); s.buffer = noiseBuf; s.start(t, Math.random()); s.stop(t + d + .05); return s; };
  const osc = (type, f, t, d) => { const o = ac.createOscillator(); o.type = type; o.frequency.value = f; o.start(t); o.stop(t + d + .05); return o; };

  const VV = {
    kick(t, v = .8) {
      const o = osc("sine", 150, t, .5), g = ac.createGain(); o.frequency.setValueAtTime(160, t); o.frequency.exponentialRampToValueAtTime(42, t + .11);
      env(g, t, v, .003, .45); o.connect(g); send(g, { wet: 0 });
      const n = noise(t, .02), h = ac.createBiquadFilter(), gn = ac.createGain(); h.type = "highpass"; h.frequency.value = 2500; env(gn, t, v * .25, .001, .018); n.connect(h); h.connect(gn); send(gn, { wet: 0 });
    },
    boom(t, v = 1) {                                                  /* the cinematic impact: a falling sub and a dark burst */
      const o = osc("sine", 110, t, 1.8), g = ac.createGain(); o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(30, t + 1.2);
      env(g, t, v, .004, 1.7); o.connect(g); send(g, { wet: .1 });
      const n = noise(t, 1.2), l = ac.createBiquadFilter(), gn = ac.createGain(); l.type = "lowpass"; l.frequency.setValueAtTime(3000, t); l.frequency.exponentialRampToValueAtTime(120, t + 1);
      env(gn, t, v * .5, .002, 1.1); n.connect(l); l.connect(gn); send(gn, { wet: .5 });
    },
    crack(t, { f = 4200, d = .03, v = .25, q = 1, pan = 0, wet = .1 } = {}) {
      const n = noise(t, d), b = ac.createBiquadFilter(), g = ac.createGain(); b.type = "bandpass"; b.frequency.value = f; b.Q.value = q;
      env(g, t, v, .001, d); n.connect(b); b.connect(g); send(g, { pan, wet });
    },
    hat(t, { v = .08, d = .035, pan = .15 } = {}) {
      const n = noise(t, d), h = ac.createBiquadFilter(), g = ac.createGain(); h.type = "highpass"; h.frequency.value = 7500;
      env(g, t, v, .001, d); n.connect(h); h.connect(g); send(g, { pan, wet: .05 });
    },
    clap(t, v = .35) {
      const b = ac.createBiquadFilter(), g = ac.createGain(); b.type = "bandpass"; b.frequency.value = 1400; b.Q.value = .9; b.connect(g); send(g, { wet: .35 });
      g.gain.setValueAtTime(0, t); [0, .011, .022].forEach(o => { g.gain.setValueAtTime(v, t + o); g.gain.exponentialRampToValueAtTime(v * .2, t + o + .009); });
      g.gain.setValueAtTime(v * .8, t + .033); g.gain.exponentialRampToValueAtTime(.0001, t + .22);
      noise(t, .25).connect(b);
    },
    bass(t, f, d = B / 2 * .9, v = .32) {
      const l = ac.createBiquadFilter(), g = ac.createGain(); l.type = "lowpass"; l.Q.value = 6; l.frequency.setValueAtTime(1100, t); l.frequency.exponentialRampToValueAtTime(180, t + d);
      env(g, t, v, .004, d); l.connect(g); send(g, { wet: 0 });
      osc("sawtooth", f, t, d).connect(l); const s = osc("sine", f / 2, t, d), sg = ac.createGain(); sg.gain.value = .9; s.connect(sg); sg.connect(g);
    },
    stab(t, fs, { v = .08, d = .6, cut = 4200, wet = .35, spread = .7 } = {}) {
      fs.forEach((f, i) => {
        const pan = fs.length > 1 ? (i / (fs.length - 1) * 2 - 1) * spread : 0;
        [-9, 9].forEach(dt => {
          const o = osc("sawtooth", f, t, d), l = ac.createBiquadFilter(), g = ac.createGain(); o.detune.value = dt;
          l.type = "lowpass"; l.frequency.setValueAtTime(cut, t); l.frequency.exponentialRampToValueAtTime(320, t + d); env(g, t, v / fs.length * 1.6, .005, d);
          o.connect(l); l.connect(g); send(g, { pan, wet });
        });
      });
    },
    pad(t, fs, d, { v = .05, cut = 1400, cut1 = cut, a = .5, wet = .4 } = {}) {
      const l = ac.createBiquadFilter(), g = ac.createGain(); l.type = "lowpass"; l.frequency.setValueAtTime(cut, t); l.frequency.exponentialRampToValueAtTime(cut1, t + d);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.setValueAtTime(v, t + d - .3); g.gain.linearRampToValueAtTime(0, t + d);
      l.connect(g); send(g, { wet });
      fs.forEach((f, i) => [-7, 7].forEach(dt => { const o = osc("sawtooth", f, t, d); o.detune.value = dt + i; o.connect(l); }));
    },
    bell(t, f, { v = .07, d = 1.6, pan = 0, wet = .45 } = {}) {                 /* glass: a sine with two bright, quick partials */
      [[1, 1, d], [2.76, .32, d * .45], [5.4, .12, d * .2]].forEach(([m, a, dd]) => {
        const o = osc("sine", f * m, t, dd), g = ac.createGain(); env(g, t, v * a, .002, dd); o.connect(g); send(g, { pan, wet });
      });
    },
    riser(t, d, v = .22) {
      const n = noise(t, d), b = ac.createBiquadFilter(), g = ac.createGain(); b.type = "bandpass"; b.Q.value = 3;
      b.frequency.setValueAtTime(260, t); b.frequency.exponentialRampToValueAtTime(7000, t + d);
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + d * .96); g.gain.linearRampToValueAtTime(0, t + d);
      n.connect(b); b.connect(g); send(g, { wet: .25 });
      const o = osc("sawtooth", note(0, 1), t, d), l = ac.createBiquadFilter(), go = ac.createGain(); o.frequency.exponentialRampToValueAtTime(note(0, 3), t + d);
      l.type = "lowpass"; l.frequency.setValueAtTime(300, t); l.frequency.exponentialRampToValueAtTime(3000, t + d);
      go.gain.setValueAtTime(.0001, t); go.gain.exponentialRampToValueAtTime(v * .25, t + d * .96); go.gain.linearRampToValueAtTime(0, t + d);
      o.connect(l); l.connect(go); send(go, { wet: .3 });
    },
    whoosh(t, d, { f0 = 300, f1 = 5000, v = .2, p0 = -.5, p1 = .5 } = {}) {
      const n = noise(t, d), b = ac.createBiquadFilter(), g = ac.createGain(), p = ac.createStereoPanner(); b.type = "bandpass"; b.Q.value = 1.4;
      b.frequency.setValueAtTime(f0, t); b.frequency.exponentialRampToValueAtTime(f1, t + d);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + d * .6); g.gain.linearRampToValueAtTime(0, t + d);
      p.pan.setValueAtTime(p0, t); p.pan.linearRampToValueAtTime(p1, t + d);
      n.connect(b); b.connect(g); g.connect(p); send(p, { wet: .3 });
    },
    drone(t, f, d, v = .16) {
      const g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + d * .8); g.gain.linearRampToValueAtTime(0, t + d);
      send(g, { wet: .2 }); osc("sine", f, t, d).connect(g); const o2 = osc("triangle", f * 2, t, d), g2 = ac.createGain(); g2.gain.value = .25; o2.connect(g2); g2.connect(g);
    }
  };

  /* the score only queues its sounds (V); each is built just before it is due (offline, below), so the engine never carries
     more than a moment's worth of them: building all of them at once is what made the music and the picture stall */
  const Q = [];
  const V = Object.fromEntries(Object.keys(VV).map(k => [k, (t, ...a) => { Q.push([t, () => VV[k](t, ...a)]); }]));

  /* the arrangement, in beats from the start (one scene a bar) */
  const PAT = [1, 0, 1, 1, 0, 1, 1, 0];
  const groove = (at, bar, root, { kick = true, clap = false, hats = true, bass = true } = {}) => {
    for (let b = 0; b < 4; b++) { if (kick) V.kick(at(bar * 4 + b)); if (clap && b % 2) V.clap(at(bar * 4 + b)); if (hats) V.hat(at(bar * 4 + b + .5), { v: .07 }); }
    if (bass) for (let e = 0; e < 8; e++) if (PAT[e]) V.bass(at(bar * 4 + e / 2), note(root, 0));
  };
  const score = t0 => {
    const at = b => t0 + b * B;
    /* bar 0 · count-in: a low drone, a heartbeat under the dot, a riser and sixteenth ticks into the first hit */
    V.drone(at(0), note(0, 0), BAR, .14);
    for (let b = 0; b < 4; b++) V.kick(at(b), .38 + b * .06);
    V.bell(at(0), note(0, 3), { v: .045, d: 2 });
    V.riser(at(.5), BAR - B * .5 - .02, .2);
    for (let s = 8; s < 15; s++) V.hat(at(s / 4), { v: .02 + s * .004, d: .02 });
    /* bar 1 · colour: the first impact, then a glass bell for every orb, left to right up a Dm9 */
    V.boom(at(4), .9); V.crack(at(4), { f: 1800, d: .08, v: .3, q: .5, wet: .4 }); V.stab(at(4), chord([0, 4, 7, 9, 14], 1), { v: .1, d: 1.6, cut: 3800 });
    [0, 4, 7, 9, 11, 14].forEach((k, i) => V.bell(at(4 + i * .5), note(k, 3), { v: .06, d: 1.4, pan: -.7 + i * .28 }));
    V.pad(at(4), chord([0, 2, 4], 1), BAR, { v: .035, cut: 900 });
    V.whoosh(at(7), B * 1, { f0: 400, f1: 6000, v: .2, p0: -.6, p1: .6 });
    V.kick(at(7.5), .5);
    /* bar 2 · type: the beat drops in; the letter lands on a Bbmaj7 stab */
    V.stab(at(8), chord([-2, 0, 2, 4], 2), { v: .09, d: .8 });
    groove(at, 2, -2, { hats: true });
    /* bar 3 · space: Gm; a tick for every hairline across the stereo field, the claps come in */
    groove(at, 3, -4, { clap: true });
    for (let i = 0; i < 11; i++) V.crack(at(12 + i * .25), { f: 5200, d: .014, v: .1, q: 3, pan: -.9 + i * .18, wet: .05 });
    for (let b = 0; b < 4; b++) V.stab(at(12 + b), chord([-4, -2, 0], 2), { v: .045, d: .25, cut: 2600, wet: .2 });
    /* bar 4 · surface: A7sus4; glass swells up, the pill slides, the button is pressed, the arrow takes off */
    groove(at, 4, -3, { clap: true });
    V.whoosh(at(16), B * 1.6, { f0: 200, f1: 2600, v: .16, p0: 0, p1: 0 });
    V.bell(at(16.25), note(-3, 3), { v: .05 }); V.bell(at(16.5), note(1, 3), { v: .04, pan: .3 });
    [17, 17.5, 18].forEach((b, i) => V.crack(at(b), { f: 6000, d: .015, v: .09, q: 1.5, pan: -.3 + i * .3 }));
    V.crack(at(18.5), { f: 3000, d: .035, v: .3 }); V.stab(at(18.5), chord([-3, 0, 1, 3], 2), { v: .08, d: .5 });
    V.whoosh(at(19.5), B * .6, { f0: 600, f1: 9000, v: .22, p0: -.2, p1: .8 });
    /* bar 5 · motion: Dm; the curve is drawn by a sweep that rises with it, and a bell where it settles */
    groove(at, 5, 0, { clap: true });
    V.whoosh(at(20), B * 2.4, { f0: 180, f1: 4200, v: .16, p0: -.8, p1: .8 });
    V.bell(at(22.5), note(4, 3), { v: .07, d: 2, pan: .6 }); V.bell(at(23), note(7, 3), { v: .05, d: 2, pan: .4 });
    /* bar 6 · sound: the full groove, sixteenth bells running up and down Bbmaj7 */
    groove(at, 6, -2, { clap: true });
    V.stab(at(24), chord([-2, 0, 2, 4], 2), { v: .08, d: .7 });
    const ARP = [-2, 0, 2, 4, 5, 4, 2, 0];
    for (let s = 0; s < 16; s++) V.bell(at(24 + s * .25), note(ARP[s % 8], 3), { v: .035, d: .5, pan: Math.sin(s * .8) * .6, wet: .3 });
    for (let b = 0; b < 4; b++) V.hat(at(24 + b + .5), { v: .1, d: .12, pan: -.2 });
    /* bar 7 · proof: the drop holds, Dm with a stab on the offbeats and the glass running up an octave */
    groove(at, 7, 0, { clap: true });
    V.stab(at(28), chord([0, 4, 7, 9], 2), { v: .09, d: .6 }); V.boom(at(28), .45);
    for (let b = 1; b < 4; b++) V.stab(at(28 + b + .5), chord([0, 4, 7], 2), { v: .04, d: .2, cut: 3000, wet: .2 });
    [0, 2, 4, 7, 9, 11, 14, 16].forEach((k, i) => V.bell(at(28 + i * .5), note(k, 3), { v: .04, d: .8, pan: -.6 + i * .17, wet: .35 }));
    const late = b => at(b + 4);
    /* bar 8 · the break: no kick, a roll that speeds up, the pad opening, a riser; the last eighth is silence */
    V.pad(late(28), chord([-3, 0, 1, 3], 1), BAR - B * .5, { v: .05, cut: 400, cut1: 5000, a: .3 });
    V.bass(late(28), note(-3, 0), BAR * .8, .28);
    V.riser(late(28), BAR - B * .5, .28);
    for (let s = 0; s < 8; s++) V.crack(late(28 + s * .25), { f: 1700, d: .05, v: .06 + s * .012, q: .8, wet: .2 });
    for (let s = 0; s < 12; s++) V.crack(late(30 + s * .125), { f: 1800, d: .04, v: .14 + s * .012, q: .8, wet: .2 });
    /* bar 9 · the hit: sub, crack, a wide Dm(add9), and the glass line that ends it: A, D, E, F */
    V.boom(late(32), 1); V.kick(late(32), 1); V.crack(late(32), { f: 1600, d: .1, v: .4, q: .5, wet: .5 });
    V.stab(late(32), chord([0, 4, 7, 9, 14], 1), { v: .12, d: 3.2, cut: 5000, wet: .55, spread: .9 });
    V.pad(late(32), chord([0, 2, 4, 8], 1), BAR * 2.4, { v: .05, cut: 2200, cut1: 600, a: .05, wet: .5 });
    [[33, 4, 2], [33.5, 7, 3], [34, 8, 3], [35, 9, 3]].forEach(([b, k, o], i) => V.bell(late(b), note(k, o), { v: .07, d: i === 3 ? 4 : 1.8, pan: -.3 + i * .2, wet: .55 }));
  };
  const hit = t => {   /* Skip goes straight to the ending, with its hit */
    V.boom(t, 1); V.crack(t, { f: 1600, d: .1, v: .4, q: .5, wet: .5 });
    V.stab(t, chord([0, 4, 7, 9, 14], 1), { v: .12, d: 3, cut: 5000, wet: .55, spread: .9 });
    V.bell(t + B, note(4, 2), { v: .06, d: 2 }); V.bell(t + B * 1.5, note(7, 3), { v: .06, d: 3 });
  };

  const tell = s => { if (window.parent !== window) window.parent.postMessage({ ml: "sys-state", s }, "*"); };

  /* ---------- the sound switch ---------- */
  const sndB = $(".snd");
  const showSnd = () => { sndB.setAttribute("aria-pressed", on); sndB.setAttribute("aria-label", on ? "Sound on. Turn sound off" : "Sound off. Turn sound on"); };
  showSnd();
  /* the site's own switch (or another tab) changed it: follow along */
  addEventListener("storage", e => { if (e.key !== KEY) return; on = e.newValue !== "off"; showSnd(); if (master) master.gain.setTargetAtTime(on ? 1 : 0, ctx.currentTime, .05); });
  sndB.addEventListener("click", () => {
    on = !on; try { localStorage.setItem(KEY, on ? "on" : "off"); } catch (e) {}
    showSnd(); if (master) master.gain.setTargetAtTime(on ? 1 : 0, ctx.currentTime, .05);
  });

  /* ---------- the picture ---------- */
  const scenes = $$(".sc"), ticks = $$(".ticks li"), cap = $(".cap"), capN = $(".cap-n"), capT = $(".cap-t");
  const gate = $("#gate"), skipB = $(".skip"), replayB = $(".replay"), flash = $(".flash");
  const NAMES = ["Colour", "Type", "Space & grid", "Surface", "Motion", "Sound", "In the work"];

  /* build the hairlines and the bars */
  const vl = $(".vl"), hl = $(".hl"), eq = $(".eq");
  for (let i = 0; i < 11; i++) { const l = document.createElement("i"); l.style.left = ((i + 1) / 12 * 100) + "%"; vl.appendChild(l); }
  for (let j = 0; j < 5; j++) { const l = document.createElement("i"); l.style.top = ((j + 1) / 6 * 100) + "%"; hl.appendChild(l); }
  const NB = innerWidth < 760 ? 28 : 48;
  for (let i = 0; i < NB; i++) eq.appendChild(document.createElement("i"));
  const bars = $$("i", eq);

  /* each chapter's name, letter by letter, behind it */
  $$("[data-big]").forEach(sc => { const p = document.createElement("p"); p.className = "big"; p.setAttribute("aria-hidden", "true");
    [...sc.dataset.big].forEach((c, k) => { const b = document.createElement("b"); b.textContent = c; b.style.setProperty("--k", k); p.appendChild(b); }); sc.prepend(p); });
  /* the proof wall: the studio's own screens in four rolling columns (each doubled, so the roll never shows an end) */
  const SHOTS = ["halyard", "jollibee", "pelorus", "howely", "american-club", "courtly", "helion-energy", "steady", "sentron", "dost", "cipher", "nowhere", "capture", "dfa", "deped", "halyard"];
  const wall = $(".wall"), wallImgs = [];
  for (let c = 0; c < 4; c++) {
    const col = document.createElement("div"); col.className = "col";
    for (let r = 0; r < 8; r++) { const im = document.createElement("img"); im.alt = ""; im.decoding = "async"; im.dataset.src = `work/${SHOTS[c * 4 + r % 4]}-0.webp`; col.appendChild(im); wallImgs.push(im); }
    wall.appendChild(col);
  }
  const loadWall = () => wallImgs.forEach(im => { if (!im.getAttribute("src")) im.src = im.dataset.src; });

  const bez = (x1, y1, x2, y2) => x => {   /* the house curve, as a function */
    let lo = 0, hi = 1, t = x; for (let i = 0; i < 24; i++) { t = (lo + hi) / 2; const bx = 3 * (1 - t) * (1 - t) * t * x1 + 3 * (1 - t) * t * t * x2 + t * t * t; if (bx < x) lo = t; else hi = t; }
    return 3 * (1 - t) * (1 - t) * t * y1 + 3 * (1 - t) * t * t * y2 + t * t * t;
  };
  const house = bez(.2, .7, .2, 1);

  const caption = (n, t) => { capN.textContent = n; capT.textContent = t; cap.classList.remove("flip"); void cap.offsetWidth; cap.classList.add("flip"); };
  const show = k => scenes.forEach(s => {
    const n = +s.dataset.s;
    if (n === k) { s.classList.remove("out"); s.classList.add("on"); }
    else if (s.classList.contains("on")) { s.classList.remove("on"); s.classList.add("out"); setTimeout(() => s.classList.remove("out"), 650); }
  });
  const punch = big => { stage.classList.remove("punch"); void stage.offsetWidth; stage.classList.add("punch"); if (big) { flash.classList.remove("go"); void flash.offsetWidth; flash.classList.add("go"); } };
  const add = (sel, c = "in") => $$(sel).forEach(el => el.classList.add(c));
  const count = (el, v) => { const t0 = performance.now(); const f = () => { const k = Math.min(1, (performance.now() - t0) / 380); el.textContent = Math.round(v * house(k)); if (k < 1) requestAnimationFrame(f); }; f(); };
  const dotBeat = () => { const d = $(".dot"); d.classList.remove("beat"); void d.offsetWidth; d.classList.add("beat"); };
  const navGo = i => { const nav = $(".gnav"), pill = $(".gpill"), links = $$("span", nav), r = links[i]; if (!r.offsetWidth) return; pill.style.setProperty("--px", r.offsetLeft + "px"); pill.style.setProperty("--pw", r.offsetWidth + "px"); links.forEach((l, n) => l.classList.toggle("lit", n === i)); };
  const scene = k => { show(k); tint(k); caption(String(k).padStart(2, "0"), NAMES[k - 1]); ticks.forEach((t, i) => { t.classList.toggle("done", i < k - 1); if (i === k - 1) { t.style.setProperty("--d", BAR * 1000 + "ms"); t.classList.add("on"); } }); };

  /* the cue sheet: [beat, what happens] */
  const CUES = [
    [0, () => { show(0); tint(0); caption("00", "Monarch — Design System"); }],
    ...[0, 1, 2, 3].map(i => [i, () => $$(".state .m")[i].classList.add("in")]),
    [3.5, () => { $(".state .dot").classList.add("in"); dotBeat(); }],
    [4, () => { scene(1); punch(true); }],
    ...[0, 1, 2, 3, 4, 5].map(i => [4 + i * .5, () => { $$(".orb")[i].classList.add("in"); $$(".names li")[i].classList.add("in"); }]),
    [7, () => $(".sc-colour").classList.add("gather")],
    [7.5, () => $(".sc-colour").classList.add("flooded")],
    [8, () => { scene(2); punch(false); }],
    [9, () => $(".f1").classList.add("in")], [9.5, () => $(".f2").classList.add("in")],
    [12, () => scene(3)],
    ...[...Array(11)].map((_, i) => [12 + i * .25, () => vl.children[i].classList.add("in")]),
    ...[...Array(5)].map((_, j) => [12.5 + j * .5, () => hl.children[j].classList.add("in")]),
    ...[0, 1, 2, 3].map(i => [12 + i, () => { const li = $$(".meas li")[i]; li.classList.add("in"); count($("b", li), +li.dataset.v); punch(false); }]),
    [16, () => { scene(4); navGo(0); }],
    [17, () => navGo(1)], [17.5, () => navGo(2)], [18, () => navGo(3)],
    [18.5, () => { const b = $(".ink"); b.classList.add("press", "ring"); setTimeout(() => b.classList.remove("press"), 110); }],
    [19.5, () => $(".ink").classList.add("launch")],
    [20, () => { scene(5); $(".rider").classList.add("in"); }],
    [21, () => $(".m-label").classList.add("in")],
    [24, () => { scene(6); punch(false); $(".s-label").classList.add("in"); }],
    [28, () => { scene(7); punch(true); }],
    [28.5, () => $(".p-label").classList.add("in")],
    [32, () => $(".sc-proof").classList.add("breaking")],
    [36, () => { show(8); tint(7); punch(true); ticks.forEach(t => { t.classList.remove("on"); t.classList.add("done"); }); caption("06", "Design System"); }],
    [37, () => $$(".title .w")[0].classList.add("in")], [37.5, () => $$(".title .w")[1].classList.add("in")], [38, () => $$(".title .w")[2].classList.add("in")],
    [39, () => $(".sub").classList.add("in")],
    [40, () => end()]
  ].sort((a, b) => a[0] - b[0]);

  /* the clock: the audio clock when there is sound, so picture and music can't drift apart */
  let playing = false, withSound = false, t0 = 0, p0 = 0, next = 0, raf = 0;
  let hold = Infinity;   /* review only: system.html?at=26 runs muted from beat 0 to 26 at once and holds there */
  const beatNow = () => Math.min(hold, withSound ? (ctx.currentTime - t0) / B : (performance.now() - p0) / 1000 / B);
  const curve = $(".cv"), svg = $(".big-curve"), rider = $(".rider");
  const curveLen = curve.getTotalLength();
  curve.style.strokeDasharray = curveLen; curve.style.strokeDashoffset = curveLen;

  let boxes = null; addEventListener("resize", () => { boxes = null; });
  const frame = () => {
    if (!playing) return;
    const b = beatNow();
    while (next < CUES.length && CUES[next][0] <= b) CUES[next++][1]();
    /* motion: the curve draws on the house ease, the rider at its tip */
    if (b >= 20 && b < 24.5) {
      const u = Math.min(1, Math.max(0, (b - 20) / 2.5)), p = house(u), L = p * curveLen, pt = curve.getPointAtLength(L);
      curve.style.strokeDashoffset = curveLen - L;
      if (!boxes) boxes = [svg.getBoundingClientRect(), stage.getBoundingClientRect()];   /* measured once a run, not every frame */
      const [r, s] = boxes;
      rider.style.transform = `translate(${r.left - s.left + pt.x / 1000 * r.width}px,${r.top - s.top + pt.y / 560 * r.height}px)`;
    }
    /* sound and the break: the bars read the music (or, muted, a pattern on the same beat) */
    if (b >= 24 && b < 28.6) {
      const fade = 1;
      const lv = !on ? null : withSound ? (an.getByteFrequencyData(freq), freq) : rfreq;
      if (lv) {
        bars.forEach((el, i) => { const k = Math.floor(1 + Math.pow(i / NB, 1.6) * 70), v = lv[k] / 255; el.style.transform = `scaleY(${Math.max(.02, Math.pow(v, 1.6) * fade).toFixed(3)})`; });
      } else {
        const ph = b % .5 / .5, e = Math.exp(-ph * 4);
        bars.forEach((el, i) => { const v = .15 + .85 * Math.abs(Math.sin(Math.floor(b * 2) * 1.7 + i * .55)) * e; el.style.transform = `scaleY(${Math.max(.02, v * fade).toFixed(3)})`; });
      }
    }
    raf = requestAnimationFrame(frame);
  };

  const reset = () => {
    scenes.forEach(s => s.classList.remove("on", "out", "gather", "flooded", "breaking"));
    $(".state .dot").classList.remove("in", "beat");
    $$(".in", stage).forEach(el => el.classList.remove("in"));
    $(".ink").classList.remove("press", "ring", "launch");
    eq.classList.remove("collapse"); bars.forEach(el => el.style.transform = "");
    $$(".meas b").forEach(el => el.textContent = "0");
    curve.style.strokeDashoffset = curveLen;
    ticks.forEach(t => t.classList.remove("on", "done"));
  };

  /* with sound only if the audio really runs (a replay ordered from the site's bar may not be allowed to wake it): otherwise the
     clip still plays, on the page clock, muted, rather than freezing on a stopped audio clock */
  const start = sound => {
    playing = false; cancelAnimationFrame(raf); reset(); boxes = null; scrollTo(0, 0);   /* Replay may be pressed from far down the chapters */
    loadWall();
    gate.classList.add("gone"); skipB.hidden = false; replayB.hidden = true; tell("playing");
    let begun = false;
    const begin = s => {
      if (begun) return; begun = true;
      withSound = s && !!scoreBuf;
      if (withSound) { t0 = ctx.currentTime + .12; playTake(scoreBuf, t0 - LEAD); } else if (ctx) stopTake();
      p0 = performance.now() + 120;
      if (EMB) { rfreq = null; remote({ ml: "track", k: "score", delay: .12 - LEAD }); }   /* the site starts the track on the clip's first beat */
      next = 0; playing = true;
      raf = requestAnimationFrame(frame);
    };
    if (EMB) return ready.then(() => begin(false));       /* the clock is the page's; the music is the site's */
    const c = sound ? audio() : null;
    if (!c) return begin(false);
    const go = () => ready.then(() => begin(c.state === "running"));   /* the track is rendered by then (normally long before) */
    if (c.state === "running") return go();
    const r = c.resume();                                /* inside the tap: wake the audio before waiting on anything */
    if (r && r.then) r.then(go, () => begin(false));
    setTimeout(go, 350);
  };
  /* the settled ending: the Wings, the title, the contents below */
  const settle = () => {
    reset(); show(8); tint(7);
    add(".title .w"); add(".sub");
    ticks.forEach(t => t.classList.add("done")); caption("06", "Design System");
  };
  const end = () => { playing = false; cancelAnimationFrame(raf); skipB.hidden = true; replayB.hidden = false; tell("ended"); };

  $(".play").addEventListener("click", () => start(true));
  $(".mute").addEventListener("click", () => start(false));
  skipB.addEventListener("click", () => {
    const was = (withSound || EMB) && playing; gate.classList.add("gone"); end(); settle(); punch(true);
    if (EMB) remote(was ? { ml: "track", k: "hit", delay: .02 - LEAD } : { ml: "track-stop" });
    else if (was) playTake(hitBuf, ctx.currentTime + .02 - LEAD); else if (ctx) stopTake();
  });
  replayB.addEventListener("click", () => start(withSound));

  /* everything the clip needs, ready before it is asked to play, so no scene waits on a font, a picture or its first paint */
  const prepare = () => {
    loadWall();
    const pics = wallImgs.map(im => (im.decode ? im.decode() : Promise.resolve()).catch(() => {}));
    const fonts = document.fonts ? document.fonts.ready : Promise.resolve();
    const music = renderScore().then(() => {             /* the whole soundtrack, rendered now: no gesture needed */
      if (EMB && scoreBuf && hitBuf) {                    /* framed: hand both finished tracks to the site, which plays them */
        const ch = b => Array.from({ length: b.numberOfChannels }, (_, c) => b.getChannelData(c).slice());
        remote({ ml: "music", sr: scoreBuf.sampleRate, score: ch(scoreBuf), hit: ch(hitBuf) });
      }
    });
    if (on && !EMB) audio();                                     /* the audio engine is started up now (it waits, silent, for the tap): creating it on the tap froze the first second */
    return Promise.all([fonts, music, ...pics]).then(() => new Promise(r => {
      stage.classList.add("warm");                    /* every scene painted once, unseen, so each layer exists before its bar */
      requestAnimationFrame(() => requestAnimationFrame(() => { stage.classList.remove("warm"); r(); }));
    }));
  };
  const ready = prepare();

  /* framed in the site: the bar there carries Skip intro / Replay, and the site says when its panel has lifted (play) */
  addEventListener("message", e => {
    if (e.source !== window.parent || !e.data) return;
    if (e.data.ml === "skip" && !skipB.hidden) skipB.click();
    else if (e.data.ml === "skip" && !gate.classList.contains("gone")) skipB.click();
    else if (e.data.ml === "replay") start(on);
    else if (e.data.ml === "stop") {                     /* the visitor left Systems: silence, back to the start, ready for next time */
      playing = false; cancelAnimationFrame(raf); if (ctx) stopTake(); if (EMB) { remote({ ml: "track-stop" }); rfreq = null; }
      scrollTo(0, 0); reset(); gate.classList.remove("gone"); skipB.hidden = true; replayB.hidden = true; tell("intro");
    }
    /* the site's panel has lifted: play. With sound when the browser allows it (the click on the icon usually counts);
       otherwise it plays anyway, muted, and the music joins in on the first tap inside it (join, below) */
    else if (e.data.ml === "eq") rfreq = e.data.f;
    else if (e.data.ml === "play" && !playing && !gate.classList.contains("gone")) start(on);
  });
  /* the clip began muted (the browser would not allow sound yet): the first tap or key brings the music in, at the bar it is on */
  const join = () => {
    if (EMB) { remote({ ml: "wake" }); return; }          /* framed: a tap in here wakes the site's sound, and the site joins the music in */
    if (!playing || withSound || !on || !scoreBuf) return;
    const c = audio(); if (!c) return;
    const go = () => {
      if (!playing || withSound || c.state !== "running") return;
      const at = c.currentTime + .08, el = beatNow() * B + .08;   /* where the picture will be when the music starts */
      playTake(scoreBuf, at, LEAD + el); t0 = at - el; withSound = true;   /* the clock moves to the music without a jump */
    };
    const r = c.resume(); if (r && r.then) r.then(go, () => {}); else go();
  };
  ["pointerdown", "keydown", "touchend"].forEach(ev => addEventListener(ev, join, { passive: true }));

  const seek = parseFloat(new URLSearchParams(location.search).get("at"));
  if (still) { gate.classList.add("gone"); settle(); end(); }
  else if (seek >= 0) { start(false); hold = seek; p0 = performance.now() - seek * B * 1000; }
  else ready.then(() => { if (window.parent !== window) window.parent.postMessage({ ml: "ready" }, "*"); });
})();
