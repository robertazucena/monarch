/* Monarch — the living form. One mesh, a shape per service: the vertex shader computes both the shape it is leaving
   and the one it is becoming and blends them, so it always transforms and never swaps.
   The material is clear glass, drawn in three passes: (1) the words standing behind it are laid out in a
   texture from ready-made sprites, so nothing is redrawn or uploaded while things move; (2) the far side of the form, its
   normals and depth; (3) the near side: each ray bends going in, crosses the glass, bends again going out, for six
   wavelengths, so the colour fringes come from the glass itself. Plain WebGL2, no library, no images. Without WebGL2 the
   normal hero stays. */
(() => {
  "use strict";
  const root = document.documentElement, hero = document.querySelector(".hero"); if (!hero) return;
  const words = [...document.querySelectorAll(".reel>span")], still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const cv = document.createElement("canvas"); cv.className = "lv"; cv.setAttribute("aria-hidden", "true");
  const gl = cv.getContext("webgl2", { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: "high-performance" }); if (!gl) return;

  const VS = `#version 300 es
  precision highp float;
  in vec2 uv; uniform float Gap; uniform float T, M, A, B, Asp, Size, Spin, Squash; uniform vec2 Tilt, At; uniform vec4 Poke;
  centroid out vec3 vN; out vec3 vP; out float vH; out float vQ; out float vCut;
  const float PI = 3.14159265;
  mat2 rot(float a){ float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
  float pw(float x, float k){ return sign(x) * pow(abs(x) + 1e-5, k); }
  float cross2(vec2 a, vec2 b){ return a.x * b.y - a.y * b.x; }
  /* how far it is from c to the outline a-b-c-d, looking in direction d (the cursor's silhouette) */
  float edge(vec2 d, vec2 a, vec2 b){ vec2 e = b - a; float k = cross2(d, e), t = cross2(a, e) / k, u = cross2(a, d) / k; return (t > 0. && u >= -.001 && u <= 1.001) ? t : 9.; }
  float pointer(float a){ vec2 d = vec2(cos(a), sin(a)); const vec2 P0 = vec2(-.92, .98), P1 = vec2(-.3, -1.16), P2 = vec2(.14, -.14), P3 = vec2(1.16, .3); return min(min(edge(d, P0, P1), edge(d, P1, P2)), min(edge(d, P2, P3), edge(d, P3, P0))); }
  /* some forms are two bodies: the grid is cut in half (h) and each half closes on itself (v runs 0 to 1 along it) */
  vec3 shape(float id, vec2 q){
    float a = q.x * 2. * PI, b = q.y * PI; vec3 s = vec3(sin(b) * cos(a), cos(b), sin(b) * sin(a));
    float h = step(.5, q.y), v = clamp((fract(min(q.y, .99999) * 2.) - 2. * Gap) / (1. - 4. * Gap), 0., 1.), vp = mix(.004, .996, v) * PI;
    if (id < .5) {                                   /* Strategy: a compass. A faceted needle star inside a ring, always finding its bearing */
      if (h > .5) { float t = v * 2. * PI, r = 1.2 + .13 * cos(t); return vec3(r * cos(a), r * sin(a), .15 * sin(t)); }
      float e = .56, r = pow(pow(abs(cos(a)) + 1e-4, e) + pow(abs(sin(a)) + 1e-4, e), -1. / e), t = sin(vp); vec3 p = vec3(cos(a) * r * t * .74, sin(a) * r * t * 1.04, .34 * pw(cos(vp), 1.25));
      p.xy *= rot(-.5 + .22 * sin(T * .7) + .08 * sin(T * 1.9)); return p;
    } else if (id < 1.5) {                           /* Experience: the cursor, cut in thick glass */
      float r = pointer(a), t = pow(sin(clamp(b, .012, PI - .012)), .42); return vec3(cos(a) * r * t, sin(a) * r * t, .3 * pw(cos(b), .55) + .05 * sin(T * .9)) * 1.04;
    } else if (id < 2.5) {                           /* Intelligence: an orbit. A glass core, and a moon running round its tilted ring */
      if (h > .5) { float t = v * 2. * PI, d = atan(sin(a - T * .55), cos(a - T * .55)), m = exp(-d * d / .07), w = .065 + .2 * m, r = 1.2 + w * cos(t);
        vec3 p = vec3(r * cos(a), r * sin(a), w * sin(t)); p.yz *= rot(1.12); p.xy *= rot(-.38); return p; }
      vec3 p = .64 * vec3(sin(vp) * cos(a), cos(vp), sin(vp) * sin(a)); p.xy *= rot(-.38); return p;
    } else if (id < 3.5) {                           /* Knowledge: an open book, its pages breathing */
      /* each page block: even steps along the page and round its edges, so the curve and the lines of text stay smooth */
      float u = fract(.46 - q.x), x, z, top = 0.;
      if (u < .42) { x = u / .42; z = 1.; top = 1.; } else if (u < .5) { float t = (u - .42) / .08 * PI; x = 1. + .03 * sin(t); z = cos(t); }
      else if (u < .92) { x = 1. - (u - .5) / .42; z = -1.; } else { float t = (u - .92) / .08 * PI; x = -.015 * sin(t); z = -cos(t); }
      float f = min(min(v, 1. - v) / .12, 1.), sb = pow(sin(f * PI * .5) + 1e-4, .4), y = (f < 1. ? 1.04 - .06 * (1. - cos(f * PI * .5)) : mix(.98, 0., (min(v, 1. - v) - .12) / .38)) * (v < .5 ? 1. : -1.);
      x = mix(.5, x, sb); z *= sb; float k = clamp(x, 0., 1.);
      float lift = .5 * sin(PI * pow(k + 1e-4, .62)) * (1. - .3 * k) + .16 * k + .035 * sin(T * .9 + k * 2. + h * 1.6) * k;
      float text = top * smoothstep(.13, .17, k) * smoothstep(.9, .86, k) * smoothstep(.8, .76, abs(y)) * smoothstep(-.1, .5, cos(y * 25.));
      vec3 p = vec3(.012 + 1.3 * x, y, z * mix(.035, .085, smoothstep(0., .3, k)) + lift - .3 - .022 * text); if (h > .5) p.x = -p.x;
      return vec3(p.x, p.y * .74 + p.z * .67, p.z * .74 - p.y * .67) * 1.02;      /* lying open, seen from the reader's seat */
    } else if (id < 4.5) {                           /* Automation: a gear, always turning */
      float t = q.y * 2. * PI, g = tanh(4.2 * (cos(a * 8.) + .12)) * .5 + .5, o = .5 + .5 * pw(cos(t), .5), R = mix(.5, .98 + .27 * g, o); vec3 p = vec3(R * cos(a), R * sin(a), .31 * pw(sin(t), .55)); p.xy *= rot(T * .3); return p;
    } else if (id > 5.5) {                           /* Monarch: the Wings. Each half is a strip between the mark's outer and inner edge, rounded into glass */
      float k = mix(v, 1. - v, h), g = min(k, .99999) * 3.; vec2 O, I;
      if (g < 1.) { O = mix(vec2(28., 212.), vec2(28., 46.), g); I = mix(vec2(64., 212.), vec2(64., 138.), g); }
      else if (g < 2.) { O = mix(vec2(28., 46.), vec2(120., 138.), g - 1.); I = mix(vec2(64., 138.), vec2(86., 160.), g - 1.); }
      else { O = mix(vec2(120., 138.), vec2(120., 212.), g - 2.); I = mix(vec2(86., 160.), vec2(86., 212.), g - 2.); }
      float c = cos(a), z = sin(a), cap = sqrt(clamp(min(k, 1. - k) / .05, 0., 1.)); vec2 w = mix(O, I, .5 + .5 * pw(c, .62) * cap);
      vec3 p = vec3((w.x - 128.) / 72., (129. - w.y) / 72., pw(z, .7) * .27 * cap); if (h > .5) p.x = -p.x; return p;
    }                                                /* Creative: a light bulb, globe, neck and screw */
    float k = q.y, r, y;
    if (k < .64) { float f = k / .64 * 2.5; r = .84 * sin(f); y = .42 + .84 * cos(f); }
    else if (k < .74) { float f = (k - .64) / .1; r = mix(.503, .37, f * (2. - f)); y = mix(-.253, -.56, f); }
    else if (k < .95) { float f = (k - .74) / .21; r = .37 + .05 * sin(f * 18.85) * smoothstep(0., .08, f) - .04 * f; y = mix(-.56, -1.1, f); }
    else { float f = (k - .95) / .05; r = .33 * sqrt(max(0., 1. - f * f)); y = -1.1 - .13 * f; }
    vec3 p = vec3(r * cos(a), y + .02, r * sin(a)) * 1.06; p.xy *= rot(.26 + .05 * sin(T * .8)); return p;
  }
  float two(float id){ return id < .5 || (id > 1.5 && id < 3.5) || id > 5.5 ? 1. : 0.; }
  vec3 at(vec2 q){ vec3 p = M > .999 ? shape(B, q) : mix(shape(A, q), shape(B, q), M); float w = M > .999 ? 0. : sin(M * PI);   /* half way it goes soft, like something in a cocoon */
    vec3 c = p / max(length(p), .001); p = mix(p, c * 1.02, w * .72);
    p += c * .045 * .18 * sin(T * 1.3 + p.y * 3. + p.x * 2.);          /* only a breath: the forms have to read */
    p.xz *= rot(Spin + Tilt.x); p.yz *= rot(Tilt.y + .12 * sin(T * .4)); p *= vec3(1. - Squash * .16, 1. + Squash * .26, 1. - Squash * .16);
    float d = length(p.xy - Poke.xy); p.xy += normalize(p.xy - Poke.xy + 1e-4) * Poke.z * exp(-d * d * 3.2); return p; }
  void main(){
    float e = .0022; vec2 q = vec2(uv.x, clamp(uv.y, .003, .997)); vec3 p = at(q), n = cross(at(q + vec2(0., e)) - p, at(q + vec2(e, 0.)) - p);
    n /= max(length(n), 1e-7); vN = n; vP = p; float z = 5.2 - p.z; vec2 s = p.xy * Size * 5.2 / z;
    gl_Position = vec4(s.x / Asp + At.x, s.y + At.y, (z - 5.2) * .2, 1.); vH = p.z;
    vQ = uv.y; vCut = mix(two(A), two(B), M);                       /* forms made of two bodies: nothing is drawn between them */
  }`;
  /* droplets: each starts on a letter and drifts; the ones near the glass are drawn in and absorbed. They are laid out in the
     same picture as the word, so they carry its colours and bend inside the glass like everything else */
  const VD = `#version 300 es
  precision highp float; layout(location = 0) in vec4 a; uniform vec4 R; uniform vec3 Gl; uniform float T, Asp, Op, Px; out float vA;
  void main(){ vec2 p = R.xy + a.xy * R.zw, v = (Gl.xy - p) * vec2(Asp, 1.); float d = length(v) / Gl.z, near = smoothstep(2.7, 1.05, d), t = fract(T * (.06 + .09 * a.z) + a.w), e = t * t * (3. - 2. * t), an = a.z * 40.;
    vec2 to = Gl.xy + vec2(cos(an), sin(an)) * Gl.z * .6 * a.w / vec2(Asp, 1.), q = mix(p, to, e * near * .95);
    q += vec2(sin(T * .7 + an + t * 4.), cos(T * .6 + an * 1.7 + t * 3.) - .5) * (.012 + .03 * near) * sin(3.1416 * t) / vec2(Asp, 1.);
    vA = Op * pow(sin(3.1416 * t), .55) * mix(.5, 1., near); gl_PointSize = Px * mix(1.6, 6.2, a.w * a.w * a.w) * mix(.75, 1., near) + 1.; gl_Position = vec4(q * 2. - 1., 0., 1.); }`;
  const FD = `#version 300 es
  precision highp float; in float vA; out vec4 o; void main(){ float a = smoothstep(.5, .36, length(gl_PointCoord - .5)) * vA; o = vec4(a, 0., a, a); }`;
  const INKS = `/* the colour inside the service word: the same moving mesh the page paints into the letters (living.css .t) */
  vec3 mesh(vec2 u){ vec2 q = (u - Box.xy) / Box.zw; vec3 c = K[0]; vec2 r = vec2(.5, 1.05);
    c = mix(c, K[1], clamp(1. - length((q - Pt[0].xy) / r), 0., 1.)); c = mix(c, K[2], clamp(1. - length((q - Pt[0].zw) / r), 0., 1.));
    c = mix(c, K[3], clamp(1. - length((q - Pt[1].xy) / r), 0., 1.)); c = mix(c, K[4], clamp(1. - length((q - Pt[1].zw) / r), 0., 1.));
    float b = q.x + q.y * .1 - Band; vec3 sp = .5 + .5 * cos(6.2831 * (b * 4. + vec3(.0, .33, .67))); return mix(c, sp, .5 * smoothstep(.13, 0., abs(b))); }
  /* service words are laid out in pure magenta, so the glass knows which letters carry the mesh */
  vec4 behind(vec2 u){ vec4 w = texture(Word, u); float k = smoothstep(.8, .98, (min(w.r, w.b) - w.g) / max(w.a, .004)) * step(.01, w.a); return k > 0. ? vec4(mix(w.rgb, mesh(u) * w.a, k), w.a) : w; }`;
  /* the service word itself, drawn from the same layout the glass looks through, so the letters and their refraction always agree */
  const FW = `#version 300 es
  precision highp float; in vec2 q; uniform vec4 R; uniform sampler2D Word; uniform vec3 K[5]; uniform vec4 Box, Pt[2]; uniform float Band; out vec4 o;
  ${INKS}
  void main(){ vec2 u = vec2(gl_FragCoord.xy) / vec2(textureSize(Word, 0)); u.y = 1. - u.y; o = behind(u); }`;
  /* pass 2: the far side. Normal (pointing out of the glass, away from you) and depth */
  const FB = `#version 300 es
  precision highp float;
  centroid in vec3 vN; in vec3 vP; in float vH; in float vQ; in float vCut; uniform float Gap; out vec4 o;
  void main(){ if (vCut > .8 && abs(vQ - .5) < Gap * 1.02) discard; vec3 N = normalize(vN); if (N.z > 0.) N = -N; o = vec4(N * .5 + .5, (vH + 2.2) / 4.4); }`;
  const FS = `#version 300 es
  precision highp float;
  centroid in vec3 vN; in vec3 vP; in float vH; in float vQ; in float vCut; uniform float Gap; out vec4 o; uniform vec2 Res; uniform sampler2D Word, Back; uniform float T, Show, Size, Asp; uniform vec3 C1, C2, C3, K[5]; uniform vec4 Box, Pt[2]; uniform float Band, Waves;
  ${INKS}
  float box(vec2 p, vec2 c, vec2 h, float s){ vec2 d = abs(p - c) - h; return smoothstep(s, -s, max(d.x, d.y)); }
  /* the studio around the glass: a pale room, two black flags that draw the dark edges, soft boxes, and lights in the service's colours */
  vec3 studio(vec3 d){
    vec3 c = mix(mix(K[0], vec3(.16, .17, .26), .45), mix(C3, vec3(1.), .55), smoothstep(-.75, .5, d.y + .25 * d.x));
    c = mix(c, mix(K[0] * .16, vec3(.03, .035, .07), .5), .8 * smoothstep(.2, .05, abs(abs(d.x + d.y * .18) - .66)));
    c += K[1] * 1.25 * smoothstep(.42, 0., length((d.xy - vec2(-.58, -.46)) * vec2(1., 1.5))) + K[4] * 1.1 * smoothstep(.4, 0., length((d.xy - vec2(.62, -.2)) * vec2(1.5, .9))) + K[2] * .8 * smoothstep(.4, 0., length(d.xy - vec2(.2, .78)));
    c += 5.5 * box(d.xy, vec2(-.44, .42), vec2(.1, .26), .035) + 3.8 * box(d.xy, vec2(.3, .74), vec2(.3, .045), .03) + 3. * box(d.xy, vec2(.8, .06), vec2(.018, .34), .016);
    return c; }
  void main(){
    if (vCut > .8 && abs(vQ - .5) < Gap * 1.02) discard;
    vec3 N = normalize(vN); if (N.z < 0.) N = -N; N = normalize(N + vec3(0., 0., .06)); vec3 V = vec3(0., 0., -1.);
    vec2 g = gl_FragCoord.xy / Res, u = vec2(g.x, 1. - g.y), sc = vec2(Size / (2. * Asp), Size * .5); vec4 B0 = texture(Back, g - N.xy * sc * .05 * (1. - N.z)); float th = B0.a < .01 ? .05 : clamp(vH - (B0.a * 4.4 - 2.2), .02, 2.6);
    float grain = fract(52.9829 * fract(dot(gl_FragCoord.xy, vec2(.06711, .00584))));   /* shifts the wavelengths a little per pixel, so the fringes are smooth, not striped */
    vec3 room = mix(mix(C2, C1, clamp(u.x * .8 + (1. - u.y) * .35, 0., 1.)), vec3(.97), .7), sum = vec3(0.), wsum = vec3(0.);
    for (int i = 0; i < int(Waves); i++) {
      float w = (float(i) + grain) / Waves, n = mix(1.31, 1.45, w); vec3 T1 = refract(V, N, 1. / n); float L = th / max(.35, -T1.z) * .8; vec2 o1 = T1.xy * L;
      vec4 B = texture(Back, g + o1 * sc); vec3 Nb = B.a > .2 ? normalize(B.rgb * 2. - 1.) : normalize(vec3(T1.xy * 2.2, -.35));
      vec3 T2 = refract(T1, -Nb, n); float tir = step(dot(T2, T2), .01); if (tir > .5) T2 = reflect(T1, -Nb);
      vec2 o2 = (o1 + T2.xy / max(.3, -T2.z) * .62) * sc; vec4 p = behind(u + vec2(o2.x, -o2.y)); vec3 page = room * (1. - p.a) + p.rgb;
      vec3 c = mix(page, min(studio(T2), vec3(1.7)), max(tir, smoothstep(.42, .82, length(T2.xy))));
      vec3 W = max(vec3(0.), 1. - abs(vec3(w * 3. - .5, w * 3. - 1.5, w * 3. - 2.5)) * .72); sum += c * W; wsum += W;
    }
    vec3 c = sum / wsum; c *= exp(-th * (1. - mix(C1, vec3(1.), .25)) * .24);
    float F = .045 + .955 * pow(1. - N.z, 4.6); vec3 R = reflect(V, N), film = .5 + .5 * cos(6.2831 * (vec3(0., .33, .67) + N.z * 1.3 + vP.y * .2 + T * .02));
    c = c * (1. - F) + studio(R) * F * mix(vec3(1.), film * 1.5, .35);
    c = min(c, vec3(1.)) ; o = vec4(c, 1.) * Show;
  }`;
  /* pass 1: one sprite (a drawn word) placed where the page has it */
  const VQ = `#version 300 es
  precision highp float; uniform vec4 R; out vec2 q; void main(){ q = vec2(gl_VertexID & 1, gl_VertexID >> 1); gl_Position = vec4((R.xy + q * R.zw) * 2. - 1., 0., 1.); }`;
  const FQ = `#version 300 es
  precision highp float; in vec2 q; uniform sampler2D Sp; uniform vec4 Ink; uniform vec3 Gl; uniform vec2 Wh; uniform float Px; out vec4 o;
  float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  void main(){ float a = texture(Sp, q).a; vec2 u = gl_FragCoord.xy / Wh; float d = length((u - Gl.xy) * vec2(Wh.x / Wh.y, 1.)) / Gl.z;
    /* just outside the glass the letters come apart into fine grains of every size, scattered, sparser the closer they get;
       behind the glass they are whole again, so it stays clear */
    float c = smoothstep(1.5, 1.04, d) * smoothstep(.8, .96, d); if (c > 0. && a > 0.) { vec2 g = gl_FragCoord.xy / (4.2 * Px), id = floor(g); float g1 = 0.;
      for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 n = id + vec2(x, y); float r = h21(n), s = h21(n + 31.7); vec2 at = n + .5 + (vec2(h21(n + 7.1), h21(n + 13.3)) - .5) * 1.3; g1 = max(g1, step(c * .8, r + .1) * smoothstep(0., -.16, length(g - at) - mix(.28, .78, s * s) * (1.15 - .5 * c))); }
      a *= mix(1., g1, smoothstep(0., .3, c)); }
    o = Ink * a; }`;
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(x)); return x; };
  const program = (v, f) => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, v)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); gl.bindAttribLocation(p, 0, "uv"); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.error(gl.getProgramInfoLog(p)); return null; }
    return { p, u: new Proxy({}, { get: (o, k) => k in o ? o[k] : (o[k] = gl.getUniformLocation(p, k)) }) }; };
  const glass = program(VS, FS), far = program(VS, FB), quad = program(VQ, FQ), ink = program(VQ, FW), drops = program(VD, FD); if (!glass || !far || !quad || !ink || !drops) return;
  /* the form as a grid; the far side, only ever seen through the glass, makes do with a quarter of the points */
  const none = gl.createVertexArray(), grid = NX => { const NY = NX * .62 | 0, V = new Float32Array((NX + 1) * (NY + 1) * 2), I = new Uint32Array(NX * NY * 6), vao = gl.createVertexArray();
    for (let y = 0, k = 0; y <= NY; y++) for (let x = 0; x <= NX; x++) { V[k++] = x / NX; V[k++] = y / NY; }
    for (let y = 0, k = 0; y < NY; y++) for (let x = 0; x < NX; x++) { const a = y * (NX + 1) + x, b = a + 1, c = a + NX + 1, d = c + 1; I.set([a, c, b, b, c, d], k); k += 6; }
    gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, V, gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, I, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); return { vao, n: I.length, gap: 1 / NY }; };
  const near = grid(innerWidth < 900 ? 180 : 250), rear = grid(innerWidth < 900 ? 96 : 130); gl.enable(gl.DEPTH_TEST);
  cv.addEventListener("webglcontextlost", () => root.classList.remove("living"));

  root.classList.add("living"); hero.appendChild(cv);

  /* ---------- colours and photos ---------- */
  const TINT = window.MLTint;                                /* the lights behind each service live in preload.js: the work view uses them too */
  /* the words: a deep base and four lights taken from what each glass form shows, kept dark enough to read on the pale page */
  const MESH = window.MLMesh;                                /* the colours live in preload.js: the Wings fill with them first */
  const hex = h => [1, 3, 5].map(k => parseInt(h.slice(k, k + 2), 16) / 255);

  /* ---------- what stands behind, as the glass sees it ---------- */
  const texture = (lin = gl.LINEAR) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, lin); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; };
  const fine = gl.getExtension("EXT_color_buffer_float") || gl.getExtension("EXT_color_buffer_half_float");   /* smoother depth where the device has it */
  gl.activeTexture(gl.TEXTURE0); const wordT = texture(), backT = texture(), wordF = gl.createFramebuffer(), backF = gl.createFramebuffer(), depthB = gl.createRenderbuffer(); let ww = 1, wh = 1, bw = 1, bh = 1;
  const targets = () => {
    ww = cv.width; wh = Math.round(ww * cv.height / cv.width); bw = Math.round(cv.width * .5); bh = Math.round(cv.height * .5); gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, wordT); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, ww, wh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.bindFramebuffer(gl.FRAMEBUFFER, wordF); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, wordT, 0);
    const back = half => { gl.bindTexture(gl.TEXTURE_2D, backT); half ? gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, bw, bh, 0, gl.RGBA, gl.HALF_FLOAT, null) : gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, bw, bh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, backF); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, backT, 0); gl.bindRenderbuffer(gl.RENDERBUFFER, depthB); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, bw, bh); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depthB);
      return gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE; };
    if (!fine || !back(true)) back(false); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  };
  let W = 1, H = 1, until = 0;
  /* each word's letters, measured once: where every letter starts, as a share of the word's width */
  const cuts = new Map();
  const lay = t => { if (cuts.has(t)) return cuts.get(t); const n = t.firstChild, r = t.getBoundingClientRect(), g = document.createRange(), cs = getComputedStyle(t), out = []; if (!r.width) return null;
    [...n.textContent].forEach((c, i) => { g.setStart(n, i); g.setEnd(n, i + 1); const q = g.getBoundingClientRect(); out.push([c, (q.left - r.left) / r.width, (q.top - r.top) / r.width]); });
    const o = { out, em: parseFloat(cs.fontSize) / t.offsetWidth, fam: cs.fontFamily }; cuts.set(t, o); return o; };
  /* a word is drawn once into its own small texture (with a margin for tails and overhangs), then only placed */
  let drawnW = 0, drawnH = 0; const sprites = new Map(), PAD = .2;
  const sprite = t => { if (sprites.has(t)) return sprites.get(t); const L = lay(t), r = t.getBoundingClientRect(); if (!L) return null; const em = L.em * r.width, pad = em * PAD, k = Math.min(2, devicePixelRatio || 1, 1800 / r.width), c = document.createElement("canvas"), x = c.getContext("2d");
    c.width = (r.width + pad * 2) * k; c.height = (r.height + pad * 2) * k; x.scale(k, k); x.font = `600 ${em}px ${L.fam}`; x.textBaseline = "alphabetic"; x.fillStyle = "#fff"; const asc = x.measureText("H").fontBoundingBoxAscent;
    L.out.forEach(([ch, a, b]) => { if (ch !== " ") x.fillText(ch, pad + a * r.width, pad + b * r.width + asc); });
    gl.activeTexture(gl.TEXTURE0); const o = { t: texture(), pad: pad / r.width }; gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); 
    /* where the droplets start: random points on the letters */
    const n = innerWidth < 900 ? 420 : 1100, sw = 360, shh = Math.max(1, Math.round(sw * c.height / c.width)), m = document.createElement("canvas"), y = m.getContext("2d", { willReadFrequently: true }); m.width = sw; m.height = shh; y.drawImage(c, 0, 0, sw, shh);
    const px = y.getImageData(0, 0, sw, shh).data, A = new Float32Array(n * 4); let got = 0; for (let k = 0; k < n * 40 && got < n; k++) { const a = Math.random() * sw | 0, b = Math.random() * shh | 0; if (px[(b * sw + a) * 4 + 3] > 120) { A.set([(a + .5) / sw, (b + .5) / shh, Math.random(), Math.random()], got++ * 4); } }
    o.v = gl.createVertexArray(); o.b = gl.createBuffer(); o.n = got; gl.bindVertexArray(o.v); gl.bindBuffer(gl.ARRAY_BUFFER, o.b); gl.bufferData(gl.ARRAY_BUFFER, A, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0); gl.bindVertexArray(none);
    sprites.set(t, o); return o; };
  const put = (tx, x, y, w, h, ink) => { gl.bindTexture(gl.TEXTURE_2D, tx); gl.uniform4f(quad.u.R, x / W, y / H, w / W, h / H); gl.uniform4fv(quad.u.Ink, ink); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
  const wordBox = document.querySelector(".word"), descBox = document.querySelector(".desc"), touchy = matchMedia("(hover: none)").matches; let wy = 0, felt = -1e4; let ox = 0, oy = 0; const core = [.5, .5, .001];   /* where the glass is and how big, for the letters and droplets around it */
  const type = (t, op, r3) => { const r = t.getBoundingClientRect(); if (r.bottom < -50 || r.top > H + 50) return; const s = sprite(t); if (!s) return; gl.bindVertexArray(none); gl.useProgram(quad.p); const p = s.pad * r.width; put(s.t, r.left - ox - p, r.top - oy - p, r.width + p * 2, r.height + p * 2, [r3[0] * op, r3[1] * op, r3[2] * op, op]);
    if (still) return; const D = drops.u; gl.useProgram(drops.p); gl.bindVertexArray(s.v); gl.uniform4f(D.R, (r.left - ox - p) / W, (r.top - oy - p) / H, (r.width + p * 2) / W, (r.height + p * 2) / H); gl.uniform3fv(D.Gl, core); gl.uniform1f(D.T, clock); gl.uniform1f(D.Asp, W / H); gl.uniform1f(D.Op, op); gl.uniform1f(D.Px, ww / W); gl.drawArrays(gl.POINTS, 0, s.n); gl.bindVertexArray(none); };
  const MARK = [1, 0, 1];
  const drawWord = () => {
    const base = cv.getBoundingClientRect(); ox = base.left; oy = base.top; gl.bindVertexArray(none); gl.useProgram(quad.p); gl.bindFramebuffer(gl.FRAMEBUFFER, wordF); gl.viewport(0, 0, ww, wh); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.activeTexture(gl.TEXTURE0); gl.uniform1i(quad.u.Sp, 0); gl.uniform3fv(quad.u.Gl, core); gl.uniform2f(quad.u.Wh, ww, wh); gl.uniform1f(quad.u.Px, ww / W);
    const all = +getComputedStyle(wordBox).opacity; words.forEach(w => { const op = all * +getComputedStyle(w).opacity; if (op > .02) type(w.querySelector(".t"), op, MARK); });
    gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  };
  /* everything is sent to the graphics card in quiet moments, one piece at a time, so nothing has to load mid-scroll */
  const quiet = window.requestIdleCallback ? f => requestIdleCallback(f, { timeout: 900 }) : f => setTimeout(f, 60);
  const warm = () => { const jobs = words.map(w => w.querySelector(".t")).map(t => () => { sprite(t); });
    const next = () => { const j = jobs.shift(); if (j) quiet(() => { j(); next(); }); }; next(); };
  const size = () => {
    W = hero.clientWidth || innerWidth; H = hero.clientHeight || innerHeight; const d = Math.min(W > 900 ? 1.5 : 2, devicePixelRatio || 1) * scale; cv.width = W * d; cv.height = H * d; if (W !== drawnW || H !== drawnH) { sprites.forEach(x => { gl.deleteTexture(x.t); gl.deleteVertexArray(x.v); gl.deleteBuffer(x.b); }); sprites.clear(); drawnW = W; drawnH = H; }   /* the letters are redrawn only when the window really changes */ targets();
    /* every word as wide as the screen allows, so the form always has letters to bend */
    const room = W - (W > 900 ? 2 * (parseFloat(getComputedStyle(document.querySelector(".side-r")).right) || 60) + 100 : 44);
    /* only while the home view is showing: hidden (another view open) the words measure 0 wide, and the scale would come out
       absurd (a resize on Systems once left "Knowledge" 30x too big); ml:view below measures again on the way back */
    if (root.classList.contains("v-home") && wordBox.offsetWidth) words.forEach(w => { const t = w.querySelector(".t"); w.style.setProperty("--wide", Math.min(W > 900 ? 1.12 : 1.25, room / (t.offsetWidth - parseFloat(getComputedStyle(t).paddingLeft) * 2 || 1)).toFixed(3)); }); until = performance.now() + 1600; wake();
  };

  /* ---------- motion ---------- */
  let cur = window.MLHero ? MLHero.i : 2, from = cur, m = 1, born = 0, spin = 0, vs = 0, sq = 0, sv = 0, tx = 0, ty = 0, px = 0, py = 0, pk = 0, pkT = 0, hold = false, lx = 0, raf = 0, last = 0, clock = 0;
  const io = p => p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2, vis = () => root.classList.contains("v-home") && !root.classList.contains("work-still") && !document.hidden;
  /* the mesh: four lights wandering through the letters and one prism band crossing them; the page and the glass get the same numbers */
  const pts = new Float32Array(8); let band = -.3;
  const flow = () => {
    const c = still ? 3 : clock;
    for (let n = 0; n < 4; n++) { pts[n * 2] = [.12, .42, .68, .92][n] + .2 * Math.sin(c * (.42 + n * .09) + n * 1.9) + tx * .05; pts[n * 2 + 1] = .5 + .42 * Math.cos(c * (.5 + n * .07) + n * 2.4); }
    band = still ? .62 : (c * .13 % 1) * 1.7 - .35;
  };
  /* the same mesh as a still picture: what "See the work" opens on, growing out of the letters (work.js) */
  const picture = k => { const c = document.createElement("canvas"), x = c.getContext("2d"), w = c.width = 800, h = c.height = 500; x.fillStyle = MESH[k][0]; x.fillRect(0, 0, w, h);
    for (let n = 0; n < 4; n++) { x.save(); x.translate(pts[n * 2] * w, pts[n * 2 + 1] * h); x.scale(.5 * w, 1.05 * h); const g = x.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, MESH[k][n + 1]); g.addColorStop(1, MESH[k][n + 1] + "00"); x.fillStyle = g; x.beginPath(); x.arc(0, 0, 1, 0, 7); x.fill(); x.restore(); }
    return `url("${c.toDataURL("image/jpeg", .92)}")`; };
  flow();
  const tint = k => TINT[k].forEach((c, n) => root.style.setProperty("--c" + (n + 1), c));
  /* turning quickly: the change under way hurries to its end, then the latest one asked for begins, so it never jumps */
  let next = -1;
  let waves = 6, scale = 1, pace = 1, b4 = performance.now() + 6000;
  const become = k => { if (m < 1 && !still) { next = k; tint(k); wake(); return; } if (k === cur) return; from = cur; cur = k; m = 0; until = performance.now() + 1500; if (!still) sv += .05; tint(k); wake(); };
  document.addEventListener("ml:service", e => { become(e.detail); }); tint(cur);
  const frame = now => {
    raf = 0; if (!vis()) return; const dt = Math.min(40, now - (last || now)) / 16.67; last = now; clock += dt / 60;
    if (m < 1) { m = still ? 1 : Math.min(1, m + dt * 16.67 / (next >= 0 ? 320 : 1050)); if (m === 1 && next >= 0) { const k = next; next = -1; become(k); } }
    tx += (px - tx) * .06 * dt; ty += (py - ty) * .06 * dt; vs -= (spin - Math.round(spin / 6.2832) * 6.2832) * .0012 * dt; spin += vs * dt;   /* a spin always settles facing you */ vs *= Math.pow(.95, dt); sv += (-sq * .03 - sv * .09) * dt; sq += sv * dt; pk += (pkT - pk) * .08 * dt; pkT *= Math.pow(.93, dt);
    /* a slower or busy device: fewer wavelengths first, then a slightly coarser canvas, so it stays fluid */
    if (dt > .2 && b4 < now) { pace += (dt - pace) * .04; if (pace > 1.45) { if (waves > 4) waves = 4; else if (scale > .7) { scale -= .15; setTimeout(size); } pace = 1; b4 = now + 1500; } }
    /* parallax: the glass is nearest and goes with the pointer, the description a little, the word behind goes the other way.
       Without a mouse everything drifts slowly by itself, and a finger on the screen takes over */
    if (!still) { if (touchy && now - felt > 900) { px += (.75 * Math.sin(clock * .42) - px) * .03 * dt; py += (.7 * Math.cos(clock * .33) - py) * .03 * dt; }
      const far = W > 900 ? 1 : .5; wy = -ty * 16 * far; wordBox.style.transform = `translate3d(${(-tx * 20 * far).toFixed(2)}px,${wy.toFixed(2)}px,0)`; if (descBox) descBox.style.transform = `translate3d(${(tx * 16 * far).toFixed(2)}px,${(ty * 12 * far).toFixed(2)}px,0)`; }
    const b = born ? Math.max(0, Math.min(1, (now - born) / 1500)) : 0, g = still ? (born ? 1 : 0) : 1 - Math.pow(1 - b, 4), wide = W > 900, S = (wide ? Math.min(.43, .43 * W / H * .64) : .4 * W / H) * (.55 + .45 * g), E = io(m), word = wordBox.getBoundingClientRect(), hy = (word.top - wy + word.height / 2 - hero.getBoundingClientRect().top) / H;
    const S2 = S, X = tx * .05, Y = 1 - 2 * hy + (wide ? 0 : .34 * W / H) - ty * .04;
    core[0] = X * .5 + .5; core[1] = .5 - Y * .5; core[2] = Math.max(.001, S2 * .56 * g); drawWord();   /* laid out every frame: a few sprites, next to no cost */
    flow();
    const calm = .62;                                          /* it leans and sways, but always stays facing you, so it reads */
    const pose = (p, mesh) => { const U = p.u; gl.useProgram(p.p); gl.uniform1f(U.Gap, mesh.gap); gl.uniform1f(U.T, still ? 2 : clock); gl.uniform1f(U.M, E); gl.uniform1f(U.A, from); gl.uniform1f(U.B, cur); gl.uniform1f(U.Asp, W / H); gl.uniform1f(U.Size, S2);
      gl.uniform1f(U.Spin, spin + .5 * calm * Math.sin(clock * .5) + (1 - g) * -2.4 + (E % 1) * 6.2832); gl.uniform1f(U.Squash, Math.max(-1, Math.min(1, sq))); gl.uniform2f(U.Tilt, tx * .55 * calm, ty * .4 * calm);
      gl.uniform2f(U.At, X, Y + (still ? 0 : .018 * Math.sin(clock * .9)) - (1 - g) * .5); gl.uniform4f(U.Poke, (tx - X) * W / H / (S2 || 1), (-ty - Y) / (S2 || 1), pk * .3 * calm, 0); };
    gl.bindVertexArray(rear.vao); gl.activeTexture(gl.TEXTURE0);
    /* the far side: the deepest surface wins */
    gl.bindTexture(gl.TEXTURE_2D, null); gl.bindFramebuffer(gl.FRAMEBUFFER, backF); gl.viewport(0, 0, bw, bh); gl.clearColor(0, 0, 0, 0); gl.clearDepth(0); gl.depthFunc(gl.GREATER); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); if (g > 0) pose(far, rear), gl.drawElements(gl.TRIANGLES, rear.n, gl.UNSIGNED_INT, 0);
    /* the near side, as glass */
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); gl.clearDepth(1); gl.depthFunc(gl.LESS); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); 
    const wd = words[Math.min(cur, 5)].querySelector(".t").getBoundingClientRect(), o = cv.getBoundingClientRect(), A = MESH[Math.min(from, 5)], B = MESH[Math.min(cur, 5)], K = B.flatMap((h, n) => { const a = hex(A[n]); return hex(h).map((v, i) => a[i] + (v - a[i]) * E); });
    const inks = U => { gl.uniform4f(U.Box, (wd.left - o.left) / W, (wd.top - o.top) / H, wd.width / W, wd.height / H); gl.uniform4fv(U.Pt, pts); gl.uniform1f(U.Band, band); gl.uniform3fv(U.K, K); gl.uniform1i(U.Word, 0); };
    gl.bindVertexArray(none); gl.disable(gl.DEPTH_TEST); gl.useProgram(ink.p); inks(ink.u); gl.bindTexture(gl.TEXTURE_2D, wordT); gl.uniform4f(ink.u.R, 0, 0, 1, 1); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.enable(gl.DEPTH_TEST); gl.bindVertexArray(near.vao);
    if (g > 0) { pose(glass, near); const U = glass.u; inks(U); gl.uniform1f(U.Waves, waves);
    gl.uniform2f(U.Res, cv.width, cv.height); gl.uniform1f(U.Show, g > 0 ? Math.min(1, b * 4 || g) : 0);
    const c = TINT[cur].map(hex), a = TINT[from].map(hex), mx = n => c[n].map((v, i) => a[n][i] + (v - a[n][i]) * E); gl.uniform3fv(U.C1, mx(0)); gl.uniform3fv(U.C2, mx(1)); gl.uniform3fv(U.C3, mx(2));
    gl.uniform1i(U.Back, 1); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, backT); gl.drawElements(gl.TRIANGLES, near.n, gl.UNSIGNED_INT, 0); }
    gl.bindTexture(gl.TEXTURE_2D, null); gl.activeTexture(gl.TEXTURE0);
    if (!still || now < until || m < 1) raf = requestAnimationFrame(frame);
  };
  const wake = () => { if (!raf) { last = 0; raf = requestAnimationFrame(frame); } };
  const start = () => { if (born) return; born = performance.now() + 650; until = born + 2600; setTimeout(size, 200); setTimeout(warm, 900); wake(); };
  if (window.MLReady) start(); else document.addEventListener("ml:ready", start, { once: true });
  addEventListener("resize", size); (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { cuts.clear(); drawnW = 0; size(); }); size();
  ["ml:view", "visibilitychange"].forEach(v => document.addEventListener(v, () => setTimeout(() => { until = performance.now() + 900; wake(); }, 30)));
  let wasHome = root.classList.contains("v-home");   /* back on home after the window changed size elsewhere: measure again */
  document.addEventListener("ml:view", () => { const h = root.classList.contains("v-home"); if (h && !wasHome) requestAnimationFrame(size); wasHome = h; });
  new MutationObserver(() => { if (vis()) { until = performance.now() + 1500; wake(); } }).observe(root, { attributes: true, attributeFilter: ["class"] });
  /* the pointer: it leans toward you, gives a little where you pass, and can be spun */
  addEventListener("pointermove", e => { if (!vis()) return; felt = performance.now(); const nx = e.clientX / W * 2 - 1, ny = e.clientY / H * 2 - 1; pkT = Math.min(1, pkT + Math.hypot(nx - px, ny - py) * 1.6); px = nx; py = ny; if (hold) { vs += (e.clientX - lx) * .0011; lx = e.clientX; } wake(); }, { passive: true });
  hero.addEventListener("pointerdown", e => { if (e.target.closest("button,a")) return; hold = true; lx = e.clientX; sv += .03; }); ["pointerup", "pointercancel", "blur"].forEach(v => addEventListener(v, () => { hold = false; }));
  /* the glass comes in after the page has been revealed, every time (preload.js arrive) */
  const enter = wait => { born = performance.now() + (still ? 0 : wait); until = born + 2600; b4 = born + 2500; wake(); };
  window.MLLiving = { picture, become, enter, redraw(ms = 120) { until = Math.max(until, performance.now() + ms); wake(); } };
})();
