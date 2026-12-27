/* Halyard's map: the same small 3D world seen from higher up. Land is a hand-simplified outline (longitude, latitude),
   raised off the sea; routes are rope; a ship, a plane or a truck rides the chosen one. One map, moved to whichever page needs it. */
(function () {
  var CDN = 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';
  var LAND = [
    [66,25,68.5,23.5,70.3,22.9,69,22.2,70.5,20.8,72.6,21.5,72.8,19,73.5,16,74.8,12.9,76.3,9.9,77.5,8.1,78.2,8.9,79.9,10.3,79.8,11.8,80.3,13.2,80.1,15.4,82.3,16.6,85,19.5,86.9,20.8,88,21.7,90.5,22.3,91.8,22.3,92.3,20.8,94.2,18.8,94.3,16,95.4,15.8,97,17.2,97.7,16,98.6,13.5,98.7,11,98.3,8.5,99.1,7.6,100.2,6.3,100.4,5.2,100.7,4,101.3,3,101.9,2.4,102.6,2,103.4,1.45,103.51,1.28,103.62,1.42,103.76,1.49,103.9,1.46,104.1,1.4,104.28,1.42,104.1,2.2,103.5,3,103.4,4.5,102.9,5.7,102.1,6.2,101,6.9,100.4,7.6,100,9.3,99.3,10.2,99.6,11.8,100,13.3,100.9,13.4,100.95,12.7,102.1,12.2,102.9,11.4,103.7,10.6,104.9,10.2,104.8,8.7,106.2,9.5,107,10.4,109,11.5,109.3,13.2,108.5,15.6,106.6,17.8,105.7,19,106.7,20.5,108.2,21.6,109.7,21.5,109.9,20.4,110.5,20.4,111,21.5,113.5,22.1,114.3,22.4,116.6,23.2,118.2,24.5,119.6,25.8,120.6,27.8,121.7,28.8,121.9,29.9,120.9,30.3,121.9,30.9,121.8,31.7,120.5,33.5,119.3,34.9,120.3,36,122.5,37,121,37.7,119,37.3,117.7,38.8,119.5,39.8,121.2,38.8,122,39.2,124.3,39.9,125.2,38.5,126.6,37.3,126.4,35,127.5,34.6,129.2,35.2,129.4,37,127.5,39.5,129.7,41,131,43,140,50,66,50],
    [95.2,5.6,97.5,5.2,98.7,3.8,100.3,2.5,101,2.1,101.7,1.6,102.9,.9,103.4,.5,103.8,-1,104.5,-1.7,105.9,-2.8,106,-3.3,105.8,-5.7,104.6,-5.8,102.3,-3.9,101,-2.3,100.3,-.8,98.7,1.8,97.3,3.3,95.4,4.9],
    [105.2,-6.8,106,-5.9,107,-5.95,108.5,-6.6,110.4,-6.9,110.9,-6.4,112.6,-6.9,114.4,-7.8,114.5,-8.7,111,-8.25,108.5,-7.8,106.4,-7.4],
    [114.6,-8.2,115.6,-8.2,115.2,-8.8],[116,-8.3,116.7,-8.4,116.2,-8.9],[116.9,-8.5,119,-8.3,118.9,-8.8,117,-9],[119.9,-8.4,122.9,-8.2,122.7,-8.7,120,-8.9],[123.6,-10.3,125,-9.1,127.2,-8.4,126.5,-9,124.5,-10.1],
    [109,1.6,109.6,2,111.3,1.6,111.4,2.6,113,3.2,114.6,4.8,116,6,116.8,7,118.9,5.3,117.8,4,118,2.2,118.9,1,117.6,.7,117.4,-1,116.4,-2.2,116,-3.8,114.6,-4.1,113,-3.2,111.7,-3.4,110.2,-2.8,110,-1.4,109.1,0],
    [119.6,-5.5,119.5,-3.5,118.8,-2.7,119.8,0,120.2,1.2,123,.9,125,1.6,124.4,.4,121.1,.5,120.1,-.8,121.5,-.9,123.3,-.8,121.6,-2,122.5,-3.4,122.7,-4.6,121.6,-4.7,121.2,-2.8,120.4,-3,120.4,-5.5],
    [120,16,120.4,18.4,122.2,18.4,121.6,16,122,14.2,124,13,123.6,12.7,121.8,13.7,120.6,13.9,120.95,14.55,120.2,14.9],
    [124.3,12.5,125.6,12,125.2,10.2,124.7,10.8],[122,11.8,123.1,11.5,123.5,10.5,123.2,9.1,122.4,9.8,122,10.5],[122,7,123.4,8.6,125.4,9.8,126.4,8,126.2,6.4,125.4,5.7,124,6.4,123.4,7.4],[117.2,8.4,119.3,10.7,119.6,10.4,117.6,8.1],
    [120.1,23,121.5,25.2,121.9,24.9,120.9,22],[108.7,19.2,109.5,20,110.9,20,110.4,18.6,109.2,18.3],
    [129.8,33,130.9,33.9,131.9,33,131.3,31.4,130.3,31.2],[131,34.3,133,35.5,136,35.8,137.3,37.2,139.8,39,140.2,41.3,141.9,39.5,140.8,36,139,34.8,136,33.6,135,34.6,132.5,34.1],[132.4,33.6,134.5,34.2,134.2,33.3,132.9,32.8],
    [131,-.8,134,-.8,135,-3.2,138,-1.7,141,-2.6,145.5,-4.3,147.8,-6.2,147.1,-6.9,150.5,-10.4,147.2,-9.5,144.5,-7.7,142.6,-9.2,139,-8.1,138,-5.5,135,-4.4,132.8,-4,133.5,-2.5,131.5,-1.6],
    [114,-22,113.5,-26,115.7,-32,115,-34.2,118,-35,123.5,-34,126,-32.3,131,-31.5,134,-33,135.9,-34.8,137.8,-33,138.3,-35.5,140,-37.8,143.5,-38.8,146.3,-39,149.9,-37.5,151.2,-34,153,-31,153.5,-28,152.9,-25.2,150.8,-23.3,148.7,-20.3,146.2,-18.8,145.4,-15,143.6,-14,142.5,-10.8,141.6,-13,140.9,-17.4,139.2,-17.3,135.6,-15,136.7,-12.2,132.7,-11.4,130.7,-12.6,129.5,-14.9,126.8,-14,124.2,-16.3,122.2,-18,119,-20],
    [144.8,-40.9,148.2,-40.9,147.3,-43.5,146,-43.4],[79.8,8.2,80.2,9.7,81.3,8.6,81.8,7.2,80.6,6,79.9,6.9],
    [103.62,1.3,103.68,1.42,103.8,1.45,103.92,1.41,104.03,1.36,103.96,1.31,103.84,1.25,103.74,1.27]
  ];
  /* how a ship really goes: round the land, not over it. The first point is always Singapore */
  var S0 = [103.82, 1.22], SEA = {
    jakarta: [104.9,1.1,106.2,0,107.2,-2,107.2,-4.5,106.9,-5.95], klang: [103.4,1.12,102.7,1.6,101.9,2.05,101.2,2.65,101.22,2.95], bangkok: [104.6,1.3,104.8,3.2,103.8,6.2,102,9.2,100.7,12,100.75,13.0],
    hcmc: [104.6,1.3,105.6,4.5,107.1,8.4,107.1,10.2], manila: [104.6,1.3,107.2,4.6,113,9.6,118,13.3,119.8,14.2,120.7,14.4], shanghai: [104.6,1.3,108,5.8,112.4,14,117.2,21.3,119.4,24.4,121.9,27.5,122.9,29.5,122.2,30.55],
    chennai: [103.4,1.12,102.7,1.6,101.9,2.05,100,3.6,98.6,5.3,96.3,6.4,93,6.6,86,9.4,81.6,12.3,80.4,13.1], sydney: [104.9,1.1,106.2,0,107.8,-3.2,112,-5.4,116.5,-7,122,-7.5,126.5,-7.7,131,-10,138,-10.4,142.4,-10.4,144.8,-12.6,147.4,-17.4,152.4,-22.4,154.4,-27,154,-31,151.6,-33.95]
  }, ROAD = { jb: [103.77,1.43,103.76,1.54], kl: [103.77,1.43,103.6,1.62,103.2,1.95,102.6,2.4,102.1,2.68,101.69,3.14], penang: [103.77,1.43,103.6,1.62,102.6,2.4,101.8,3.1,101.3,3.9,101,4.6,100.6,5.2,100.42,5.41] };

  window.HalyardMap = function (opt) { return import(CDN).then(function (T) { return make(T, opt || {}); }); };
  function make(T, opt) {
    var root = document.createElement('div'), canvas = document.createElement('canvas'), tags = document.createElement('div'); root.className = 'hmap'; tags.className = 'hmap__tags'; root.setAttribute('aria-hidden', 'true'); root.append(canvas, tags);
    var R = new T.WebGLRenderer({ canvas: canvas, antialias: true }); R.toneMapping = T.NeutralToneMapping; R.toneMappingExposure = 1.02; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
    var S = new T.Scene(), D = 300, FOV = 17, cam = new T.PerspectiveCamera(FOV, 1, 20, 900), YAW = -.16, PIT = 1.0; S.background = new T.Color('#A6D8E1');
    cam.position.set(Math.sin(YAW) * Math.cos(PIT) * D, Math.sin(PIT) * D, Math.cos(YAW) * Math.cos(PIT) * D); cam.lookAt(0, 0, 0); cam.updateMatrixWorld();
    S.add(new T.HemisphereLight('#FFFFFF', '#9FB9BF', 1.75)); var sun = new T.DirectionalLight('#FFF0DC', 3); sun.position.set(-60, 120, 40); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); var c = sun.shadow.camera; c.left = c.bottom = -95; c.right = c.top = 95; c.near = 10; c.far = 300; sun.shadow.normalBias = .12; sun.shadow.radius = 3; S.add(sun);
    var mat = function (k, r) { return new T.MeshStandardMaterial({ color: k, roughness: r == null ? .85 : r }); }, V = function (x, y, z) { return new T.Vector3(x, y, z); };
    var sea = new T.Mesh(new T.PlaneGeometry(1600, 1600), mat('#93C6D6', .95)); sea.rotation.x = -Math.PI / 2; sea.position.y = -.12; sea.receiveShadow = true; S.add(sea);
    var geo = new T.Group(), lines = new T.Group(), ports = new T.Group(), boats = new T.Group(); S.add(geo, lines, ports, boats);
    var top = mat('#8FBF8B', .95), side = mat('#E2E3D9', .95), shoal = new T.MeshBasicMaterial({ color: '#B7DFE6', depthWrite: false, toneMapped: false }), seed = 11, rnd = function () { seed = seed * 16807 % 2147483647; return seed / 2147483647; }, woods = [];
    function inside(p, x, y) { for (var i = 0, j = p.length - 1, o = false; i < p.length; j = i++) if ((p[i].y > y) !== (p[j].y > y) && x < (p[j].x - p[i].x) * (y - p[i].y) / (p[j].y - p[i].y) + p[i].x) o = !o; return o; }
    LAND.forEach(function (a) {
      var raw = [], p = [], i; for (i = 0; i < a.length; i += 2) raw.push(new T.Vector2(a[i], a[i + 1]));
      raw.forEach(function (q, n) { var r = raw[(n + 1) % raw.length]; p.push(q.clone().lerp(r, .22), q.clone().lerp(r, .78)); }); if (T.ShapeUtils.isClockWise(p)) p.reverse();
      var g = new T.ExtrudeGeometry(new T.Shape(p), { depth: 1, bevelEnabled: false }); g.rotateX(-Math.PI / 2); var m = new T.Mesh(g, [top, side]); m.castShadow = m.receiveShadow = true; geo.add(m);
      var b = new T.Box2().setFromPoints(p), z = b.getSize(new T.Vector2()), off = Math.min(.24, Math.min(z.x, z.y) * .08);
      var o = p.map(function (q, n) { var A = p[(n - 1 + p.length) % p.length], B = p[(n + 1) % p.length], d = B.clone().sub(A).normalize(); return new T.Vector2(q.x + d.y * off, q.y - d.x * off); }), s = new T.Mesh(new T.ShapeGeometry(new T.Shape(o)), shoal); s.rotation.x = -Math.PI / 2; s.position.y = -.05; s.renderOrder = 1; geo.add(s);
      for (i = 0; i < Math.min(230, z.x * z.y * .5 + 3); i++) { var x = b.min.x + rnd() * z.x, y = b.min.y + rnd() * z.y; if (x > 72 && y < 44 && !(y < -19 && x < 146) && inside(p, x, y) && inside(p, x + .3, y) && inside(p, x - .3, y)) woods.push([x, y, .7 + rnd() * .6]); }
    });
    var trees = new T.InstancedMesh(new T.IcosahedronGeometry(1, 1), mat('#5E9A72', .95), woods.length); trees.castShadow = true; trees.frustumCulled = false; S.add(trees);

    /* ---- small models, all facing +x, about ten units long */
    var K = { navy: mat('#12304F', .6), orange: mat('#E4481C', .6), white: mat('#F6F7F6'), blue: mat('#6FAFD2'), green: mat('#2F6E52'), yellow: mat('#F0AE35'), glass: mat('#2B4B63', .3), dark: mat('#26333F') };
    function box(g, w, h, d, x, y, z, m) { var b = new T.Mesh(new T.BoxGeometry(w, h, d), m); b.position.set(x, y + h / 2, z); b.castShadow = true; g.add(b); return b; }
    function plan(g, a, h, y, m) { var s = new T.Shape(); a.forEach(function (q, i) { s[i ? 'lineTo' : 'moveTo'](q[0], -q[1]); }); var e = new T.ExtrudeGeometry(s, { depth: h, bevelEnabled: false }); e.rotateX(-Math.PI / 2); var o = new T.Mesh(e, m); o.position.y = y; o.castShadow = true; g.add(o); }
    var MODEL = {
      sea: function () { var g = new T.Group(), k = [K.orange, K.blue, K.green, K.white, K.yellow, K.navy], h = [[-5, -1.3], [3.4, -1.3], [5.6, 0], [3.4, 1.3], [-5, 1.3]]; plan(g, h, .5, 0, K.orange); plan(g, h, 1.1, .5, K.navy); for (var x = 0; x < 5; x++) for (var z = 0; z < 2; z++) for (var y = 0; y < 2; y++) if (!(y && x === 4)) box(g, 1.2, .72, 1.1, -2 + x * 1.28, 1.6 + y * .75, -.6 + z * 1.2, k[(x * 3 + z * 2 + y * 5) % 6]); box(g, 1.1, 2.7, 2.2, -3.6, 1.6, 0, K.white); box(g, 1.14, .4, 2.24, -3.6, 3.5, 0, K.glass); box(g, .7, 1.4, .8, -4.6, 1.6, 0, K.orange); return g; },
      air: function () { var g = new T.Group(), f = new T.Mesh(new T.CapsuleGeometry(.72, 7.6, 6, 14), K.white); f.rotation.z = Math.PI / 2; f.position.y = 1; f.castShadow = true; g.add(f); plan(g, [[1.4, 0], [-1.6, -5], [-2.6, -5], [-1, 0], [-2.6, 5], [-1.6, 5]], .2, .7, K.white); plan(g, [[-3.4, 0], [-4.7, -1.9], [-5.3, -1.9], [-4.7, 0], [-5.3, 1.9], [-4.7, 1.9]], .16, 1.3, K.white); var t = new T.Shape(); [[-3.1, 0], [-4.7, 2.5], [-5.5, 2.5], [-4.9, 0]].forEach(function (q, i) { t[i ? 'lineTo' : 'moveTo'](q[0], q[1]); }); var e = new T.Mesh(new T.ExtrudeGeometry(t, { depth: .2, bevelEnabled: false }), K.navy); e.position.set(0, 1.3, -.1); e.castShadow = true; g.add(e); [-2, 2].forEach(function (z) { box(g, 1.3, .6, .6, .1, .2, z, K.navy); }); box(g, 5.6, .16, 1.5, -.2, .92, 0, K.orange); return g; },
      road: function () { var g = new T.Group(); box(g, 1.9, 2.3, 2, 3.6, .7, 0, K.orange); box(g, .2, .8, 1.7, 4.5, 1.9, 0, K.glass); box(g, 6.6, .3, 1.8, -.8, .6, 0, K.dark); box(g, 6.4, 2.2, 2, -.9, .9, 0, K.blue); [3.4, -2.4, -3.5].forEach(function (x) { [-.85, .85].forEach(function (z) { var w = new T.Mesh(new T.CylinderGeometry(.5, .5, .4, 12), K.dark); w.rotation.x = Math.PI / 2; w.position.set(x, .5, z); g.add(w); }); }); return g; }
    };
    function stand(mode, home) { /* what marks a place: a quay and boxes, a tower, or a depot */
      var g = new T.Group(), d = new T.Mesh(new T.CylinderGeometry(3, 3, .5, 28), K.white); d.position.y = .25; d.castShadow = d.receiveShadow = true; g.add(d);
      if (home) { box(g, .5, 3.6, .5, -1, .5, -.7, K.orange); box(g, .5, 3.6, .5, -1, .5, .7, K.orange); box(g, 5, .5, .6, .4, 4, 0, K.orange); box(g, 1.7, .8, .9, 1.4, .5, 0, K.navy); }
      else if (mode === 'air') { box(g, .8, 3, .8, 0, .5, 0, K.white); box(g, 1.5, .8, 1.5, 0, 3.4, 0, K.glass); }
      else if (mode === 'road') { box(g, 2.6, 1.5, 1.9, 0, .5, 0, K.white); box(g, 2.8, .3, 2.1, 0, 2, 0, K.navy); }
      else { box(g, 2.4, .9, 1, 0, .5, -.7, K.navy); box(g, 2.4, .9, 1, .2, .5, .6, K.orange); box(g, 2.4, .9, 1, -.2, 1.4, -.6, K.blue); }
      return g;
    }

    var cur = null, want = null, W = 1, H = 1, ppu = 5, host = null, cfg = null, list = [], homeTag = null, raf = 0, seen = false, still = !!opt.still, last = 0, clock = 0;
    var _v = V(0, 0, 0);
    function at(lon, lat, y) { return _v.set((lon - cur.x) * cur.k, y || 0, -(lat - cur.y) * cur.k); }
    function scr(v) { v.project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; }
    function curve(r) {
      var a = r.mode === 'sea' ? SEA[r.key] : r.mode === 'road' ? ROAD[r.key] : null, p = [], i, h = 0, d = [r.lon, r.lat];
      if (!a) { h = r.mode === 'air' ? Math.hypot(d[0] - S0[0], d[1] - S0[1]) * .2 : 0; for (i = 0; i <= 24; i++) { var t = i / 24; p.push(V(S0[0] + (d[0] - S0[0]) * t, h * 4 * t * (1 - t), -(S0[1] + (d[1] - S0[1]) * t))); } }
      else { p.push(V(S0[0], 0, -(r.mode === 'road' ? 1.31 : S0[1]))); for (i = 0; i < a.length; i += 2) p.push(V(a[i], 0, -a[i + 1])); }
      return new T.CatmullRomCurve3(p, false, 'centripetal');
    }
    function fit(rs, pad) { /* the closest view that keeps the routes inside the padding */
      var pts = []; rs.forEach(function (r) { r.curve.getPoints(20).forEach(function (p) { pts.push(p); }); }); var b = new T.Box3().setFromPoints(pts), m = b.getCenter(V(0, 0, 0)), o = cur, k = 260, i, B;
      for (i = 0; i < 200; i++) { cur = { x: m.x, y: -m.z, k: k }; cam.clearViewOffset(); cam.updateProjectionMatrix(); B = [1e9, -1e9, 1e9, -1e9]; pts.forEach(function (p) { var q = scr(at(p.x, -p.z, p.y * k)); B[0] = Math.min(B[0], q[0]); B[1] = Math.max(B[1], q[0]); B[2] = Math.min(B[2], q[1]); B[3] = Math.max(B[3], q[1]); }); if (B[1] - B[0] <= W - pad[1] - pad[3] && B[3] - B[2] <= H - pad[0] - pad[2]) break; k *= .95; }
      cur = o; return { x: m.x, y: -m.z, k: k, ox: (B[0] + B[1]) / 2 - (pad[3] + W - pad[1]) / 2, oy: (B[2] + B[3]) / 2 - (pad[0] + H - pad[2]) / 2 };
    }
    function tube(r, px, m, n) { return new T.Mesh(new T.TubeGeometry(r.curve, n || 120, px / ppu / want.k, 6, false), m); }
    var rope = mat('#E4481C', .7), thin = new T.MeshBasicMaterial({ color: '#FFFFFF', toneMapped: false }), dotG = new T.SphereGeometry(1, 8, 6);
    function clear(g) { while (g.children.length) { var o = g.children[0]; g.remove(o); if (o.geometry && o.geometry !== dotG) o.geometry.dispose(); } }
    function draw() { /* rebuild the ropes for the chosen lane at the zoom it will be seen at */
      clear(lines); var some = list.filter(function (r) { return r.on || cfg.all; }); want = fit(some, cfg.pad); if (!cur || still) cur = Object.assign({}, want);
      list.forEach(function (r) {
        var on = !!(r.on || cfg.all); r.boat.visible = on; r.done = null;
        if (!on) { lines.add(tube(r, .9, thin, 70)); return; }
        var L = r.curve.getLength(), gap = 13 / ppu / want.k, n = Math.max(6, Math.min(160, Math.round(L / gap))), dots = new T.InstancedMesh(dotG, thin, n), mm = new T.Matrix4(), s = 1.9 / ppu / want.k; for (var i = 0; i < n; i++) { var p = r.curve.getPointAt((i + .5) / n); mm.makeScale(s, s, s); mm.setPosition(p.x, p.y, p.z); dots.setMatrixAt(i, mm); } dots.frustumCulled = false; lines.add(dots);
        r.done = tube(r, cfg.all ? 2 : 2.8, rope, 160); r.done.castShadow = r.mode === 'air'; lines.add(r.done);
      }); kick();
    }
    function show(c) {
      cfg = c; clear(ports); clear(boats); tags.innerHTML = ''; clock = 0;
      list = c.routes.map(function (r, i) { r.curve = curve(r); r.on = i === c.sel; r.boat = MODEL[r.mode](); r.port = stand(r.mode); boats.add(r.boat); ports.add(r.port); var t = document.createElement('span'); t.className = 'hmap__t'; t.textContent = r.name; if (c.onpick) t.addEventListener('click', function () { c.onpick(i); }); tags.appendChild(t); r.tag = t; return r; });
      var h = stand('sea', true); h.home = true; ports.add(h); homeTag = document.createElement('span'); homeTag.className = 'hmap__t is-home'; homeTag.textContent = 'Singapore'; tags.appendChild(homeTag);
      size(); draw();
    }
    function pick(i) { if (!cfg) return; list.forEach(function (r, n) { r.on = n === i; }); clock = 0; draw(); }
    function size() { if (!host) return; W = root.clientWidth || 1; H = root.clientHeight || 1; ppu = H / (2 * D * Math.tan(FOV * Math.PI / 360)); R.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); R.setSize(W, H, false); cam.aspect = W / H; }
    var mm = new T.Matrix4();
    function frame(now) {
      raf = 0; if (!cfg || !cur) return; var dt = Math.min(60, now - (last || now)); last = now; clock += dt;
      var e = still ? 1 : 1 - Math.pow(.0035, dt / 1000 * 1.1); cur.x += (want.x - cur.x) * e; cur.y += (want.y - cur.y) * e; cur.k = Math.exp(Math.log(cur.k) + (Math.log(want.k) - Math.log(cur.k)) * e); cur.ox += (want.ox - cur.ox) * e; cur.oy += (want.oy - cur.oy) * e;
      cam.setViewOffset(W, H, cur.ox, cur.oy, W, H); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
      var hy = 6 / ppu; geo.scale.set(cur.k, hy, cur.k); geo.position.set(-cur.x * cur.k, 0, cur.y * cur.k); lines.scale.setScalar(cur.k); lines.position.set(-cur.x * cur.k, hy + 3 / ppu, cur.y * cur.k);
      var ts = Math.min(.32 * cur.k, 7 / ppu); woods.forEach(function (w, i) { var p = at(w[0], w[1], 0), s = ts * w[2]; mm.makeScale(s, s * 1.15, s); mm.setPosition(p.x, hy + s * .7, p.z); trees.setMatrixAt(i, mm); }); trees.instanceMatrix.needsUpdate = true;
      var small = W < 520, ms = (small ? 4.6 : 6.2) * (cfg.all ? .6 : 1) / ppu, ps = (small ? 2.6 : 3.4) * (cfg.all ? .8 : 1) / ppu;
      var loop = clock % 11000 / 11000, sail = Math.min(1, loop / .82); sail = sail < .5 ? 2 * sail * sail : 1 - Math.pow(-2 * sail + 2, 2) / 2;
      list.forEach(function (r) {
        var p = at(r.lon, r.lat, hy * .6); r.port.position.copy(p); r.port.scale.setScalar(ps * (r.on ? 1.25 : 1));
        if (!r.done) return; var f = r.p == null ? (still ? .6 : sail) : still ? r.p : r.p * Math.min(1, 1 - Math.pow(1 - Math.min(1, clock / 1900), 3)); f = Math.max(.012, Math.min(.985, f));
        r.done.geometry.setDrawRange(0, Math.floor(160 * f) * 36); var q = r.curve.getPointAt(f), t = r.curve.getTangentAt(f); r.boat.position.set((q.x - cur.x) * cur.k, lines.position.y + q.y * cur.k - (r.mode === 'sea' ? 2 / ppu : 0), (q.z + cur.y) * cur.k); r.boat.rotation.set(0, Math.atan2(-t.z, t.x), 0); r.boat.scale.setScalar(ms);
      });
      ports.children.forEach(function (g) { if (g.home) { g.position.copy(at(103.8, 1.35, hy * .6)); g.scale.setScalar(ps * 1.25); } });
      R.render(S, cam); label(); if (seen && !still) raf = requestAnimationFrame(frame);
    }
    function label() { /* names stay on their places; one that would cover another steps aside */
      var put = [], A = cfg.avoid; if (A) put.push([A.offsetLeft, A.offsetTop, A.offsetLeft + A.offsetWidth, A.offsetTop + A.offsetHeight]); var one = function (t, lon, lat, up, force) { var q = scr(at(lon, lat, 0)), w = t._w || (t._w = t.offsetWidth), h = t._h || (t._h = t.offsetHeight), x = Math.max(6, Math.min(W - w - 6, q[0] - w / 2)), y = up ? q[1] - h - (t.classList.contains('is-home') ? 25 : 22) : q[1] + 14, b = [x, y, x + w, y + h], bad = q[0] < -20 || q[0] > W + 20 || y < 4 || y + h > H - 4 || put.some(function (o) { return b[0] < o[2] + 3 && o[0] < b[2] + 3 && b[1] < o[3] + 3 && o[1] < b[3] + 3; }); t.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)'; t.classList.toggle('is-off', bad && !force); if (!bad || force) put.push(b); };
      var sel = list.filter(function (r) { return r.on; })[0]; if (sel) { sel.tag.classList.add('is-on'); one(sel.tag, sel.lon, sel.lat, sel.lat >= 1.3, true); } one(homeTag, 103.8, 1.35, !(sel && sel.lat >= 1.3), true);
      list.forEach(function (r) { if (r === sel) return; r.tag.classList.remove('is-on'); one(r.tag, r.lon, r.lat, r.lat >= 1.3); });
    }
    function kick() { last = 0; if (!raf) raf = requestAnimationFrame(frame); }
    var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) { seen = es[es.length - 1].isIntersecting; if (seen) kick(); }, { threshold: .05 }) : null; if (io) io.observe(root); else seen = true;
    new ResizeObserver(function () { if (!host || !cfg || !root.clientWidth || (Math.abs(root.clientWidth - W) < 1 && Math.abs(root.clientHeight - H) < 1)) return; size(); draw(); }).observe(root);
    if (document.fonts) document.fonts.ready.then(function () { tags.childNodes.forEach(function (t) { t._w = t._h = 0; }); });
    return { mount: function (el, c) { if (host !== el) { el.insertBefore(root, el.firstChild); host = el; cur = null; } else if (root.parentNode !== el) el.insertBefore(root, el.firstChild); show(c); }, pick: pick, host: function () { return host; } };
  }
})();
