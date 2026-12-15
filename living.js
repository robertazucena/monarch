/* Monarch Labs — the living form. One mesh, six shapes (one per service): the vertex shader computes both the shape it is
   leaving and the one it is becoming and blends them, so it always transforms and never swaps. The fragment shader is liquid
   glass: it bends the word standing behind it (a drawn copy of the live DOM word), splits its edges into colour, and
   reflects the service's own photo. Plain WebGL2, no library. Without WebGL2 the normal hero stays. */
(() => {
  "use strict";
  const root = document.documentElement, hero = document.querySelector(".hero"); if (!hero) return;
  const words = [...document.querySelectorAll(".reel>span")], still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const cv = document.createElement("canvas"); cv.className = "lv"; cv.setAttribute("aria-hidden", "true");
  const gl = cv.getContext("webgl2", { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: "high-performance" }); if (!gl) return;

  const VS = `#version 300 es
  precision highp float;
  in vec2 uv; uniform float T, M, A, B, Asp, Size, Spin, Squash; uniform vec2 Tilt, At; uniform vec4 Poke;
  out vec3 vN; out vec3 vP; out float vH;
  const float PI = 3.14159265;
  mat2 rot(float a){ float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
  vec3 shape(float id, vec2 q){
    float a = q.x * 2. * PI, b = q.y * PI; vec3 s = vec3(sin(b) * cos(a), cos(b), sin(b) * sin(a));
    if (id < .5) {                                   /* Strategy: a twisted cut stone, one clear form with many faces */
      float k = 1.35; vec3 w = pow(abs(s) + 1e-4, vec3(k)); vec3 p = s / pow(w.x + w.y + w.z, 1. / k); p *= vec3(1.18, 1.5, 1.18);
      p.xz *= rot(p.y * 1.15 + sin(T * .5) * .2); return p;
    } else if (id < 1.5) {                           /* Experience: a ring that folds through itself like a ribbon */
      float t = (q.y - .003) / .994 * 2. * PI, R = 1.02, r = .4 + .1 * sin(a * 3. + T * .7); float tw = a * 1.5 + T * .35;
      vec2 c = vec2(cos(t) * r * 1.35, sin(t) * r * .62) * rot(tw); return vec3((R + c.x) * cos(a), (R + c.x) * sin(a), c.y + .24 * sin(a * 2. + T * .5));
    } else if (id < 2.5) {                           /* Intelligence: folds within folds, always thinking */
      vec3 p = s * 2.3 + vec3(0., T * .12, 0.); p += .55 * sin(p.yzx * 1.7 + T * .25); float f = sin(p.x * 1.5) * cos(p.y * 1.6) + sin(p.y * 1.4) * cos(p.z * 1.7) + sin(p.z * 1.5) * cos(p.x * 1.5);
      return s * (1.12 + .27 * tanh(f * 1.5));
    } else if (id < 3.5) {                           /* Knowledge: layers, stacked and slowly turning against each other */
      float y = s.y, l = y * 3.2; float st = tanh(3.4 * cos(l * PI)) * .5 + .5; float r = sqrt(max(0., 1. - y * y));
      vec3 p = vec3(s.x, 0., s.z) * (.66 + .6 * st * smoothstep(0., .35, r)); p.y = y * 1.2; p.xz *= rot(floor(l + .5) * .3 * sin(T * .4)); p.x *= 1. + .12 * sin(l * 1.3 + T * .4); return p * 1.08;
    } else if (id < 4.5) {                           /* Automation: a soft wheel with eight teeth, in constant motion */
      float t = (q.y - .003) / .994 * 2. * PI, g = tanh(2.2 * cos(a * 8. - T * .0)) * .5 + .5, R = .9, r = .34 + .13 * g; vec3 p = vec3((R + .1 * g + cos(t) * r) * cos(a), (R + .1 * g + cos(t) * r) * sin(a), sin(t) * .4);
      p.xy *= rot(T * .3); return p;
    }                                                /* Creative: a bloom that keeps opening */
    float pe = cos(a * 5. + sin(T * .3) * .5), o = .5 + .5 * sin(T * .45); float h = pow(sin(b), 2.4); float r = .55 + h * (.62 + .34 * pe);
    vec3 p = s * r; p.y += h * (.34 + .2 * o) * (pe * .6 + .35) - .18; p.xz *= rot(s.y * .7); p.yz *= rot(-.95); return p * 1.08;
  }
  vec3 at(vec2 q){ vec3 p = mix(shape(A, q), shape(B, q), M); float w = sin(M * PI);   /* half way it goes soft, like something in a cocoon */
    vec3 c = p / max(length(p), .001); p = mix(p, c * 1.02, w * .72);
    p += c * .045 * sin(T * 1.3 + p.y * 3. + p.x * 2.);
    p.xz *= rot(Spin + Tilt.x); p.yz *= rot(Tilt.y + .12 * sin(T * .4)); p *= vec3(1. - Squash * .16, 1. + Squash * .26, 1. - Squash * .16);
    float d = length(p.xy - Poke.xy); p.xy += normalize(p.xy - Poke.xy + 1e-4) * Poke.z * exp(-d * d * 3.2); return p; }
  void main(){
    float e = .0022; vec2 q = vec2(uv.x, clamp(uv.y, .003, .997)); vec3 p = at(q), n = cross(at(q + vec2(0., e)) - at(q - vec2(0., e)), at(q + vec2(e, 0.)) - at(q - vec2(e, 0.)));
    n /= max(length(n), 1e-7); vN = n; vP = p; float z = 5.2 - p.z; vec2 s = p.xy * Size * 5.2 / z;
    gl_Position = vec4(s.x / Asp + At.x, s.y + At.y, (z - 5.2) * .2, 1.); vH = p.z;
  }`;
  const FS = `#version 300 es
  precision highp float;
  in vec3 vN; in vec3 vP; in float vH; out vec4 o; uniform vec2 Res; uniform sampler2D Word, Ph0, Ph1; uniform float PM, T, Show; uniform vec3 C1, C2, C3;
  vec3 ph(vec2 u, float l){ u = 1. - abs(1. - mod(u, 2.)); return mix(textureLod(Ph0, u, l).rgb, textureLod(Ph1, u, l).rgb, PM); }
  void main(){
    vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N; if (N.z < 0.) N.z *= -.4; N = normalize(N);
    vec2 u = gl_FragCoord.xy / Res; u.y = 1. - u.y; float f = pow(1. - clamp(N.z, 0., 1.), 2.4); vec2 as = vec2(Res.y / Res.x, 1.);
    /* what is behind, bent by the surface; red, green and blue bend by slightly different amounts */
    vec2 d = vec2(-N.x, N.y) * as * (.035 + .17 * (1. - N.z)); vec4 r = texture(Word, u + d * .88), g = texture(Word, u + d), b = texture(Word, u + d * 1.12);
    vec3 back = mix(mix(C2, C1, smoothstep(.1, .9, u.x + .3 * N.y)), vec3(1.), .62); vec3 thru = back * (1. - vec3(r.a, g.a, b.a) * .95) + vec3(r.r, g.g, b.b) * .97;
    /* the photo, as light caught on the surface */
    vec3 R = reflect(vec3(0., 0., -1.), N); vec2 e = R.xy / (2. * sqrt(2. * (1. + R.z) + .02)) ; vec3 p1 = ph(.5 + e * .95 + vec2(T * .008, 0.), 2.6), p2 = ph(.5 + N.xy * .42 + vP.xy * .1, 1.6);
    p1 = pow(p1, vec3(.8)) * 1.25; p2 = pow(p2, vec3(.82)) * 1.2;
    vec3 film = .5 + .5 * cos(6.2831 * (vec3(0., .33, .67) + N.z * 1.1 + vP.y * .18 + T * .02));
    vec3 c = mix(thru, p2, .2 + .42 * smoothstep(.95, .3, N.z)); c = mix(c, p1, clamp(f * 1.15 + .1, 0., .9)); c += film * f * .34;
    /* a studio: one tall soft box on the left, a wide one above, a thin strip on the right */
    float s1 = smoothstep(.2, .05, abs(R.x + .62)) * smoothstep(.75, .3, abs(R.y - .1)), s2 = smoothstep(.16, .04, abs(R.y - .72)) * smoothstep(.7, .3, abs(R.x - .1)), s3 = smoothstep(.06, .015, abs(R.x - .84)) * smoothstep(.6, .2, abs(R.y));
    c += vec3(1.) * (s1 * .62 + s2 * .75 + s3 * .5);
    c *= 1. - .22 * smoothstep(.25, 0., N.z); c = mix(c, vec3(1.), .04);
    o = vec4(c, 1.) * Show;
  }`;
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(x)); return x; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.error(gl.getProgramInfoLog(pr)); return; }
  gl.useProgram(pr); const U = new Proxy({}, { get: (o, k) => o[k] || (o[k] = gl.getUniformLocation(pr, k)) });
  const NX = innerWidth < 900 ? 220 : 340, NY = NX * .62 | 0, V = new Float32Array((NX + 1) * (NY + 1) * 2), I = new Uint32Array(NX * NY * 6);
  for (let y = 0, k = 0; y <= NY; y++) for (let x = 0; x <= NX; x++) { V[k++] = x / NX; V[k++] = y / NY; }
  for (let y = 0, k = 0; y < NY; y++) for (let x = 0; x < NX; x++) { const a = y * (NX + 1) + x, b = a + 1, c = a + NX + 1, d = c + 1; I.set([a, c, b, b, c, d], k); k += 6; }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, V, gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, I, gl.STATIC_DRAW);
  const l = gl.getAttribLocation(pr, "uv"); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0); gl.enable(gl.DEPTH_TEST);

  root.classList.add("living"); (document.querySelector(".pin") || hero).appendChild(cv);

  /* ---------- colours and photos ---------- */
  const TINT = [["#a9c6ff", "#c9f0ee", "#e6dcff"], ["#ffc79f", "#ffb6cf", "#fff0c9"], ["#c2a8ff", "#ffb0dc", "#a8d8ff"], ["#9fe3d6", "#cfe9b8", "#ffe6b0"], ["#ffab9c", "#c3b6ff", "#ffd9c2"], ["#ffb7e4", "#ffd08f", "#b9d2ff"]];
  const PICK = [1, 0, 1, 1, 0, 1], hex = h => [1, 3, 5].map(k => parseInt(h.slice(k, k + 2), 16) / 255);
  const tex = (w, unit) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(w)); return t; };
  const photos = words.map((w, k) => {
    const t = tex([...hex(TINT[k][0]).map(v => v * 255 | 0), 255], 3), b = [...w.querySelectorAll(".t>b")][PICK[k]], u = (getComputedStyle(b).getPropertyValue("--ims").match(/url\(['"]?([^'")]+)/) || [])[1];
    const im = new Image(); im.crossOrigin = "anonymous"; im.onload = () => { const c = document.createElement("canvas"); c.width = c.height = 512; c.getContext("2d").drawImage(im, 0, 0, 512, 512);
      gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); wake(); };
    im.src = u.replace(/w=\d+/, "w=900"); return t;
  });

  /* ---------- the word behind, as the glass sees it ---------- */
  const wc = document.createElement("canvas"), wx = wc.getContext("2d"), wt = tex([0, 0, 0, 255], 0);
  [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(p => gl.texParameteri(gl.TEXTURE_2D, p, gl.LINEAR)); [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(p => gl.texParameteri(gl.TEXTURE_2D, p, gl.CLAMP_TO_EDGE));
  let W = 1, H = 1, until = 0;
  /* the projects passing behind (works.js moves them and says where the glass should be) */
  const works = [...document.querySelectorAll(".wk-i")].map(el => ({ name: el.querySelector(".wk-name>span"), shot: el.querySelector(".wk-shot"), img: el.querySelector("img"), on: false, op: 1 }));
  const place = { w: 0, x: 0, y: 0, s: .25 }, at = { x: 0, y: 0, s: 1, w: 0 };
  /* each word's letters, measured once: where every letter starts, as a share of the word's width */
  const cuts = new Map();
  const lay = t => { if (cuts.has(t)) return cuts.get(t); const n = t.firstChild, r = t.getBoundingClientRect(), g = document.createRange(), cs = getComputedStyle(t), out = []; if (!r.width) return null;
    [...n.textContent].forEach((c, i) => { g.setStart(n, i); g.setEnd(n, i + 1); const q = g.getBoundingClientRect(); out.push([c, (q.left - r.left) / r.width, (q.top - r.top) / r.width]); });
    const o = { out, em: parseFloat(cs.fontSize) / t.offsetWidth, fam: cs.fontFamily }; cuts.set(t, o); return o; };
  const type = (t, op) => { const L = lay(t), r = t.getBoundingClientRect(); if (!L || r.bottom < -50 || r.top > H + 50) return; wx.font = `600 ${L.em * r.width}px ${L.fam}`; wx.globalAlpha = op; wx.fillStyle = "#111"; const asc = wx.measureText("H").fontBoundingBoxAscent; L.out.forEach(([c, x, y]) => { if (c !== " ") wx.fillText(c, r.left + x * r.width, r.top + y * r.width + asc); }); };
  const drawWord = () => {
    const k = wc.width / W, base = cv.getBoundingClientRect(); wx.setTransform(1, 0, 0, 1, 0, 0); wx.globalAlpha = 1; wx.clearRect(0, 0, wc.width, wc.height); wx.setTransform(k, 0, 0, k, -base.left * k, -base.top * k); wx.textBaseline = "alphabetic";
    words.forEach(w => { const op = +getComputedStyle(w).opacity; if (op > .02) type(w.querySelector(".t"), op); });
    works.forEach(w => { if (!w.on) return; type(w.name, w.op); const r = w.shot.getBoundingClientRect(); if (w.img.complete && r.width) { wx.globalAlpha = 1; wx.save(); wx.beginPath(); wx.roundRect ? wx.roundRect(r.left, r.top, r.width, r.height, 18) : wx.rect(r.left, r.top, r.width, r.height); wx.clip(); wx.drawImage(w.img, r.left, r.top, r.width, r.height); wx.restore(); } });
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, wt); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, wc); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  };
  const size = () => {
    W = hero.clientWidth || innerWidth; H = hero.clientHeight || innerHeight; const d = Math.min(1.75, devicePixelRatio || 1); cv.width = W * d; cv.height = H * d; gl.viewport(0, 0, cv.width, cv.height); wc.width = Math.min(1600, W * d); wc.height = wc.width * H / W;
    /* every word as wide as the screen allows, so the form always has letters to bend */
    const room = W - (W > 900 ? 2 * (parseFloat(getComputedStyle(document.querySelector(".side-r")).right) || 60) + 100 : 44);
    words.forEach(w => { const t = w.querySelector(".t"); w.style.setProperty("--wide", Math.min(W > 900 ? 1.12 : 1.25, room / (t.offsetWidth || 1)).toFixed(3)); }); until = performance.now() + 1600; wake();
  };

  /* ---------- motion ---------- */
  let cur = window.MLHero ? MLHero.i : 2, from = cur, m = 1, t0 = 0, born = 0, spin = 0, vs = 0, sq = 0, sv = 0, tx = 0, ty = 0, px = 0, py = 0, pk = 0, pkT = 0, hold = false, lx = 0, raf = 0, last = 0, clock = 0;
  const io = p => p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2, vis = () => root.classList.contains("v-home") && !root.classList.contains("work-still") && !document.hidden;
  const tint = k => TINT[k].forEach((c, n) => root.style.setProperty("--c" + (n + 1), c));
  const become = k => { if (k === cur) return; from = cur; cur = k; t0 = performance.now(); m = 0; until = t0 + 1700; if (!still) { sv += .05; } tint(k); wake(); };
  document.addEventListener("ml:service", e => { if (!place.w) become(e.detail); }); tint(cur);
  const frame = now => {
    raf = 0; if (!vis()) return; const dt = Math.min(40, now - (last || now)) / 16.67; last = now; clock += dt / 60;
    if (m < 1) m = still ? 1 : Math.min(1, (now - t0) / 1500); if (now < until) drawWord();
    tx += (px - tx) * .06 * dt; ty += (py - ty) * .06 * dt; vs -= (spin - Math.round(spin / 6.2832) * 6.2832) * .0012 * dt; spin += vs * dt;   /* a spin always settles facing you */ vs *= Math.pow(.95, dt); sv += (-sq * .03 - sv * .09) * dt; sq += sv * dt; pk += (pkT - pk) * .08 * dt; pkT *= Math.pow(.93, dt);
    const b = born ? Math.min(1, (now - born) / 1900) : 0, g = still ? (born ? 1 : 0) : 1 - Math.pow(1 - b, 4), wide = W > 900, S = (wide ? Math.min(.43, .43 * W / H * .64) : .4 * W / H) * (.55 + .45 * g), E = io(m), word = document.querySelector(".word").getBoundingClientRect(), hy = (word.top + word.height / 2 - hero.getBoundingClientRect().top) / H;
    /* where it is: in front of the word, or beside the project passing by; it always drifts there, never jumps */
    const ease = 1 - Math.pow(still ? 0 : .925, dt); at.w += (place.w - at.w) * ease; at.x += (place.x - at.x) * ease; at.y += (place.y - at.y) * ease; at.s += (place.s - at.s) * ease;
    const follow = at.w * (wide ? .16 : 0), X = at.x * at.w + tx * (.05 + follow), Y0 = 1 - 2 * hy + (wide ? 0 : .34 * W / H), Y = Y0 + (at.y - Y0) * at.w - ty * (.04 + follow), S2 = S + (at.s * (.55 + .45 * g) - S) * at.w;
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform1f(U.T, still ? 2 : clock); gl.uniform1f(U.M, E); gl.uniform1f(U.A, from); gl.uniform1f(U.B, cur); gl.uniform1f(U.Asp, W / H); gl.uniform1f(U.Size, S2); gl.uniform1f(U.Spin, spin + .5 * Math.sin(clock * .5) + (1 - g) * -2.4 + (E % 1) * 6.2832); gl.uniform1f(U.Squash, Math.max(-1, Math.min(1, sq)));
    gl.uniform2f(U.Tilt, tx * .55, ty * .4); gl.uniform2f(U.At, X, Y + (still ? 0 : .018 * Math.sin(clock * .9)) - (1 - g) * .5); gl.uniform4f(U.Poke, (tx - X) * W / H / (S2 || 1), (-ty - Y) / (S2 || 1), pk * .3, 0);
    gl.uniform2f(U.Res, cv.width, cv.height); gl.uniform1f(U.PM, E); gl.uniform1f(U.Show, g > 0 ? Math.min(1, b * 4 || g) : 0);
    const c = TINT[cur].map(hex), a = TINT[from].map(hex), mx = n => c[n].map((v, i) => a[n][i] + (v - a[n][i]) * E); gl.uniform3fv(U.C1, mx(0)); gl.uniform3fv(U.C2, mx(1)); gl.uniform3fv(U.C3, mx(2));
    gl.uniform1i(U.Word, 0); gl.uniform1i(U.Ph0, 1); gl.uniform1i(U.Ph1, 2); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, photos[from]); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, photos[cur]);
    gl.drawElements(gl.TRIANGLES, I.length, gl.UNSIGNED_INT, 0);
    if (!still || now < until || m < 1) raf = requestAnimationFrame(frame);
  };
  const wake = () => { if (!raf) { last = 0; raf = requestAnimationFrame(frame); } };
  const start = () => { if (born) return; born = performance.now() + 250; until = born + 2600; setTimeout(size, 200); wake(); };
  if (window.MLReady) start(); else document.addEventListener("ml:ready", start, { once: true });
  addEventListener("resize", size); (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { cuts.clear(); size(); }); size();
  ["ml:view", "visibilitychange"].forEach(v => document.addEventListener(v, () => setTimeout(() => { until = performance.now() + 900; wake(); }, 30)));
  new MutationObserver(() => { if (vis()) { until = performance.now() + 1500; wake(); } }).observe(root, { attributes: true, attributeFilter: ["class"] });
  /* the pointer: it leans toward you, gives a little where you pass, and can be spun */
  addEventListener("pointermove", e => { if (!vis()) return; const nx = e.clientX / W * 2 - 1, ny = e.clientY / H * 2 - 1; pkT = Math.min(1, pkT + Math.hypot(nx - px, ny - py) * 1.6); px = nx; py = ny; if (hold) { vs += (e.clientX - lx) * .0011; lx = e.clientX; } wake(); }, { passive: true });
  (document.querySelector(".pin") || hero).addEventListener("pointerdown", e => { if (e.target.closest("button,a")) return; hold = true; lx = e.clientX; sv += .03; }); ["pointerup", "pointercancel", "blur"].forEach(v => addEventListener(v, () => { hold = false; }));
  window.MLLiving = { works, place, become, redraw(ms = 120) { until = Math.max(until, performance.now() + ms); wake(); } };
})();
