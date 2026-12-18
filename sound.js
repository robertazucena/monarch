/* Monarch sound: everything is synthesized with Web Audio (no files to load).
   Character: confident and precise, like a studio that knows exactly what it is doing. Tight transients, a sub-bass
   punch under every decision, filtered synth stabs in D minor, deep gliding glass tones as the home page form changes shape, air-and-tone swells for page changes, and a dark,
   driving background pulse (a filtered bass line at 104 bpm over Dm9, Bbmaj7, Gm9, A7sus4, with crisp ticks on top).
   Browsers only allow sound after the visitor's first click, tap or key, so nothing plays before that.
   The speaker button in the bar turns everything off; the choice is remembered. */
(() => {
  "use strict";
  const KEY = "ml-sound";
  const fine = matchMedia("(hover:hover) and (pointer:fine)").matches;
  let on = true;
  try { on = localStorage.getItem(KEY) !== "off"; } catch (e) {}
  const save = v => { try { localStorage.setItem(KEY, v); } catch (e) {} };

  let ctx = null, master, ui, amb, verb, unlocked = false, noiseBuf = null;
  const audio = () => {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      /* a firm bus: compressor then a soft limiter, so hits land with weight but never clip */
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -18; comp.knee.value = 6; comp.ratio.value = 4; comp.attack.value = 0.004; comp.release.value = 0.18;
      const lim = ctx.createDynamicsCompressor();
      lim.threshold.value = -3; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = 0.001; lim.release.value = 0.08;
      comp.connect(lim); lim.connect(ctx.destination);
      master = ctx.createGain(); master.gain.value = on ? 1.25 : 0; master.connect(comp);
      /* a tight, dark room: a short decaying impulse, lowpassed */
      verb = ctx.createConvolver();
      const len = ctx.sampleRate * 1.6, ir = ctx.createBuffer(2, len, ctx.sampleRate);
      for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 4); }
      verb.buffer = ir;
      const wet = ctx.createGain(), dark = ctx.createBiquadFilter(); dark.type = "lowpass"; dark.frequency.value = 3800; wet.gain.value = 0.18;
      verb.connect(dark); dark.connect(wet); wet.connect(master);
      ui = ctx.createGain(); ui.gain.value = 1; ui.connect(master); ui.connect(verb);
      amb = ctx.createGain(); amb.gain.value = 0.0001; amb.connect(master); amb.connect(verb);
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const n = noiseBuf.getChannelData(0); for (let i = 0; i < n.length; i++) n[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  };
  const ready = () => on && ctx && unlocked && ctx.state === "running";
  const now = () => ctx.currentTime;
  const env = (g, t, v, a, d) => { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + d); };

  /* ---------- the instruments ---------- */
  /* sub punch: a sine that drops fast in pitch, the weight under a decision */
  const thump = ({ f0 = 150, f1 = 48, d = 0.22, v = 0.5, at = 0, dest } = {}) => {
    if (!ready()) return;
    const t = now() + at, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = "sine"; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + d * 0.5);
    env(g, t, v, 0.003, d); o.connect(g); g.connect(dest || ui); o.start(t); o.stop(t + d + 0.02);
  };
  /* crisp transient: a few ms of highpassed noise, the "click" of a precise switch */
  const crack = ({ f = 3500, d = 0.03, v = 0.25, at = 0, q = 0.8, dest } = {}) => {
    if (!ready()) return;
    const t = now() + at, s = ctx.createBufferSource(), hp = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noiseBuf; hp.type = "bandpass"; hp.frequency.value = f; hp.Q.value = q;
    env(g, t, v, 0.001, d); s.connect(hp); hp.connect(g); g.connect(dest || ui); s.start(t, Math.random()); s.stop(t + d + 0.02);
  };
  /* synth stab: detuned saws through a lowpass that snaps open and shut */
  const stab = (freqs, { d = 0.35, v = 0.08, at = 0, cut = 3200, dest } = {}) => {
    if (!ready()) return;
    const t = now() + at, lp = ctx.createBiquadFilter(), g = ctx.createGain();
    lp.type = "lowpass"; lp.Q.value = 3; lp.frequency.setValueAtTime(cut, t); lp.frequency.exponentialRampToValueAtTime(220, t + d * 0.8);
    env(g, t, v, 0.004, d); lp.connect(g); g.connect(dest || ui);
    freqs.forEach(f => [-7, 7].forEach(c => { const o = ctx.createOscillator(); o.type = "sawtooth"; o.frequency.value = f; o.detune.value = c; o.connect(lp); o.start(t); o.stop(t + d + 0.05); }));
  };
  /* whoosh: noise through a resonant band that sweeps, rising to a point */
  const whoosh = ({ v = 0.22, d = 0.6, at = 0, f0 = 200, f1 = 5000, q = 2.2 } = {}) => {
    if (!ready()) return;
    const t = now() + at, s = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noiseBuf; bp.type = "bandpass"; bp.Q.value = q;
    bp.frequency.setValueAtTime(f0, t); bp.frequency.exponentialRampToValueAtTime(f1, t + d * 0.9);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + d * 0.85); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    s.connect(bp); bp.connect(g); g.connect(ui); s.start(t, Math.random()); s.stop(t + d + 0.05);
  };

  /* membrane: a breath of soft air that opens and closes instead of rising to a point, drifting across the stereo field */
  const breath = ({ v = 0.12, d = 0.9, at = 0, f0 = 260, f1 = 1500, f2 = 500, p0 = 0, p1 = 0, peak = 0.5 } = {}) => {
    if (!ready()) return;
    const t = now() + at, s = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), lp = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noiseBuf; s.loop = true; bp.type = "bandpass"; bp.Q.value = 0.8; lp.type = "lowpass"; lp.frequency.value = 2600;
    bp.frequency.setValueAtTime(f0, t); bp.frequency.exponentialRampToValueAtTime(f1, t + d * peak); bp.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + d * peak); g.gain.setTargetAtTime(0, t + d * peak, d * (1 - peak) / 4);
    s.connect(bp); bp.connect(lp); lp.connect(g);
    if (ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.setValueAtTime(p0, t); p.pan.linearRampToValueAtTime(p1, t + d); g.connect(p); p.connect(ui); } else g.connect(ui);
    s.start(t, Math.random()); s.stop(t + d + 0.3);
  };
  /* organism: a smooth gliding tone whose overtones swell and thin out (FM),
     like something living. No attack and no flutter, so nothing clicks, knocks or drips */
  const organism = ({ f0 = 147, f1 = 220, d = 0.9, v = 0.08, at = 0, peak = 0.6, index = 2 } = {}) => {
    if (!ready()) return;
    const t = now() + at, o = ctx.createOscillator(), m = ctx.createOscillator(), mg = ctx.createGain(), g = ctx.createGain();
    o.type = "sine"; m.type = "sine";
    o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + d * 0.8);
    m.frequency.setValueAtTime(f0 * 2.005, t); m.frequency.exponentialRampToValueAtTime(f1 * 2.005, t + d * 0.8);
    mg.gain.setValueAtTime(0, t); mg.gain.linearRampToValueAtTime(f1 * index, t + d * peak); mg.gain.linearRampToValueAtTime(0, t + d);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + d * peak); g.gain.setTargetAtTime(0, t + d * peak, d * (1 - peak) / 3);
    m.connect(mg); mg.connect(o.frequency); o.connect(g); g.connect(ui);
    [o, m].forEach(x => { x.start(t); x.stop(t + d + 0.5); });
  };

  /* glass body: a deep, warm bowl tone that slides from one note to another, as the form on the home page melts from one shape
     into the next. It swells in (no strike, so it never pings, drips or knocks) and crosses the stereo field */
  const bowl = (from, to, { d = 1.3, v = 0.05, at = 0, p0 = 0, p1 = 0 } = {}) => {
    if (!ready()) return;
    const t = now() + at, out = ctx.createGain(), lp = ctx.createBiquadFilter(), p = ctx.createStereoPanner ? ctx.createStereoPanner() : ctx.createGain();
    lp.type = "lowpass"; lp.Q.value = 0.7; lp.frequency.setValueAtTime(700, t); lp.frequency.linearRampToValueAtTime(3000, t + d * 0.32); lp.frequency.exponentialRampToValueAtTime(600, t + d);
    out.gain.setValueAtTime(0, t); out.gain.linearRampToValueAtTime(1, t + d * 0.16); out.gain.setTargetAtTime(0, t + d * 0.3, d * 0.2);
    if (p.pan) { p.pan.setValueAtTime(p0, t); p.pan.linearRampToValueAtTime(p1, t + d * 0.7); }
    to.forEach((f, n) => [[1, 1], [2.003, 0.3], [3.01, 0.1]].forEach(([r, k]) => {
      const o = ctx.createOscillator(), g = ctx.createGain(), f0 = from[n % from.length];
      o.frequency.setValueAtTime(f0 * r, t); o.frequency.setValueAtTime(f0 * r, t + d * 0.06); o.frequency.exponentialRampToValueAtTime(f * r, t + d * 0.34);
      g.gain.value = v * k / (1 + n * 0.35); o.connect(g); g.connect(out); o.start(t); o.stop(t + d * 1.6);
    }));
    out.connect(lp); lp.connect(p); p.connect(ui);
  };

  /* ratchet for the preloader: dry mechanical clicks, like a precision dial being wound. No pitch, so nothing "drips".
     The clicks come faster as the percentage climbs (about 7 a second at the start, 24 near the end), every fourth one
     carries a little more body, and 100% drops a heavy latch into the hit */
  let ratch = null;
  const tooth = strong => {
    if (!ready()) return;
    const t = now();
    crack({ f: 2600 + Math.random() * 900, d: 0.011, v: strong ? 0.2 : 0.12, q: 1.2 });
    thump({ f0: strong ? 340 : 420, f1: strong ? 140 : 220, d: strong ? 0.05 : 0.025, v: strong ? 0.12 : 0.05 });
  };
  const riser = {
    start() {
      if (ratch || !ready()) return;
      ratch = { p: 0, n: 0, timer: 0 };
      const loop = () => {
        if (!ratch) return;
        tooth(ratch.n++ % 4 === 0);
        ratch.timer = setTimeout(loop, 1000 / (7 + 17 * Math.pow(ratch.p, 1.4)));
      };
      loop();
    },
    set(p) { if (ratch) ratch.p = Math.min(1, Math.max(0, p)); },
    stop() { if (!ratch) return; clearTimeout(ratch.timer); ratch = null; },
  };
  const latch = () => {   /* two hard cracks close together over a short low thud: the mechanism locking */
    crack({ f: 2000, d: 0.02, v: 0.3, q: 0.9 }); crack({ f: 1400, d: 0.03, v: 0.32, q: 0.9, at: 0.045 });
    thump({ f0: 260, f1: 90, d: 0.09, v: 0.3, at: 0.045 });
  };

  /* ---------- the sounds (D minor) ---------- */
  const D = 73.42, scale = [1, 9 / 8, 6 / 5, 4 / 3, 3 / 2, 8 / 5, 9 / 5];   /* D natural minor from D2 */
  const note = (deg, oct = 0) => D * scale[((deg % 7) + 7) % 7] * Math.pow(2, oct + Math.floor(deg / 7));
  const chord = (degs, oct) => degs.map(k => note(k, oct));
  const VOICE = [[0, 4, 9], [2, 6, 11], [5, 9, 14], [3, 7, 12], [4, 8, 11], [6, 10, 15]];   /* Strategy Dm, Experience F, Intelligence Bb, Knowledge Gm, Automation Am, Creative C */
  const S = {
    click: () => { crack({ f: 4200, d: 0.025, v: 0.3 }); thump({ f0: 180, f1: 90, d: 0.07, v: 0.22 }); },
    hover: () => crack({ f: 6000, d: 0.015, v: 0.08, q: 1.5 }),
    primary: () => { thump({ v: 0.6, d: 0.3 }); crack({ f: 3000, d: 0.035, v: 0.3 }); stab(chord([0, 4, 7, 9], 2), { v: 0.09, d: 0.45, cut: 4200 }); },
    /* a service melting into the next: each has its own chord (below) and the tone glides from the old one to the new, with weight
       under it and a little air moving the way the word moves */
    step: (dir, a = 0, b = 1) => {
      const side = dir > 0 ? 1 : -1;
      bowl(chord(VOICE[a], 1), chord(VOICE[b], 1), { d: 1.25, v: 0.085, p0: -0.3 * side, p1: 0.3 * side });
      thump({ f0: 84, f1: 40, d: 0.42, v: 0.36 });
      breath({ v: 0.075, d: 0.8, f0: dir > 0 ? 380 : 1500, f1: 1800, f2: dir > 0 ? 1200 : 380, p0: -0.35 * side, p1: 0.35 * side, peak: 0.4 });
    },
    /* the phone menu: the same glass, a small step up to open and back down to close */
    menu: up => { bowl(chord(up ? [0, 4] : [4, 8], 2), chord(up ? [4, 8] : [0, 4], 2), { d: 0.8, v: 0.05 }); thump({ f0: up ? 90 : 76, f1: 42, d: 0.25, v: 0.26 }); breath({ v: 0.06, d: 0.5, f0: up ? 400 : 1400, f1: 1500, f2: up ? 1300 : 350, peak: 0.4 }); },
    scroll: () => crack({ f: 5200, d: 0.012, v: 0.06, q: 2 }),
    /* page change: the sheets rise over the page (.65s), lift off it (by .85s), then the page's elements come in from left to
       right (from .6s, for about 1.3s): see .pre in styles.css and run() in preload.js */
    leave: () => {
      breath({ v: 0.174, d: 0.8, f0: 220, f1: 1500, f2: 420, p0: -0.35, p1: 0.1, peak: 0.5 });
      organism({ f0: note(0, 1), f1: note(4, 1), d: 0.85, v: 0.064, peak: 0.55 });
      organism({ f0: note(0, 0), f1: note(0, 1), d: 0.8, v: 0.093, peak: 0.65, index: 0.6 });
    },
    arrive: () => {
      breath({ v: 0.13, d: 0.85, f0: 420, f1: 1700, f2: 700, p0: 0.1, p1: -0.2, peak: 0.38 });
      organism({ f0: note(0, 1), f1: note(0, 0), d: 0.95, v: 0.099, peak: 0.35, index: 0.5 });
      breath({ v: 0.085, d: 1.5, at: 0.55, f0: 600, f1: 2300, f2: 1300, p0: -0.75, p1: 0.75, peak: 0.45 });
      bowl(chord([0, 4], 2), chord([4, 9], 2), { d: 1.7, at: 0.55, v: 0.05, p0: -0.6, p1: 0.6 });
    },
    landed: () => {   /* the preloader's 100%: the riser cuts out into a cinematic hit, sub boom, crack, and a wide Dm(add9) stab */
      riser.stop(); latch();
      thump({ f0: 110, f1: 32, d: 1.2, v: 0.7, at: 0.06 });
      crack({ f: 1800, d: 0.08, v: 0.35, q: 0.5 });
      stab(chord([0, 4, 7, 9, 14], 1), { v: 0.075, d: 1.4, cut: 3800 });
      bowl(chord([0, 4], 2), chord([4, 9], 2), { d: 2, at: 0.6, v: 0.05, p0: -0.6, p1: 0.6 });   /* the logo flies, the page comes in left to right */
    },
    open: () => { whoosh({ v: 0.2, d: 0.55, f0: 300, f1: 6000 }); thump({ f0: 130, f1: 40, d: 0.5, v: 0.5, at: 0.5 }); stab(chord([0, 4, 9], 2), { v: 0.07, d: 0.5, at: 0.5 }); },
    close: () => { whoosh({ v: 0.16, d: 0.45, f0: 5000, f1: 250 }); thump({ f0: 100, f1: 40, d: 0.3, v: 0.35, at: 0.35 }); },
    toggle: v => v ? (thump({ v: 0.45, d: 0.2 }), crack({ v: 0.25 }), stab(chord([0, 4, 7], 2), { v: 0.07, d: 0.3 })) : (crack({ v: 0.2, f: 2500 }), thump({ f0: 90, f1: 40, v: 0.35, d: 0.2 })),
  };

  /* ---------- background: a dark, driving pulse at 104 bpm ----------
     Eighth-note bass through a lowpass that breathes over each bar, a soft pad holding the chord, and a crisp
     off-beat tick; four chords, one bar each (Dm9, Bbmaj7, Gm9, A7sus4). Scheduled a little ahead, Web Audio clock. */
  const BPM = 104, EIGHTH = 60 / BPM / 2;
  const PROG = [{ root: 0, pad: [0, 2, 4, 8] }, { root: -2, pad: [-2, 0, 2, 4] }, { root: -4, pad: [-4, -2, 0, 3] }, { root: -3, pad: [-3, 0, 1, 3] }];
  let ambOn = false, sched = 0, nextT = 0, stepN = 0, glintTimer = 0;
  const padVoices = [];
  const pad = (degs, t, dur) => {
    degs.forEach(k => [-9, 9].forEach(c => {
      const o = ctx.createOscillator(), lp = ctx.createBiquadFilter(), g = ctx.createGain();
      o.type = "sawtooth"; o.frequency.value = note(k, 2); o.detune.value = c;
      lp.type = "lowpass"; lp.frequency.setValueAtTime(500, t); lp.frequency.linearRampToValueAtTime(1100, t + dur * 0.6); lp.frequency.linearRampToValueAtTime(600, t + dur);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.012, t + 0.4); g.gain.setValueAtTime(0.012, t + dur - 0.3); g.gain.linearRampToValueAtTime(0.0001, t + dur + 0.2);
      o.connect(lp); lp.connect(g); g.connect(amb); o.start(t); o.stop(t + dur + 0.3);
    }));
  };
  const bass = (f, t, accent) => {
    const o = ctx.createOscillator(), o2 = ctx.createOscillator(), lp = ctx.createBiquadFilter(), g = ctx.createGain();
    o.type = "sawtooth"; o2.type = "square"; o.frequency.value = f; o2.frequency.value = f / 2;
    lp.type = "lowpass"; lp.Q.value = 6; lp.frequency.setValueAtTime(accent ? 900 : 520, t); lp.frequency.exponentialRampToValueAtTime(140, t + EIGHTH * 0.9);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(accent ? 0.12 : 0.085, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + EIGHTH * 0.95);
    o.connect(lp); o2.connect(lp); lp.connect(g); g.connect(amb); o.start(t); o2.start(t); o.stop(t + EIGHTH); o2.stop(t + EIGHTH);
  };
  const hat = t => {
    const s = ctx.createBufferSource(), hp = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noiseBuf; hp.type = "highpass"; hp.frequency.value = 8000;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.035, t + 0.002); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.04);
    s.connect(hp); hp.connect(g); g.connect(amb); s.start(t, Math.random()); s.stop(t + 0.05);
  };
  const kick = t => {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.12);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.22, t + 0.003); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
    o.connect(g); g.connect(amb); o.start(t); o.stop(t + 0.32);
  };
  const PATTERN = [1, 0, 1, 1, 0, 1, 1, 0];   /* which eighths of the bar the bass plays: syncopated, driving */
  const schedule = () => {
    while (nextT < now() + 0.25) {
      const bar = Math.floor(stepN / 8), e = stepN % 8, ch = PROG[bar % PROG.length];
      if (e === 0) pad(ch.pad, nextT, EIGHTH * 8);
      if (PATTERN[e]) bass(note(ch.root, e === 5 ? 1 : 0), nextT, e === 0 || e === 5);
      if (e % 2 === 1) hat(nextT);
      if (e === 0 || e === 4) kick(nextT);
      nextT += EIGHTH; stepN++;
    }
  };
  const ambStart = () => {
    if (ambOn || !ready() || quiet()) return;
    ambOn = true; stepN = 0; nextT = now() + 0.1;
    amb.gain.cancelScheduledValues(now()); amb.gain.setValueAtTime(0.0001, now()); amb.gain.exponentialRampToValueAtTime(0.5, now() + 4);   /* fades in over a bar or two */
    schedule(); sched = setInterval(schedule, 60);
  };
  const ambStop = () => {
    if (!ambOn) return;
    ambOn = false; clearInterval(sched); clearTimeout(glintTimer);
    if (ctx) amb.gain.setTargetAtTime(0.0001, now(), 0.25);
  };
  document.addEventListener("visibilitychange", () => {
    if (!ctx || !ambOn) return;
    if (document.hidden) { clearInterval(sched); amb.gain.setTargetAtTime(0.0001, now(), 0.2); }
    else { nextT = now() + 0.1; schedule(); sched = setInterval(schedule, 60); amb.gain.setTargetAtTime(0.5, now(), 0.8); }
  });

  /* Systems has its own score (system.html): the background pulse rests there and comes back on the way out */
  const quiet = () => document.documentElement.classList.contains("v-systems");
  document.addEventListener("ml:view", () => { if (quiet()) ambStop(); else if (on && unlocked) ambStart(); });

  /* ---------- unlock on the first gesture ---------- */
  /* Phones only let audio start on the END of a tap (touchend, pointerup, click), never on touchstart or a touch
     pointerdown, so we listen to all of them and only count the sound as unlocked once the context is really running.
     Every later tap also wakes it again if the phone suspended it (a call, the app switcher, a locked screen). */
  const unlock = () => {
    const c = audio(); if (!c) return;
    if (c.state === "running") { if (!unlocked) { unlocked = true; if (on) ambStart(); } return; }
    /* older iPhones also need a sound started inside the gesture itself: one silent sample does it */
    try { const s = c.createBufferSource(); s.buffer = c.createBuffer(1, 1, 22050); s.connect(c.destination); s.start(0); } catch (e) {}
    const p = c.resume();
    const go = () => { if (c.state === "running" && !unlocked) { unlocked = true; if (on) ambStart(); } };
    if (p && p.then) p.then(go, () => {}); else go();
  };
  ["pointerdown", "pointerup", "touchend", "click", "keydown"].forEach(ev => addEventListener(ev, unlock, { capture: true, passive: true }));

  /* ---------- the switch in the bar ---------- */
  const btn = document.querySelector(".sound");
  const paint = () => { if (!btn) return; btn.setAttribute("aria-pressed", on ? "true" : "false"); btn.setAttribute("aria-label", on ? "Sound on. Turn sound off" : "Sound off. Turn sound on"); btn.classList.toggle("off", !on); };
  paint();
  if (btn) btn.addEventListener("click", e => {
    e.preventDefault();
    on = !on; save(on ? "on" : "off"); paint();
    audio();
    if (on) {
      master.gain.setTargetAtTime(1.25, now(), 0.05);
      const start = () => { unlocked = true; S.toggle(true); ambStart(); };
      ctx.state === "running" ? start() : ctx.resume().then(start, () => {});
    }
    else { S.toggle(false); ambStop(); master.gain.setTargetAtTime(0, now() + 0.35, 0.15); }
  });

  /* ---------- wiring: listen to what the page already does ---------- */
  const root = document.documentElement;
  document.addEventListener("click", e => {
    const el = e.target.closest("a,button,[role=tab],summary,label");
    if (!el || el === btn || el.matches(".menu")) return;
    /* what opens another page has no knock of its own: the swell of the page change is its sound */
    if (el.matches('a[href^="#"]:not([aria-current]),[data-open],[data-go]') || (el.matches(".work-back") && document.querySelector(".w-study"))) return;
    if (el.classList.contains("btn") || el.type === "submit") S.primary(); else S.click();
  }, true);

  if (fine) {
    let last = 0, lastEl = null;
    document.addEventListener("pointerover", e => {
      const el = e.target.closest(".nav a,.btn,.mark,button,[role=tab],.see");
      if (!el || el === lastEl) return;
      lastEl = el;
      const t = performance.now(); if (t - last < 70) return; last = t;
      S.hover();
    });
    document.addEventListener("pointerout", e => { if (lastEl && !lastEl.contains(e.relatedTarget)) lastEl = null; });
  }

  /* the service reel: a step the visitor made (wheel, swipe, keys) gets a ping and a breath of air; the auto-cycle stays quiet */
  let touched = 0;
  ["wheel", "touchmove", "keydown"].forEach(ev => addEventListener(ev, () => { touched = performance.now(); }, { passive: true, capture: true }));
  const reel = [...document.querySelectorAll(".reel>span")];
  let midIdx = reel.findIndex(s => s.classList.contains("mid"));
  if (reel.length) new MutationObserver(() => {
    const i = reel.findIndex(s => s.classList.contains("mid"));
    if (i < 0 || i === midIdx) return;
    const dir = ((i - midIdx + reel.length) % reel.length) === 1 ? 1 : -1, from = Math.max(0, midIdx);
    midIdx = i;
    if (performance.now() - touched < 1200) S.step(dir, from, i);
  }).observe(document.querySelector(".reel"), { subtree: true, attributes: true, attributeFilter: ["class"] });

  /* scrolling inside a view: a faint glass grain every ~260px travelled */
  let travelled = 0, lastY = new WeakMap(), lastGrain = 0;
  document.addEventListener("scroll", e => {
    const el = e.target === document ? document.scrollingElement : e.target;
    if (!el || el.scrollTop === undefined) return;
    const y = el.scrollTop, p = lastY.has(el) ? lastY.get(el) : y; lastY.set(el, y);
    travelled += Math.abs(y - p);
    if (travelled > 260 && performance.now() - lastGrain > 90) { travelled = 0; lastGrain = performance.now(); S.scroll(); }
  }, { capture: true, passive: true });

  /* preloader and page changes: watch the panel's classes and its counter */
  const pre = document.getElementById("pre");
  let paging = false;   /* a page change is running: the boot readout stays silent, only the sheets are heard */
  if (pre) {
    let was = pre.className, lastPct = -1, covered = false;
    new MutationObserver(() => {
      const c = pre.className, had = k => was.split(" ").includes(k), has = k => pre.classList.contains(k);
      if (has("leave") && !had("leave")) { covered = paging = true; S.leave(); }   /* the sheets rise over the page */
      else if (has("done") && !had("done") && !has("leave")) {           /* 100% */
        if (covered) { covered = false; S.arrive(); } else S.landed();      /* a page change lands softly; the first load gets the chord */
      }
      if (has("gone")) paging = false;
      was = c;
    }).observe(pre, { attributes: true, attributeFilter: ["class"] });
    const num = pre.querySelector(".pre-num");
    if (num) new MutationObserver(() => {
      const pct = parseInt(num.textContent, 10); if (isNaN(pct)) return;
      if (pct === lastPct) return; lastPct = pct;
      /* (the preloader's sound now follows the boot readout, see below) */
    }).observe(num, { childList: true, characterData: true, subtree: true });
  }

  /* the boot readout under the name (preload.js): every typed letter is a crisp key tick, each module's diagnostics
     land with a short mechanical confirm, and "Ready" gets the latch and hit above */
  const keyTick = () => {
    crack({ f: 3000 + Math.random() * 1600, d: 0.008, v: 0.07, q: 1.4 });
    thump({ f0: 620, f1: 320, d: 0.014, v: 0.03 });
  };
  const confirm = strong => {
    crack({ f: strong ? 1500 : 2200, d: 0.02, v: strong ? 0.16 : 0.09, q: 1 });
    thump({ f0: strong ? 520 : 600, f1: strong ? 210 : 300, d: strong ? 0.06 : 0.035, v: strong ? 0.14 : 0.07 });
  };
  const logS = document.querySelector(".pre-log-s span"), logD = document.querySelectorAll(".pre-log-d span");
  if (logS) {
    let prevLen = 0;
    new MutationObserver(() => {
      const len = logS.textContent.length;
      if (len > prevLen && !paging && pre && !pre.classList.contains("gone")) keyTick();
      prevLen = len;
    }).observe(logS, { childList: true, characterData: true, subtree: true });
  }
  logD.forEach((el, k) => {
    let prev = "";
    new MutationObserver(() => {
      const t = el.textContent;
      if (t && t !== prev && !paging && pre && !pre.classList.contains("gone")) confirm(k === 0);
      prev = t;
    }).observe(el, { childList: true, characterData: true, subtree: true });
  });

  /* the phone menu; closing under a page change is silent */
  const menuB = document.querySelector(".menu");
  if (menuB) { let up = false; new MutationObserver(() => { const u = root.classList.contains("menu-open"); if (u !== up) { up = u; if (!paging) S.menu(u); } }).observe(root, { attributes: true, attributeFilter: ["class"] }); }

  /* the work view zooms out of the word */
  const warp = root;   /* hero.js puts .warp and .work-open on <html> */
  if (warp) {
    let open = warp.classList.contains("work-open");
    new MutationObserver(() => {
      const o = warp.classList.contains("work-open");
      if (o !== open) { open = o; if (!paging) o ? S.open() : S.close(); }
    }).observe(warp, { attributes: true, attributeFilter: ["class"] });
  }
  window.MLSound = { play: (k, ...a) => S[k] && S[k](...a) };
  /* ---------- the Systems clip's music ---------- */
  /* system.html renders its soundtrack and hands it here; the click that opened Systems has already woken this context, so
     the music starts with the picture (a context of the frame's own would wait for a tap inside the frame). The frame says
     when (track, on its first beat; hit, on Skip; track-stop); if sound is not allowed yet, the track waits and joins in at
     the right point on the first tap. The levels go back to the frame for its bars. */
  (() => {
    const fr = () => document.querySelector(".sysv-f");
    const bufs = {}; let want = null, src = null, g = null, an = null, lv = null, loop = 0, hooked = false;
    const cut = () => {
      if (!src) return; const s = src, gg = g; src = g = null;
      gg.gain.setTargetAtTime(0, ctx.currentTime, 0.06); setTimeout(() => { try { s.stop(); } catch (e) {} gg.disconnect(); }, 600);
    };
    const levels = () => {
      const f = fr();
      if (!src || !f || !f.contentWindow) { loop = 0; return; }
      g.gain.setTargetAtTime(on ? 1 : 0, ctx.currentTime, 0.05);
      an.getByteFrequencyData(lv); f.contentWindow.postMessage({ ml: "eq", f: lv }, "*");
      loop = requestAnimationFrame(levels);
    };
    const go = () => {
      if (!want || !ctx || ctx.state !== "running" || !bufs[want.k]) return;
      const b = bufs[want.k], late = (performance.now() - want.at) / 1000; want = null;
      cut(); if (late > b.duration - 0.2) return;
      g = ctx.createGain(); g.gain.value = on ? 1 : 0; g.connect(ctx.destination);
      if (!an) { an = ctx.createAnalyser(); an.fftSize = 256; an.smoothingTimeConstant = 0.55; lv = new Uint8Array(an.frequencyBinCount); }
      g.connect(an);
      const s = src = ctx.createBufferSource(); s.buffer = b; s.connect(g);
      s.start(ctx.currentTime + Math.max(0, -late), Math.max(0, late));
      s.onended = () => { if (src === s) { src = null; g = null; } };
      if (!loop) loop = requestAnimationFrame(levels);
    };
    addEventListener("message", e => {
      const f = fr(), d = e.data; if (!f || e.source !== f.contentWindow || !d || !d.ml) return;
      if (d.ml === "music") {
        const c = audio(); if (!c) return;
        if (!hooked) { hooked = true; c.addEventListener("statechange", go); }
        ["score", "hit"].forEach(k => { const a = d[k]; if (!a || !a.length) return; const b = c.createBuffer(a.length, a[0].length, d.sr); a.forEach((ch, i) => b.copyToChannel(ch, i)); bufs[k] = b; });
      }
      else if (d.ml === "track") { want = { k: d.k, at: performance.now() + d.delay * 1000 }; if (d.k === "hit") cut(); go(); }
      else if (d.ml === "track-stop") { want = null; cut(); }
      else if (d.ml === "wake") unlock();
    });
  })();
})();
