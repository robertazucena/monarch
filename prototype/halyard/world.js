/* Halyard's world: one small 3D model of a shipment. Penjuru, the crossing, Tanjung Priok, the door.
   Built from boxes in code. The page moves the camera; the quote decides what the crane is carrying. */
(function () {
  var CDN = 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';
  window.HalyardWorld = function (canvas, opt) {
    opt = opt || {};
    var font = document.fonts && document.fonts.load ? document.fonts.load('700 80px "Hanken Grotesk"', 'HALYARD').catch(function () {}) : null;
    return Promise.all([import(CDN), font]).then(function (a) { return build(a[0], canvas, opt); });
  };
  function build(T, canvas, opt) {
    var B00 = performance.now(); var C = { navy: '#12304F', orange: '#E4481C', yellow: '#F0AE35', blue: '#6FAFD2', green: '#2F6E52', white: '#EEF1F1', red: '#A8322A', teal: '#2C7F8C' };
    var SEA = '#93C6D6', FAR = '#E2EFF3';
    var FINE = (window.devicePixelRatio || 1) >= 1.75 && !opt.keep; /* a sharp screen hides the steps; smoothing every edge there costs half the frame */
    var R = new T.WebGLRenderer({ canvas: canvas, antialias: !FINE, alpha: !!opt.keep, powerPreference: 'high-performance', preserveDrawingBuffer: !!opt.keep });
    R.shadowMap.enabled = true; R.shadowMap.autoUpdate = false; var tick = 0; R.shadowMap.type = T.PCFSoftShadowMap; R.toneMapping = T.NeutralToneMapping; R.toneMappingExposure = 1.02;
    var S = new T.Scene(); S.background = new T.Color(FAR); S.fog = new T.Fog(FAR, 150, 330);
    var cam = new T.PerspectiveCamera(17, 1, 10, 700);
    S.add(new T.HemisphereLight('#FFFFFF', '#9FB9BF', 1.75));
    var sun = new T.DirectionalLight('#FFF0DC', 3.0); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
    var sc = sun.shadow.camera; sc.left = -62; sc.right = 62; sc.top = 52; sc.bottom = -52; sc.near = 10; sc.far = 220; sun.shadow.bias = -.0006; sun.shadow.normalBias = .05; sun.shadow.radius = 5; S.add(sun, sun.target);
    var seed = 7, rnd = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    var mat = function (c) { return new T.MeshLambertMaterial({ color: c }); };
    var M = { concrete: mat('#D3D9DA'), road: mat('#AAB3B8'), line: mat('#FFFFFF'), dark: mat('#26333F'), white: mat('#F6F7F6'), navy: mat(C.navy), orange: mat(C.orange), yellow: mat(C.yellow), glass: mat('#2B4B63'), roof: mat('#CBD5D8'), steel: mat('#8FA0AB'), leaf: mat('#5E9A72'), trunk: mat('#8A6F57'), green: mat('#8DB996'), wall: mat('#F1F1EC'), floor: mat('#DDE3E3'), wood: mat('#C39A6B'), tyre: mat('#1C2731'), stone: mat('#8C979C'), sand: mat('#E4DBC3'), paint: mat('#F0AE35'), any: mat('#FFFFFF') };
    function box(g, w, h, d, x, y, z, m, cast) { var b = new T.Mesh(new T.BoxGeometry(w, h, d), m); b.position.set(x, y + h / 2, z); b.castShadow = cast !== false; b.receiveShadow = true; g.add(b); return b; }

    /* ---- helpers for detail: hundreds of small parts, one draw call each kind */
    var _m = new T.Matrix4(), _q = new T.Quaternion(), _e = new T.Euler(), _c = new T.Color(), UNIT = new T.BoxGeometry(1, 1, 1); UNIT.translate(0, .5, 0);
    function many(g, m, list, geo, cast) { /* [x, y, z, w, h, d, turn y, turn z, turn x, colour] */
      var im = new T.InstancedMesh(geo || UNIT, m, list.length);
      list.forEach(function (b, i) { _q.setFromEuler(_e.set(b[8] || 0, b[6] || 0, b[7] || 0)); _m.compose(new T.Vector3(b[0], b[1], b[2]), _q, new T.Vector3(b[3], b[4], b[5])); im.setMatrixAt(i, _m); if (m === M.any) im.setColorAt(i, _c.set(b[9] || '#FFFFFF')); });
      im.castShadow = cast !== false && geo !== TW && geo !== HEAD && geo !== HAT; im.receiveShadow = true; g.add(im); return im;
    }
    function words(g, text, w, h, x, y, z, ry, ink, ground, rx) { /* lettering, painted on */
      var c = document.createElement('canvas'), k = 128; c.height = k; c.width = Math.round(k * w / h); var x2 = c.getContext('2d'); if (ground) { x2.fillStyle = ground; x2.fillRect(0, 0, c.width, k); }
      x2.fillStyle = ink || '#fff'; x2.textAlign = 'center'; x2.textBaseline = 'middle'; var s = ground ? 84 : 118; x2.font = '700 ' + s + 'px "Hanken Grotesk", Arial, sans-serif'; var tw = x2.measureText(text).width; if (tw > c.width * .94) x2.font = '700 ' + Math.floor(s * c.width * .94 / tw) + 'px "Hanken Grotesk", Arial, sans-serif'; x2.fillText(text, c.width / 2, k * .54);
      var t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
      var p = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshLambertMaterial({ map: t, transparent: !ground, polygonOffset: true, polygonOffsetFactor: -2 })); p.position.set(x, y, z); p.rotation.set(rx || 0, ry || 0, 0); p.receiveShadow = true; g.add(p); return p;
    }
    var HEAD = new T.SphereGeometry(.5, 10, 8), HAT = new T.SphereGeometry(.5, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), SKIN = ['#C68F68', '#A8734F', '#D9A883', '#8E5E3F'];
    function folk(g, list) { /* people at work: [x, y, z, vest, facing] */
      var a = [], b = [], h = [], v = [];
      list.forEach(function (p, i) { var t = p[4] || 0, V = p[3] || (i % 3 ? '#F2642B' : '#F5C93B'), s = Math.sin(t), c = Math.cos(t);
        [-.09, .09].forEach(function (o) { a.push([p[0] + o * c, p[1], p[2] - o * s, .13, .36, .15, t]); }); b.push([p[0], p[1] + .35, p[2], .36, .36, .22, t, 0, 0, V], [p[0], p[1] + .47, p[2], .37, .05, .23, t, 0, 0, '#FFFFFF']);
        [-.23, .23].forEach(function (o, n) { b.push([p[0] + o * c + (n ? .08 * s : 0), p[1] + .37, p[2] - o * s + (n ? .08 * c : 0), .09, .32, .11, t, 0, n && i % 2 ? -.7 : 0, V]); });
        h.push([p[0], p[1] + .82, p[2], .22, .25, .22, 0, 0, 0, SKIN[i % 4]]); v.push([p[0], p[1] + .84, p[2], .27, .24, .27, 0, 0, 0, i % 4 ? '#FFFFFF' : '#F5C93B']); });
      many(g, M.dark, a); many(g, M.any, b); many(g, M.any, h, HEAD); many(g, M.any, v, HAT);
    }
    function goods(g, list) { /* cartons on a pallet: [x, y, z, colour, height] */
      var K = ['#D2AE82', '#C99F6E', '#E9EDEE', '#D2AE82', '#8FBFD6', '#EE7A4C'], wd = [], bx = [], tp = [];
      list.forEach(function (p) { var h = p[4] || .72, c = p[3] || K[Math.floor(rnd() * K.length)]; wd.push([p[0], p[1], p[2], 1, .1, .86]); bx.push([p[0], p[1] + .1, p[2], .92, h, .78, 0, 0, 0, c]); tp.push([p[0], p[1] + .1, p[2], .1, h + .012, .8, 0, 0, 0, '#F4F6F6']); });
      many(g, M.wood, wd); many(g, M.any, bx); many(g, M.any, tp, null, false);
    }
    var TW = new T.CylinderGeometry(.5, .5, 1, 16); TW.rotateX(Math.PI / 2);
    function lifter(colour, load) { /* a forklift, forks towards +x */
      var g = new T.Group(); many(g, M.any, [[-.35, .2, 0, 1.15, .5, .74, 0, 0, 0, colour], [-.78, .7, 0, .34, .22, .72, 0, 0, 0, '#26333F'], [-.2, 1.5, 0, .95, .07, .76, 0, 0, 0, colour]]);
      many(g, M.dark, [[-.62, .7, .33, .06, .82, .06], [-.62, .7, -.33, .06, .82, .06], [.22, .7, .33, .06, .82, .06], [.22, .7, -.33, .06, .82, .06], [.42, .08, .24, .09, 2, .09], [.42, .08, -.24, .09, 2, .09], [.92, .1, .2, .95, .05, .1], [.92, .1, -.2, .95, .05, .1]]);
      many(g, M.tyre, [[-.72, .2, .36, .4, .4, .14], [-.72, .2, -.36, .4, .4, .14], [.1, .24, .36, .48, .48, .14], [.1, .24, -.36, .48, .48, .14]], TW); folk(g, [[-.28, .42, 0, '#F5C93B', Math.PI / 2]]); if (load) goods(g, [[1.02, .14, 0, load]]); return g;
    }
    var LEAF = new T.IcosahedronGeometry(1, 2);
    function trees(g, list) { /* [x, y, z, size] three crowns to a tree */
      var tr = [], lf = []; list.forEach(function (t) { var s = t[3] || 1; tr.push([t[0], t[1], t[2], .22 * s, 1.5 * s, .22 * s]); [[0, 2.2, 0, 1], [.62, 1.75, .3, .68], [-.55, 1.8, -.28, .72]].forEach(function (o, i) { lf.push([t[0] + o[0] * s, t[1] + o[1] * s, t[2] + o[2] * s, o[3] * s, o[3] * s * 1.02, o[3] * s, rnd() * 6, 0, 0, ['#5E9A72', '#6BA97D', '#548B68'][i]]); }); });
      many(g, M.trunk, tr); many(g, M.any, lf, LEAF);
    }
    function palms(g, list) { var tr = [], lf = []; list.forEach(function (t) { var s = t[3] || 1, h = 3.4 * s; tr.push([t[0], t[1], t[2], .2 * s, h, .2 * s, 0, .05]); for (var k = 0; k < 8; k++) { var a = k * Math.PI / 4 + t[0], d = .72 * s; lf.push([t[0] - .16 * s + Math.cos(a) * d, t[1] + h - .1 * s, t[2] - Math.sin(a) * d, 1.7 * s, .07 * s, .42 * s, a, -.42, 0, k % 2 ? '#5E9A72' : '#6BA97D']); } }); many(g, M.trunk, tr); many(g, M.any, lf); }
    function lamps(g, list) { var p = [], a = [], l = []; list.forEach(function (q) { var h = q[3] || 6, d = q[4] || 1; p.push([q[0], q[1], q[2], .14, h, .14]); a.push([q[0], q[1] + h, q[2] + .5 * d, .1, .1, 1.3]); l.push([q[0], q[1] + h - .06, q[2] + 1.05 * d, .3, .08, .5]); }); many(g, M.steel, p.concat(a)); many(g, M.white, l); }
    function cars(g, list) { var b = [], t = [], w = [], K = ['#F6F7F6', '#C9D2D7', '#26333F', '#A8322A', '#6FAFD2', '#F6F7F6']; list.forEach(function (c, i) { var k = c[3] || K[i % 6]; b.push([c[0], c[1] + .16, c[2], 1.75, .3, .76, c[4] || 0, 0, 0, k]); t.push([c[0], c[1] + .46, c[2], .98, .26, .68, c[4] || 0, 0, 0, '#2B4B63'], [c[0], c[1] + .7, c[2], .84, .05, .64, c[4] || 0, 0, 0, k]); if (!c[4]) [-.52, .52].forEach(function (o) { [-.35, .35].forEach(function (z) { w.push([c[0] + o, c[1] + .16, c[2] + z, .32, .32, .1]); }); }); }); many(g, M.any, b.concat(t)); if (w.length) many(g, M.tyre, w, TW); }
    var MARKP = [[17, 12, 66, 104], [12, 196, 66, 48], [178, 12, 66, 48], [178, 140, 66, 104]];
    function mark(g, scale, m1, m2) { /* the Halyard mark, lying flat */
      var m = new T.Group(); MARKP.forEach(function (q) { box(m, q[2], 8, q[3], q[0] + q[2] / 2 - 128, 0, q[1] + q[3] / 2 - 128, m1, false); });
      var s = new T.Shape(); s.moveTo(12, 128); s.lineTo(78, 128); s.bezierCurveTo(128, 128, 128, 72, 178, 72); s.lineTo(244, 72); s.lineTo(244, 128); s.lineTo(178, 128); s.bezierCurveTo(128, 128, 128, 184, 78, 184); s.lineTo(12, 184); s.closePath();
      var e = new T.ExtrudeGeometry(s, { depth: 14, bevelEnabled: false }); e.rotateX(Math.PI / 2); e.translate(-128, 14, -128); m.add(new T.Mesh(e, m2)); m.scale.setScalar(scale); g.add(m); return m;
    }

    /* ---- containers: ribbed steel, drawn once and shared by every box */
    function ribs(n, doors) {
      var c = document.createElement('canvas'); c.width = 512; c.height = 256; var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 512, 256);
      if (doors) { x.fillStyle = 'rgba(0,0,0,.16)'; x.fillRect(252, 0, 8, 256); [110, 200, 312, 402].forEach(function (v) { x.fillStyle = 'rgba(0,0,0,.2)'; x.fillRect(v, 14, 9, 228); x.fillStyle = 'rgba(255,255,255,.5)'; x.fillRect(v + 9, 14, 4, 228); }); }
      else for (var i = 0; i < n; i++) { var w = 512 / n; x.fillStyle = 'rgba(0,0,0,.17)'; x.fillRect(i * w, 0, w * .34, 256); x.fillStyle = 'rgba(0,0,0,.07)'; x.fillRect(i * w + w * .34, 0, w * .2, 256); }
      x.strokeStyle = 'rgba(0,0,0,.2)'; x.lineWidth = 14; x.strokeRect(0, 0, 512, 256); var t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
    }
    var tS = ribs(20), tL = ribs(40), tT = ribs(16), tD = ribs(0, true);
    var skin = function (side) { var f = function (t) { return new T.MeshLambertMaterial({ map: t }); }; return [f(tD), f(tD), f(tT), f(tT), f(side), f(side)]; };
    var skinS = skin(tS), skinL = skin(tL), gS = new T.BoxGeometry(2.44, 1.02, .97), gL = new T.BoxGeometry(4.94, 1.02, .97);
    var PAL = [C.navy, C.navy, C.orange, C.orange, C.yellow, C.blue, C.blue, C.green, C.white, C.red, C.teal];
    var ORX = new T.Color(C.orange).getHexString(), gD = new T.PlaneGeometry(1.9, .42), mD = (function () { var g = new T.Group(); return words(g, 'HALYARD', 1.9, .42, 0, 0, 0).material; })();
    function fleet(g, list) { /* list: [x, y, z, long?, colour?, turned?] */
      [0, 1].forEach(function (L) {
        var a = list.filter(function (b) { return !!b[3] === !!L; }); if (!a.length) return;
        var im = new T.InstancedMesh(L ? gL : gS, L ? skinL : skinS, a.length), m = new T.Matrix4(), q = new T.Quaternion(), up = new T.Vector3(0, 1, 0), col = new T.Color();
        a.forEach(function (b, i) { q.setFromAxisAngle(up, b[5] ? Math.PI / 2 : 0); m.compose(new T.Vector3(b[0], b[1] + .53, b[2]), q, new T.Vector3(1, 1, 1)); im.setMatrixAt(i, m); im.setColorAt(i, col.set(b[4] || PAL[Math.floor(rnd() * PAL.length)])); });
        im.castShadow = im.receiveShadow = true; g.add(im);
        var own = []; a.forEach(function (b, i) { if (b[5]) return; im.getColorAt(i, col); if (col.getHexString() === ORX) own.push(b); }); if (own.length) { var de = new T.InstancedMesh(gD, mD, own.length); own.forEach(function (b, i) { m.makeTranslation(b[0] + (L ? -.9 : 0), b[1] + .56, b[2] + .492); de.setMatrixAt(i, m); }); g.add(de); }
      });
    }
    function one(long, colour) { var m = (long ? skinL : skinS).map(function (x) { var y = x.clone(); y.color.set(colour); return y; }), b = new T.Mesh(long ? gL : gS, m); b.castShadow = true; if (colour === C.orange) { var d = new T.Mesh(gD, mD); d.position.set(long ? -.9 : 0, .03, .492); b.add(d); } return b; }

    /* ---- the sea */
    var wc = document.createElement('canvas'); wc.width = wc.height = 512; var wx = wc.getContext('2d'); wx.fillStyle = '#fff'; wx.fillRect(0, 0, 512, 512); wx.lineCap = 'round';
    for (var i = 0; i < 150; i++) { var px = rnd() * 512, py = rnd() * 512, l = 8 + rnd() * 26; wx.strokeStyle = rnd() > .5 ? 'rgba(120,175,192,.20)' : 'rgba(80,150,172,.13)'; wx.lineWidth = 1.6 + rnd() * 1.6; [-512, 0, 512].forEach(function (o) { wx.beginPath(); wx.moveTo(px + o, py); wx.quadraticCurveTo(px + o + l / 2, py - 3.5, px + o + l, py); wx.stroke(); }); }
    var wt = new T.CanvasTexture(wc); wt.wrapS = wt.wrapT = T.RepeatWrapping; wt.repeat.set(32, 32); wt.anisotropy = 8; wt.colorSpace = T.SRGBColorSpace;
    var sea = new T.Mesh(new T.PlaneGeometry(1100, 1100), new T.MeshLambertMaterial({ color: SEA, map: wt })); sea.rotation.x = -Math.PI / 2; sea.position.x = 150; sea.receiveShadow = true; S.add(sea);

    /* ---- the ship */
    function hull(len, beam, h, m, flare) {
      var s = new T.Shape(), b = beam / 2; s.moveTo(-len / 2, -b * .86); s.quadraticCurveTo(-len / 2 + .3, -b, -len / 2 + 2.4, -b); s.lineTo(len / 2 - 9, -b); s.quadraticCurveTo(len / 2 - 2.6, -b * .8, len / 2, 0); s.quadraticCurveTo(len / 2 - 2.6, b * .8, len / 2 - 9, b); s.lineTo(-len / 2 + 2.4, b); s.quadraticCurveTo(-len / 2 + .3, b, -len / 2, b * .86); s.closePath();
      var g = new T.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, steps: 5, curveSegments: 14 }); g.rotateX(-Math.PI / 2); var p = g.attributes.position;
      for (var i = 0; i < p.count; i++) { var x = p.getX(i), y = p.getY(i), k = 1 - y / h, f = Math.max(0, (x - len / 2 + 11) / 11); p.setX(i, x - f * f * k * flare); p.setZ(i, p.getZ(i) * (1 - f * k * .28)); }
      g.computeVertexNormals(); var me = new T.Mesh(g, m); me.castShadow = me.receiveShadow = true; return me;
    }
    var ship = new T.Group(); S.add(ship);
    var h1 = hull(46, 8.6, 3.1, M.navy, 2.4); h1.position.y = .55; ship.add(h1); var h0 = hull(44.8, 8.3, .75, M.orange, .4); h0.position.set(-.7, -.15, 0); ship.add(h0);
    var deck = hull(45.2, 8, .12, mat('#7E3F33'), 0); deck.position.y = 3.62; ship.add(deck);
    box(ship, 1.2, .55, 5, 20.2, 3.7, 0, M.white); box(ship, .3, 2.6, .3, 20.6, 3.7, 0, M.white);
    var house = new T.Group(); house.position.set(-13.4, 3.7, 0); ship.add(house);
    box(house, 3.2, 6.6, 7.2, 0, 0, 0, M.white); for (i = 0; i < 4; i++) box(house, 3.26, .34, 6.2, 0, .9 + i * 1.25, 0, M.glass, false);
    box(house, 2.6, 1.3, 9.4, .15, 6.6, 0, M.white); box(house, 2.68, .56, 8.8, .2, 7, 0, M.glass, false); box(house, 1.6, .3, 4, 0, 7.9, 0, M.white); box(house, .22, 2.6, .22, 0, 8.2, 0, M.steel); box(house, .16, .16, 2.4, 0, 9.8, 0, M.steel);
    box(ship, 2.6, 5.4, 3, -17.2, 3.7, 0, M.navy); box(ship, 2.64, 1.5, 3.04, -17.2, 7, 0, M.orange); box(ship, .5, 1, .5, -17.4, 9.1, .6, M.dark); box(ship, .5, 1, .5, -17.4, 9.1, -.6, M.dark);
    var load = [], bays = [15.2, 10.05, 4.9, -.25, -5.4], top = [2, 4, 5, 5, 5];
    bays.forEach(function (bx, bi) { for (var r = 0; r < 8; r++) { var z = -3.5 + r, n = Math.max(1, top[bi] - (rnd() > .62 ? 1 : 0) - (rnd() > .85 ? 1 : 0)); if (bi === 0 && (r < 1 || r > 6)) continue; if (bi === 1 && r > 4) n = 2; for (var y = 0; y < n; y++) rnd() > .3 ? load.push([bx, 3.75 + y * 1.05, z, 1]) : load.push([bx - 1.26, 3.75 + y * 1.05, z], [bx + 1.24, 3.75 + y * 1.05, z]); } });
    for (var r = 0; r < 8; r++) for (var y = 0; y < 3; y++) load.push([-20.4, 3.75 + y * 1.05, -3.5 + r]);
    var SLOT = [-.5, 1.5], lost = 0; load = load.filter(function (b) { var hit = Math.abs(b[0] - 4.9) < 2 && SLOT.indexOf(b[2]) > -1 && b[1] > 6.8; if (hit) lost++; return !hit; }); SLOT.forEach(function (z, i) { load.push([4.9, 6.9, z, 1, i ? C.white : C.blue]); });
    fleet(ship, load); while (lost--) rnd();
    words(ship, 'HALYARD', 13, 1.7, -1.5, 2.25, 4.325); words(ship, 'SELAT MAS', 4.6, .72, -23.02, 2.7, 0, -Math.PI / 2); words(ship, 'SINGAPORE', 3, .42, -23.02, 2, 0, -Math.PI / 2);
    (function () { /* rails, lashing bridges, cabins, boats, winches */
      var st = [], wt2 = [], gl = [], x, y, z; [-4.22, 4.22].forEach(function (z) { for (x = -21; x <= 12.6; x += 1.4) st.push([x, 3.72, z, .06, .62, .06]); st.push([-4.2, 4.3, z, 33.7, .05, .05], [-4.2, 4.02, z, 33.7, .04, .04]); });
      [17.9, 12.62, 7.47, 2.32, -2.83, -7.98].forEach(function (x, i) { var h = i < 1 ? 2.2 : 3.5; for (z = -4; z <= 4; z += 2) st.push([x, 3.72, z, .1, h, .1]); st.push([x, 3.72 + h, 0, .22, .08, 8.2], [x, 3.72 + h * .5, 0, .18, .06, 8.2]); });
      for (y = 0; y < 4; y++) { for (z = -2.7; z <= 2.8; z += .9) gl.push([-15.03, 4.62 + y * 1.25, z, .05, .5, .5]); for (x = -14.4; x <= -12.2; x += .72) gl.push([x, 4.62 + y * 1.25, 3.62, .42, .5, .05]); wt2.push([-15.35, 4.35 + y * 1.25, 0, .7, .07, 7.2]); for (z = -3.5; z <= 3.6; z += 1.4) st.push([-15.68, 4.4 + y * 1.25, z, .04, .42, .04]); st.push([-15.68, 4.82 + y * 1.25, 0, .04, .04, 7.2]); }
      many(ship, M.steel, st); many(ship, M.glass, gl, null, false);
      wt2.push([-13.4, 13.9, 0, .1, .1, 1.7], [-13, 12.6, 1.2, .5, .5, .5], [-13, 12.6, -1.2, .5, .5, .5], [20.6, 6.2, 0, .12, .12, 1.4], [18.9, 3.7, 1.7, .9, .5, .6], [18.9, 3.7, -1.7, .9, .5, .6]); many(ship, M.white, wt2);
      many(ship, M.orange, [[-16.6, 5.1, 3.95, 2.1, .62, .72], [-16.6, 5.65, 3.95, 1.5, .3, .6], [-16.6, 5.1, -3.95, 2.1, .62, .72], [-17.2, 9.02, 0, 2.7, .1, 3.1]]); many(ship, M.steel, [[-17.4, 4.9, 3.95, .1, 1.5, .1], [-15.8, 4.9, 3.95, .1, 1.5, .1]]);
      var mk = mark(ship, .0085, M.white, M.orange); mk.rotation.x = Math.PI / 2; mk.position.set(-17.2, 5.6, 1.56);
      many(ship, M.white, [[17.2, 2.3, 3.0, .08, .9, .08, .5], [-21.6, 1.4, 4.33, .5, .06, .03], [-21.6, 1.75, 4.33, .5, .06, .03], [-21.6, 2.1, 4.33, .5, .06, .03]], null, false);
      folk(ship, [[-9.3, 3.72, 4, 0, 1], [6.9, 3.72, 4.02, 0, -1], [17.2, 3.72, 1.2, 0, 2], [-15.4, 9.45, 2.2, '#F6F7F6', -1.6]]);
      var foam = hull(47.6, 9.7, .02, new T.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: .42, depthWrite: false }), 0); foam.castShadow = false; foam.position.set(-.6, .03, 0); ship.add(foam); })();

    /* ---- a gantry crane, legs astride the quay edge, boom out over the ship */
    function crane(x, z, tint, no) {
      var g = new T.Group(); g.position.set(x, 1.6, z); S.add(g); var m = mat(tint || '#F4F5F3');
      [-3.4, 3.4].forEach(function (a) { [0, 9].forEach(function (b) { box(g, .62, 17, .62, a, 0, b, m); box(g, 1.7, .6, .9, a, 0, b, M.dark); }); box(g, .5, .5, 9, a, 6, 4.5, m); box(g, .5, .5, 9, a, 16.6, 4.5, m); var d = box(g, .34, 12.4, .34, a, 5.3, 4.5, m); d.rotation.x = .78; });
      [0, 9].forEach(function (b) { box(g, 7.4, .6, .5, 0, 8, b, m); box(g, 7.4, .7, .6, 0, 16.6, b, m); });
      [-1.3, 1.3].forEach(function (a) { box(g, .5, .75, 30, a, 17.3, -2.2, m); box(g, .56, .5, 2.4, a, 17.42, -16.2, M.orange); });
      for (var k = 0; k < 9; k++) box(g, 2.6, .28, .28, 0, 17.4, -16 + k * 3.4, m);
      box(g, 3.8, 2.4, 4, 0, 18, 9, M.white); box(g, 3.86, .5, 4.06, 0, 19, 9, M.orange, false);
      [-1.3, 1.3].forEach(function (a) { box(g, .36, 7, .36, a, 17.6, 0, m); [[-7.6, 1.13], [5.4, -.95]].forEach(function (q) { var s = box(g, .14, q[0] < 0 ? 16.5 : 12.4, .14, a, 17.3, q[0], m); s.position.y = 21.1; s.rotation.x = q[1]; }); });
      (function () { var st = [], w = [], k; [-3.4, 3.4].forEach(function (a) { [0, 9].forEach(function (b) { [-.95, -.32, .32, .95].forEach(function (o) { w.push([a + o * .9, .18, b, .5, .5, .5]); }); }); });
        for (k = 0; k < 8; k++) st.push([3.95, 1 + k * 2, 7.4 + (k % 2) * .3, .5, .08, 2.6, 0, 0, k % 2 ? .75 : -.75]), st.push([3.95, 1.9 + k * 2, 8.7 - (k % 2) * 2.4, .7, .08, .8]);
        [-1.75, 1.75].forEach(function (a) { for (k = -16; k <= 12; k += 1.6) st.push([a, 18, k, .06, .7, .06]); st.push([a, 18.7, -2, .06, .06, 28.6], [a, 17.95, -2, .5, .06, 28.6]); }); for (k = 0; k < 14; k++) st.push([-3.4 + (k % 2 ? .2 : -.2), 9.2 + k * .5, 9.36, .5, .05, .05]);
        many(g, M.tyre, w, TW); many(g, M.steel, st); many(g, M.glass, [[1.95, 19.1, 8.4, .05, .7, .8], [1.95, 19.1, 9.8, .05, .7, .8], [-1, 19.1, 11.03, .8, .7, .05], [.6, 19.1, 11.03, .8, .7, .05]], null, false); many(g, M.yellow, [[-3.4, 0, 9.55, .66, .9, .1], [3.4, 0, 9.55, .66, .9, .1]]);
        words(g, no || '21', 2.2, 1.5, 0, 8.4, 9.33, 0, '#FFFFFF', C.navy); folk(g, [[3.95, 9.95, 6.2, 0, .4]]); })();
      var tr = new T.Group(); g.add(tr); box(tr, 3, .7, 2, 0, 16.6, 0, M.navy); box(tr, 1.3, 1.2, 1.3, 2, 15.2, 0, M.glass);
      var ropes = [[-1, -.35], [1, -.35], [-1, .35], [1, .35]].map(function (q) { var o = box(tr, .07, 1, .07, q[0], 0, q[1], M.dark, false); o.keep = true; return o; });
      var sp = new T.Group(); tr.add(sp); box(sp, 2.6, .28, 1, 0, 0, 0, M.yellow);
      g.lift = function (zz, yy) { tr.position.z = zz; sp.position.y = yy; ropes.forEach(function (o) { var h = 16.6 - yy; o.scale.y = h; o.position.y = yy + h / 2; }); }; g.sp = sp; g.lift(-9, 10); return g;
    }
    function truck(colour, boxc) {
      var g = new T.Group(); box(g, 6.6, .3, 1.05, -.6, .55, 0, M.dark); box(g, 1.5, 1.75, 1.2, 3.5, .55, 0, mat(colour)); box(g, .5, .62, 1.22, 4.02, 1.4, 0, M.glass, false); box(g, .16, .3, 1.24, 4.26, .5, 0, M.white, false);
      var wl = []; [-3.2, -2.35, 1.2, 2.05, 3.6].forEach(function (x) { [-.5, .5].forEach(function (z) { wl.push([x, .36, z, .72, .72, .24]); }); }); many(g, M.dark, wl, TW);
      many(g, M.steel, [[2.62, 1, .5, .1, 1.8, .1], [3.1, .5, .62, .8, .12, .1], [-3.86, .62, 0, .08, .2, 1.1]]); many(g, M.glass, [[3.62, 1.42, .605, .5, .46, .03], [3.62, 1.42, -.605, .5, .46, .03]], null, false); many(g, M.any, [[4.27, .72, .42, .04, .14, .2, 0, 0, 0, '#FFF3C9'], [4.27, .72, -.42, .04, .14, .2, 0, 0, 0, '#FFF3C9'], [-3.91, .66, .4, .04, .12, .2, 0, 0, 0, '#C8291B'], [-3.91, .66, -.4, .04, .12, .2, 0, 0, 0, '#C8291B'], [4.2, 1.5, .72, .06, .4, .12, 0, 0, 0, '#26333F'], [3.3, 2.3, 0, .8, .22, 1, 0, 0, 0, colour]]);
      if (boxc) { var b = one(true, boxc); b.position.set(-1, 1.38, 0); g.add(b); g.cargo = b; } return g;
    }
    var GROVE = []; function tree(x, z, s, y) { GROVE.push([x, y == null ? 1.6 : y, z, s || 1]); }
    function yard(x0, rows, cols, z0, max) { var a = []; for (var c = 0; c < cols; c++) for (var r = 0; r < rows; r++) { var n = Math.floor(rnd() * max) + 1; for (var y = 0; y < n; y++) a.push([x0 + c * 5.5, 1.62 + y * 1.05, z0 + r * 1.06 + Math.floor(r / 5) * 2.4, 1]); } fleet(S, a); }

    /* ---- Penjuru, Singapore: the quay is nearest to you, the ship lies beyond it */
    var QZ = 6.2;
    function quay(x, w, d) { box(S, w, 1.6, d, x, 0, QZ + d / 2, M.concrete); box(S, w, .5, .5, x, .7, QZ - .1, M.dark, false); for (var k = -w / 2 + 2; k < w / 2; k += 4) box(S, .5, .4, .5, x + k, 1.6, QZ + .6, M.dark); [2.2, 11.2].forEach(function (z) { box(S, w, .03, .16, x, 1.6, QZ + z, M.steel, false); }); }
    quay(-2, 162, 78);
    box(S, 162, .03, 4.6, -2, 1.6, QZ + 15.4, M.road, false); for (i = -80; i < 78; i += 3) box(S, 1.4, .02, .13, i, 1.63, QZ + 15.4, M.line, false);
    var c1 = crane(4.9, QZ + 2.2), c2 = crane(38, QZ + 2.2, 0, '22'), c3 = crane(-46, QZ + 2.2, 0, '20'); c2.lift(-6, 12.5); c3.lift(3, 9);
    yard(-60, 10, 5, QZ + 20, 4); yard(-29, 10, 3, QZ + 22, 3); yard(56, 10, 4, QZ + 20, 4);
    /* the warehouse, with the mark on its roof */
    var wh = new T.Group(); wh.position.set(25, 1.6, QZ + 30); S.add(wh); box(wh, 24, .05, 14, 0, 0, 0, M.floor, false);
    var low = new T.Group(), roof = new T.Group(); wh.add(low, roof); box(wh, 24, 5, .35, 0, 0, -6.82, M.wall); box(wh, .35, 5, 14, 11.82, 0, 0, M.wall); box(wh, 24.1, .9, .42, 0, 3.9, -6.84, M.navy); box(wh, .42, .9, 14.1, 11.84, 3.9, 0, M.navy);
    box(low, 24, 5, .35, 0, 0, 6.82, M.wall); box(low, .35, 5, 14, -11.82, 0, 0, M.wall); box(low, 24.1, .9, .42, 0, 3.9, 6.84, M.navy, false); box(low, .42, .9, 14.1, -11.84, 3.9, 0, M.navy, false);
    var docks = new T.Group(); wh.add(docks); (function () { var s = [], y = [], t = [], n = []; for (i = 0; i < 6; i++) { var x = -9.4 + i * 3.7; box(docks, 2.3, 2.6, .12, x, 0, 7.02, i === 2 ? M.dark : M.white, false); box(docks, 2.7, .2, 1, x, 2.8, 7.4, M.orange); if (i !== 2) for (var k = 0; k < 5; k++) s.push([x, .4 + k * .5, 7.09, 2.2, .04, .03]); t.push([x - 1.3, 0, 7.14, .22, 1.1, .3], [x + 1.3, 0, 7.14, .22, 1.1, .3]); y.push([x - 1.25, .012, 10.2, .12, .02, 6], [x + 1.25, .012, 10.2, .12, .02, 6]); words(docks, String(i + 1), .8, .6, x, 3.45, 7.03, 0, C.navy); } many(docks, M.steel, s, null, false); many(docks, M.tyre, t); many(wh, M.paint, y, null, false); })();
    var RM = { roof: M.roof.clone(), navy: M.navy.clone(), orange: M.orange.clone(), white: M.white.clone() }; Object.keys(RM).forEach(function (k) { RM[k].transparent = true; });
    box(roof, 24.6, .5, 14.6, 0, 5, 0, RM.roof); many(roof, RM.white, [[-9, 5.5, -4.6, 1.6, .8, 1.4], [-6.6, 5.5, -4.6, 1.6, .8, 1.4], [9.4, 5.5, 4.4, 1.6, .8, 1.4], [0, 5.5, -7.1, 24.6, .3, .3], [0, 5.5, 7.1, 24.6, .3, .3], [-12.1, 5.5, 0, .3, .3, 14.5], [12.1, 5.5, 0, .3, .3, 14.5]]); mark(roof, .036, RM.navy, RM.orange).position.y = 5.5;
    /* inside, under bond: four racks, three high, ten bays: 120 pallets */
    var RZ = [2.5, -.3, -3.1, -5.9], LV = [.1, 1.22, 2.34], slots = [], inn = new T.Group(); wh.add(inn);
    (function () { var p = [], b = []; RZ.forEach(function (z) { for (var i = 0; i <= 10; i++) [-.46, .46].forEach(function (o) { p.push([-9.9 + i * 1.5, .05, z + o, .1, 3.5, .1]); }); LV.forEach(function (y, k) { if (k) [-.46, .46].forEach(function (o) { b.push([-2.4, y - .1, z + o, 15, .12, .08]); }); }); LV.forEach(function (y) { for (var i = 0; i < 10; i++) slots.push([-9.15 + i * 1.5, y, z]); }); });
      many(inn, M.navy, p); many(inn, M.orange, b); many(inn, M.paint, [[-2.4, .055, 3.55, 16.4, .015, .16], [5.75, .055, -1.6, .16, .015, 10.4]], null, false);
      var f = []; for (var x = -10.4; x < 5; x += 1.4) f.push([x, .05, 3.55, .07, .8, .07]); many(inn, M.yellow, f); many(inn, M.any, [[-4, .72, 3.55, 14, .05, .05, 0, 0, 0, C.orange], [-4, .42, 3.55, 14, .05, .05, 0, 0, 0, C.orange]]);
      box(inn, 4, 2.3, 3.4, 9.4, .05, -4.7, M.white); many(inn, M.glass, [[7.38, .9, -4.7, .05, .9, 2.6], [9.4, .9, -2.98, 3.2, .9, .05]], null, false); many(inn, M.wood, [[9.6, .05, 1.2, 2.2, .75, .9]]); many(inn, M.any, [[9.1, .8, 1.2, .5, .34, .4, 0, 0, 0, '#D2AE82'], [9.9, .8, 1.1, .5, .42, .03, 0, 0, 0, '#26333F'], [10.3, .8, 1.3, .4, .26, .4, 0, 0, 0, '#D2AE82']]);
      goods(inn, [[7.2, .05, 5.7], [8.4, .05, 5.7], [9.6, .05, 5.7, 0, .5], [10.8, .05, 5.7], [-10.6, .05, 5.7, 0, .5], [-9.4, .05, 5.7]]); folk(inn, [[9.5, .05, 2.1, 0, Math.PI], [8.2, .05, 1.2, 0, 1.6], [6.6, .05, -1.4, 0, -1.6], [-7.6, .05, 4.6, 0, 3.4], [8, .05, 4.7, 0, .3], [-1, .05, 1.1, 0, 2.6]]); })();
    var KRAFT = ['#D2AE82', '#C99F6E', '#E9EDEE', '#D2AE82', '#8FBFD6', '#EE7A4C', '#DDBE98'], stW = many(inn, M.wood, slots.map(function (s) { return [s[0], s[1], s[2], 1.1, .1, .9]; })), stB = many(inn, M.any, slots.map(function (s, i) { return [s[0], s[1] + .1, s[2], 1.02, .74, .82, 0, 0, 0, KRAFT[(i * 5 + (i >> 2)) % 7]]; })), stT = many(inn, M.any, slots.map(function (s) { return [s[0], s[1] + .1, s[2], .1, .752, .84]; }), null, false);
    var stock = 86, stockTo = 86; stW.count = stB.count = stT.count = 86;
    var lf1 = lifter(C.orange, '#D2AE82'), lf2 = lifter(C.yellow, '#8FBFD6'); lf1.position.set(0, .05, 4.9); lf2.position.set(-6.6, .02, 9.4); lf2.rotation.y = Math.PI / 2; wh.add(lf1, lf2); folk(wh, [[-3.2, .02, 8.2, 0, 1.2], [-8.8, .02, 9, 0, .6]]);
    var t4 = truck('#F6F7F6', C.yellow); t4.position.set(23, 1.6, QZ + 41.2); t4.rotation.y = -Math.PI / 2; S.add(t4); for (i = 0; i < 6; i++) tree(-9 + (i % 2) * 2, QZ + 22 + i * 4.4, .9 + rnd() * .5); for (i = 0; i < 5; i++) tree(41 + (i % 2) * 1.6, QZ + 29 + i * 3.4, .9 + rnd() * .5);
    /* customs: a gate across the road */
    var arms = [];
    function post(x, z, label) {
      var g = new T.Group(); g.position.set(x, 1.6, z); S.add(g); [-4.7, 4.4].forEach(function (b, n) { box(g, 3, .24, 1.7, 0, 0, b, M.white); box(g, 2.2, 2.3, 1.4, .2, .24, b, M.white); box(g, 2.26, .85, 1.46, .2, 1.15, b, M.glass, false); box(g, 2.5, .16, 1.7, .2, 2.5, b, M.navy); });
      [-3.6, -1.8, 0, 1.8, 3.6].forEach(function (o) { box(g, 1.1, .3, 13.4, o, 5.2, -.1, M.navy); }); box(g, 9, .7, .3, 0, 5.05, 6.6, M.orange); box(g, 9, .7, .3, 0, 5.05, -6.8, M.orange); box(g, .3, .7, 13.6, -4.4, 5.05, -.1, M.navy); [[-3.8, -5.9], [3.8, -5.9], [-3.8, 5.7], [3.8, 5.7]].forEach(function (q) { box(g, .32, 5.1, .32, q[0], 0, q[1], M.steel); });
      words(g, label, 7.6, 1.05, 0, 5.42, 6.77, 0, '#FFFFFF', C.orange); words(g, label, 7.6, 1.05, -4.57, 5.42, -.1, -Math.PI / 2, '#FFFFFF', C.navy);
      [[-3.1, 1], [3.1, -1]].forEach(function (q) { var a = new T.Group(); a.position.set(1.7, 1.15, q[0] - .75 * -q[1] * -1); g.add(a); many(a, M.any, [0, 1, 2, 3, 4].map(function (i) { return [0, 0, q[1] * (.3 + i * .58), .13, .15, .58, 0, 0, 0, i % 2 ? '#FFFFFF' : C.orange]; })); a.d = q[1]; arms.push(a); box(g, .3, 1.3, .3, 1.7, 0, a.position.z, M.yellow); });
      many(g, M.any, [[-1.6, 4.6, -2.4, .5, .5, .14, 0, 0, 0, '#26333F'], [-1.6, 4.7, -2.31, .28, .28, .04, 0, 0, 0, '#3FB27A'], [-1.62, 4.6, 2, .14, .5, .5, 0, 0, 0, '#26333F'], [-1.71, 4.7, 2, .04, .28, .28, 0, 0, 0, '#3FB27A']]); many(g, M.yellow, [[-2.2, 0, -3.7, .2, .8, .2], [-2.2, 0, 3.4, .2, .8, .2], [2.4, 0, -3.7, .2, .8, .2], [2.4, 0, 3.4, .2, .8, .2]]);
      folk(g, [[-1.9, 0, 3.1, '#6FAFD2', Math.PI], [-2.6, 0, -3.2, '#6FAFD2', .4], [3.4, 0, 6.6, '#6FAFD2', 2.4], [4.4, 0, 7, 0, -.8]]); goods(g, [[5.6, 0, 7, '#D2AE82'], [6.8, 0, 7.1, '#E9EDEE'], [6.8, 0, 8.2]]); many(g, M.wood, [[4, 0, 7.9, 1.8, .7, .8]]); many(g, M.any, [[3.7, .7, 7.9, .5, .03, .4, 0, 0, 0, '#FFFFFF'], [4.3, .7, 7.9, .4, .3, .35, 0, 0, 0, '#D2AE82']]); return g;
    }
    post(47, QZ + 15.4, 'CUSTOMS'); var t5 = truck('#F6F7F6', C.green); t5.position.set(42.4, 1.6, QZ + 16.5); S.add(t5);
    var runner = null, boats = [];
    /* life on the quay: crew, a stacker with a box, forklifts, lights, paint, cars */
    (function () {
      folk(S, [[-2.4, 1.6, QZ + 5], [-1.6, 1.6, QZ + 5.6, 0, 1.2], [11, 1.6, QZ + 4.4, 0, -1], [6.4, 1.6, QZ + 12.4, 0, .5], [-10.4, 1.6, QZ + 4, 0, 2], [-20, 1.6, QZ + 10.4, 0, 1], [30, 1.6, QZ + 5, 0, -2], [31, 1.6, QZ + 5.4, 0, 2], [16, 1.6, QZ + 19.6, 0, .2], [-14, 1.6, QZ + 20], [52, 1.6, QZ + 5, 0, 1], [10, 1.6, QZ + 40], [11, 1.6, QZ + 40.6, 0, -1.6], [-34, 1.6, QZ + 5], [58, 1.6, QZ + 4]]);
      var f = lifter(C.yellow, '#D2AE82'); f.position.set(13.5, 1.6, QZ + 9.6); S.add(f); runner = f; var f2 = lifter(C.orange); f2.position.set(-1, 1.6, QZ + 20.4); f2.rotation.y = 2.6; S.add(f2);
      var k = new T.Group(); k.position.set(-17, 1.6, QZ + 3.9); k.rotation.y = .28; S.add(k); many(k, M.any, [[-.4, .55, 0, 4.2, .7, 1.7, 0, 0, 0, C.yellow], [-1.9, 1.25, 0, 1.2, .5, 1.6, 0, 0, 0, C.yellow], [-.2, 1.25, .4, 1, 1, .8, 0, 0, 0, '#2B4B63'], [.9, 2.15, -.3, 5, .4, .5, 0, .42, 0, C.yellow]]); many(k, M.tyre, [[1.3, .5, .85, 1, 1, .4], [1.3, .5, -.85, 1, 1, .4], [-1.7, .42, .8, .84, .84, .34], [-1.7, .42, -.8, .84, .84, .34]], TW); box(k, .9, .2, 2.4, 3.1, 3.05, -.1, M.dark); var bx = one(false, C.orange); bx.rotation.y = Math.PI / 2; bx.position.set(3.2, 2.5, -.1); k.add(bx);
      lamps(S, [-70, -52, -36, -20, -3, 14, 30, 56, 72].map(function (x) { return [x, 1.6, QZ + 18.6, 7.4, -1]; }));
      var l = [], x; for (x = -80; x < 78; x += 5.5) l.push([x, 1.61, QZ + 8.4, .1, .015, 4.4]); for (x = -82; x < 79; x += 1.6) l.push([x, 1.61, QZ + 1.35, .8, .015, .16, .5]); many(S, M.paint, l, null, false);
      many(S, M.line, [[-79 + 78, 1.612, QZ + 13.05, 158, .012, .1], [-1, 1.612, QZ + 17.75, 158, .012, .1]].concat([0, 1, 2, 3, 4, 5].map(function (n) { return [-6, 1.615, QZ + 13.5 + n * .76, 2.4, .012, .4]; })), null, false);
      words(S, 'BERTH 21', 9, 1.6, -10, 1.63, QZ + 11.4 - 4.6, 0, '#7E8B92', null, -Math.PI / 2); words(S, 'SLOW', 2.6, 1.3, 27, 1.635, QZ + 14.3, 0, '#FFFFFF', null, -Math.PI / 2);
      var t = []; for (x = -80; x < 78; x += 4) t.push([x + 2, .75, QZ - .3, .9, .9, .3]); many(S, M.tyre, t, TW); cars(S, [0, 1, 2, 3, 4, 5, 6].map(function (n) { return [6.4, 1.6, QZ + 23 + n * 1.6]; })); many(S, M.line, [0, 1, 2, 3, 4, 5, 6, 7].map(function (n) { return [6.4, 1.61, QZ + 22.2 + n * 1.6, 2.4, .012, .07]; }), null, false);
      /* on the water: a tug standing by, a bumboat, channel buoys */
      function boat(x, z, ry, s, a, b) { var g = new T.Group(), h = hull(12, 3.6, 1.1, a, .7); g.add(h); box(g, 3, 1.3, 1.9, -.4, 1.1, 0, M.white); many(g, M.glass, [[-.4, 1.55, 0, 3.06, .5, 1.94]], null, false); box(g, 1.9, .9, 1.5, -.5, 2.4, 0, b); box(g, .1, 1.6, .1, -.6, 3.3, 0, M.steel); var t = []; for (var q = -4; q < 4; q += 1.2) t.push([q, .75, 1.86, .6, .6, .2]); many(g, M.tyre, t, TW); folk(g, [[2.6, 1.1, .2, 0, 1]]); g.position.set(x, -.2, z); g.rotation.y = ry; g.scale.setScalar(s); S.add(g); return g; }
      boat(31, -13, -.35, .82, M.orange, M.navy);
      [[.62, M.navy, M.orange, 0], [.5, M.green, M.white, .5]].forEach(function (q) { var b = boat(70, -24, 0, q[0], q[1], q[2]), wg = new T.BufferGeometry(); wg.setAttribute('position', new T.Float32BufferAttribute([5, .26, .5, -20, .26, 4.4, -20, .26, 3, 5, .26, -.5, -20, .26, -3, -20, .26, -4.4], 3)); var w = new T.Mesh(wg, new T.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: .5, side: T.DoubleSide, depthWrite: false })); b.add(w); boats.push([b, q[3]]); }); boat(232, 8.6, .12, .72, M.orange, M.white); boat(118, 21, .2, .6, M.green, M.white); boat(188, -19, 2.9, .6, M.navy, M.white);
      var bu = []; for (x = 64; x < 236; x += 24) bu.push([x, -.1, 11.4, .8, 1.5, .8, 0, 0, 0, '#3FA06D'], [x + 12, -.1, -11.4, .8, 1.5, .8, 0, 0, 0, '#D63A22']); many(S, M.any, bu, new T.ConeGeometry(.6, 1.2, 14).translate(0, .6, 0));
    })();

    /* ---- Changi Airfreight Centre: a freighter on its stand, being loaded */
    var AX = -210, belt = null, tugs = null;
    function site(x, z, w, d, m) { box(S, w, 1.6, d, x, 0, z, m || M.concrete); }

    /* ---- the Causeway to Johor */
    var KX = -210, KZ = 230, flow = [];
    (function () {
      site(KX - 78, KZ, 60, 90, M.green); site(KX + 80, KZ, 64, 90, M.green); box(S, 104, 1.7, 13.4, KX, 0, KZ, M.stone); box(S, 220, .06, 11.4, KX, 1.68, KZ, M.road, false);
      var l = [], x; for (x = -108; x < 108; x += 3) l.push([KX + x, 1.745, KZ - 2.9, 1.4, .012, .12], [KX + x, 1.745, KZ + 2.9, 1.4, .012, .12]); many(S, M.line, l.concat([[KX, 1.745, KZ - 5.5, 216, .012, .12], [KX, 1.745, KZ + 5.5, 216, .012, .12]]), null, false);
      box(S, 104, .5, .35, KX, 1.7, KZ, M.white); box(S, 104, .5, .3, KX, 1.7, KZ + 6.3, M.white); box(S, 104, .5, .3, KX, 1.7, KZ - 6.3, M.white); [7.4, 8.5].forEach(function (z) { var p = new T.Mesh(new T.CylinderGeometry(.42, .42, 104, 14), M.steel); p.rotation.z = Math.PI / 2; p.position.set(KX, 1.1, KZ + z); p.castShadow = p.receiveShadow = true; S.add(p); }); var rk = [], pr = []; for (x = -51; x < 52; x += 1.15) rk.push([KX + x, -.3, KZ + 9.5 + rnd() * .6, .7 + rnd() * .6, .7 + rnd() * .5, .8 + rnd() * .5, rnd() * 3]); for (x = -50; x < 52; x += 6) pr.push([KX + x, .1, KZ + 7.95, .4, 1.5, 2.2]); many(S, M.stone, rk); many(S, M.white, pr);
      lamps(S, [-44, -30, -16, -2, 12, 26, 40].map(function (x) { return [KX + x, 1.7, KZ, 5.6, 1]; }).concat([-44, -30, -16, -2, 12, 26, 40].map(function (x) { return [KX + x, 1.7, KZ, 5.6, -1]; })));
      var p = post(KX + 60, KZ, 'JOHOR BAHRU'); p.scale.set(1.15, 1.1, 1.25);
      var b = [], g = []; [[62, -24, 12, 7.4], [78, -26, 10, 9.4], [94, -22, 12, 6.4], [72, 24, 14, 8], [92, 26, 12, 12], [-66, -26, 14, 9], [-88, -24, 12, 14]].forEach(function (q, n) { b.push([KX + q[0], 1.6, KZ + q[1], q[2], q[3], 9, 0, 0, 0, ['#F3F1EA', '#E3EAEC', '#F0D9CB', '#F3F1EA'][n % 4]], [KX + q[0], 1.6 + q[3], KZ + q[1], q[2] + .4, .4, 9.4, 0, 0, 0, n % 2 ? '#12304F' : '#B9C6CB']); for (var y = 1.4; y < q[3] - 1; y += 1.7) for (var o = -q[2] / 2 + 1.2; o < q[2] / 2 - .6; o += 1.7) g.push([KX + q[0] + o, 1.6 + y, KZ + q[1] + 4.52, 1, .9, .06]); }); many(S, M.any, b); many(S, M.glass, g, null, false);
      var pa = []; for (x = 0; x < 9; x++) pa.push([KX + 53 + x * 6.4, 1.6, KZ + 13 + (x % 2) * 3, 1 + rnd() * .4], [KX - 53 - x * 5.4, 1.6, KZ + 12 + (x % 3) * 3, 1 + rnd() * .4]); palms(S, pa); for (x = 0; x < 9; x++) { tree(KX + 51 + rnd() * 4, KZ - 12 - x * 3, 1.2 + rnd() * .6); tree(KX - 52 - rnd() * 5, KZ - 12 - x * 3, 1.2 + rnd() * .6); }
      [['#E4481C', C.orange, -30, 1.6], ['#F6F7F6', C.blue, 14, 1.6], ['#E4481C', C.navy, 40, 4.2], ['#F6F7F6', C.yellow, -6, -1.6, 1], ['#6FAFD2', C.green, 30, -4.2, 1]].forEach(function (q) { var t = truck(q[0], q[1]); t.position.set(KX + q[2], 1.74, KZ + q[3]); if (q[4]) t.rotation.y = Math.PI; S.add(t); flow.push([t, q[4] ? -1 : 1, q[2]]); });
      [[-44, 4.3], [-20, 4.2], [-15, 1.5], [2, 4.3], [27, 1.6], [-40, -4.2, 1], [-24, -1.6, 1], [8, -4.2, 1], [20, -1.6, 1]].forEach(function (q) { var g = new T.Group(); cars(g, [[0, 0, 0, ['#F6F7F6', '#A8322A', '#C9D2D7', '#26333F'][Math.abs(q[0]) % 4]]]); g.position.set(KX + q[0], 1.74, KZ + q[1]); S.add(g); flow.push([g, q[2] ? -1 : 1, q[0]]); });
    })();
    var t1 = truck('#E4481C', C.blue), t2 = truck('#F6F7F6', C.navy); t1.position.set(3, 1.6, QZ + 14.3); t2.position.set(-30, 1.6, QZ + 16.6); t2.rotation.y = Math.PI; S.add(t1, t2);

    /* ---- the freighter overhead, for air */
    var tailMark = (function () { /* the same shapes as the logo in the header, reversed for navy */
      var c = document.createElement('canvas'); c.width = c.height = 256; var x = c.getContext('2d'); x.fillStyle = '#FFFFFF'; MARKP.forEach(function (q) { x.fillRect(q[0], q[1], q[2], q[3]); });
      x.fillStyle = '#F0532A'; x.fill(new Path2D('M12 128H78C128 128 128 72 178 72H244V128H178C128 128 128 184 78 184H12Z')); var t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
      return new T.MeshLambertMaterial({ map: t, transparent: true, polygonOffset: true, polygonOffsetFactor: -2 });
    })();
    function jet(ground) { var plane = new T.Group();
      var b = new T.Mesh(new T.CapsuleGeometry(1.25, 13, 8, 24), M.white); b.rotation.z = Math.PI / 2; b.castShadow = true; plane.add(b); box(plane, 11, .3, 2.54, -.4, -.15, 0, M.orange, false).scale.z = .995;
      var wing = function (sx, len, root, tip, sweep, x, y) { var s = new T.Shape(); s.moveTo(0, 0); s.lineTo(root, 0); s.lineTo(root - sweep, len); s.lineTo(root - sweep - tip, len); s.closePath(); var g = new T.ExtrudeGeometry(s, { depth: .22, bevelEnabled: false }); g.rotateX(sx * Math.PI / 2); var w = new T.Mesh(g, mat('#E6EBED')); w.position.set(x, y, 0); w.castShadow = true; plane.add(w); };
      wing(1, 9.5, 3.8, 1.2, 4.6, -1.2, -.35); wing(-1, 9.5, 3.8, 1.2, 4.6, -1.2, -.35); wing(1, 3.6, 1.9, .8, 1.9, -7.6, .5); wing(-1, 3.6, 1.9, .8, 1.9, -7.6, .5);
      var f = new T.Shape(); f.moveTo(0, 0); f.lineTo(3.8, 0); f.lineTo(1.6, 4.7); f.lineTo(-.6, 4.7); f.closePath(); var fg = new T.ExtrudeGeometry(f, { depth: .24, bevelEnabled: false }), fm = new T.Mesh(fg, M.navy); fm.position.set(-7.9, .8, -.12); fm.castShadow = true; plane.add(fm);
      var e = new T.CylinderGeometry(.55, .48, 1.9, 18); e.rotateZ(Math.PI / 2); [[1, 3.2], [1, -3.2], [-.9, 5.9], [-.9, -5.9]].forEach(function (q) { var o = new T.Mesh(e, M.navy); o.position.set(q[0], -1, q[1]); o.castShadow = true; plane.add(o); });
      box(plane, .5, .42, 1.6, 7.15, .42, 0, M.glass, false);
      [1, -1].forEach(function (z) { var l = new T.Mesh(new T.PlaneGeometry(2.05, 2.05), tailMark); l.position.set(-6.68, 2.62, z * .135); if (z < 0) l.rotation.y = Math.PI; plane.add(l); }); /* the mark itself, on both sides of the fin */
      var ring = new T.TorusGeometry(.5, .07, 8, 20); ring.rotateY(Math.PI / 2); many(plane, M.white, [[1.95, -1, 3.2, 1, 1, 1], [1.95, -1, -3.2, 1, 1, 1], [.05, -1, 5.9, 1, 1, 1], [.05, -1, -5.9, 1, 1, 1]], ring); many(plane, M.steel, [[.4, -.85, 3.2, 1.2, .6, .14], [.4, -.85, -3.2, 1.2, .6, .14], [-1.5, -.85, 5.9, 1.2, .6, .14], [-1.5, -.85, -5.9, 1.2, .6, .14]]);
      if (ground) { many(plane, M.steel, [[5.6, -2.35, 0, .16, 1.3, .16], [-1.4, -2.35, .95, .18, 1.4, .18], [-1.4, -2.35, -.95, .18, 1.4, .18]]); many(plane, M.tyre, [[5.6, -2.3, .16, .5, .5, .18], [5.6, -2.3, -.16, .5, .5, .18], [-1.1, -2.3, .95, .6, .6, .4], [-1.7, -2.3, .95, .6, .6, .4], [-1.1, -2.3, -.95, .6, .6, .4], [-1.7, -2.3, -.95, .6, .6, .4]], TW); box(plane, 2.2, 1.35, .12, 3.4, -.5, 1.2, M.dark, false); var dr = box(plane, 2.2, 1.35, .1, 3.4, .95, 1.5, M.white); dr.rotation.x = 1.15; dr.position.set(3.4, 1.35, 1.75); }
      return plane; }
    var plane = jet(); plane.position.set(-75, 24, -20); S.add(plane);
    (function () {
      site(AX, 0, 132, 92); box(S, 132, .04, 12, AX, 1.6, 34, M.green, false); box(S, 132, .04, 9, AX, 1.6, 22.4, M.road, false); var big = jet(true); big.scale.setScalar(1.5); big.position.set(AX, 1.6 + 3.8, 0); S.add(big); var far = jet(true); far.scale.setScalar(1.5); far.position.set(AX + 38, 5.4, 0); S.add(far);
      many(S, M.paint, [[AX + 2, 1.605, 0, 34, .012, .18], [AX + 9.6, 1.605, 0, .18, .012, 5], [AX + 40, 1.605, 0, 34, .012, .18], [AX, 1.605, 17.4, 130, .012, .16]], null, false); many(S, M.line, [[AX + 19, 1.605, 0, .16, .012, 30], [AX - 17, 1.605, 0, .16, .012, 30], [AX, 1.65, 18.2, 130, .012, .14], [AX, 1.65, 26.6, 130, .012, .14]].concat(Array.from({ length: 40 }, function (_, n) { return [AX - 60 + n * 3, 1.65, 22.4, 1.4, .012, .13]; })), null, false); words(S, '14', 3, 3, AX + 14, 1.62, 6.4, 0, '#E0A02C', null, -Math.PI / 2);
      /* the cargo terminal and the tower */
      box(S, 74, 7.5, 13, AX + 6, 1.6, -29, M.wall); box(S, 74.6, .5, 13.6, AX + 6, 9.1, -29, M.roof); box(S, 74.1, 1.1, 13.1, AX + 6, 7.6, -29, M.navy, false); words(S, 'AIRFREIGHT CENTRE', 17, 1, AX + 4, 8.16, -22.42); var d = [], s = []; for (var i = 0; i < 12; i++) { d.push([AX - 27 + i * 6, 1.6, -22.44, 4, 3.6, .12, 0, 0, 0, i % 5 === 2 ? '#26333F' : '#FFFFFF']); for (var k = 0; k < 6; k++) if (i % 5 !== 2) s.push([AX - 27 + i * 6, 2.1 + k * .55, -22.36, 3.9, .04, .04]); s.push([AX - 27 + i * 6, 9.6, -29 + (i % 2) * 3, 1.6, .8, 1.6]); } many(S, M.any, d); many(S, M.steel, s);
      var tw = new T.Mesh(new T.CylinderGeometry(1.2, 1.7, 17, 20), M.white); tw.position.set(AX + 33, 10, -17.6); tw.castShadow = true; S.add(tw); [[3, 2.3, 1.6, M.white, 18.6], [3.1, 2.8, 1.5, M.glass, 20.1], [3.4, 3.4, .35, M.navy, 21.1], [.8, .8, 1, M.white, 21.8]].forEach(function (q) { var c = new T.Mesh(new T.CylinderGeometry(q[0], q[1], q[2], 20), q[3]); c.position.set(AX + 33, q[4], -17.6); c.castShadow = true; S.add(c); });
      /* the loader at the cargo door, and the train of netted pallets */
      var ld = new T.Group(); ld.position.set(AX + 5.1, 1.6, 4.9); S.add(ld); many(ld, M.any, [[0, .35, 0, 3.4, .4, 4.6, 0, 0, 0, C.yellow], [1.9, .75, 1.4, .7, 1.3, 1, 0, 0, 0, C.yellow]]); many(ld, M.steel, [[-1.2, .7, 0, .14, 3, .14, 0, 0, .7], [1.2, .7, 0, .14, 3, .14, 0, 0, .7], [-1.2, .7, .4, .14, 3, .14, 0, 0, -.7], [1.2, .7, .4, .14, 3, .14, 0, 0, -.7]]); many(ld, M.tyre, [[-1.3, .3, 1.9, .6, .6, .4], [1.3, .3, 1.9, .6, .6, .4], [-1.3, .3, -1.9, .6, .6, .4], [1.3, .3, -1.9, .6, .6, .4]], TW);
      belt = new T.Group(); ld.add(belt); box(belt, 3, .2, 4.4, 0, 0, 0, M.steel); uld(belt, 0, .2, .2, '#F4F6F6');
      function uld(g, x, y, z, c) { box(g, 2.3, .1, 2.3, x, y, z, M.steel); box(g, 2.1, 1.5, 2.1, x, y + .1, z, mat(c)); var n = []; [-.7, 0, .7].forEach(function (o) { n.push([x + o, y + .1, z, .05, 1.52, 2.13], [x, y + .1, z + o, 2.13, 1.52, .05]); }); [.5, 1].forEach(function (h) { n.push([x, y + h, z, 2.14, .05, 2.14]); }); many(g, M.dark, n, null, false); }
      tugs = new T.Group(); tugs.position.set(AX - 4, 1.6, 11.6); S.add(tugs); many(tugs, M.any, [[7.6, .25, 0, 2, .55, 1.2, 0, 0, 0, C.orange], [7.2, .8, 0, .9, .75, 1.1, 0, 0, 0, '#2B4B63'], [7.2, 1.55, 0, 1.1, .08, 1.2, 0, 0, 0, C.orange]]); var wl = [[7, .25, .55, .5, .5, .2], [8.2, .25, .55, .5, .5, .2]]; ['#8FBFD6', '#D2AE82', '#E9EDEE', '#EE7A4C'].forEach(function (c, n) { var x = 4.4 - n * 3.1; box(tugs, 2.6, .16, 2.4, x, .34, 0, M.dark); uld(tugs, x, .5, 0, c); wl.push([x - .8, .18, 1.1, .36, .36, .16], [x + .8, .18, 1.1, .36, .36, .16]); box(tugs, .7, .08, .1, x + 1.6, .36, 0, M.steel); }); many(tugs, M.tyre, wl, TW);
      folk(S, [[AX + 8.4, 1.6, 5.4, 0, -1.6], [AX + 2, 1.6, 7.4, 0, 2.4], [AX + 13, 1.6, 1, 0, -1.6], [AX - 6, 1.6, 8.8, 0, .6], [AX - 11, 1.6, 13.8, 0, 1.6], [AX - 9, 1.6, -4], [AX + 12, 1.6, -18, 0, 1], [AX - 20, 1.6, -19]]); var cn = []; [[11, 3.4], [11, -3.4], [-4, 12.4 - 3], [-3, -9.6], [6, -9], [-13, 2.6], [-13, -2.6]].forEach(function (q) { cn.push([AX + q[0], 1.6, q[1], .5, .7, .5]); }); many(S, M.orange, cn, new T.ConeGeometry(.5, 1, 12).translate(0, .5, 0));
      post(AX + 21, 22.4, 'CUSTOMS'); var t7 = truck('#F6F7F6', C.orange); t7.position.set(AX + 15.6, 1.6, 23.5); S.add(t7); /* air cargo is cleared here, before the apron */
      var f = lifter(C.orange, '#D2AE82'); f.position.set(AX - 14, 1.6, -15); f.rotation.y = .9; S.add(f); cars(S, [[AX - 24, 1.64, 24.4], [AX + 48, 1.64, 20.4], [AX - 40, 1.64, 24.4]]); for (i = 0; i < 12; i++) tree(AX - 58 + i * 10.4, 33 + rnd() * 4, 1.1 + rnd() * .5); lamps(S, [-36, -14, 42].map(function (x) { return [AX + x, 1.6, 17.6, 8, -1]; }));
    })();

    /* ---- the line on the water: rope behind the ship, a pale course ahead */
    var X0 = 0, X1 = 260, LZ = 0;
    var rc = document.createElement('canvas'); rc.width = 64; rc.height = 32; var rx = rc.getContext('2d'); rx.fillStyle = '#EE5426'; rx.fillRect(0, 0, 64, 32); rx.strokeStyle = '#BC3A12'; rx.lineWidth = 7; [-32, 0, 32, 64].forEach(function (o) { rx.beginPath(); rx.moveTo(o, 36); rx.lineTo(o + 26, -4); rx.stroke(); });
    var rt = new T.CanvasTexture(rc); rt.wrapS = T.RepeatWrapping; rt.colorSpace = T.SRGBColorSpace; rt.anisotropy = 8;
    var rope = new T.Mesh(new T.PlaneGeometry(1, 1.15), new T.MeshBasicMaterial({ map: rt })); rope.rotation.x = -Math.PI / 2; rope.position.y = .06; S.add(rope);
    var dash = new T.InstancedMesh(new T.PlaneGeometry(1.5, .3), new T.MeshBasicMaterial({ color: '#FFFFFF' }), 86), dm = new T.Matrix4().makeRotationX(-Math.PI / 2); for (i = 0; i < 86; i++) { dm.setPosition(X0 + i * 3.1, .05, LZ); dash.setMatrixAt(i, dm); } S.add(dash);
    var wkG = new T.BufferGeometry(); wkG.setAttribute('position', new T.Float32BufferAttribute([0, 0, 3.6, -34, 0, 9, -34, 0, 6.6, 0, 0, -3.6, -34, 0, -6.6, -34, 0, -9], 3)); wkG.computeVertexNormals(); var wake = new T.Mesh(wkG, new T.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false })); wake.position.y = .04; S.add(wake);

    /* ---- Tanjung Priok, and the door in Cikarang */
    quay(270, 96, 78); box(S, 96, .03, 4.6, 270, 1.6, QZ + 15.4, M.road, false); for (i = 224; i < 316; i += 3) box(S, 1.4, .02, .13, i, 1.63, QZ + 15.4, M.line, false);
    var c4 = crane(260, QZ + 2.2, '#7FB7D3', '7'), c5 = crane(240, QZ + 2.2, '#7FB7D3', '6'); c4.lift(-9, 11); c5.lift(2, 9); yard(228, 10, 4, QZ + 20, 4);
    var shop = new T.Group(); shop.position.set(287, 1.6, QZ + 30); S.add(shop); box(shop, 26, .06, 18, 0, 0, 0, M.green, false); box(shop, 14, 6.6, 9, 1, 0, 2, M.wall); box(shop, 14.6, .5, 9.6, 1, 6.6, 2, M.navy); box(shop, 9, .22, 2, 1, 3.3, 7.2, M.orange); box(shop, 2, 2.9, .2, 1, 0, 6.56, M.navy, false); [-3.6, 5.6].forEach(function (x) { box(shop, 4, 2, .2, x, .8, 6.56, M.glass, false); }); [-4.2, -.8, 2.6, 6].forEach(function (x) { box(shop, 1.7, 1.4, .2, x, 4.4, 6.56, M.glass, false); });
    box(shop, 3, .05, 3, 1, .05, 7.6, M.concrete, false); [-.4, 2.6].forEach(function (z) { box(shop, .2, 1.4, 1.7, -6.06, 4.4, z, M.glass, false); box(shop, .2, 2, 1.7, -6.06, .8, z, M.glass, false); }); box(S, 96, .03, 5, 270, 1.6, QZ + 44, M.road, false); for (i = 224; i < 316; i += 3) box(S, 1.4, .02, .13, i, 1.63, QZ + 44, M.line, false); [[-10, -5], [-10.6, 1], [10.6, -5], [11, 2.6], [-8.6, 7], [10, 7.6]].forEach(function (q) { tree(287 + q[0], QZ + 30 + q[1], 1.1 + rnd() * .5); });
    post(276, QZ + 15.4, 'BEA CUKAI'); var t6 = truck('#E4481C', C.orange); t6.position.set(271.6, 1.6, QZ + 16.5); S.add(t6);
    (function () { /* the kitchenware shop taking delivery, and its street */
      words(shop, 'DAPUR LUMEN', 7.4, .92, 1, 3.86, 6.52, 0, C.navy); many(shop, M.white, [-4.2, -.8, 2.6, 6].reduce(function (a, x) { a.push([x, 4.3, 6.62, 1.9, .08, .2], [x, 4.4, 6.68, .07, 1.4, .05]); return a; }, []).concat([[-3.6, .8, 6.68, .07, 2, .05], [5.6, .8, 6.68, .07, 2, .05], [-3.6, .7, 6.66, 4.2, .08, .3], [5.6, .7, 6.66, 4.2, .08, .3]]));
      many(shop, M.white, [[-3, 7.1, 1, 1.6, .9, 1.4], [-.9, 7.1, 1, 1.6, .9, 1.4], [1, 7.1, -2.6, 14.6, .3, .2], [1, 7.1, 6.7, 14.6, .3, .2], [-6.2, 7.1, 2, .2, .3, 9.4], [8.2, 7.1, 2, .2, .3, 9.4]]); var tk = new T.Mesh(new T.CylinderGeometry(1, 1, 1.7, 18), M.orange); tk.position.set(5.6, 8.6, .4); tk.castShadow = true; shop.add(tk);
      many(shop, M.any, [[-3.9, .9, 6.7, .5, .5, .1, 0, 0, 0, '#F0AE35'], [-2.7, .9, 6.7, .4, .8, .1, 0, 0, 0, '#E4481C'], [4.6, .9, 6.7, .7, .4, .1, 0, 0, 0, '#EEF1F1'], [6.2, .9, 6.7, .5, .7, .1, 0, 0, 0, '#6FAFD2']], null, false);
      goods(shop, [[3.7, .06, 9.4, '#D2AE82'], [5, .06, 9.5, '#D2AE82', .5], [3.8, .06, 10.6, '#E9EDEE', .6]]); folk(shop, [[2.6, .06, 9.2, '#6FAFD2', 1.4], [1.4, .06, 8.6, '#F6F7F6', .5], [4.9, .06, 11.2, 0, 2.8], [-4.6, .06, 10.4, '#6FAFD2', 1.6]]); var lf = lifter(C.yellow, '#D2AE82'); lf.position.set(-1.4, .06, 11); lf.rotation.y = 2.4; shop.add(lf);
      var hd = []; for (var i = 0; i < 9; i++) hd.push([-12.4 + (i % 2) * .1, .06, -8 + i * 1.7, .8, .8, 1.5, 0, 0, 0, '#5E9A72']); for (i = 0; i < 5; i++) hd.push([-11 + i * 1.7, .06, 8.6, 1.5, .7, .7, 0, 0, 0, '#6BA97D']); many(shop, M.any, hd);
      var b = [], g = []; [[262, 13, 7.6, '#F0D9CB', '#A8322A'], [308, 14, 5.4, '#E3EAEC', '#2F6E52']].forEach(function (q) { b.push([q[0], 1.6, QZ + 30, q[1], q[2], 10, 0, 0, 0, q[3]], [q[0], 1.6 + q[2], QZ + 30, q[1] + .6, .45, 10.6, 0, 0, 0, q[4]], [q[0] - 2, 1.6, QZ + 35.05, 3.4, 3, .1, 0, 0, 0, '#8FA0AB'], [q[0] + 3, 2 + q[2], QZ + 28, 1.6, .8, 1.4, 0, 0, 0, '#FFFFFF']); for (var x = -q[1] / 2 + 1.4; x < q[1] / 2 - 1; x += 2) g.push([q[0] + x, q[2] - .9, QZ + 35.05, 1.2, 1.1, .06]); for (var z = -3.6; z < 4; z += 2) g.push([q[0] - q[1] / 2 - .02, q[2] - .9, QZ + 30 + z, .06, 1.1, 1.2]); }); many(S, M.any, b); many(S, M.glass, g, null, false);
      palms(S, [[272.6, 1.6, QZ + 38, 1.2], [300.4, 1.6, QZ + 38.4, 1.1], [254, 1.6, QZ + 38.4, 1.15], [314, 1.6, QZ + 38.6, 1.2]]); cars(S, [[304, 1.6, QZ + 38.4], [307, 1.6, QZ + 38.4], [259, 1.6, QZ + 38.4], [300, 1.63, QZ + 45.2], [258, 1.63, QZ + 45.2]]); lamps(S, [246, 266, 299].map(function (x) { return [x, 1.6, QZ + 40.6, 5.4, 1]; }));
      folk(S, [[256, 1.6, QZ + 5], [266, 1.6, QZ + 6, 0, 1], [250, 1.6, QZ + 9, 0, 2]]); })();
    trees(S, GROVE);
    var t3 = truck('#E4481C', C.orange); t3.position.set(234, 1.6, QZ + 43); S.add(t3);

    /* ---- the desk: our own office with the roof off. One unit is a metre in here */
    var OX = -210, OZ = -230, wave = null, hands = [];
    (function () {
      var O = new T.Group(); O.position.set(OX, 1.6, OZ); S.add(O); box(S, 420, .1, 300, OX, 1.5, OZ, M.concrete, false); box(S, 420, .03, 7, OX, 1.6, OZ + 15, M.road, false); for (var i = -200; i < 200; i += 4) box(S, 1.8, .02, .16, OX + i, 1.63, OZ + 15, M.line, false);
      var P = function (list) { many(O, M.any, list.map(function (b) { return [b[0], b[1], b[2], b[3], b[4], b[5], b[7] || 0, 0, 0, b[6]]; })); };
      P([[0, 0, 0, 19, .18, 11, '#DCC7A6'], [0, .18, -5.4, 19, 3.5, .24, '#F7F8F6'], [9.4, .18, 0, .24, 3.5, 11, '#ECEFEE'], [0, 3.68, -5.4, 19.1, .16, .34, C.navy], [9.4, 3.68, 0, .34, .16, 11.1, C.navy], [0, .18, -5.26, 18.8, .16, .06, C.navy], [9.26, .18, 0, .06, .16, 10.8, C.navy]]);
      for (i = -8; i < 9; i += 1.6) box(O, .02, .01, 10.7, i, .18, 0, M.wood, false);
      [-3.3, 0, 3.3].forEach(function (z) { P([[9.25, 1.2, z, .06, 1.8, 2.4, '#FFFFFF'], [9.2, 1.3, z, .06, 1.6, 2.2, '#B4DCE6'], [9.17, 1.3, z, .05, 1.6, .07, '#FFFFFF']]); });
      /* the board: what closes next */
      var c = document.createElement('canvas'); c.width = 1024; c.height = 420; var x = c.getContext('2d'); x.fillStyle = '#0E2846'; x.fillRect(0, 0, 1024, 420); x.textBaseline = 'middle'; x.font = '600 44px "Hanken Grotesk", Arial'; x.fillStyle = '#9CC3D6'; x.fillText('Closing next', 48, 52); x.font = '700 58px "Hanken Grotesk", Arial';
      [['Port Klang', 'Mon 16:00', '#F0AE35'], ['Bangkok', 'Tue 12:00', '#fff'], ['Ho Chi Minh City', 'Wed 12:00', '#fff'], ['Jakarta', 'Thu 12:00', '#fff']].forEach(function (q, n) { var y = 130 + n * 76; x.fillStyle = q[2]; x.textAlign = 'left'; x.fillText(q[0], 48, y); x.textAlign = 'right'; x.fillText(q[1], 976, y); });
      var t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; P([[-4.2, .98, -5.24, 6.5, 2.44, .1, '#26333F']]); var bd = new T.Mesh(new T.PlaneGeometry(6.2, 2.54 * .9), new T.MeshLambertMaterial({ map: t })); bd.position.set(-4.2, 2.2, -5.17); O.add(bd);
      /* the clock keeps Singapore time */
      var ck = new T.Mesh(new T.CylinderGeometry(.62, .62, .1, 32), M.navy), cf = new T.Mesh(new T.CylinderGeometry(.53, .53, .12, 32), M.white); [ck, cf].forEach(function (m) { m.rotation.x = Math.PI / 2; m.position.set(.9, 2.5, -5.2); O.add(m); });
      [[.075, .32, M.navy], [.05, .45, M.orange]].forEach(function (q) { var p = new T.Group(), b = new T.Mesh(new T.BoxGeometry(q[0], q[1], .03), q[2]); b.keep = true; b.position.y = q[1] / 2; p.add(b); p.position.set(.9, 2.5, -5.11); O.add(p); hands.push(p); });
      var lg = mark(O, .0088, M.navy, M.orange); lg.rotation.x = Math.PI / 2; lg.position.set(5.1, 2.3, -5.24);
      /* people: [x, z, facing, shirt, hair, seated] */
      function crew(list) {
        var a = [], hd = []; list.forEach(function (p, n) {
          var f = p[2], s = Math.sin(f), k = Math.cos(f), up = p[5] ? .6 : .98, at = function (side, fwd, y, w, hh, d, col) { a.push([p[0] + side * k + fwd * s, y, p[1] - side * s + fwd * k, w, hh, d, f, 0, 0, col]); };
          if (p[5]) { [-.11, .11].forEach(function (o) { at(o, .2, .5, .17, .16, .5, '#26333F'); at(o, .42, .18, .15, .36, .16, '#26333F'); }); [-.29, .29].forEach(function (o) { at(o, .2, .88, .11, .11, .46, p[3]); }); at(0, -.02, .5, .58, .09, .56, '#8FA0AB'); at(0, -.32, .62, .54, .62, .08, '#3B5063'); at(0, 0, .18, .1, .34, .1, '#26333F'); }
          else { [-.12, .12].forEach(function (o) { at(o, 0, .18, .19, .82, .2, '#26333F'); }); at(.31, .04, up + .06, .12, .56, .14, p[3]); if (!p[6]) at(-.31, .04, up + .06, .12, .56, .14, p[3]); }
          at(0, 0, up, .5, .64, .29, p[3]); at(0, .02, up + .6, .16, .12, .16, SKIN[n % 3]);
          hd.push([p[0], up + .84, p[1], .36, .4, .36, 0, 0, 0, SKIN[n % 3]], [p[0] - .045 * s, up + .885, p[1] - .045 * k, .4, .4, .4, 0, 0, 0, p[4]]); if (p[7]) hd.push([p[0] - .14 * s, up + .66, p[1] - .14 * k, .34, .5, .24, f, 0, 0, p[4]]);
          at(-.2, .01, up + .77, .07, .15, .13, '#E4481C'); at(.2, .01, up + .77, .07, .15, .13, '#E4481C'); at(0, -.01, up + 1.07, .16, .03, .06, '#26333F');
        }); many(O, M.any, a); many(O, M.any, hd, HEAD);
      }
      /* two rows of desks, back to back */
      var d = [], lit = []; [-6.4, -3.6, -.8].forEach(function (X, n) { [[-1.95, 1], [-.75, -1]].forEach(function (q) { var z = q[0], e = q[1];
        d.push([X, .9, z, 2.6, .08, 1.1, '#FFFFFF'], [X - 1.2, .18, z, .08, .72, .9, '#C9D2D7'], [X + 1.2, .18, z, .08, .72, .9, '#C9D2D7'], [X - .34, 1.14, z + e * .22, 1, .6, .05, '#26333F'], [X - .34, .98, z + e * .22, .1, .2, .1, '#8FA0AB'], [X + .62, 1.1, z + e * .24, .66, .5, .05, '#26333F'], [X + .62, .98, z + e * .24, .1, .16, .1, '#8FA0AB'], [X - .3, .98, z - e * .2, .62, .03, .2, '#C9D2D7'], [X + .98, .98, z - e * .16, .12, .15, .12, n % 2 ? '#F0AE35' : '#E4481C'], [X + .5, .98, z - e * .24, .3, .03, .4, '#EEF1F1']);
        lit.push([X - .34, 1.18, z + e * (.22 - .035), .92, .52, .02, '#BFE3EA'], [X + .62, 1.13, z + e * (.24 - .035), .6, .43, .02, '#F6E3BE']); }); d.push([X, .98, -1.35, 2.6, .34, .05, '#9CC3D6']); }); P(d); many(O, M.any, lit.map(function (b) { return [b[0], b[1], b[2], b[3], b[4], b[5], 0, 0, 0, b[6]]; }), null, false);
      crew([[-6.7, -2.85, 0, '#6FAFD2', '#1E1A1A', 1], [-3.9, -2.85, 0, '#F0AE35', '#2B211D', 1, 0, 1], [-1.1, -2.85, 0, '#F6F7F6', '#1E1A1A', 1], [-6.7, .15, Math.PI, '#2F6E52', '#1E1A1A', 1], [-1.1, .15, Math.PI, '#E9EDEE', '#2B211D', 1, 0, 1], [.9, -3.7, .5, '#6FAFD2', '#1E1A1A'], [3.75, 1.35, -.5, '#E4481C', '#16233A', 0, 1, 1]]); P([[-3.9, .6, .3, .58, .09, .56, '#8FA0AB'], [-3.9, .72, .62, .54, .62, .08, '#3B5063'], [-3.9, .18, .3, .1, .42, .1, '#26333F']]);
      wave = new T.Group(); wave.position.set(3.75 - .3 * Math.cos(-.5), 1.56, 1.35 + .3 * Math.sin(-.5)); wave.rotation.y = -.5; var am = new T.Group(); [[.12, .52, .13, 0, .24, M.orange], [.13, .14, .13, 0, .55, mat(SKIN[1])]].forEach(function (q) { var b = new T.Mesh(new T.BoxGeometry(q[0], q[1], q[2]), q[5]); b.position.y = q[4]; b.castShadow = true; b.keep = true; am.add(b); }); wave.add(am); wave.arm = am; O.add(wave);
      /* the counter */
      P([[4.6, .18, 2.55, 6.2, 1.06, .8, C.navy], [4.6, 1.24, 2.5, 6.5, .09, 1.05, '#FFFFFF'], [4.6, .18, 2.97, 6.2, .1, .04, C.orange], [6.7, 1.33, 2.35, .9, .56, .05, '#26333F'], [6.7, 1.33, 2.35, .12, .1, .2, '#8FA0AB'], [2.2, 1.33, 2.5, .5, .04, .7, '#EEF1F1'], [2.3, 1.37, 2.5, .44, .03, .62, '#F6E3BE'], [5.3, 1.33, 2.6, .16, .2, .16, C.orange]]); words(O, 'HALYARD', 3.1, .62, 4.6, .74, 2.965, 0, '#FFFFFF');
      /* shelves, cartons, a ship in miniature, plants */
      var sh = [[7.6, .18, -5.0, 3, .06, .5, '#C39A6B'], [7.6, .95, -5.0, 3, .06, .5, '#C39A6B'], [7.6, 1.65, -5.0, 3, .06, .5, '#C39A6B'], [6.1, .18, -5.0, .06, 1.5, .5, '#C39A6B'], [9.1, .18, -5.0, .06, 1.5, .5, '#C39A6B']], K = [C.navy, C.orange, C.blue, C.yellow, '#FFFFFF', C.green]; for (i = 0; i < 26; i++) { var hh = .42 + rnd() * .14; sh.push([6.32 + (i % 13) * .2, i < 13 ? .24 : 1.01, -4.98, .15, hh, .36, K[Math.floor(rnd() * 6)]]); }
      sh.push([7.5, 1.71, -5, 1.9, .24, .34, C.navy], [7.5, 1.7, -5, 1.94, .08, .36, C.orange], [6.8, 1.95, -5, .22, .46, .3, '#FFFFFF']); for (i = 0; i < 5; i++) sh.push([7.12 + i * .27, 1.95, -5, .24, .15 + (i % 2) * .15, .3, K[(i * 2 + 1) % 6]]); sh.push([8.5, .18, 4.3, .5, .5, .5, '#FFFFFF'], [8.5, .68, 4.3, .42, .5, .42, '#B4DCE6']); P(sh);
      goods(O, [[-.2, .18, 3.5, '#D2AE82', .8], [-1.4, .18, 3.7, '#E9EDEE', .55], [-.15, 1.08, 3.5, '#D2AE82', .4]]);
      var pl = [], lv = []; [[-8.6, -4.5, 1], [2.6, -4.6, .9], [8.4, 1.1, 1], [-8.7, 3.9, 1.15]].forEach(function (q) { pl.push([q[0], .18, q[1], .56 * q[2], .5, .56 * q[2], C.orange]); for (var n = 0; n < 6; n++) { var a = n * 1.05; lv.push([q[0] + Math.cos(a) * .24 * q[2], .9 + (n % 3) * .3 * q[2], q[1] + Math.sin(a) * .24 * q[2], .34 * q[2], .4 * q[2], .34 * q[2], a, 0, 0, ['#5E9A72', '#6BA97D', '#548B68'][n % 3]]); } }); P(pl); many(O, M.any, lv, LEAF);
      var g = [], q; for (i = 0; i < 16; i++) { q = -44 + i * 6; if (Math.abs(q) > 13) { g.push([OX + q, 1.6, OZ + 9.6, 1.1 + rnd() * .4]); } } for (i = 0; i < 12; i++) g.push([OX - 40 + i * 7.4, 1.6, OZ - 11 - rnd() * 3, 1.3 + rnd() * .5]); trees(S, g); cars(S, [[OX - 16, 1.63, OZ + 13.4], [OX + 21, 1.63, OZ + 16.7]]);
    })();

    /* ---- the port at work: gulls, two people on their rounds, the radar */
    var gull = null, GN = 7, pair = new T.Group(), radar = new T.Group();
    (function () {
      var bg = new T.BoxGeometry(1, 1, 1), wg = new T.BoxGeometry(1, 1, 1); wg.translate(0, 0, .5); gull = [new T.InstancedMesh(bg, M.white, GN), new T.InstancedMesh(wg, M.white, GN * 2), new T.InstancedMesh(wg, M.steel, GN * 2)]; gull.forEach(function (g) { g.frustumCulled = false; S.add(g); });
      folk(pair, [[0, 0, -.36, '#F2642B', Math.PI / 2], [.12, 0, .36, '#6FAFD2', Math.PI / 2]]); S.add(pair);
      box(radar, .14, .16, 2.2, 0, 0, 0, M.white); radar.children[0].keep = true; radar.position.set(-13.4, 14.2, 0); ship.add(radar);
    })();
    var gp = new T.Vector3(), gs = new T.Vector3(), gq = new T.Quaternion(), gr = new T.Quaternion(), AXX = new T.Vector3(1, 0, 0), AXY = new T.Vector3(0, 1, 0), go = new T.Vector3();
    function fly(t) {
      for (var n = 0; n < GN; n++) {
        var a = t * (.2 + n % 3 * .025) + n * 2.4, r = 9 + n % 4 * 2.2, x = 25 + Math.cos(a) * r * 1.3, z = -9 + Math.sin(a) * r * .8, y = 15 + n % 3 * 1.7 + Math.sin(t * .5 + n) * .8, yaw = Math.atan2(-Math.cos(a) * .8, -Math.sin(a) * 1.5), beat = Math.sin(t * .37 + n * 1.9) > .1 ? .12 : Math.sin(t * 9 + n) * .55;
        gq.setFromAxisAngle(AXY, yaw); gp.set(x, y, z); _m.compose(gp, gq, gs.set(.8, .2, .2)); gull[0].setMatrixAt(n, _m);
        for (var k = 0; k < 2; k++) { var d = k ? -1 : 1; gr.setFromAxisAngle(AXY, yaw + (k ? Math.PI : 0)); gr.multiply(_q.setFromAxisAngle(AXX, -beat - .1)); _m.compose(gp, gr, gs.set(.34, .05, .72)); gull[1].setMatrixAt(n * 2 + k, _m); go.set(0, 0, .72).applyQuaternion(gr).add(gp); gr.multiply(_q.setFromAxisAngle(AXX, beat * .7 + .18)); _m.compose(go, gr, gs.set(.26, .045, .42)); gull[2].setMatrixAt(n * 2 + k, _m); }
      }
      gull.forEach(function (g) { g.instanceMatrix.needsUpdate = true; });
    }

    /* ---- still parts that share a parent and a paint are drawn together */
    (function () {
      var parents = []; S.traverse(function (o) { if (o.children.length > 1) parents.push(o); });
      parents.forEach(function (p) {
        var by = {}; p.children.forEach(function (c) { if (!c.isMesh || c.isInstancedMesh || c.keep || c.children.length || Array.isArray(c.material) || c.geometry.type !== 'BoxGeometry') return; var k = c.material.uuid + c.castShadow; (by[k] = by[k] || []).push(c); });
        Object.keys(by).forEach(function (k) { var a = by[k]; if (a.length < 2) return; var im = new T.InstancedMesh(UNIT, a[0].material, a.length), m = new T.Matrix4(), q = new T.Vector3(); a.forEach(function (c, i) { var g = c.geometry.parameters; c.updateMatrix(); m.makeTranslation(0, -.5, 0); m.premultiply(new T.Matrix4().makeScale(g.width, g.height, g.depth)); m.premultiply(c.matrix); im.setMatrixAt(i, m); p.remove(c); c.geometry.dispose(); }); im.castShadow = a[0].castShadow; im.receiveShadow = true; p.add(im); });
      });
    })();

    /* ---- what the crane is carrying */
    /* One turn, in seconds: set your box down, lift the arrival beside it, lower it to a truck,
       then take the next box off the next truck. The two places on deck swap each turn. */
    var held = null, back = null, mode = '', hero = false, REST = 4, TURN = 63, beat = 0, hz = -8.9, hy = 7.43, bay = 0, tone = 0, TONES = [C.orange, C.blue, C.yellow, C.orange, C.teal];
    var lane = truck('#2C7F8C'); lane.position.set(-80, 1.6, QZ + 6.7); lane.visible = false; S.add(lane);
    function put(b, where) { if (!b) return; b.on = where; b.rotation.y = 0; if (where === 'crane') { c1.sp.add(b); b.position.set(0, -.55, 0); } else if (where === 'truck') { lane.add(b); b.position.set(-1, 1.38, 0); } else { ship.add(b); b.position.set(4.9, 8.48, SLOT[where]); } }
    function drop1(b) { if (!b) return; if (b.parent) b.parent.remove(b); b.material.forEach(function (m) { m.dispose(); }); }
    function carry(m) {
      if (m === mode) return; mode = m; drop1(held); held = null;
      if (!back) back = one(true, C.blue); put(back, 1 - bay); lane.visible = false;
      if (m !== 'air' && m !== 'road') { held = one(m === 'f40', C.orange); put(held, 'crane'); beat = 0; }
    }
    function rest() { beat = REST; put(held, 'crane'); put(back, 1 - bay); lane.visible = false; hz = SLOT[bay] - 8.4; hy = 7.43; }
    var seg = function (a, b) { var x = (beat - a) / (b - a); return x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x); }, to = function (v, w, a, b) { return v + (w - v) * seg(a, b); };
    function work(dt, t) {
      var was = beat, a = SLOT[bay] - 8.4, b = SLOT[1 - bay] - 8.4, at = function (x) { return was < x && beat >= x; };
      if (held && sail < .01) { beat += dt * (hero ? 1 : 2.5); if (!hero && at(REST)) beat = REST; if (!hero && was === REST) beat = REST; }
      if (at(4.5)) put(held, bay); if (at(10.5)) put(back, 'crane'); if (at(22.5)) put(back, 'truck');
      if (at(36)) { drop1(back); back = held; held = one(mode === 'f40', TONES[++tone % TONES.length]); put(held, 'truck'); bay = 1 - bay; a = SLOT[bay] - 8.4; b = SLOT[1 - bay] - 8.4; }
      if (at(53.5)) put(held, 'crane');
      if (beat >= TURN) beat -= TURN;
      var y, z, p = beat;
      if (p < 4.5) y = to(10, 7.43, 0, 4); else if (p < 8) y = to(7.43, 10, 4.5, 6.5); else if (p < 10.5) y = to(10, 7.43, 8, 10); else if (p < 18.5) y = to(7.43, 11.4, 10.5, 13.5); else if (p < 22.5) y = to(11.4, 1.93, 18.5, 22); else if (p < 50) y = to(1.93, 6, 22.5, 25); else if (p < 53.5) y = to(6, 1.93, 50, 53); else if (p < 60) y = to(1.93, 11.4, 53.5, 57); else y = to(11.4, 10, 60, 63);
      if (p < 13) z = to(a, b, 6, 7.5); else if (p < 56) z = to(p < 36 ? b : a, 4.5, 13, 18); else z = to(4.5, a, 56.5, 61);
      var k = 1 - Math.pow(.84, dt * 60); hz += (z - hz) * k; hy += (y - hy) * k; c1.lift(hz, hy + (p <= 4.5 || held && held.on === 'crane' && p > 56 ? Math.sin(t * .8) * .1 : 0));
      if (held && held.on === 'crane') held.rotation.y = Math.sin(t * .6) * .035;
      var u = 0, x = -80, on = true; /* the truck comes in, waits, goes */
      if (p < 5) x = 5.9 + 74 * Math.pow((p + 7) / 12, 2); else if (p >= 5.5 && p < 24) { u = Math.min(1, (p - 5.5) / 12.5); x = 5.9 - 86 * (1 - u) * (1 - u); } else if (p >= 24 && p < 36) x = 5.9 + 74 * Math.pow((p - 24) / 12, 2); else if (p >= 36 && p < 56) { u = Math.min(1, (p - 36) / 13.5); x = 5.9 - 86 * (1 - u) * (1 - u); } else if (p >= 56) x = 5.9 + 74 * Math.pow((p - 56) / 12, 2); else on = false;
      lane.position.x = x; if (p > 5) lane.visible = on; else if (!on) lane.visible = false;
    }
    var t3go = 0, onAir = 0, open = 0, opened = false, atDoor = false;

    /* ---- where the camera stands at each stop. [target x,y,z, distance, turn, height, screen shift x,y] */
    var _v = new T.Vector3(), SPOT = { box: function () { (held && held.on !== 'truck' && held.on !== 'crane' ? held : c1.sp).getWorldPosition(_v); return [_v.x, _v.y + .4, _v.z]; }, bridge: function () { return [ship.position.x - 13.2, 13.4, 0]; }, stack: function () { return [ship.position.x + 1, 9.6, 1]; }, loader: [AX + 5.1, 7.4, 4.6], aircus: [AX + 21, 7.3, 22], train: function () { return [tugs.position.x - 2, 3.8, 11.6]; }, plane: function () { return [plane.position.x + 3, plane.position.y + 1.4, plane.position.z]; }, convoy: function () { return [flow[0][0].position.x, 3.7, KZ + 1.6]; }, johor: [KX + 58, 7.7, KZ], causeway: [KX - 8, 2.4, KZ + 7], truck: [2, 3.6, QZ + 14.3], booth: [47, 7.3, QZ + 14], check: [51.2, 2.8, QZ + 23.2], racks: [21.4, 5.2, QZ + 32.5], count: [34.6, 3.1, QZ + 31.4], lorry: [23, 3.6, QZ + 42], bay: [16, 3.4, QZ + 39.4], pilot: [232, 2.6, 8.6], jgate: [272.5, 7.3, QZ + 10], nurul: [OX + 3.75, 3.85, OZ + 1.35], shop: [292.5, 9.2, QZ + 33] };
    var ease = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x); };
    var VIEW = opt.view || {
      quote: [5, 7, 5, 142, -.62, .5, -.175, .03, -.01, 1.7], sea: [2, 7, 2, 178, -.62, .46, -.225, .02, .3, 1.35], air: [-206, 4, 1, 132, -.62, .5, -.21, .03, .3, 1.4], aircus: [AX + 19, 3, 16, 96, -.5, .5, -.21, .02, .3, 1.4], fly: [-1, 21, -16, 112, -.7, .42, -.23, -.07, .24, 1.5], road: [-172, 3, 230, 190, -.62, .44, -.16, -.05, .27, 1.25], yard: [2, 5, 10, 150, -.62, .5, -.21, .02, .3, 1.35], johor: [-146, 4, 229, 118, -.55, .5, -.19, .02, .28, 1.4], customs: [47, 3, 21.5, 88, -.12, .5, -.2, .02, .3, 1.45], dock: [25, 2.5, 36, 112, -.5, .54, -.2, .02, .2, 1.4], storage: [25, 1.5, 36, 108, -.42, .82, -.2, .02, .28, 1.5],
      cross: [1, 4, 2, 168, -.5, .48, -.19, -.01, .0, 1.6], land: [244, 6, 6, 172, -.5, .52, -.17, .0, .0, 1.5], jgate: [276, 3, 22, 92, -.03, .54, -.12, .03, .03, 1.5], home: [288, 4, 37, 118, -.5, .48, -.17, .05, .03, 1.5], door: [288, 4, 37, 112, -.5, .48, -.2, .02, .3, 1.25], desk: [OX + .2, 3.1, OZ - .6, 50, -.42, .44, 0, .17, .2, 1.5]
        }, NARROW = opt.narrow || {};
    var DOCKX = { air: .03, johor: 0, road: -.06, storage: .02, dock: .02 }; /* panel below: the subject sits in the middle of the room above it */
    var vel = null, sv = [0], drift = 0, FOLLOW = 2 / .3;
    function spring(a, b, v, k, dt) { var e = Math.exp(-FOLLOW * dt), d = a - b, q = (v[k] + FOLLOW * d) * dt; v[k] = (v[k] - FOLLOW * q) * e; return b + (d + q) * e; }
    var lastT = 0, cur = null, want = VIEW.quote.slice(), sail = 0, sailTo = 0, W = 1, H = 1, t0 = performance.now(), run = false, raf = 0, still = !!opt.still, small = false;
    /* sharpness follows the machine: if frames run late, draw fewer pixels; if that changes nothing (a browser held to 30), go back */
    var CAP = FINE ? [[2, 1.6, 1.3], [2.5, 2, 1.5]] : [[1.75, 1.3, 1], [1.75, 1.3, 1]], soft = 0, fr = { n: 0, sum: 0, last: 0, was: 0, done: false };
    function pace(now) {
      var d = now - fr.last; fr.last = now; if (fr.done || !(d > 0 && d < 120)) return; if (++fr.n < 0) return; fr.sum += d; if (fr.n < 50) return;
      var avg = fr.sum / fr.n; fr.n = fr.sum = 0;
      if (fr.was) { if (avg > fr.was * .88) { soft--; fr.done = true; size(); return; } fr.was = 0; }
      if (avg > 20 && Math.min(devicePixelRatio || 1, CAP[small ? 1 : 0][soft]) > CAP[small ? 1 : 0][Math.min(2, soft + 1)]) { fr.was = avg; soft++; fr.n = -10; size(); }
    }
    function size() { W = canvas.clientWidth || 1; H = canvas.clientHeight || 1; small = W < 760; R.setPixelRatio(Math.min(devicePixelRatio || 1, CAP[small ? 1 : 0][soft])); R.setSize(W, H, false); cam.aspect = W / H; }
    function place(v) {
      var d = v[3] * (small ? v[9] || 1.45 : Math.max(1, 1.5 / cam.aspect)), a = v[4], h = v[5];
      cam.position.set(v[0] + Math.sin(a) * Math.cos(h) * d, v[1] + Math.sin(h) * d, v[2] + Math.cos(a) * Math.cos(h) * d); cam.lookAt(v[0], v[1], v[2]);
      S.fog.near = d + 40; S.fog.far = d + 220; if (small) cam.setViewOffset(W, H, 0, H * (v[8] == null ? .27 : v[8]), W, H); else cam.setViewOffset(W, H, v[6] * W, v[7] * H, W, H);
      cam.updateProjectionMatrix(); sun.target.position.set(v[0], 0, v[2]); sun.position.set(v[0] - 46, 78, v[2] + 26);
    }
    function frame(now) {
      raf = 0; if (run && !still) pace(now); var t = (now - t0) / 1000, dt = Math.max(0, Math.min(.1, t - lastT)); lastT = t;
      /* the camera and the ship follow the scroll on the same spring, timed in seconds: soft start, soft stop, the same speed at 30 frames as at 60 */
      if (!cur || still) { cur = want.slice(); sail = sailTo; vel = null; } else {
        if (!vel) vel = want.map(function () { return 0; });
        cur = cur.map(function (v, k) { return spring(v, want[k] + (k === 4 ? drift : 0), vel, k, dt); }); sail = spring(sail, sailTo, sv, 0, dt);
      }
      ship.position.x = X0 + sail * (X1 - X0); ship.position.y = Math.sin(t * .9) * .09; ship.rotation.x = Math.sin(t * .7) * .006;
      var tail = ship.position.x - 22.4, len = Math.max(.01, tail + 60); rope.scale.x = len; rope.position.x = tail - len / 2; rope.visible = sail > .002; rt.repeat.x = len / 1.5; rt.offset.x = 0; for (var k = 0; k < 1; k++) dash.position.x = 0;
      var move = Math.min(1, Math.abs(sailTo - sail) * 9 + (sail > .02 && sail < .97 ? .55 : 0)); wake.material.opacity = move * .5; wake.position.x = tail + 5;
      wt.offset.set(t * .0011, t * .0007); if (still) { rest(); c1.lift(hz, hy); fly(40); } else { work(dt, t); fly(t); }
      var tt = still ? 0 : t; c2.lift(-7 + Math.sin(tt * .17) * 4.5, 12.5 + Math.sin(tt * .23) * 1.6); c3.lift(-3 + Math.sin(tt * .15 + 1) * 6, 12 + Math.sin(tt * .21) * 1.8); radar.rotation.y = tt * 1.1;
      var rd = tt * .085 % 2, ru = rd < 1 ? rd : 2 - rd, rt2 = rd < 1 ? 0 : Math.PI; runner.position.x = 13.5 + 13 * ease(ru); runner.rotation.y += (rt2 - runner.rotation.y) * (still ? 1 : .07);
      var wd = (tt * .02 + .3) % 2, wu = wd < 1 ? wd : 2 - wd; pair.position.set(-13 + 28 * wu, 1.6 + Math.abs(Math.sin(tt * 5)) * .04, QZ + 10.2); pair.rotation.y += ((wd < 1 ? 0 : Math.PI) - pair.rotation.y) * (still ? 1 : .06);
      boats.forEach(function (b, n) { var u = (tt / 95 + b[1]) % 1; b[0].position.set(n ? 118 - 80 * u : 20 + 130 * u, -.2 + Math.sin(tt * 1.3 + n) * .05, n ? -26 - 84 * u : -30 - 8 * u); b[0].rotation.y = n ? 2.33 : .06; });
      if (onAir) { plane.position.x += (-3 + Math.sin(t * .4) * 1.4 - plane.position.x) * (still ? 1 : .035); plane.rotation.x = Math.sin(t * .5) * .05; } else { plane.position.x += still ? 0 : .06; if (plane.position.x > 190) plane.position.x = -90; } plane.position.y = 24 + Math.sin(t * .6) * .4; arms.forEach(function (a, n) { a.rotation.x = -a.d * (still ? .7 : Math.max(0, Math.min(1.25, .7 + Math.sin(t * .55 + n * 1.7) * 1.1))); });
      open += ((opened ? 1 : 0) - open) * (still ? 1 : .055); var o1 = ease(open); low.scale.y = 1 - .8 * o1; docks.visible = o1 < .35; docks.scale.y = 1 - o1; roof.position.y = o1 * 9; roof.visible = o1 < .97; Object.keys(RM).forEach(function (k) { RM[k].opacity = 1 - o1; }); roof.children.forEach(function (c) { c.castShadow = o1 < .3; });
      if (Math.abs(stockTo - stock) > .01) { stock = still ? stockTo : stock + (stockTo - stock) * .09; if (Math.abs(stockTo - stock) < .02) stock = stockTo; var nn = Math.ceil(stock); [stW, stB, stT].forEach(function (im, z) { im.count = nn; }); }
      var fx = still ? .3 : t * .16 % 2, fp = ease(fx < 1 ? fx : 2 - fx); lf1.position.x = -8 + 14 * fp; lf1.rotation.y = fx < 1 ? 0 : Math.PI;
      if (wave) { wave.arm.rotation.z = .35 + (still ? 0 : Math.sin(t * 5) * .22 * (Math.sin(t * .55) > -.35 ? 1 : 0)); var sg = new Date(Date.now() + 288e5), mn = sg.getUTCMinutes(), hr = sg.getUTCHours() % 12 + mn / 60; hands[0].rotation.z = -hr / 12 * 2 * Math.PI; hands[1].rotation.z = -mn / 60 * 2 * Math.PI; }
      belt.position.y = 1 + 1.75 * (still ? 1 : ease(.5 + Math.sin(t * .35) * .9)); tugs.position.x = AX - 4 + (still ? 0 : Math.sin(t * .12) * 3);
      flow.forEach(function (f) { var x = f[2] + (still ? 0 : f[1] * t * 2.1), p = 100; f[0].position.x = KX + ((x + p / 2) % p + p) % p - p / 2; });
      t2.position.x = -20 - ((t * 2.2) % 60); var tw = atDoor ? 1 : 0; t3go += ((tw ? 1 : 0) - t3go) * (still ? 1 : .02); t3.position.x = 246 + 38 * t3go;
      place(cur); R.shadowMap.needsUpdate = still || !run || (tick++ % 3 === 0); R.render(S, cam); if (opt.onframe) opt.onframe(); if (run && !still && !raf) raf = requestAnimationFrame(frame);
    }
    size(); window.addEventListener('resize', function () { size(); if (!run || still) frame(performance.now()); }); carry('lcl');
    var B0 = performance.now(); var api = { built: function () { return [B00, B0]; }, play: function () { if (!run) { run = true; fr.last = 0; fr.n = -40; fr.sum = 0; if (!raf) raf = requestAnimationFrame(frame); } }, stop: function () { run = false; }, carry: carry, sail: function (p) { sailTo = p; }, go: function (a, dx, dock) { want = VIEW[a].slice(); if (dx) want[0] += dx; if (dock) { want[3] *= 1.17; want[6] = DOCKX[a] || 0; want[7] = a === 'desk' ? .215 : .19; want[8] = .2; } onAir = a === 'fly'; hero = a === 'quote'; opened = a === 'storage'; atDoor = a === 'door' || a === 'home'; if (still) frame(performance.now()); }, ship: function () { return sail * (X1 - X0); }, drift: function (x) { drift = still ? 0 : x * .11; }, jump: function () { cur = want.slice(); cur[4] += drift; vel = null; sv[0] = 0; sail = sailTo; rest(); t3go = atDoor ? 1 : 0; open = opened ? 1 : 0; if (onAir) plane.position.x = -3; frame(performance.now()); }, views: VIEW, stock: function (n) { stockTo = Math.max(1, Math.min(120, n)); if (still) frame(performance.now()); },
      at: function (n) { /* where a named thing is on screen */
        var p = SPOT[n]; if (typeof p === 'function') p = p(); _v.set(p[0], p[1], p[2]).project(cam); return [(_v.x + 1) / 2 * W, (1 - _v.y) / 2 * H]; }, calls: function () { return R.info.render; } };
    if (opt.keep) api.kit = { T: T, S: S, R: R, ship: ship, wh: wh, truck: t1, plane: plane };
    frame(performance.now()); return api;
  }
})();
