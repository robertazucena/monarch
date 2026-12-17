/* Jollibee concept · Monarch Labs */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var peso = function (n) { return '₱' + Math.round(n).toLocaleString('en-PH'); };
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- season ---------- */
  var seasons = window.JB_SEASONS || {};
  var S = seasons[window.JB_SEASON_ID] || seasons.everyday;
  Object.keys(S.tokens).forEach(function (k) { document.documentElement.style.setProperty(k, S.tokens[k]); });
  $('#tableH').textContent = S.table.headline;

  /* ---------- catalogue (sample prices) ---------- */
  var M = JB.M;
  var IMG = function (k) { return 'media/m/' + k + '.webp'; };
  var CUT = function (k) { return 'media/p/' + k + '.webp'; };

  /* ---------- hero (option 2): "Langhap-sarap" ----------
     One dish at a time fills the screen. Steam rises off it and the line condenses out of it.
     ?hero=bee shows option 1 (the bee on stage) instead. */
  var heroBee = new URLSearchParams(location.search).get('hero') === 'bee';
  if (heroBee) { $('#heroLh').hidden = true; $('#heroBee').hidden = false; }
  (function () {
    var lh = $('#heroLh'); if (!lh || lh.hidden) return;
    var D = [
      { id: 'bucket', xmas: true, noDish: true, dur: 30000, bg: '#0E4A2C', ink: '#fff', acc: '#FFC72C', head: 'Maligayang Pasko.', name: 'Noche Buena, sorted.', line: 'Buckets, spaghetti pans and party trays for the whole family, ready when you are.' },
      { id: 'cj', bg: '#DA001C', ink: '#fff', acc: '#FFC72C', line: 'Crispylicious outside, juicylicious inside.' },
      { id: 'spag', bg: '#FFC72C', ink: '#2E2E2E', acc: '#DA001C', line: 'Sweet-style sauce, hotdog slices, a lot of cheese.' },
      { id: 'bs2', pos: '50% 58%', bg: '#7A3A16', ink: '#fff', acc: '#FFC72C', line: 'Two beef patties, mushroom gravy and rice. Solo.' },
      { id: 'palabok', bg: '#FF8F1F', ink: '#2E2E2E', acc: '#AE0016', line: 'Rice noodles, garlicky shrimp sauce, egg and crackling.' }
    ].filter(function (d) { return M[d.id]; });
    /* The official Jollibee Christmas film plays through YouTube's own player as a muted,
       looping background. It fades in over the family clip only once it is actually playing. */
    var YT_ID = 'o4ZmfO6oRRc', YT_START = 6, ytFrame = null; /* 0:06 = inside the drive-thru scene; earlier lands on the title card */
    function ytCmd(f, a) { if (ytFrame && ytFrame.contentWindow) ytFrame.contentWindow.postMessage(JSON.stringify({ event: 'command', func: f, args: a || [] }), '*'); }
    function ytStart() {
      if (reduce || !/^https?:$/.test(location.protocol)) return;
      if (ytFrame) { ytCmd('seekTo', [YT_START, true]); ytCmd('playVideo'); return; }
      var box = $('#lhYt'); if (!box) return;
      /* hold the family clip back so the first footage seen is the drive-thru; it only shows if YouTube never arrives */
      lh.classList.add('yt-wait');
      var ytFail = setTimeout(function () { if (!lh.classList.contains('yt-on')) lh.classList.add('yt-fail'); }, 9000);
      ytFrame = document.createElement('iframe');
      ytFrame.title = 'Buo ang saya ng Pasko with Jollibee';
      ytFrame.allow = 'autoplay; encrypted-media; picture-in-picture';
      ytFrame.setAttribute('tabindex', '-1');
      ytFrame.src = 'https://www.youtube.com/embed/' + YT_ID + '?autoplay=1&mute=1&controls=0&start=' + YT_START + '&loop=1&playlist=' + YT_ID + '&playsinline=1&rel=0&iv_load_policy=3&cc_load_policy=0&disablekb=1&fs=0&modestbranding=1&enablejsapi=1&origin=' + encodeURIComponent(location.origin);
      ytFrame.addEventListener('load', function () { setTimeout(function () { lh.classList.add('yt-on'); clearTimeout(ytFail); }, matchMedia('(hover: none)').matches ? 4200 : 2400); });
      box.appendChild(ytFrame);
    }
    function ytPause() { setTimeout(function () { if (!lh.classList.contains('is-xmas')) ytCmd('pauseVideo'); }, 800); }
    var h = $('#heroH'), plate = $('#lhPlate'), at = -1, timer, paused = false, inView = true, DUR = 5600;
    var headNow = '';
    function setHead(t) {
      if (t === headNow) return; headNow = t;
      h.setAttribute('aria-label', t);
      h.innerHTML = t.split('').map(function (c, i) { return c === ' ' ? '<span class="sp"> </span>' : '<span style="--i:' + i + '"' + (c === '-' || c === '.' && t.indexOf('-') < 0 ? ' class="dash"' : '') + '>' + c + '</span>'; }).join('');
    }
    $('#lhAll').textContent = ('0' + D.length).slice(-2);
    D.forEach(function (d) { new Image().src = CUT(d.img || d.id); });
    lh.style.setProperty('--dur', DUR + 'ms');
    function go(i, dir) {
      i = (i + D.length) % D.length; if (i === at) return;
      dir = dir || (i > at ? 1 : -1);
      var d = D[i], m = M[d.id];
      lh.style.setProperty('--lh-bg', d.bg); lh.style.setProperty('--lh-ink', d.ink); lh.style.setProperty('--lh-acc', d.acc);
      lh.dataset.light = d.ink === '#fff' ? '0' : '1';
      $$('.lh__dish', plate).forEach(function (old) { if (old.dataset.gone) return; old.dataset.gone = 1; old.classList.add(dir > 0 ? 'out' : 'out-back'); setTimeout(function () { old.remove(); }, 700); });
      var img = new Image(); img.src = CUT(d.img || d.id); img.alt = d.name || m.name; img.className = 'lh__dish ' + (dir > 0 ? 'in' : 'in-back'); img.draggable = false; if (d.pos) img.style.objectPosition = d.pos; if (d.grow) { img.style.top = '-' + d.grow + '%'; img.style.height = (100 + d.grow) + '%'; }
      if (!d.noDish) plate.appendChild(img);
      setHead(d.head || 'Langhap-sarap.');
      lh.classList.toggle('is-xmas', !!d.xmas);
      if (d.xmas) ytStart(); else ytPause();
      var vid = $('#lhVid');
      if (vid) { if (d.xmas && !reduce) { var pr = vid.play(); if (pr && pr.catch) pr.catch(function () {}); } else if (!d.xmas) setTimeout(function () { if (!lh.classList.contains('is-xmas')) vid.pause(); }, 800); }
      $('#lhX').hidden = !d.xmas; $('.lh__buy').hidden = !!d.xmas;
      h.classList.remove('re'); void h.offsetWidth; h.classList.add('re');
      lh.classList.remove('puff'); void lh.offsetWidth; lh.classList.add('puff');
      $('#lhName').textContent = d.name || m.name; $('#lhDesc').textContent = d.line; $('#lhPrice').textContent = peso((d.with || []).reduce(function (t, k) { return t + M[k].price; }, m.price));
      $('#lhNow').textContent = ('0' + (i + 1)).slice(-2);
      at = i; restart();
    }
    function restart() {
      clearTimeout(timer);
      var bar = $('#lhBar'); bar.classList.remove('run'); void bar.offsetWidth;
      if (reduce || paused || !inView) return;
      bar.classList.add('run');
      var ms = D[at].dur || DUR; lh.style.setProperty('--dur', ms + 'ms');
      timer = setTimeout(function () { go(at + 1, 1); }, ms);
    }
    $('#lhNext').addEventListener('click', function () { go(at + 1, 1); });
    $('#lhPrev').addEventListener('click', function () { go(at - 1, -1); });
    $('#lhAdd').addEventListener('click', function () {
      var d = D[at], m = M[d.id], v = m.vars ? m.vars[0][0] : '';
      addToBag(d.id, v, m.price, 1); (d.with || []).forEach(function (k) { var x = M[k]; addToBag(k, x.vars ? x.vars[0][0] : '', x.price, 1); }); bump(); toast((d.name || m.name) + ' added');
    });
    /* rotates on its own; the arrows, keys and swipes restart the timer */
    function hold(on) { paused = on; if (on) { clearTimeout(timer); $('#lhBar').classList.remove('run'); } else restart(); }
    lh.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') go(at + 1, 1); if (e.key === 'ArrowLeft') go(at - 1, -1); });
    /* swipe on touch */
    var sx = null;
    lh.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') sx = e.clientX; });
    lh.addEventListener('pointerup', function (e) { if (sx == null) return; var dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 50) go(at + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1); });
    document.addEventListener('visibilitychange', function () { if (document.hidden) clearTimeout(timer); else restart(); });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { inView = es[0].isIntersecting; restart(); }).observe(lh);
    /* soft spotlight under the pointer, mouse and trackpad only */
    if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
      var raf = 0, mx = 0, my = 0;
      lh.addEventListener('pointermove', function (e) {
        var r = lh.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top;
        if (!raf) raf = requestAnimationFrame(function () { raf = 0; lh.style.setProperty('--mx', mx + 'px'); lh.style.setProperty('--my', my + 'px'); });
        lh.classList.add('is-lit');
      });
      lh.addEventListener('pointerleave', function () { lh.classList.remove('is-lit'); });
    }
    go(0, 1);
  })();

  /* ---------- hero: the bee on stage, the favourites on a ring ----------
     The bee is Jollibee's own mark, used as drawn: it only moves as a whole. */
  (function () {
    var stage = $('#stage'); if (!stage) return;
    var ids = (S.hero && S.hero.dishes || ['cj', 'spag', 'yum', 'fries', 'pie', 'sundae']).filter(function (k) { return M[k]; });
    var orbit = $('#orbit'), plate = $('#plate'), n = ids.length, TAU = Math.PI * 2;
    orbit.innerHTML = ids.map(function (k, i) {
      return '<li><button type="button" class="odish" data-i="' + i + '" aria-label="' + M[k].name + ', ' + peso(M[k].price) + '"><img src="' + CUT(k) + '" alt="" draggable="false"></button></li>';
    }).join('');
    var dishes = $$('.odish', orbit), base = 0, speed = reduce ? 0 : 0.16, target = null, pick = -1, idleT, last = performance.now(), inView = true, hoverSlow = 1;
    var W, H;
    function size() { W = stage.clientWidth; H = stage.clientHeight; }
    function place() {
      var rx = W * 0.44, ry = H * 0.13, cx = W / 2, cy = H * 0.6;
      dishes.forEach(function (d, i) {
        var a = base + i * TAU / n, s = Math.sin(a), depth = (s + 1) / 2;
        var x = cx + Math.cos(a) * rx, y = cy + s * ry;
        var sc = 0.62 + depth * 0.5 + (i === pick ? 0.22 : 0);
        d.style.transform = 'translate(' + (x - 60) + 'px,' + (y - 60) + 'px) scale(' + sc.toFixed(3) + ')';
        d.style.zIndex = s > 0 ? 20 + Math.round(depth * 10) : 2 + Math.round(depth * 3);
        d.style.filter = 'brightness(' + (0.72 + depth * 0.28).toFixed(2) + ') drop-shadow(0 ' + Math.round(6 + depth * 16) + 'px ' + Math.round(10 + depth * 14) + 'px rgba(70,0,10,' + (0.25 + depth * 0.25).toFixed(2) + '))';
      });
    }
    function tick(now) {
      var dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (target != null) {
        var diff = target - base; base += diff * Math.min(1, dt * 6);
        if (Math.abs(diff) < 0.002) { base = target; target = null; }
      } else if (pick < 0) base += speed * hoverSlow * dt;
      place();
      if (inView) requestAnimationFrame(tick); else ticking = false;
    }
    var ticking = false;
    function run() { if (!ticking && inView) { ticking = true; last = performance.now(); requestAnimationFrame(tick); } }
    /* turn the ring so dish i comes to the front (the bottom of the ellipse, angle pi/2) */
    function bring(i) {
      var want = Math.PI / 2 - i * TAU / n, d = ((want - base) % TAU + TAU) % TAU;
      if (d > Math.PI) d -= TAU;
      target = base + d; pick = i;
      dishes.forEach(function (x, k) { x.classList.toggle('is-on', k === i); x.setAttribute('aria-pressed', k === i); });
      var m = M[ids[i]];
      $('#plateImg').src = CUT(ids[i]); $('#plateName').textContent = m.name; $('#plateDesc').textContent = m.desc;
      $('#platePrice').textContent = peso(m.price);
      plate.hidden = false; plate.classList.remove('in'); void plate.offsetWidth; plate.classList.add('in');
      if (reduce) { base = target; target = null; place(); }
      run();
      clearTimeout(idleT); idleT = setTimeout(release, 7000);
    }
    function release() {
      pick = -1; plate.classList.remove('in');
      setTimeout(function () { if (pick < 0) plate.hidden = true; }, 300);
      dishes.forEach(function (x) { x.classList.remove('is-on'); x.setAttribute('aria-pressed', 'false'); });
      run();
    }
    orbit.addEventListener('click', function (e) { var d = e.target.closest('.odish'); if (!d) return; var i = +d.dataset.i; if (i === pick) release(); else bring(i); });
    orbit.addEventListener('mouseover', function () { hoverSlow = 0.25; });
    orbit.addEventListener('mouseout', function () { hoverSlow = 1; });
    $('#plateAdd').addEventListener('click', function () {
      if (pick < 0) return;
      var k = ids[pick], m = M[k], v = m.vars ? m.vars[0][0] : '';
      addToBag(k, v, m.price, 1); bump(); toast(m.name + ' added');
      clearTimeout(idleT); idleT = setTimeout(release, 5000);
    });
    /* the whole stage leans a little toward the pointer */
    if (!reduce && matchMedia('(hover: hover) and (pointer: fine)').matches) {
      stage.addEventListener('pointermove', function (e) {
        var r = stage.getBoundingClientRect(), px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
        stage.style.setProperty('--rx', (-py * 6).toFixed(2) + 'deg'); stage.style.setProperty('--ry', (px * 8).toFixed(2) + 'deg');
        stage.style.setProperty('--sx', (px * 30).toFixed(1) + 'px');
      });
      stage.addEventListener('pointerleave', function () { stage.style.setProperty('--rx', '0deg'); stage.style.setProperty('--ry', '0deg'); stage.style.setProperty('--sx', '0px'); });
    }
    /* tap the bee: it flips like on the loading screen, and confetti in red, sun and white */
    var cv = $('#confetti'), cx2 = cv.getContext('2d'), bits = [], raf2 = 0;
    function confetti() {
      var r = stage.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
      cv.width = r.width * dpr; cv.height = r.height * dpr; cx2.setTransform(dpr, 0, 0, dpr, 0, 0);
      var ox = r.width / 2, oy = r.height * 0.42, C = ['#FFC72C', '#ffffff', '#FFE08A', '#AE0016'];
      for (var i = 0; i < 90; i++) {
        var a = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.3, v = 5 + Math.random() * 8;
        bits.push({ x: ox, y: oy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: Math.random() * TAU, vr: (Math.random() - 0.5) * 0.4, w: 6 + Math.random() * 6, h: 3 + Math.random() * 5, c: C[i % C.length], life: 1 });
      }
      if (!raf2) raf2 = requestAnimationFrame(fall);
    }
    function fall() {
      cx2.clearRect(0, 0, cv.width, cv.height);
      bits.forEach(function (b) { b.vy += 0.22; b.vx *= 0.99; b.x += b.vx; b.y += b.vy; b.r += b.vr; b.life -= 0.009;
        cx2.save(); cx2.globalAlpha = Math.max(0, b.life); cx2.translate(b.x, b.y); cx2.rotate(b.r); cx2.fillStyle = b.c; cx2.fillRect(-b.w / 2, -b.h / 2, b.w, b.h); cx2.restore(); });
      bits = bits.filter(function (b) { return b.life > 0 && b.y < cv.height + 20; });
      raf2 = bits.length ? requestAnimationFrame(fall) : 0;
    }
    $('#stageBee').addEventListener('click', function () {
      var b = this; b.classList.remove('flip'); void b.offsetWidth; b.classList.add('flip');
      if (!reduce) confetti();
    });
    size(); place();
    addEventListener('resize', function () { size(); place(); });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { inView = es[0].isIntersecting; run(); }).observe(stage);
    run();
  })();

  /* ---------- table bundles: three tiers per headcount, the budget picks one ---------- */
  function tiers(n) {
    var c = Math.ceil;
    var full, lite, basic;
    if (n === 1) {
      full = [['cj', 1, 1], ['spag', 1], ['fries', 1]];
      lite = [['cj', 1, 1], ['spag', 1]];
      basic = [['cj', 1]];
    } else if (n === 2) {
      full = [['cj', 2, 1], ['spag', 2], ['fries', 1]];
      lite = [['cj', 2, 1], ['spag', 1]];
      basic = [['cj', 2]];
    } else if (n <= 5) {
      full = [['bucket', 1], ['pan', 1], ['rice', n], ['fries', c(n / 2)], ['drink', n]];
      lite = [['bucket', 1], ['spag', n > 3 ? 2 : 1], ['rice', n], ['drink', n]];
      basic = [['bucket', 1], ['rice', n]];
    } else if (n <= 9) {
      full = [['bucket', 2], ['pan', 2], ['yum', c(n / 2)], ['rice', n], ['fries', c(n / 3)], ['drink', n]];
      lite = [['bucket', 2], ['pan', 1], ['rice', n], ['drink', n]];
      basic = [['bucket', c(n / 6)], ['rice', n]];
    } else {
      full = [['bucket', c(n / 4)], ['pan', c(n / 5)], ['yum', c(n / 2)], ['rice', n], ['fries', c(n / 3)], ['drink', n]];
      lite = [['bucket', c(n / 5)], ['pan', c(n / 6)], ['rice', n], ['drink', n]];
      basic = [['bucket', c(n / 6)], ['rice', n]];
    }
    return [full, lite, basic].map(function (list) {
      var items = list.map(function (r) {
        var m = M[r[0]], v = r[2] ? m.vars[r[2]] : (m.vars ? m.vars[0] : null);
        return { id: r[0], qty: r[1], variant: v ? v[0] : '', unit: m.price + (v ? v[1] : 0) };
      });
      return { items: items, total: items.reduce(function (s, i) { return s + i.unit * i.qty; }, 0) };
    });
  }
  function tableName(n) {
    var keys = Object.keys(S.names).map(Number).sort(function (a, b) { return a - b; }), name = '';
    keys.forEach(function (k) { if (n >= k) name = S.names[k]; });
    return name;
  }

  /* ---------- group order state ---------- */
  var seats = 5, pick = 1, current = null, MAX = 30;
  var SETS = [['Handaan', 'The full spread'], ['Sulit', 'Most groups pick this'], ['Tipid', 'Chickenjoy and rice']];
  var seatN = $('#seatN'), plates = $('#plates'), mid = $('#tableMid'), tableEl = $('#table');
  $('#seatMinus').addEventListener('click', function () { setSeats(seats - 1); });
  $('#seatPlus').addEventListener('click', function () { setSeats(seats + 1); });
  $('#sets').addEventListener('change', function (e) { pick = +e.target.value; render(); });

  function setSeats(n) {
    n = Math.max(1, Math.min(MAX, n));
    if (n === seats) return;
    seats = n;
    seatN.textContent = n;
    seatN.classList.remove('tick'); void seatN.offsetWidth; seatN.classList.add('tick');
    render();
  }

  /* ---------- the order ticket: prints the set and splits it per person ---------- */
  var INIT = JB.PEOPLE.map(function (n) { return n[0]; }).join('');
  function layoutTable() {
    if (!$('#tkL')) return;
    var each = Math.ceil(current.total / seats);
    $('#tkK').textContent = 'Group meal · ' + SETS[pick][0] + ' set';
    $('#tkH').textContent = (seats === 1 ? 'Just you' : tableName(seats)) + (seats > 1 ? ' for ' + seats : '');
    $('#tkL').innerHTML = current.items.map(function (it) {
      return '<li><span>' + it.qty + ' × ' + M[it.id].name + '</span><b>' + peso(it.unit * it.qty) + '</b></li>';
    }).join('');
    $('#tkT').textContent = peso(current.total);
    $('#tkA').hidden = seats === 1;
    $('#tkE').textContent = peso(each) + ' each';
    var show = Math.min(seats, 7), h = '';
    for (var i = 0; i < show; i++) h += '<li' + (i === 0 ? ' class="me"' : '') + '><i>' + (i === 0 ? 'You' : INIT[i - 1]) + '</i></li>';
    if (seats > show) h += '<li class="ambag__more"><i>+' + (seats - show) + '</i></li>';
    $('#tkP').innerHTML = h;
  }

  function contents(set) {
    return set.items.map(function (it) {
      var m = M[it.id], nm = m.name;
      if (it.id === 'rice') nm = 'rice'; if (it.id === 'drink') nm = it.qty > 1 ? 'drinks' : 'drink';
      if (it.id === 'fries') nm = 'fries';
      return (it.qty > 1 || it.id === 'rice' || it.id === 'drink' || it.id === 'fries' ? it.qty + ' ' : '') + nm;
    }).join(', ');
  }
  function render() {
    $('#seatMinus').disabled = seats <= 1;
    $('#seatPlus').disabled = seats >= MAX;
    $('#seatName').textContent = seats === 1 ? 'Just you' : tableName(seats);
    var t = tiers(seats);
    current = t[pick];
    $('#sets').innerHTML = t.map(function (set, i) {
      var each = Math.ceil(set.total / seats);
      return '<label class="set"><input type="radio" name="set" value="' + i + '"' + (i === pick ? ' checked' : '') + '>' +
        '<span class="set__h"><b>' + SETS[i][0] + '</b><small>' + SETS[i][1] + '</small></span>' +
        '<span class="set__p"><b>' + peso(set.total) + '</b>' + (seats > 1 ? '<small>' + peso(each) + ' each</small>' : '') + '</span></label>';
    }).join('');
    $('#setInc').innerHTML = '<b>' + SETS[pick][0] + ' set:</b> ' + contents(current);
    $('#trayAddT').textContent = 'Add to bag · ' + peso(current.total);
    $('#ambagCopy').hidden = seats === 1;
    var n = $('#trayNote');
    if (seats >= 15) { n.innerHTML = 'Fifteen or more? A <a href="#party">kids party</a> or a <a href="#big">Big Order</a> gets you a host or a set delivery time.'; n.hidden = false; }
    else n.hidden = true;
    layoutTable();
  }
  $('#trayNote').addEventListener('click', function (e) {
    var a = e.target.closest('[data-fit]');
    if (a) { e.preventDefault(); setSeats(+a.dataset.fit); }
  });
  $('#ambagCopy').addEventListener('click', function () {
    var each = Math.ceil(current.total / seats);
    var lines = current.items.map(function (it) { return '• ' + it.qty + '× ' + M[it.id].name; }).join('\n');
    var msg = 'Jollibee tayo. ' + SETS[pick][0] + ' set for ' + seats + '\n' + lines +
      '\nTotal ' + peso(current.total) + ' → ' + peso(each) + ' each. Send your ambag before I order.';
    var done = function () { toast('Copied. Paste it in the group chat: ' + peso(each) + ' each'); };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(msg).then(done, done);
    else {
      var ta = document.createElement('textarea'); ta.value = msg; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (e) {} ta.remove(); done();
    }
  });
  $('#trayAdd').addEventListener('click', function () {
    current.items.forEach(function (it) { addToBag(it.id, it.variant, it.unit, it.qty, true); });
    JB.bag.group(seats > 1 ? { seats: seats, set: SETS[pick][0] } : null);
    bump(); toast(SETS[pick][0] + ' set for ' + seats + ' added: ' + peso(current.total));
  });

  /* ---------- greeting & mode ---------- */
  var mode = 'delivery', where = 'Makati City';
  function etaText() { return mode === 'delivery' ? 'Delivery in about 28 min' : 'Pickup ready in about 12 min'; }
  if ($('#whereBtn')) $$('.mode__b').forEach(function (b) {
    b.addEventListener('click', function () {
      mode = b.dataset.mode;
      $$('.mode__b').forEach(function (x) { var on = x === b; x.classList.toggle('is-on', on); x.setAttribute('aria-pressed', on); });
      $('#etaMin').textContent = mode === 'delivery' ? 28 : 12;
      $('#whereK').textContent = mode === 'delivery' ? 'Deliver to' : 'Pick up near';
      renderBag();
    });
  });
  if ($('#whereBtn')) $('#whereBtn').addEventListener('click', function () {
    var list = ['Makati City', 'Quezon City', 'Pasig City', 'Cebu City', 'Davao City'];
    where = list[(list.indexOf(where) + 1) % list.length];
    $('#whereTxt').textContent = where; if ($('#tkM')) $('#tkM').textContent = 'Today · ' + (mode === 'delivery' ? 'Delivery to ' : 'Pickup near ') + where;
    toast('Delivering to ' + where);
    renderBag();
  });

  /* ---------- menu ---------- */
  /* home shows the favourites; the full menu lives on menu.html */
  var grid = $('#grid');
  function renderMenu() { grid.innerHTML = JB.FAVS.map(JB.card).join(''); }
  grid.addEventListener('click', function (e) {
    var card = e.target.closest('.card'); if (!card) return;
    var m = M[card.dataset.id];
    var sb = e.target.closest('.seg button');
    if (sb) {
      $$('.seg button', card).forEach(function (x) { x.classList.toggle('is-on', x === sb); });
      card.dataset.v = sb.dataset.v;
      JB.setPrice(card, m, m.vars[+sb.dataset.v][1]);
      return;
    }
    var add = e.target.closest('.add');
    if (add) {
      var v = m.vars[+card.dataset.v];
      addToBag(card.dataset.id, v[0], m.price + v[1], 1);
      add.classList.add('ok'); add.innerHTML = '<svg><use href="#i-check"/></svg>';
      setTimeout(function () { add.classList.remove('ok'); add.innerHTML = '<svg><use href="#i-plus"/></svg>'; }, 1100);
      bump(); toast(m.name + (v[0] !== 'Solo' && v[0] !== 'Regular' ? ' (' + v[0] + ')' : '') + ' added');
    }
  });
  renderMenu();

  /* ---------- bag ---------- */
  var bag = JB.bag.load();
  function addToBag(id, variant, unit, qty) {
    var key = id + '|' + variant, line = bag.filter(function (l) { return l.key === key; })[0];
    if (line) line.qty += qty; else bag.push({ key: key, id: id, variant: variant, unit: unit, qty: qty });
    renderBag();
  }
  function renderBag() {
    var count = bag.reduce(function (s, l) { return s + l.qty; }, 0);
    var sub = bag.reduce(function (s, l) { return s + l.qty * l.unit; }, 0);
    var fee = mode === 'delivery' && sub ? 49 : 0;
    $('#bagCount').textContent = count;
    $('#lines').innerHTML = bag.map(function (l) {
      var m = M[l.id];
      return '<li class="line" data-key="' + l.key + '">' + (m.pic || m.img ? '<img src="' + JB.pic(m) + '" alt="">' : '<span class="line__ph"></span>') +
        '<div><h4>' + m.name + '</h4><small>' + (l.variant && !/^(Solo|Regular)$/.test(l.variant) ? l.variant + ' · ' : '') + peso(l.unit) + (m.was ? ' <s>' + peso(m.was + l.unit - m.price) + '</s>' : '') + '</small></div>' +
        '<div class="qty"><button type="button" data-d="-1" aria-label="Less"><svg><use href="#i-minus"/></svg></button><span>' + l.qty + '</span><button type="button" data-d="1" aria-label="More"><svg><use href="#i-plus"/></svg></button></div></li>';
    }).join('');
    $('#bagEmpty').hidden = bag.length > 0;
    $('#addons').hidden = !bag.length;
    $('#addons').innerHTML = bag.length ? JB.addOnsHTML(bag) : '';
    $('#sub').textContent = peso(sub);
    $('#feeRow').hidden = mode !== 'delivery';
    $('#fee').textContent = peso(fee);
    $('#total').textContent = peso(sub + fee);
    $('#drawerMode').textContent = mode === 'delivery' ? 'Delivery to ' + where + ' · about 28 min' : 'Pickup at Jollibee ' + where.replace(' City', '') + ' · ready in about 12 min';
    $('#checkout').disabled = !bag.length;
    JB.bag.save(bag);
  }
  $('#lines').addEventListener('click', function (e) {
    var b = e.target.closest('[data-d]'); if (!b) return;
    var key = b.closest('.line').dataset.key;
    bag.forEach(function (l) { if (l.key === key) l.qty += +b.dataset.d; });
    bag = bag.filter(function (l) { return l.qty > 0; });
    renderBag();
  });
  $('#addons').addEventListener('click', function (e) {
    var b = e.target.closest('[data-add]'); if (!b) return;
    JB.addOn(bag, b.dataset.add); renderBag(); bump();
    toast(M[b.dataset.add].name + ' added');
  });
  function bump() { var b = $('#bagBtn'); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); setTimeout(function () { b.classList.remove('bump'); }, 260); }
  var drawer = $('#drawer'), scrim = $('#scrim');
  function openBag(on) {
    drawer.classList.toggle('on', on); drawer.setAttribute('aria-hidden', !on);
    if (on) { scrim.hidden = false; requestAnimationFrame(function () { scrim.classList.add('on'); }); $('#bagClose').focus(); }
    else { scrim.classList.remove('on'); setTimeout(function () { scrim.hidden = true; }, 300); }
  }
  $('#bagBtn').addEventListener('click', function () { openBag(true); });
  $('#bagClose').addEventListener('click', function () { openBag(false); });
  scrim.addEventListener('click', function () { openBag(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && drawer.classList.contains('on')) openBag(false); });
  $('#checkout').addEventListener('click', function () { JB.go('checkout.html'); });
  renderBag();

  /* ---------- "May iba pa po?": four rows, one stage ---------- */
  var hr = new Date().getHours();
  var isOpen = function (s) { return s.open[1] - s.open[0] === 24 || (hr >= s.open[0] && hr < s.open[1]); };
  $('#nearList').innerHTML = JB.STORES.slice(0, 3).map(function (s) {
    var hrs = s.open[1] - s.open[0] === 24 ? 'Open 24 hours' : isOpen(s) ? 'Open until ' + (s.open[1] > 12 ? s.open[1] - 12 + ' pm' : s.open[1] + ' am') : 'Opens ' + s.open[0] + ' am';
    return '<li><a href="stores.html?q=' + encodeURIComponent(s.name) + '"><span class="near__km">' + s.km.toFixed(1) + '<small>km</small></span><span class="near__b"><b>' + s.name + '</b><small class="' + (isOpen(s) ? 'store__open' : 'store__shut') + '">' + hrs + '</small></span><svg aria-hidden="true"><use href="#i-arrow"/></svg></a></li>';
  }).join('');
  var rows = $$('.ask__row'), scenes = $$('.scene'), cur = 0, hoverT;
  function show(i, focus) {
    if (i === cur) return;
    rows.forEach(function (r, k) { var on = k === i; r.classList.toggle('is-on', on); r.setAttribute('aria-selected', on); r.tabIndex = on ? 0 : -1; });
    var out = scenes[cur], inn = scenes[i];
    out.classList.remove('is-on'); out.classList.add('is-out');
    setTimeout(function () { if (!out.classList.contains('is-on')) { out.hidden = true; out.classList.remove('is-out'); } }, 420);
    inn.hidden = false; void inn.offsetWidth; inn.classList.add('is-on');
    cur = i; if (focus) rows[i].focus();
    var L = rows[i].parentNode; if (L.scrollWidth > L.clientWidth) L.scrollTo({ left: rows[i].offsetLeft - 16, behavior: 'smooth' });
  }
  rows.forEach(function (r, k) {
    r.addEventListener('click', function () { show(k); });
    if (matchMedia('(hover: hover)').matches) {
      /* hover intent: switch only once the pointer rests on a row, so a sweep across the list stays calm */
      r.addEventListener('mouseenter', function () { clearTimeout(hoverT); hoverT = setTimeout(function () { show(k); }, 110); });
      r.addEventListener('mouseleave', function () { clearTimeout(hoverT); });
    }
    r.addEventListener('keydown', function (e) {
      var d = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
      if (d) { e.preventDefault(); show((cur + d + rows.length) % rows.length, true); }
    });
  });
  /* a deep link to a scene: #stores, #track, #gift, #crew */
  var deep = { '#stores': 0, '#track': 1, '#gift': 2, '#crew': 3 }[location.hash];
  if (deep != null) { show(deep); requestAnimationFrame(function () { $('#ask').scrollIntoView(); }); }

  /* ---------- tracking & gift ---------- */
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { var tm = $('.tmap svg'); if (tm && tm.pauseAnimations) tm.pauseAnimations(); }
  var mins = 9;
  setInterval(function () { if (mins > 2) { mins--; $('#trackMin').textContent = mins; } }, 9000);
  $('#reorder').addEventListener('click', function () { addToBag('cj', '+ Drink', 129, 1); addToBag('spag', 'Solo', 65, 1); bump(); toast('Your last order is back in the bag'); });
  var names = ['Lola Nena', 'Kuya Paolo', 'Ate Joy', 'Tito Ben'];
  $$('[data-g]').forEach(function (b) {
    b.addEventListener('click', function () {
      $$('[data-g]').forEach(function (x) { x.classList.toggle('is-on', x === b); });
      var v = $('#giftV'); v.textContent = peso(+b.dataset.g); v.classList.remove('tick'); void v.offsetWidth; v.classList.add('tick');
      $('#giftTo').textContent = names[(names.indexOf($('#giftTo').textContent) + 1) % names.length];
      $('#giftGo').href = 'egift.html?amt=' + b.dataset.g + '&to=' + encodeURIComponent($('#giftTo').textContent);
    });
  });

  /* ---------- feature (season slot) ---------- */
  $('#bigH').textContent = S.feature.title;
  $('#featCopy').textContent = S.feature.copy;
  $('#featCta').addEventListener('click', function () { JB.go('bigorder.html'); });

  /* ---------- one section, three ways to feed a group ---------- */
  /* a red highlight slides under the tabs; the picture fades in and the form rises in, step by step */
  var gtabs = $('.gtabs'), ink = document.createElement('span'), tabNow = 'meal';
  ink.className = 'gtabs__ink'; ink.setAttribute('aria-hidden', 'true'); gtabs.insertBefore(ink, gtabs.firstChild);
  function placeInk(still) {
    var t = $('.gtab[aria-selected="true"]'); if (!t) return;
    if (still) ink.style.transition = 'none';
    ink.style.width = t.offsetWidth + 'px'; ink.style.height = t.offsetHeight + 'px';
    ink.style.transform = 'translate(' + t.offsetLeft + 'px,' + t.offsetTop + 'px)';
    if (still) { void ink.offsetWidth; ink.style.transition = ''; }
  }
  function enter(el) { el.classList.remove('is-in'); void el.offsetWidth; el.classList.add('is-in'); }
  function showTab(id) {
    $$('.gtab').forEach(function (t) { t.setAttribute('aria-selected', t.dataset.tab === id ? 'true' : 'false'); });
    placeInk();
    if (id === tabNow) return;
    tabNow = id;
    $$('.gpane').forEach(function (p) { p.hidden = p.id !== 'pane-' + id; if (!p.hidden) enter(p); });
    $$('.gview').forEach(function (v) { v.hidden = v.dataset.view !== id; if (!v.hidden) enter(v); });
  }
  placeInk(true);
  addEventListener('resize', function () { placeInk(true); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { placeInk(true); });
  $$('.gtab').forEach(function (t) { t.addEventListener('click', function () { showTab(t.dataset.tab); }); });
  $('.gtabs').addEventListener('keydown', function (e) {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    var tabs = $$('.gtab'), i = tabs.indexOf(document.activeElement);
    if (i < 0) return;
    var n = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
    n.focus(); showTab(n.dataset.tab);
  });
  var TAB_LINKS = { '#big': 'big', '#party': 'party', '#table-sec': 'meal' };
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href]');
    if (!a || !TAB_LINKS[a.getAttribute('href')]) return;
    e.preventDefault();
    showTab(TAB_LINKS[a.getAttribute('href')]);
    $('#table-sec').scrollIntoView({ behavior: 'smooth' });
  });
  if (TAB_LINKS[location.hash]) showTab(TAB_LINKS[location.hash]);

  /* ---------- party planner ---------- */
  var d = new Date(); d.setDate(d.getDate() + ((6 - d.getDay() + 7) % 7 || 7) + 21);
  $('#fDate').value = d.toISOString().slice(0, 10);
  $('#fDate').min = new Date().toISOString().slice(0, 10);
  function plan() {
    var kids = +$('#fKids').value, rate = +$('input[name=pkg]:checked').value;
    $('#fKidsOut').textContent = kids;
    $('#fKids').style.setProperty('--p', ((kids - 10) / 50 * 100) + '%');
    $('#pTotal').textContent = peso(kids * rate);
    $('#invTotal').textContent = peso(kids * rate);
    $('#invKids').textContent = kids;
    $('#invPkg').textContent = $('input[name=pkg]:checked').closest('.pkg').querySelector('strong').textContent;
    $('#pKid').textContent = $('#fKid').value.trim() || 'Your child';
    $('#pAge').textContent = $('#fAge').value || '?';
    var dt = $('#fDate').value ? new Date($('#fDate').value + 'T00:00') : null;
    $('#pDate').textContent = dt ? dt.toLocaleDateString('en-PH', { weekday: 'short', day: 'numeric', month: 'long' }) : 'Pick a date';
  }
  $('#pane-party').addEventListener('input', plan);
  $('#pane-party').addEventListener('submit', function (e) {
    e.preventDefault();
    var q = new URLSearchParams({ kid: $('#fKid').value.trim(), age: $('#fAge').value, date: $('#fDate').value, kids: $('#fKids').value, pkg: $('input[name=pkg]:checked').value });
    JB.go('party.html?' + q.toString());
  });
  plan();

  /* ---------- footer: served counter + seasons ---------- */
  /* footer credit tooltip: hover or focus shows it; a tap toggles it on touch screens, Escape closes it */
  (function () {
    var b = $('.foot__info'); if (!b) return;
    b.addEventListener('click', function () { b.classList.toggle('is-open'); });
    b.addEventListener('blur', function () { b.classList.remove('is-open'); });
    b.addEventListener('keydown', function (e) { if (e.key === 'Escape') b.classList.remove('is-open'); });
  })();

  /* ---------- hero parallax: the film, the headline and the dish move at their own speeds as the page scrolls ---------- */
  (function () {
    var lh = $('#heroLh'); if (!lh || lh.hidden || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var on = true, ticking = false;
    var set = function () {
      ticking = false; if (!on) return;
      var s = Math.max(0, Math.min(-lh.getBoundingClientRect().top, lh.offsetHeight));
      lh.style.setProperty('--px', s.toFixed(1));
    };
    var ask = function () { if (!ticking) { ticking = true; requestAnimationFrame(set); } };
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { on = e[0].isIntersecting; if (on) ask(); }).observe(lh);
    addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); set();
  })();

  /* ---------- chrome ---------- */
  var bar = $('.bar');
  addEventListener('scroll', function () { bar.classList.toggle('is-scrolled', scrollY > 8); }, { passive: true });
  var tt;
  function toast(msg) {
    var t = $('#toast'); t.textContent = msg; t.classList.add('on');
    clearTimeout(tt); tt = setTimeout(function () { t.classList.remove('on'); }, 2600);
  }
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px' });
  $$('.r').forEach(function (el, i) {
    if (el.closest('.hero')) { el.style.transitionDelay = (i * 70) + 'ms'; requestAnimationFrame(function () { el.classList.add('in'); }); }
    else io.observe(el);
  });

  render();
})();
