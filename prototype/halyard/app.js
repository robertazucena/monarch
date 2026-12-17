/* Halyard: router, quote desk, cut-off countdown, time map, route maps, entrances and the shipper portal.
   No libraries, no fetch: it opens from file://. All rates, shipments and people are sample data. */
(function () {
  'use strict';
  var doc = document, root = doc.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || doc).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };
  var flag = function (k, cls) { return '<svg class="flag' + (cls ? ' ' + cls : '') + '" aria-hidden="true" viewBox="0 0 30 20"><use href="#f-' + k + '"/></svg>'; };
  var esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var store = {
    get: function (k) { try { return JSON.parse(sessionStorage.getItem(k)); } catch (e) { return null; } },
    set: function (k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  var FLAG = { k: 'Booked', p: 'Departed', h: 'Arriving', q: 'Clearing customs', l: 'On hold', c: 'Delivered' };

  /* ---------------------------------------------------------------- bar */
  var bar = $('#bar');
  /* the bar follows the reader: it tucks away while they scroll down and returns on any scroll up */
  var lastY = window.scrollY, away = false;
  function setAway(on) {
    if (on === away) return; away = on;
    bar.classList.toggle('is-away', on); doc.documentElement.classList.toggle('bar-away', on);
  }
  function stick() {
    var y = window.scrollY, d = y - lastY;
    bar.classList.toggle('is-stuck', y > 8 || currentView === 'portal');
    var busy = bar.contains(doc.activeElement) && doc.activeElement !== doc.body;
    if (y < 120 || busy) setAway(false);
    else if (d > 6) setAway(true);
    else if (d < -6) setAway(false);
    if (Math.abs(d) > 6 || y < 120) lastY = y;
  }
  window.addEventListener('scroll', stick, { passive: true });
  bar.addEventListener('focusin', function () { setAway(false); });

  /* ---------------------------------------------------------------- router */
  var views = $$('[data-view]');
  var HOME_IDS = ['home', 'services', 'lanes', 'tracking', 'about', 'contact', 'quote', 'how'];
  var PAGE_IDS = ['service', 'track', 'terms', 'privacy']; /* public pages beyond the home page */
  function viewFor(r) { return r.name === 'portal' ? 'portal' : PAGE_IDS.indexOf(r.name) > -1 ? 'page' : 'home'; }
  function parse() {
    var parts = (location.hash || '#home').slice(1).split('/');
    return { name: parts[0] || 'home', sub: parts[1] || '', arg: parts[2] || '' };
  }
  var currentView = null;
  function showView(name) {
    if (currentView === name) return false;
    views.forEach(function (v) { v.hidden = v.getAttribute('data-view') !== name; });
    currentView = name;
    stick();
    return true;
  }
  /* the slide: an eased glide to a section, its length set by the distance, cut short by the reader's own scroll */
  var glide = 0;
  var stopGlide = function () { if (glide) { cancelAnimationFrame(glide); glide = 0; } };
  ['wheel', 'touchstart', 'keydown'].forEach(function (ev) { window.addEventListener(ev, stopGlide, { passive: true }); });
  function slideTo(y) {
    stopGlide();
    y = Math.max(0, Math.min(y, root.scrollHeight - window.innerHeight));
    var from = window.scrollY, d = y - from;
    if (Math.abs(d) < 2) return;
    var dur = Math.min(1300, 550 + Math.abs(d) * .18), t0 = performance.now();
    var ease = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
    var step = function (now) {
      var t = Math.min(1, (now - t0) / dur);
      window.scrollTo(0, from + d * ease(t));
      glide = t < 1 ? requestAnimationFrame(step) : 0;
    };
    glide = requestAnimationFrame(step);
  }
  function barLogin(reg) { var a = $('.bar__login'); if (!a) return; a.textContent = reg ? 'Register' : 'Shipper log in'; a.setAttribute('href', reg ? '#contact' : '#portal'); }
  function route(first) {
    var r = parse();
    barLogin(false);
    if (viewFor(r) === 'page') {
      showView('page');
      renderPage(r);
      window.scrollTo(0, 0);
      return;
    }
    if (r.name === 'portal') {
      var changed = showView('portal');
      portal(r);
      if (changed || !first) window.scrollTo(0, 0);
      $$('.bar__links a').forEach(function (a) { a.removeAttribute('aria-current'); });
      return;
    }
    var id = HOME_IDS.indexOf(r.name) > -1 ? r.name : 'home';
    var changedHome = showView('home');
    doc.title = 'Halyard · Freight out of Singapore that keeps you posted';
    $$('.bar__links a').forEach(function (a) {
      if (a.getAttribute('href') === '#' + id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
    if (changedHome) { observeAll(); placeInk(); }
    var target = id === 'home' ? null : doc.getElementById(id);
    var go = function () {
      var smooth = first || reduce || changedHome ? 'auto' : 'smooth';
      if (target) {
        var off = parseInt(getComputedStyle(root).getPropertyValue('--bar-h'), 10) + 24;
        /* land on the section's content, not on its top spacing */
        var pad = target.classList.contains('ch') && !target.classList.contains('ch--photo') ? parseFloat(getComputedStyle(target).paddingTop) || 0 : 0;
        var y = target.getBoundingClientRect().top + window.scrollY + pad - off;
        /* the quote desk sits in the hero: when the whole desk fits on screen from the top, land at the top of the page */
        if (id === 'quote' && target.getBoundingClientRect().bottom + window.scrollY <= window.innerHeight) y = 0;
        if (smooth === 'smooth') slideTo(y); else window.scrollTo(0, y);
        if (id === 'quote' && !first) { var f = $(deskTab === 'track' ? '#t-ref' : '#q-dest'); if (f) setTimeout(function () { f.focus({ preventScroll: true }); }, 450); }
      } else if (!first) { if (smooth === 'smooth') slideTo(0); else window.scrollTo(0, 0); }
    };
    if (first) setTimeout(go, 60); else go();
  }
  /* ---------------------------------------------------------------- the hoist: preloader on arrival, curtain between pages.
     The name goes up the halyard in signal flags; the screen lifts away once the page is ready. */
  var hoist = $('#hoist'), hoistCap = hoist && $('[data-hoist-cap]', hoist), hoistT0 = performance.now();
  function hoistRun(t) {
    if (!hoist) return;
    hoist.style.setProperty('--hoist-t', (t || 1200) + 'ms');
    hoist.classList.remove('is-run'); void hoist.offsetWidth; hoist.classList.add('is-run');
  }
  var hoistUp = !!hoist;
  function hoistLift() { if (!hoist) return; hoist.classList.add('is-out'); hoistUp = false; setTimeout(observeAll, reduce ? 0 : 180); }
  function hoistCover(cap, then) {
    if (!hoist) { then(); return; }
    hoistUp = true;
    hoistCap.textContent = cap;
    hoist.classList.remove('is-out'); hoist.classList.add('is-pre'); void hoist.offsetWidth; hoist.classList.remove('is-pre');
    var t = reduce ? 300 : 1100;
    hoistRun(t);
    setTimeout(function () { then(); setTimeout(hoistLift, reduce ? 0 : 120); }, t);
  }
  if (hoist) {
    hoistRun(1300);
    var lifted = false, liftOnce = function () { if (lifted) return; lifted = true; hoistLift(); };
    var ready = function () { setTimeout(liftOnce, Math.max(0, (reduce ? 300 : 1500) - (performance.now() - hoistT0))); };
    if (doc.readyState === 'complete') ready(); else window.addEventListener('load', ready);
    setTimeout(liftOnce, 5000); /* never hold the page hostage to a slow asset */
  }
  /* moving between the home page and the portal goes behind the curtain; slides within a page do not */
  var routeNow = route, lastSub = '';
  function capFor(r) {
    if (r.name === 'portal') return 'Opening the shipper portal';
    if (r.name === 'service') return 'Opening ' + ((SERV[r.sub] || SERV.sea).title).toLowerCase();
    if (r.name === 'track') return 'Finding ' + (decodeURIComponent(r.sub || '') || 'your shipment');
    if (r.name === 'terms') return 'Opening the trading terms';
    if (r.name === 'privacy') return 'Opening the privacy notice';
    return 'Back to the harbour';
  }
  route = function (first) {
    var r = parse(), to = viewFor(r);
    if (first || !currentView || to === currentView || !hoist) {
      var wasSub = lastSub; lastSub = r.name + '/' + r.sub + '/' + r.arg;
      if (!first && to !== 'home' && wasSub !== lastSub) { replay($('[data-view="' + to + '"]')); routeNow(first); if (!reduce) tagReveals(); requestAnimationFrame(observeAll); return; }
      routeNow(first);
      if (!first && to !== 'home' && !reduce) { tagReveals(); requestAnimationFrame(observeAll); } /* anything just redrawn enters too */
      return;
    }
    lastSub = r.name + '/' + r.sub + '/' + r.arg;
    hoistCover(capFor(r), function () { replay($('[data-view="' + to + '"]')); routeNow(false); if (!reduce) tagReveals(); });
  };
  window.addEventListener('hashchange', function () { route(false); });

  /* links to a section on the home page slide there instead of jumping: the browser's own jump is stopped, the address still changes */
  doc.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    var h = a.getAttribute('href'), name = h.slice(1);
    if (currentView !== 'home' || !(name === 'home' || HOME_IDS.indexOf(name) > -1)) return;
    e.preventDefault();
    if (h !== location.hash) history.pushState(null, '', h);
    route(false);
  });
  window.addEventListener('popstate', function () { route(false); });

  /* ---------------------------------------------------------------- entrances */
  var io = null;
  /* Every component enters on its own: whatever comes into view together arrives one after another,
     in reading order, 60ms apart. Once in, an element drops its entrance so its own hovers stay quick. */
  var RV = [
    '.bar__in > *', '.voyage',
    '.hero__copy > *', '.glass--desk', '.desk__tabs > *', '.quote__fields > *', '.quote__out', '.quote__note', '.trackf > *',
    '.ch__head > *', '.svc__card', '.svc__card > *',
    '.flags__copy > *', '.flaglist > li', '.peek', '.peek__head', '.peek__map', '.peek__log > li', '.peek > .btn',
    '.pass__in > *',
    '.lanes__panel', '.lanes__tabs > *', '.lane-list > li', '.tmap', '.tmap__card > *', '.ch__note',
    '.contact__copy > *', '.facts > div', '.contact__form', '.contact__form > *',
    '.foot__top > *', '.foot__brand > *', '.foot__addr > *', '.foot__credits', '.foot__last > *',
    '.pt-login__pic', '.pt-login__card > *', '.pt-side > *', '.pt-nav > *',
    '.pt-pane > .pt-card', '.pt-top > *', '.pt-kpis > *', '.pt-tools > *', '.pt-filters > *', '.pt-table-wrap', '.pt-table tbody tr',
    '.pt-map', '.pt-mapcard', '.ov-inv', '.pt-track__side > *', '.pt-docs > *', '.pt-log li', '.pt-newbook',
    '.ov-stats > *', '.ov-grid > *', '#ov-todo > li', '#ov-cuts > li', '#ov-feed > li', '.ov-fleet__key > li',
    '.bk-steps > li', '.bk-form > *', '.bk-sum', '.msg', '.set__sec',
    '.pg-hero__copy > *', '.pg-hero__pic', '.sp-head > *', '.sp-route > li', '.sp-rates', '.sp-papers__col', '.sp-coord', '.sp-faq > details', '.sp-band', '.sp-more__h', '.sp-more > li',
    '.pg-track__main', '.pg-track__side > *', '.pg-toc', '.pg-article > section'
  ].join(',');
  function tagReveals() {
    /* newly drawn components start hidden at once, with no fade-out first */
    $$(RV).forEach(function (el) { if (el.hasAttribute('data-rv')) return; el.style.transition = 'none'; el.setAttribute('data-rv', ''); void el.offsetWidth; el.style.transition = ''; });
  }
  /* put a view's entrances back to the start, without a fade, so they play again when it opens */
  function replay(scope) {
    if (reduce || !scope) return;
    tagReveals();
    $$('[data-rv]', scope).forEach(function (el) { el.style.transition = 'none'; el.classList.remove('is-in'); el.setAttribute('data-rv', ''); void el.offsetWidth; el.style.transition = ''; });
  }
  function reveal(list) {
    list.sort(function (x, y) { return x.compareDocumentPosition(y) & 4 ? -1 : 1; });
    list.forEach(function (el, k) {
      var d = Math.min(k, 16) * 60;
      el.style.transitionDelay = d + 'ms';
      el.classList.add('is-in');
      setTimeout(function () { if (el.classList.contains('is-in')) { el.setAttribute('data-rv', 'done'); el.style.transitionDelay = ''; } }, d + 750);
    });
  }
  function observeAll() {
    if (reduce || !('IntersectionObserver' in window)) return;
    if (hoistUp) return; /* entrances wait for the preloader; it calls again as it fades */
    tagReveals();
    if (!io) {
      io = new IntersectionObserver(function (entries) {
        var batch = [];
        entries.forEach(function (e) { if (e.isIntersecting && e.target.getClientRects().length) { batch.push(e.target); io.unobserve(e.target); } });
        if (batch.length) reveal(batch);
      }, { rootMargin: '0px 0px -4% 0px', threshold: 0.01 });
    }
    $$('[data-rv=""]:not(.is-in)').forEach(function (el) { io.unobserve(el); io.observe(el); });
  }
  if (!reduce && 'IntersectionObserver' in window) { tagReveals(); root.classList.add('rv-on'); }

  /* ---------------------------------------------------------------- the voyage bar: a ship sails the route as you read, flying the flag of the stop you are on */
  var voyage = $('.voyage');
  if (voyage) {
    var chs = $$('.ch[data-ch]'), stops = $$('.voyage li'), foot = $('#foot');
    var STOP = [['k', 'Booked at Penjuru'], ['p', 'Departed Pasir Panjang'], ['h', 'Arriving, pilot on board'], ['q', 'Clearing customs, Tanjung Priok'], ['c', 'Delivered in Cikarang']];
    var lastOn = -1;
    var sail = function () {
      if ($('[data-view="home"]').hidden) return;
      var mid = window.innerHeight * .45, on = 0, p = 0;
      chs.forEach(function (c, i) {
        var r = c.getBoundingClientRect();
        if (r.top <= mid) { on = i; p = i + Math.max(0, Math.min(1, (mid - r.top) / r.height)); }
      });
      var prog = Math.max(0, Math.min(1, (p - .5) / (chs.length - 1)));
      voyage.style.setProperty('--p', prog.toFixed(4));
      if (on !== lastOn) {
        lastOn = on;
        stops.forEach(function (li, i) { li.classList.toggle('is-on', i === on); li.classList.toggle('is-past', i < on); var a = $('a', li); if (i === on) a.setAttribute('aria-current', 'step'); else a.removeAttribute('aria-current'); });
        $('[data-v="flag"]', voyage).setAttribute('href', '#f-' + STOP[on][0]);
        $('[data-v="shipflag"]', voyage).setAttribute('href', '#f-' + STOP[on][0]);
        $('[data-v="status"]', voyage).textContent = STOP[on][1];
      }
      voyage.classList.toggle('is-gone', foot.getBoundingClientRect().top < window.innerHeight - 40);
    };
    window.addEventListener('scroll', sail, { passive: true });
    window.addEventListener('resize', sail);
    sail();
  }

  /* ---------------------------------------------------------------- the crossing: its picture drifts at a slower pace than the page */
  var px = $$('[data-parallax]');
  if (px.length && !reduce) {
    var pxTick = function () {
      var vh = window.innerHeight;
      px.forEach(function (el) {
        var r = el.parentNode.getBoundingClientRect();
        if (r.bottom < -100 || r.top > vh + 100) return;
        var t = (r.top + r.height / 2 - vh / 2) / (vh + r.height);  /* -.5 .. .5 across the screen */
        el.style.setProperty('--py', (t * r.height * .3).toFixed(1) + 'px');
      });
    };
    var pxQueued = false;
    window.addEventListener('scroll', function () { if (!pxQueued) { pxQueued = true; requestAnimationFrame(function () { pxQueued = false; pxTick(); }); } }, { passive: true });
    window.addEventListener('resize', pxTick);
    pxTick();
  }

  /* ---------------------------------------------------------------- the crossing video (Howely's reel pattern)
     One muted loop: its file loads only as the band nears the screen, it plays only while in view,
     and a pause button stays in the visitor's hands. Reduced motion keeps the poster still. */
  var pvid = $('.pass__vid'), pbtn = $('.pass__play');
  if (pvid && pbtn && !reduce && 'IntersectionObserver' in window) {
    var pUser = false, pSeen = false, pLoaded = false;
    var pUi = function () { var off = pvid.paused; pbtn.classList.toggle('is-off', off); pbtn.setAttribute('aria-label', off ? 'Play the video' : 'Pause the video'); };
    var pSync = function () { if (pUser || !pSeen) pvid.pause(); else pvid.play().catch(function (e) { if (e && e.name === 'NotAllowedError') { pUser = true; pUi(); } }); };
    pvid.addEventListener('play', pUi); pvid.addEventListener('pause', pUi);
    pbtn.addEventListener('click', function () { pUser = !pvid.paused; pSync(); });
    var pBand = pvid.closest('.pass');
    var pLoad = function () { if (pLoaded) return; pLoaded = true; pvid.src = pvid.dataset.src; pvid.preload = 'auto'; pbtn.hidden = false; pvid.load(); };
    pvid.addEventListener('loadeddata', pSync); /* once frames exist, start if the band is on screen */
    /* one observer: load 400px ahead, play while any of the band shows */
    new IntersectionObserver(function (es) {
      var r = es[0].boundingClientRect, vh = window.innerHeight;
      if (r.top < vh + 400 && r.bottom > -400) pLoad();
      pSeen = r.top < vh && r.bottom > 0;
      if (pLoaded) pSync();
    }, { rootMargin: '400px 0px', threshold: [0, .01, .25, .5, .75, 1] }).observe(pBand);
    pUi();
  }

  /* ---------------------------------------------------------------- rates */
  /* sample rates, SGD. sea: per cbm (lcl) or per box (f20/f40); air: per kg; road: per pallet. cut: [weekday, hour] */
  var DEST = {
    jakarta: { name: 'Jakarta', port: 'Tanjung Priok', lcl: 38, f20: 640, f40: 1020, sea: 2, cut: [[4, 12]], air: 2.9, lon: 106.88, lat: -6.1 },
    klang: { name: 'Port Klang', port: 'Westport', lcl: 32, f20: 420, f40: 690, sea: 1, cut: [[1, 16], [3, 16]], air: 2.6, lon: 101.3, lat: 2.99 },
    bangkok: { name: 'Bangkok', port: 'Laem Chabang', lcl: 44, f20: 720, f40: 1180, sea: 4, cut: [[2, 12]], air: 3.2, lon: 100.88, lat: 13.08 },
    hcmc: { name: 'Ho Chi Minh City', port: 'Cat Lai', lcl: 46, f20: 690, f40: 1120, sea: 3, cut: [[3, 12]], air: 3.3, lon: 106.79, lat: 10.76 },
    manila: { name: 'Manila', port: 'MICT', lcl: 52, f20: 820, f40: 1290, sea: 4, cut: [[4, 12]], air: 3.5, lon: 120.95, lat: 14.61 },
    shanghai: { name: 'Shanghai', port: 'Yangshan', lcl: 58, f20: 1180, f40: 1880, sea: 6, cut: [[5, 18]], air: 3.6, lon: 122.07, lat: 30.63 },
    chennai: { name: 'Chennai', port: 'Chennai Port', lcl: 58, f20: 980, f40: 1560, sea: 5, cut: [[1, 12]], air: 3.1, lon: 80.3, lat: 13.1 },
    sydney: { name: 'Sydney', port: 'Port Botany', lcl: 64, f20: 1640, f40: 2650, sea: 9, cut: [[5, 12]], air: 4.8, lon: 151.21, lat: -33.97 },
    kl: { name: 'Kuala Lumpur', road: 240, roadDays: 'Next morning', cut: [[1, 22], [2, 22], [3, 22], [4, 22], [5, 22], [6, 22]], lon: 101.69, lat: 3.14 },
    jb: { name: 'Johor Bahru', road: 180, roadDays: 'Same day', cut: [[1, 11], [2, 11], [3, 11], [4, 11], [5, 11], [6, 11]], lon: 103.76, lat: 1.46 }
  };
  var MODE = {
    lcl: { unit: 'Volume, cbm', def: 6, min: 1, origin: 'from Pasir Panjang', basis: 'all in, to the door' },
    f20: { unit: 'Boxes, 20′', def: 1, min: 1, origin: 'from Pasir Panjang or Tuas', basis: 'per shipment, to the door' },
    f40: { unit: 'Boxes, 40′', def: 1, min: 1, origin: 'from Pasir Panjang or Tuas', basis: 'per shipment, to the door' },
    air: { unit: 'Weight, kg', def: 120, min: 1, origin: 'from Changi Airfreight Centre', basis: 'all in, to the door' },
    road: { unit: 'Pallets', def: 3, min: 1, origin: 'from Penjuru, by truck', basis: 'all in, permits both sides' }
  };
  var fmt = function (n) { return 'S$ ' + Math.round(n).toLocaleString('en-SG'); };
  var r5 = function (n) { return Math.round(n / 5) * 5; };
  function dateFmt(d, withTime) {
    return DAYS[d.getDay()] + ' ' + d.getDate() + ' ' + MONTHS[d.getMonth()] + (withTime ? ', ' + String(d.getHours()).padStart(2, '0') + ':00' : '');
  }
  /* one price for the home page quote and the portal booking alike */
  function modeOk(dk, m) { var d = DEST[dk]; return !!(m === 'road' ? d.road : m === 'air' ? d.air : d[m]); }
  function calcQuote(dk, m, qty, readyStr) {
    var d = DEST[dk], q = Math.max(MODE[m].min, parseFloat(qty) || MODE[m].min), total, days, cuts, chain;
    if (m === 'lcl') { total = q * d.lcl + 95 + 140; days = (d.sea + 2) + ' to ' + (d.sea + 3) + ' days'; cuts = d.cut; chain = 'kphqc'; }
    else if (m === 'f20' || m === 'f40') { total = q * (d[m] + 320) + 95; days = (d.sea + 2) + ' to ' + (d.sea + 3) + ' days'; cuts = d.cut; chain = 'kphqc'; }
    else if (m === 'air') { total = Math.max(45, q) * d.air + 85 + 90; days = '2 to 3 days'; cuts = [[0, 16], [1, 16], [2, 16], [3, 16], [4, 16], [5, 16], [6, 16]]; chain = 'kphqc'; }
    else { total = q * d.road + 120; days = d.roadDays; cuts = d.cut; chain = 'kpqc'; }
    var ready = readyStr ? new Date(readyStr + 'T09:00') : new Date(), cut = nextCut(cuts, ready);
    return { qty: q, total: total, price: fmt(r5(total * 0.95)) + ' – ' + r5(total * 1.1).toLocaleString('en-SG'), days: days, cut: cut, cutText: cut ? dateFmt(cut, true) : 'Call the desk', chain: chain };
  }
  function nextCut(cuts, from) {
    var best = null;
    for (var add = 0; add < 15 && !best; add++) {
      var d = new Date(from.getFullYear(), from.getMonth(), from.getDate() + add);
      cuts.forEach(function (c) {
        if (d.getDay() === c[0]) {
          var t = new Date(d.getFullYear(), d.getMonth(), d.getDate(), c[1]);
          if (t > from && (!best || t < best)) best = t;
        }
      });
    }
    return best;
  }

  /* ---------------------------------------------------------------- the live countdown to the next Jakarta sailing */
  var countEl = $('#cut-count');
  function countdown() {
    if (!countEl) return;
    var now = new Date(), cut = nextCut(DEST.jakarta.cut, now);
    var m = Math.max(0, Math.round((cut - now) / 60000)), d = Math.floor(m / 1440), h = Math.floor((m % 1440) / 60), mm = m % 60;
    var pl = function (n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); };
    var two = function (n) { return String(n).padStart(2, '0'); };
    countEl.textContent = d ? d + 'd ' + two(h) + 'h ' + two(mm) + 'm' : h ? h + 'h ' + two(mm) + 'm' : mm + 'm';
    countEl.setAttribute('aria-label', d ? pl(d, 'day') + ' ' + pl(h, 'hour') : h ? pl(h, 'hour') + ' ' + mm + ' min' : mm + ' min');
  }
  countdown(); setInterval(countdown, 30000);

  /* the desk in the top bar: Singapore time, and whether a coordinator is on (07:00 to 23:00) */
  var desk = $('[data-desk]');
  if (desk) {
    var deskTick = function () {
      var parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Singapore', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
      var hh = +parts.find(function (p) { return p.type === 'hour'; }).value, mm = parts.find(function (p) { return p.type === 'minute'; }).value;
      var open = hh >= 7 && hh < 23;
      $('[data-desk-clock]', desk).textContent = (hh < 10 ? '0' : '') + hh + ':' + mm;
      $('[data-desk-state]', desk).textContent = open ? 'Desk open' : 'Desk closed';
      $('[data-desk-sub]', desk).textContent = open ? 'A coordinator replies within the hour' : 'Back at 07:00, leave a note';
      desk.classList.toggle('is-shut', !open);
    };
    deskTick(); setInterval(deskTick, 20000);
  }

  /* ---------------------------------------------------------------- quote desk: tabs */
  var deskTab = 'quote';
  var tabs = $$('.desk__tabs [role="tab"]'), ink = $('.desk__ink');
  function placeInk() {
    var on = $('.desk__tabs [aria-selected="true"]'); if (!on || !ink) return;
    ink.style.setProperty('--x', on.offsetLeft + 'px'); ink.style.setProperty('--w', on.offsetWidth + 'px');
  }
  function setTab(name, focus) {
    deskTab = name;
    tabs.forEach(function (t) {
      var is = t.id === 'tab-' + name;
      t.setAttribute('aria-selected', is); t.tabIndex = is ? 0 : -1;
      if (is && focus) t.focus();
    });
    $('#quote-form').hidden = name !== 'quote';
    $('#track-form').hidden = name !== 'track';
    placeInk();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { setTab(t.id.slice(4)); });
    t.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); setTab(tabs[(i + 1) % 2].id.slice(4), true); }
    });
  });
  $$('[data-tab-open]').forEach(function (a) { a.addEventListener('click', function () { setTab(a.getAttribute('data-tab-open')); }); });
  window.addEventListener('resize', placeInk);
  if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(placeInk);

  /* ---------------------------------------------------------------- quote desk: the instant quote */
  var form = $('#quote-form'), last = null;
  function setQtyDefault(m) { form.qty.value = MODE[m].def; }
  function quote() {
    if (!form) return;
    var dk = form.dest.value, d = DEST[dk];
    var radios = $$('input[name="mode"]', form);
    radios.forEach(function (r) { r.disabled = !(r.value === 'road' ? d.road : r.value === 'air' ? d.air : d[r.value]); });
    var cur = $('input[name="mode"]:checked', form);
    if (!cur || cur.disabled) { cur = radios.filter(function (r) { return !r.disabled; })[0]; cur.checked = true; setQtyDefault(cur.value); }
    var m = cur.value, Q = calcQuote(dk, m, form.qty.value, form.ready.value), q = Q.qty, days = Q.days, cut = Q.cut, chain = Q.chain, price = Q.price;
    var out = $('.quote__price', form), span = $('[data-q="price"]', form);
    if (span.textContent !== price) { span.textContent = price; out.classList.remove('is-tick'); void out.offsetWidth; out.classList.add('is-tick'); }
    $('[data-q="basis"]', form).textContent = MODE[m].basis;
    $('[data-q="days"]', form).textContent = days;
    $('[data-q="cutoff"]', form).textContent = cut ? dateFmt(cut, true) : 'Call the desk';
    $('[data-q="origin-line"]', form).textContent = MODE[m].origin;
    $('[data-q="unit-label"]', form).textContent = MODE[m].unit;
    var chainEl = $('[data-q="chain"]', form);
    if (chainEl) chainEl.innerHTML = chain.split('').map(function (k) { return '<li title="' + FLAG[k] + '">' + flag(k) + '</li>'; }).join('');
    last = { dest: dk, mode: m, qty: q, price: price, days: days, cut: cut ? dateFmt(cut, false) : '' };
  }
  if (form) {
    var ready = new Date(); ready.setDate(ready.getDate() + 1);
    form.ready.value = ready.getFullYear() + '-' + String(ready.getMonth() + 1).padStart(2, '0') + '-' + String(ready.getDate()).padStart(2, '0');
    form.addEventListener('change', function (e) { if (e.target.name === 'mode') setQtyDefault(e.target.value); quote(); });
    form.addEventListener('input', function (e) { if (e.target.name === 'qty') quote(); });
    form.addEventListener('submit', function (e) {
      e.preventDefault(); quote();
      /* the quote carries into the portal's booking, already filled in */
      store.set('hly-draft', { dest: last.dest, mode: last.mode, qty: last.qty, ready: form.ready.value });
      if (store.get('hly-in')) location.hash = '#portal/book'; else { store.set('hly-next', '#portal/book'); location.hash = '#portal'; }
    });
    quote();
  }

  /* ---------------------------------------------------------------- quote desk: find a shipment */
  var tform = $('#track-form');
  if (tform) {
    tform.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = tform.ref.value.trim().toUpperCase().replace(/\s+/g, '');
      if (/^\d{5}$/.test(v)) v = 'HLY-' + v;
      var hit = allShipments().filter(function (s) { return s.id === v || s.box.replace(/\s+/g, '') === v; })[0];
      var msg = $('.trackf__msg', tform);
      if (!hit) { msg.textContent = 'No shipment with that reference. Check it, or call the desk.'; tform.ref.setAttribute('aria-invalid', 'true'); tform.ref.focus(); return; }
      msg.textContent = ''; tform.ref.removeAttribute('aria-invalid');
      location.hash = '#track/' + hit.id; /* public tracking: no sign-in needed to follow a shipment */
    });
    $$('[data-try]', tform).forEach(function (b) { b.addEventListener('click', function () { tform.ref.value = b.getAttribute('data-try'); tform.ref.focus(); }); });
  }

  /* the login card: follow one shipment without signing in */
  var ltf = $('#lt-form'), ltr = $('#lt-ref'), ltm = $('#lt-msg');
  if (ltf && ltr) ltf.addEventListener('submit', function (e) {
    e.preventDefault();
    var v = ltr.value.trim().toUpperCase().replace(/\s+/g, ''); if (/^\d{5}$/.test(v)) v = 'HLY-' + v; v = v.replace(/^HLY(\d{5})$/, 'HLY-$1');
    var hit = v && allShipments().filter(function (s) { return s.id === v || s.box.replace(/\s+/g, '') === v; })[0];
    if (!hit) { ltm.textContent = v ? 'No shipment with that reference. Check it, or call the desk on +65 6018 4720' : 'Enter a Halyard reference, like HLY-24117'; ltm.classList.add('is-bad'); ltr.setAttribute('aria-invalid', 'true'); ltr.focus(); return; }
    ltm.classList.remove('is-bad'); ltr.removeAttribute('aria-invalid');
    location.hash = '#track/' + hit.id;
  });
  if (ltr) ltr.addEventListener('input', function () { if (ltr.hasAttribute('aria-invalid')) { ltr.removeAttribute('aria-invalid'); ltm.classList.remove('is-bad'); ltm.textContent = 'A Halyard reference or a container number'; } });

  /* ---------------------------------------------------------------- contact */
  var cform = $('#contact-form');
  if (cform) cform.addEventListener('submit', function (e) {
    e.preventDefault();
    var bad = null;
    [cform.name, cform.email].forEach(function (f) {
      var ok = f.value.trim() && (f.type !== 'email' || /.+@.+\..+/.test(f.value));
      f.setAttribute('aria-invalid', ok ? 'false' : 'true');
      if (!ok && !bad) bad = f;
    });
    var msg = $('.contact__msg', cform);
    msg.classList.remove('is-ok');
    if (bad) { msg.textContent = bad === cform.name ? 'Add your name so the desk knows who to call.' : 'Add a work email we can reply to.'; bad.focus(); return; }
    msg.classList.add('is-ok');
    msg.innerHTML = flag('k') + '<span>Thanks, ' + esc(cform.name.value.trim().split(' ')[0]) + '. Flag K is up: the desk will write back within the hour.</span>';
  });

  /* ================================================================ SAMPLE DATA */
  var SH = [
    { id: 'HLY-24117', f: 'h', dest: 'jakarta', to: 'Jakarta', port: 'Tanjung Priok', mode: 'Sea LCL', cargo: '6.2 cbm · 38 cartons', eta: 'Mon 8 Dec', vessel: 'Selat Mas · 118S', box: 'HLYU 204117 3', p: .78,
      log: [['h', 'Pilot boarded off Tanjung Priok', 'Sat 6 Dec 21:10'], ['p', 'Sailed from Pasir Panjang, berth 21', 'Fri 5 Dec 23:40'], ['p', 'Export permit approved on TradeNet', 'Thu 4 Dec 15:02'], ['k', 'Booked by Lumen Kitchenware', 'Wed 3 Dec 10:14']],
      next: [['q', 'Indonesian customs clearance', 'Mon 8 Dec'], ['c', 'Delivered to PT Dapur Lumen, Cikarang', 'Tue 9 Dec']] },
    { id: 'HLY-24121', f: 'p', dest: 'klang', to: 'Port Klang', port: 'Westport', mode: 'Sea FCL', cargo: '1 × 40′ high cube', eta: 'Tue 9 Dec', vessel: 'Tanjung Biru · 52N', box: 'TGHU 881204 6', p: .4,
      log: [['p', 'Sailed from Tuas, berth 7', 'Sat 6 Dec 18:05'], ['p', 'Gated in at Tuas', 'Fri 5 Dec 09:30'], ['k', 'Booked', 'Tue 2 Dec 16:48']],
      next: [['h', 'Pilot on board at Westport', 'Mon 8 Dec'], ['q', 'Malaysian customs, K1 declaration', 'Tue 9 Dec'], ['c', 'Delivered, Shah Alam', 'Tue 9 Dec']] },
    { id: 'HLY-24124', f: 'p', dest: 'shanghai', to: 'Shanghai', port: 'Yangshan', mode: 'Sea FCL', cargo: '2 × 20′ standard', eta: 'Sun 14 Dec', vessel: 'Harbour Wren · 0217E', box: 'HLYU 210988 0', p: .3,
      log: [['p', 'Sailed from Pasir Panjang', 'Fri 5 Dec 06:20'], ['p', 'Export permit approved on TradeNet', 'Wed 3 Dec 11:40'], ['k', 'Booked', 'Mon 1 Dec 09:02']],
      next: [['h', 'Pilot on board, Yangshan', 'Sat 13 Dec'], ['q', 'China customs clearance', 'Sun 14 Dec'], ['c', 'Delivered, Songjiang', 'Tue 16 Dec']] },
    { id: 'HLY-24112', f: 'l', dest: 'manila', to: 'Manila', port: 'MICT', mode: 'Sea LCL', cargo: '3.4 cbm · 12 cartons', eta: 'On hold', vessel: 'Awaiting next sailing', box: 'LCL, CFS Penjuru', p: .08, hold: 'Commercial invoice has no unit values. Upload a corrected copy and it sails Thursday.',
      log: [['l', 'Held at Penjuru: invoice values missing', 'Fri 5 Dec 14:26'], ['k', 'Received at Penjuru CFS', 'Thu 4 Dec 10:51'], ['k', 'Booked', 'Mon 1 Dec 17:30']],
      next: [['p', 'Next sailing from Pasir Panjang', 'Thu 11 Dec'], ['h', 'Arriving Manila', 'Mon 15 Dec'], ['c', 'Delivered, Pasig', 'Wed 17 Dec']] },
    { id: 'HLY-24126', f: 'q', dest: 'sydney', to: 'Sydney', port: 'Sydney Airport', mode: 'Air', cargo: '412 kg · 6 pieces', eta: 'Sat 6 Dec', vessel: 'Flight to SYD · AWB 0001 4472', box: 'ULD PMC 18831', p: .9,
      log: [['q', 'Lodged with Australian Border Force', 'Sat 6 Dec 07:15'], ['h', 'Landed at Sydney', 'Sat 6 Dec 05:40'], ['p', 'Departed Changi', 'Fri 5 Dec 21:55'], ['k', 'Booked', 'Thu 4 Dec 12:10']],
      next: [['c', 'Delivered, Alexandria NSW', 'Sat 6 Dec']] },
    { id: 'HLY-24128', f: 'h', dest: 'chennai', to: 'Chennai', port: 'Chennai Airport', mode: 'Air', cargo: '96 kg · 2 pieces', eta: 'Sun 7 Dec', vessel: 'Flight to MAA · AWB 0001 4519', box: 'Loose', p: .82,
      log: [['h', 'On approach to Chennai', 'Sat 6 Dec 22:05'], ['p', 'Departed Changi', 'Sat 6 Dec 19:30'], ['k', 'Booked', 'Fri 5 Dec 15:44']],
      next: [['q', 'Indian customs, bill of entry', 'Sun 7 Dec'], ['c', 'Delivered, Guindy', 'Mon 8 Dec']] },
    { id: 'HLY-24130', f: 'k', dest: 'bangkok', to: 'Bangkok', port: 'Laem Chabang', mode: 'Sea LCL', cargo: '4.0 cbm · 20 cartons', eta: 'Wed 17 Dec', vessel: 'Sails Thu 11 Dec', box: 'LCL, CFS Penjuru', p: 0,
      log: [['k', 'Booked; pickup Tue 9 Dec from Tai Seng', 'Fri 5 Dec 11:20']],
      next: [['p', 'Sails from Pasir Panjang', 'Thu 11 Dec'], ['h', 'Arriving Laem Chabang', 'Mon 15 Dec'], ['q', 'Thai customs', 'Tue 16 Dec'], ['c', 'Delivered, Bang Na', 'Wed 17 Dec']] },
    { id: 'HLY-24131', f: 'k', dest: 'jb', to: 'Johor Bahru', port: 'Bukit Kayu Hitam road', mode: 'Road', cargo: '3 pallets', eta: 'Mon 8 Dec', vessel: 'Truck SH 4417 K', box: 'Sealed trailer', p: 0,
      log: [['k', 'Booked; truck leaves Penjuru 09:00', 'Sat 6 Dec 16:02']],
      next: [['p', 'Leaves Penjuru', 'Mon 8 Dec'], ['q', 'Woodlands and BSI checkpoints', 'Mon 8 Dec'], ['c', 'Delivered, Senai', 'Mon 8 Dec']] },
    { id: 'HLY-24109', f: 'c', dest: 'kl', to: 'Kuala Lumpur', port: 'Second Link', mode: 'Road', cargo: '5 pallets', eta: 'Thu 4 Dec', vessel: 'Truck SH 4402 B', box: 'Sealed trailer', p: 1,
      log: [['c', 'Delivered, signed by A. Rahman', 'Thu 4 Dec 10:42'], ['q', 'Cleared Tuas and Gelang Patah checkpoints', 'Wed 3 Dec 23:58'], ['p', 'Left Penjuru', 'Wed 3 Dec 22:00'], ['k', 'Booked', 'Tue 2 Dec 09:15']], next: [] },
    { id: 'HLY-24103', f: 'c', dest: 'hcmc', to: 'Ho Chi Minh City', port: 'Cat Lai', mode: 'Sea FCL', cargo: '1 × 20′ standard', eta: 'Tue 2 Dec', vessel: 'Saigon Lark · 330N', box: 'HLYU 199021 4', p: 1,
      log: [['c', 'Delivered, District 7', 'Tue 2 Dec 15:20'], ['q', 'Cleared at Cat Lai', 'Mon 1 Dec 16:05'], ['h', 'Berthed at Cat Lai', 'Mon 1 Dec 07:30'], ['p', 'Sailed from Pasir Panjang', 'Fri 28 Nov 20:10'], ['k', 'Booked', 'Mon 24 Nov 10:02']], next: [] }
  ];
  var INV = [
    { id: 'INV-26-1184', sh: 'HLY-24117', issued: '3 Dec', due: '2 Jan', freight: 388.00, local: 235.00, status: 'due' },
    { id: 'INV-26-1179', sh: 'HLY-24121', issued: '2 Dec', due: '1 Jan', freight: 1010.00, local: 340.00, status: 'due' },
    { id: 'INV-26-1171', sh: 'HLY-24124', issued: '1 Dec', due: '31 Dec', freight: 2360.00, local: 420.00, status: 'due' },
    { id: 'INV-26-1160', sh: 'HLY-24109', issued: '24 Nov', due: '24 Nov', freight: 1200.00, local: 120.00, status: 'paid' },
    { id: 'INV-26-1152', sh: 'HLY-24103', issued: '24 Nov', due: '24 Nov', freight: 1010.00, local: 280.00, status: 'paid' },
    { id: 'INV-26-1097', sh: 'HLY-24088', issued: '28 Oct', due: '27 Nov', freight: 456.00, local: 180.00, status: 'late' }
  ];
  var DOCS = {
    sea: ['Bill of lading', 'Commercial invoice', 'Packing list', 'Export permit (TradeNet)', 'Certificate of origin', 'Delivery order'],
    air: ['Air waybill', 'Commercial invoice', 'Packing list', 'Export permit (TradeNet)', 'Proof of delivery'],
    road: ['Consignment note', 'Commercial invoice', 'Export permit (TradeNet)', 'Malaysian K1 declaration', 'Proof of delivery']
  };

  function allShipments() {
    var list = SH.slice();
    var b = store.get('hly-booking');
    if (b) {
      var d = DEST[b.dest];
      var modeName = { lcl: 'Sea LCL', f20: 'Sea FCL', f40: 'Sea FCL', air: 'Air', road: 'Road' }[b.mode];
      var unit = { lcl: ' cbm', f20: ' × 20′ standard', f40: ' × 40′ high cube', air: ' kg', road: ' pallets' }[b.mode];
      list.unshift({ id: 'HLY-24132', f: 'k', dest: b.dest, to: d.name, port: d.port || 'By road', mode: modeName, cargo: b.qty + unit, eta: 'In ' + b.days, vessel: b.cut ? 'Next cut-off ' + b.cut : 'To be assigned', box: 'To be assigned', p: 0, fresh: true,
        log: [['k', 'Booked online at ' + b.price, 'Just now']], next: [['p', 'Departs after the cut-off', b.cut || 'Soon'], ['c', 'Delivered', 'In ' + b.days]] });
    }
    return applyDone(list);
  }
  function find(id) { return allShipments().filter(function (s) { return s.id === id; })[0]; }
  /* what the shipper has done this visit: a held invoice replaced, invoices paid */
  function applyDone(list) {
    if (!store.get('hly-fixed')) return list;
    return list.map(function (s) {
      if (s.f !== 'l') return s;
      var c = {}; for (var k in s) c[k] = s[k];
      c.f = 'k'; c.hold = ''; c.eta = 'Sails Thu 11 Dec'; c.vessel = 'Booked on the Thursday sailing';
      c.log = [['k', 'Corrected commercial invoice received, back on the sailing', 'Just now']].concat(s.log);
      return c;
    });
  }

  /* ---------------------------------------------------------------- the route map, shared by the home page and the portal */
  var SG = { lon: 103.82, lat: 1.26 };
  var PORTS = [['Port Klang', 101.3, 2.99], ['Batam', 104.0, 1.1], ['Palembang', 104.75, -2.98], ['Pontianak', 109.33, -0.03], ['Kuching', 110.35, 1.55], ['Semarang', 110.42, -6.95], ['Surabaya', 112.73, -7.2], ['Penang', 100.35, 5.41], ['Kuantan', 103.33, 3.8], ['Songkhla', 100.6, 7.2], ['Laem Chabang', 100.88, 13.08], ['Cat Lai', 106.79, 10.76], ['Kota Kinabalu', 116.07, 5.98], ['Manila', 120.95, 14.61], ['Kaohsiung', 120.3, 22.6], ['Hong Kong', 114.17, 22.3], ['Xiamen', 118.08, 24.48], ['Ningbo', 121.85, 29.93], ['Colombo', 79.85, 6.95], ['Chennai', 80.3, 13.1], ['Darwin', 130.84, -12.46], ['Perth', 115.74, -32.05], ['Brisbane', 153.17, -27.38], ['Port Botany', 151.21, -33.97], ['Bali', 115.2, -8.75], ['Makassar', 119.4, -5.13], ['Yangon', 96.2, 16.77]];
  var uid = 0;
  function drawRoute(el, s, opt) {
    opt = opt || {};
    var d = DEST[s.dest];
    var W = 1000, H = opt.h || 620, pad = 130;
    var minLon = Math.min(SG.lon, d.lon), maxLon = Math.max(SG.lon, d.lon), minLat = Math.min(SG.lat, d.lat), maxLat = Math.max(SG.lat, d.lat);
    var span = Math.max(maxLon - minLon, (maxLat - minLat) * (W / H), 3);
    var cx = (minLon + maxLon) / 2, cy = (minLat + maxLat) / 2, k = (W - pad * 2) / span;
    var P = function (lon, lat) { return [W / 2 + (lon - cx) * k, H / 2 - (lat - cy) * k]; };
    var a = P(SG.lon, SG.lat), b = P(d.lon, d.lat);
    var mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1];
    var c = [mx - dy * .22, my + dx * .22];
    var path = 'M' + a[0].toFixed(1) + ' ' + a[1].toFixed(1) + ' Q' + c[0].toFixed(1) + ' ' + c[1].toFixed(1) + ' ' + b[0].toFixed(1) + ' ' + b[1].toFixed(1);
    var id = 'dots' + (++uid);
    var label = function (x, y, t, dark) {
      var w = t.length * 13.4 + 40;
      return '<g transform="translate(' + x.toFixed(1) + ' ' + (y + 30).toFixed(1) + ')"><rect x="' + (-w / 2) + '" y="0" width="' + w + '" height="48" rx="24" fill="' + (dark ? '#0E1116' : '#FFFFFF') + '"' + (dark ? '' : ' stroke="#E4E7EB"') + '/><text x="0" y="32" text-anchor="middle" font-size="23" font-weight="600" font-family="Hanken Grotesk, sans-serif" fill="' + (dark ? '#FFFFFF' : '#0E1116') + '">' + esc(t) + '</text></g>';
    };
    el.innerHTML = '<svg class="route" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Route from Singapore to ' + esc(s.to) + ', ' + Math.round(s.p * 100) + ' percent of the way">' +
      '<defs><pattern id="' + id + '" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.6" fill="#DCE0E6"/></pattern></defs>' +
      '<rect width="' + W + '" height="' + H + '" fill="url(#' + id + ')"/>' +
      PORTS.map(function (q) { var xy = P(q[1], q[2]); if (xy[0] < 30 || xy[0] > W - 170 || xy[1] < 30 || xy[1] > H - 30 || q[0] === s.to || q[0] === d.port || Math.hypot(xy[0] - b[0], xy[1] - b[1]) < 60 || Math.hypot(xy[0] - a[0], xy[1] - a[1]) < 60) return ''; return '<g transform="translate(' + xy[0].toFixed(1) + ' ' + xy[1].toFixed(1) + ')"><circle r="6" fill="#B9C0CB"/><text x="14" y="7.5" fill="#6A7280" font-size="21" font-family="Hanken Grotesk, sans-serif">' + q[0] + '</text></g>'; }).join('') +
      '<path d="' + path + '" fill="none" stroke="#AEB5C0" stroke-width="2.5" stroke-dasharray="1 9" stroke-linecap="round"/>' +
      '<path class="done" d="' + path + '" fill="none" stroke="#D93A14" stroke-width="5" stroke-linecap="round"/>' +
      '<g transform="translate(' + a[0] + ' ' + a[1] + ')"><rect x="-9" y="-9" width="18" height="18" rx="5" fill="#0E1116"/></g>' + label(a[0], a[1], 'Singapore', true) +
      '<g transform="translate(' + b[0] + ' ' + b[1] + ')"><circle r="9" fill="#fff" stroke="#D93A14" stroke-width="4"/></g>' + label(b[0], b[1], s.to) +
      '<g class="ship"><svg x="-27" y="-68" width="54" height="36" viewBox="0 0 30 20"><use href="#f-' + s.f + '"/></svg><rect x="-1.5" y="-34" width="3" height="34" fill="#0E1116"/><circle r="11" fill="#D93A14" stroke="#fff" stroke-width="4"/></g>' +
      '</svg>' + (opt.legend ? '<p class="pt-map__legend"><i style="--p:' + s.p + '"><b></b></i>' + Math.round(s.p * 100) + '% of the way · sample position</p>' : '');
    var done = $('.done', el), ship = $('.ship', el);
    var len = done.getTotalLength(), at = done.getPointAtLength(len * s.p);
    done.style.strokeDasharray = len;
    done.style.strokeDashoffset = reduce || opt.still ? len * (1 - s.p) : len;
    ship.setAttribute('transform', 'translate(' + at.x + ' ' + at.y + ')');
    var play = function () { done.style.transition = 'stroke-dashoffset 1600ms cubic-bezier(.22,1,.36,1)'; done.style.strokeDashoffset = len * (1 - s.p); };
    if (!reduce && !opt.still) {
      if (opt.onView && 'IntersectionObserver' in window) {
        var o = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { play(); o.disconnect(); } }, { threshold: .4 }); o.observe(el);
      } else requestAnimationFrame(function () { requestAnimationFrame(play); });
    }
  }
  /* The peek in 3D: the chart as a tilted slab, the route lying on the water, and Singapore, the port
     and the ship standing up off it. Built once; only the route's draw-in animates. */
  function drawRoute3D(el, s, opt) {
    opt = opt || {};
    var d = DEST[s.dest], W = 1000, H = 560, VW = 1000, VH = 562;
    /* turn the chart so the route runs across the slab, a touch toward you, and scale it to fill the middle */
    var cosL = Math.cos(SG.lat * Math.PI / 180), ex = (d.lon - SG.lon) * cosL, ny = d.lat - SG.lat;
    var rot = -.38 - Math.atan2(ny, ex), kk = 680 / Math.max(Math.hypot(ex, ny), .5);
    var gx = (SG.lon + d.lon) / 2, gy = (SG.lat + d.lat) / 2;
    var G = function (lon, lat) { var u = (lon - gx) * cosL * kk, v = (lat - gy) * kk; return [u * Math.cos(rot) - v * Math.sin(rot), u * Math.sin(rot) + v * Math.cos(rot) - 30]; };
    var tilt = 46 * Math.PI / 180, yaw = 0, FOC = 1500, DIST = 1700, TH = 22;
    var raw = function (x, y, z) {
      var x1 = x * Math.cos(yaw) - y * Math.sin(yaw), y1 = x * Math.sin(yaw) + y * Math.cos(yaw);
      var up = y1 * Math.cos(tilt) + z * Math.sin(tilt), dep = -y1 * Math.sin(tilt) + z * Math.cos(tilt), sc = FOC / (DIST - dep);
      return [x1 * sc, -up * sc, sc];
    };
    /* fit the slab (plus a little headroom for the masts) into the frame */
    var hw = W / 2, hh = H / 2, cs = [[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]], bx = [1e9, -1e9, 1e9, -1e9];
    cs.forEach(function (c) { [0, -TH].forEach(function (z) { var p = raw(c[0], c[1], z); bx[0] = Math.min(bx[0], p[0]); bx[1] = Math.max(bx[1], p[0]); bx[2] = Math.min(bx[2], p[1]); bx[3] = Math.max(bx[3], p[1]); }); });
    var fit = Math.min((VW - 40) / (bx[1] - bx[0]), (VH - 70) / (bx[3] - bx[2])), ox = VW / 2 - (bx[0] + bx[1]) / 2 * fit, oy = VH / 2 + 22 - (bx[2] + bx[3]) / 2 * fit;
    var P = function (x, y, z) { var p = raw(x, y, z || 0); return { x: ox + p[0] * fit, y: oy + p[1] * fit, s: p[2] * fit }; };
    var f1 = function (v) { return v.toFixed(1); }, pt = function (p) { return f1(p.x) + ' ' + f1(p.y); };
    var poly = function (ps) { return 'M' + ps.map(pt).join('L') + 'Z'; };
    var ls = Math.max(1, Math.min(1.5, 520 / (el.clientWidth || 520))); /* bigger words when the card is narrow */
    var id = 'pk' + (++uid), out = [];
    out.push('<defs><linearGradient id="' + id + 't" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0E2846"/><stop offset="1" stop-color="#1B4169"/></linearGradient>' +
      '<filter id="' + id + 'b" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="18"/></filter>' +
      '<filter id="' + id + 's" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.5"/></filter></defs>');
    /* ground shadow, the two front sides, the top */
    out.push('<path d="' + poly(cs.map(function (c) { return P(c[0] * .94, c[1] * .9 - 30, -TH - 50); })) + '" fill="rgba(8,20,38,.4)" filter="url(#' + id + 'b)"/>');
    for (var i = 0; i < 4; i++) {
      var A = cs[i], B = cs[(i + 1) % 4], t0 = P(A[0], A[1], 0), t1 = P(B[0], B[1], 0), b0 = P(A[0], A[1], -TH), b1 = P(B[0], B[1], -TH);
      if ((t1.x - t0.x) * (b0.y - t0.y) - (t1.y - t0.y) * (b0.x - t0.x) <= 0) continue;
      out.push('<path d="' + poly([t0, t1, b1, b0]) + '" fill="' + (i === 0 ? '#0A1E36' : '#12304F') + '"/>');
    }
    out.push('<path d="' + poly(cs.map(function (c) { return P(c[0], c[1], 0); })) + '" fill="url(#' + id + 't)" stroke="rgba(255,255,255,.28)" stroke-width="1.5"/>');
    /* the dot grid, foreshortened with the slab */
    var dots = '';
    for (var gxi = -hw + 20; gxi < hw; gxi += 34) for (var gyi = -hh + 20; gyi < hh; gyi += 34) { var q = P(gxi, gyi, 0); dots += 'M' + f1(q.x - 1.5 * q.s) + ' ' + f1(q.y) + 'a' + f1(1.5 * q.s) + ' ' + f1(1.5 * q.s * Math.cos(tilt)) + ' 0 1 0 ' + f1(3 * q.s) + ' 0a' + f1(1.5 * q.s) + ' ' + f1(1.5 * q.s * Math.cos(tilt)) + ' 0 1 0 ' + f1(-3 * q.s) + ' 0'; }
    out.push('<path d="' + dots + '" fill="rgba(255,255,255,.16)"/>');
    /* a compass rose in the far corner, so north still reads */
    var cc = [hw - 70, hh - 60], nn = [cc[0] - Math.sin(rot) * 34, cc[1] + Math.cos(rot) * 34], cp = P(cc[0], cc[1], 0), np = P(nn[0], nn[1], 0), lp = P(cc[0] - Math.sin(rot) * 56, cc[1] + Math.cos(rot) * 56, 0);
    out.push('<ellipse cx="' + f1(cp.x) + '" cy="' + f1(cp.y) + '" rx="' + f1(34 * cp.s) + '" ry="' + f1(34 * cp.s * Math.cos(tilt)) + '" fill="none" stroke="rgba(255,255,255,.3)" stroke-width="1.5"/><line x1="' + f1(cp.x) + '" y1="' + f1(cp.y) + '" x2="' + f1(np.x) + '" y2="' + f1(np.y) + '" stroke="rgba(255,255,255,.75)" stroke-width="' + f1(2.5 * cp.s) + '" stroke-linecap="round"/><text x="' + f1(lp.x) + '" y="' + f1(lp.y + 6 * lp.s) + '" text-anchor="middle" font-size="' + f1(17 * lp.s) + '" font-weight="700" fill="rgba(255,255,255,.75)" font-family="Hanken Grotesk, sans-serif">N</text>');
    var a = G(SG.lon, SG.lat), b = G(d.lon, d.lat);
    /* nearby ports, flat on the chart */
    PORTS.forEach(function (q) {
      var w = G(q[1], q[2]);
      if (Math.abs(w[0]) > hw - 40 || Math.abs(w[1]) > hh - 30 || q[0] === s.to || q[0] === d.port || Math.hypot(w[0] - b[0], w[1] - b[1]) < 70 || Math.hypot(w[0] - a[0], w[1] - a[1]) < 70) return;
      var p = P(w[0], w[1], 0);
      out.push('<ellipse cx="' + f1(p.x) + '" cy="' + f1(p.y) + '" rx="' + f1(5 * p.s) + '" ry="' + f1(5 * p.s * Math.cos(tilt)) + '" fill="rgba(255,255,255,.45)"/><text x="' + f1(p.x + 12 * p.s) + '" y="' + f1(p.y + 6 * p.s) + '" font-size="' + f1(23 * p.s * ls) + '" fill="rgba(255,255,255,.66)" font-family="Hanken Grotesk, sans-serif">' + esc(q[0]) + '</text>');
    });
    /* the route on the water: the same gentle curve as the flat map */
    var mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1], c = [mx + dy * .22, my - dx * .22];
    var road = function (u) { var v = 1 - u; return [v * v * a[0] + 2 * v * u * c[0] + u * u * b[0], v * v * a[1] + 2 * v * u * c[1] + u * u * b[1]]; };
    var rp = '', n = 48;
    for (i = 0; i <= n; i++) { var r = road(i / n), pp = P(r[0], r[1], 0); rp += (i ? 'L' : 'M') + pt(pp); }
    out.push('<path d="' + rp + '" fill="none" stroke="rgba(255,255,255,.5)" stroke-width="2.5" stroke-dasharray="1 9" stroke-linecap="round"/>');
    out.push('<path class="done" d="' + rp + '" fill="none" stroke="#FF6A3D" stroke-width="5" stroke-linecap="round"/>');
    /* standing things, far ones first */
    var mast = function (w, hgt, body) {
      var g0 = P(w[0], w[1], 0), g1 = P(w[0], w[1], hgt);
      return { d: g0.y, html: '<ellipse cx="' + f1(g0.x) + '" cy="' + f1(g0.y) + '" rx="' + f1(14 * g0.s) + '" ry="' + f1(14 * g0.s * Math.cos(tilt)) + '" fill="rgba(0,8,20,.5)" filter="url(#' + id + 's)"/>' +
        '<line x1="' + f1(g0.x) + '" y1="' + f1(g0.y) + '" x2="' + f1(g1.x) + '" y2="' + f1(g1.y) + '" stroke="#FFFFFF" stroke-width="' + f1(3 * g1.s) + '" stroke-linecap="round"/>' + body(g1) };
    };
    var tag = function (p, t, dark) {
      var w = t.length * 12.6 + 36;
      return '<g transform="translate(' + f1(p.x) + ' ' + f1(p.y - 12 * p.s) + ') scale(' + (p.s * 1.3 * ls).toFixed(3) + ')"><rect x="' + (-w / 2) + '" y="-46" width="' + w + '" height="44" rx="22" fill="' + (dark ? '#0E1116' : '#FFFFFF') + '"' + (dark ? '' : ' stroke="#E4E7EB"') + '/><text x="0" y="-17" text-anchor="middle" font-size="22" font-weight="600" font-family="Hanken Grotesk, sans-serif" fill="' + (dark ? '#FFFFFF' : '#0E1116') + '">' + esc(t) + '</text></g>';
    };
    var things = [
      mast(a, 46, function (p) { return '<rect x="' + f1(p.x - 8 * p.s) + '" y="' + f1(p.y - 8 * p.s) + '" width="' + f1(16 * p.s) + '" height="' + f1(16 * p.s) + '" rx="' + f1(4 * p.s) + '" fill="#FFFFFF"/>' + tag(P(a[0], a[1], 46 + 8), 'Singapore'); }),
      mast(b, 46, function (p) { return '<circle cx="' + f1(p.x) + '" cy="' + f1(p.y) + '" r="' + f1(10 * p.s) + '" fill="#0E2846" stroke="#FF6A3D" stroke-width="' + f1(4 * p.s) + '"/>' + tag(P(b[0], b[1], 46 + 10), s.to); })
    ].sort(function (x, y) { return x.d - y.d; });
    things.forEach(function (t) { out.push(t.html); });
    var at = road(s.p), sg = P(at[0], at[1], 0), st = P(at[0], at[1], 62);
    out.push('<g class="ship" style="opacity:0"><ellipse cx="' + f1(sg.x) + '" cy="' + f1(sg.y) + '" rx="' + f1(16 * sg.s) + '" ry="' + f1(16 * sg.s * Math.cos(tilt)) + '" fill="rgba(0,8,20,.5)" filter="url(#' + id + 's)"/>' +
      '<circle cx="' + f1(sg.x) + '" cy="' + f1(sg.y) + '" r="' + f1(9 * sg.s) + '" fill="#FF6A3D" stroke="#fff" stroke-width="' + f1(3.5 * sg.s) + '"/>' +
      '<line x1="' + f1(sg.x) + '" y1="' + f1(sg.y) + '" x2="' + f1(st.x) + '" y2="' + f1(st.y) + '" stroke="#FFFFFF" stroke-width="' + f1(3 * st.s) + '" stroke-linecap="round"/>' +
      '<svg x="' + f1(st.x) + '" y="' + f1(st.y) + '" width="' + f1(48 * st.s) + '" height="' + f1(32 * st.s) + '" viewBox="0 0 30 20"><use href="#f-' + s.f + '"/></svg></g>');
    el.innerHTML = '<svg class="route route--3d" viewBox="0 0 ' + VW + ' ' + VH + '" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Route from Singapore to ' + esc(s.to) + ', ' + Math.round(s.p * 100) + ' percent of the way">' + out.join('') + '</svg>';
    var done = $('.done', el), ship = $('.ship', el), len = done.getTotalLength();
    done.style.strokeDasharray = len;
    var show = function () { ship.style.transition = 'opacity .5s ease 1.1s'; ship.style.opacity = 1; };
    done.style.strokeDashoffset = reduce ? len * (1 - s.p) : len;
    if (reduce) { ship.style.opacity = 1; return; }
    var play = function () { done.style.transition = 'stroke-dashoffset 1600ms cubic-bezier(.22,1,.36,1)'; done.style.strokeDashoffset = len * (1 - s.p); show(); };
    if (opt.onView && 'IntersectionObserver' in window) {
      var o = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { play(); o.disconnect(); } }, { threshold: .4 }); o.observe(el);
    } else requestAnimationFrame(function () { requestAnimationFrame(play); });
  }
  var peek = $('#peek-map');
  if (peek) {
    drawRoute3D(peek, SH[0], { onView: true });
  }

  /* ---------------------------------------------------------------- the time map: each port at its true bearing from Singapore, as far out as the trip takes */
  var tmap = $('#tmap'), lmode = 'sea', laneOn = null;
  var RINGS = { sea: { max: 10, step: 2, unit: 'days' }, air: { max: 8, step: 2, unit: 'h' }, road: { max: 10, step: 2, unit: 'h' } };
  function bearing(lon, lat) {
    var r = Math.PI / 180, p1 = SG.lat * r, p2 = lat * r, dl = (lon - SG.lon) * r;
    return Math.atan2(Math.sin(dl) * Math.cos(p2), Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dl));
  }
  function laneWhen(li) {
    var t = +li.getAttribute('data-t'), m = li.getAttribute('data-mode');
    if (m === 'sea') return t === 1 ? 'One day at sea' : t + ' days at sea';
    if (m === 'air') return 'About ' + t + ' hours in the air';
    return t < 2 ? 'About 90 minutes on the road' : 'About ' + t + ' hours on the road';
  }
  /* The time map in 3D: a solid disc tilted away from you, Singapore at its hub, each port a pin standing
     in its true bearing and as far out as the trip takes, with the route arcing over the water.
     No library: a small perspective projection drawn into one SVG, built once per mode and updated per frame.
     Drag to turn it; it eases back to north-up. Reduced motion gets the same scene, still. */
  var TM = { yaw: 0, yawT: 0, pitch: reduce ? 1 : 0, pitchT: 1, rise: reduce ? 1 : 0, sweep: 0, onIdx: 0, els: null, seen: false, raf: 0, drag: null, moved: false };
  var TILT = 54 * Math.PI / 180, CX = 500, CY = 395, RMAX = 420, FOC = 1700, DIST = 1900, THICK = 26, PIN = 54, NS = 'http://www.w3.org/2000/svg';
  function tmEl(tag, attrs, parent) { var e = doc.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
  function tmProj(x, y, z) {
    var a = TM.yaw, t = TILT * TM.pitch;
    var x1 = x * Math.cos(a) - y * Math.sin(a), y1 = x * Math.sin(a) + y * Math.cos(a);
    var up = y1 * Math.cos(t) + z * Math.sin(t), depth = -y1 * Math.sin(t) + z * Math.cos(t), s = FOC / (DIST - depth);
    return { x: CX + x1 * s, y: CY - up * s, s: s, d: depth };
  }
  function tmRing(r, z, n) {
    var d = '', i, p;
    for (i = 0; i <= n; i++) { p = tmProj(r * Math.cos(i / n * 2 * Math.PI), r * Math.sin(i / n * 2 * Math.PI), z); d += (i ? 'L' : 'M') + p.x.toFixed(1) + ' ' + p.y.toFixed(1); }
    return d + 'Z';
  }
  function drawTimeMap() {
    if (!tmap) return;
    var R = RINGS[lmode], sc = function (t) { return Math.sqrt(t / R.max) * RMAX; };
    var lis = $$('#lane-list li[data-mode="' + lmode + '"]');
    tmap.innerHTML = '';
    var narrow = window.matchMedia('(max-width:640px)').matches; /* phones: crop to the disc, the card sits below */
    var svg = tmEl('svg', { viewBox: narrow ? '0 70 1000 680' : '0 0 1000 1000', preserveAspectRatio: 'xMidYMid meet', 'aria-hidden': 'true' }, tmap);
    svg.innerHTML = '<defs>' +
      '<radialGradient id="tm-top" cx=".42" cy=".34" r=".78"><stop offset="0" stop-color="#1E4670"/><stop offset=".6" stop-color="#13335A"/><stop offset="1" stop-color="#0C2440"/></radialGradient>' +
      '<filter id="tm-blur" x="-20%" y="-40%" width="140%" height="180%"><feGaussianBlur stdDeviation="22"/></filter>' +
      '<filter id="tm-soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.5"/></filter>' +
      '<linearGradient id="tm-stem" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3A4250"/><stop offset="1" stop-color="#3A4250" stop-opacity=".25"/></linearGradient></defs>';
    var E = { svg: svg, R: R };
    E.shadow = tmEl('path', { class: 'tm3-shadow', filter: 'url(#tm-blur)' }, svg);
    E.side = tmEl('g', { class: 'tm3-side' }, svg);
    E.top = tmEl('path', { class: 'tm3-top', fill: 'url(#tm-top)' }, svg);
    E.sweep = tmEl('g', { class: 'tm3-sweep' }, svg);
    E.sweepParts = []; for (var w = 0; w < 10; w++) E.sweepParts.push(tmEl('path', { 'fill-opacity': (0.012 + w * 0.011).toFixed(3) }, E.sweep));
    E.sweepEdge = tmEl('path', { class: 'tm3-sweep-edge' }, E.sweep);
    E.rings = []; E.ringTicks = [];
    for (var i = R.step; i <= R.max; i += R.step) {
      E.rings.push({ r: sc(i), el: tmEl('path', { class: 'tm3-ring' + (i === R.max ? ' tm3-ring--edge' : '') }, svg) });
      E.ringTicks.push({ r: sc(i), el: tmEl('text', { class: 'tm3-ringlabel' }, svg), t: i + (R.unit === 'days' ? (i === R.max ? ' days' : '') : ' h') });
    }
    E.ringTicks.forEach(function (k) { k.el.textContent = k.t; });
    E.cross = [tmEl('path', { class: 'tm3-axis' }, svg), tmEl('path', { class: 'tm3-axis' }, svg)];
    E.north = tmEl('text', { class: 'tm3-n', 'text-anchor': 'middle' }, svg); E.north.textContent = 'N';
    E.routes = tmEl('g', {}, svg);
    E.pins = tmEl('g', {}, svg);
    E.ports = lis.map(function (li, n) {
      var th = bearing(+li.getAttribute('data-lon'), +li.getAttribute('data-lat')), r = sc(+li.getAttribute('data-t'));
      var name = $('b', li).textContent.split(',')[0].replace(' and Klang Valley', '');
      var P = { li: li, n: n, x: r * Math.sin(th), y: r * Math.cos(th), r: r, name: name };
      P.route = tmEl('path', { class: 'tm3-route', 'data-i': n }, E.routes);
      P.g = tmEl('g', { class: 'tm-port', 'data-i': n, style: '--i:' + n }, E.pins);
      P.foot = tmEl('ellipse', { class: 'tm3-foot', filter: 'url(#tm-soft)' }, P.g);
      P.stem = tmEl('line', { class: 'tm3-stem' }, P.g);
      P.hit = tmEl('circle', { class: 'tm3-hit', r: 34 }, P.g);
      P.pulse = tmEl('circle', { class: 'tm-pulse', r: 13 }, P.g);
      P.head = tmEl('circle', { class: 'dot' }, P.g);
      P.plate = tmEl('rect', { class: 'tm3-plate', rx: 6 }, P.g); /* a small navy plate: reads on the disc and past its rim alike */
      P.label = tmEl('text', {}, P.g); P.label.textContent = name;
      return P;
    });
    E.ship = tmEl('circle', { class: 'tm3-ship', r: 7 }, svg);
    E.hub = tmEl('g', { class: 'tm-sg' }, svg);
    E.hubStem = tmEl('line', { class: 'tm3-hubstem' }, E.hub);
    E.hubBase = tmEl('ellipse', { class: 'tm3-hubbase' }, E.hub);
    E.hubTag = tmEl('g', {}, E.hub);
    tmEl('rect', { x: -74, y: -25, width: 148, height: 50, rx: 25 }, E.hubTag);
    tmEl('text', { y: 8, 'text-anchor': 'middle' }, E.hubTag).textContent = 'Singapore';
    TM.els = E; TM.rise = reduce ? 1 : 0; TM.t0 = performance.now(); tmFit();
    tmFrame(performance.now());
    tmKick();
  }
  function tmArc(P, z0, k) { /* the route: a parabola over the water, higher the further it goes */
    var h = 30 + P.r * .42, d = '', i, t, p, n = 36, end = Math.max(1, Math.round(n * k));
    for (i = 0; i <= end; i++) { t = i / n; p = tmProj(P.x * t, P.y * t, z0 + 4 * h * t * (1 - t)); d += (i ? 'L' : 'M') + p.x.toFixed(1) + ' ' + p.y.toFixed(1); }
    return d;
  }
  function tmFrame(now) {
    var E = TM.els; if (!E) return;
    var a, b, h, i, p, q;
    /* disc: blurred ground shadow, lit side facets facing you, then the top face */
    a = tmProj(0, -RMAX * .18, -THICK - 70);
    E.shadow.setAttribute('d', tmRing(RMAX * .96, -THICK - 60, 64));
    var side = '', n = 96, f = [];
    for (i = 0; i < n; i++) {
      var a0 = i / n * 2 * Math.PI, a1 = (i + 1) / n * 2 * Math.PI, am = (a0 + a1) / 2;
      var t0 = tmProj(RMAX * Math.cos(a0), RMAX * Math.sin(a0), 0), t1 = tmProj(RMAX * Math.cos(a1), RMAX * Math.sin(a1), 0);
      var b0 = tmProj(RMAX * Math.cos(a0), RMAX * Math.sin(a0), -THICK), b1 = tmProj(RMAX * Math.cos(a1), RMAX * Math.sin(a1), -THICK);
      if ((t1.x - t0.x) * (b0.y - t0.y) - (t1.y - t0.y) * (b0.x - t0.x) <= 0) continue; /* back-facing */
      var lit = .5 + .5 * Math.cos(am + TM.yaw - 2.4); /* key light from the front left */
      var cr = Math.round(8 + lit * 22), cg = Math.round(24 + lit * 34), cb = Math.round(44 + lit * 48);
      f.push('<path d="M' + t0.x.toFixed(1) + ' ' + t0.y.toFixed(1) + 'L' + t1.x.toFixed(1) + ' ' + t1.y.toFixed(1) + 'L' + b1.x.toFixed(1) + ' ' + b1.y.toFixed(1) + 'L' + b0.x.toFixed(1) + ' ' + b0.y.toFixed(1) + 'Z" fill="rgb(' + cr + ',' + cg + ',' + cb + ')"/>');
    }
    E.side.innerHTML = f.join('');
    E.top.setAttribute('d', tmRing(RMAX, 0, 96));
    E.rings.forEach(function (k) { k.el.setAttribute('d', tmRing(k.r, .5, 72)); });
    E.ringTicks.forEach(function (k, ki) { var last = ki === E.ringTicks.length - 1, ra = last ? .3 : -.17; p = tmProj(k.r * Math.cos(ra) + (last ? -12 : 8), k.r * Math.sin(ra), 1); k.el.setAttribute('text-anchor', last ? 'end' : 'start'); k.el.setAttribute('x', p.x.toFixed(1)); k.el.setAttribute('y', (p.y + 22 * p.s).toFixed(1)); k.el.setAttribute('font-size', (19 * p.s * TM.ls).toFixed(1)); });
    p = tmProj(-RMAX, 0, .5); q = tmProj(RMAX, 0, .5); E.cross[0].setAttribute('d', 'M' + p.x + ' ' + p.y + 'L' + q.x + ' ' + q.y);
    p = tmProj(0, -RMAX, .5); q = tmProj(0, RMAX, .5); E.cross[1].setAttribute('d', 'M' + p.x + ' ' + p.y + 'L' + q.x + ' ' + q.y);
    p = tmProj(0, RMAX + 30, 1); E.north.setAttribute('x', p.x.toFixed(1)); E.north.setAttribute('y', (p.y + 7).toFixed(1)); E.north.setAttribute('font-size', (20 * p.s * TM.ls).toFixed(1));
    /* radar sweep: a fading wedge turning clockwise from north */
    var sw = TM.sweep, span = .7;
    E.sweepParts.forEach(function (el, k) {
      var s0 = sw - span + span * k / 10, s1 = sw - span + span * (k + 1) / 10, d = 'M' + CX + ' ' + CY, m;
      var c0 = tmProj(0, 0, 1); d = 'M' + c0.x.toFixed(1) + ' ' + c0.y.toFixed(1);
      for (m = 0; m <= 4; m++) { var ang = s0 + (s1 - s0) * m / 4; p = tmProj(RMAX * Math.sin(ang), RMAX * Math.cos(ang), 1); d += 'L' + p.x.toFixed(1) + ' ' + p.y.toFixed(1); }
      el.setAttribute('d', d + 'Z');
    });
    p = tmProj(0, 0, 1); q = tmProj(RMAX * Math.sin(sw), RMAX * Math.cos(sw), 1);
    E.sweepEdge.setAttribute('d', 'M' + p.x.toFixed(1) + ' ' + p.y.toFixed(1) + 'L' + q.x.toFixed(1) + ' ' + q.y.toFixed(1));
    /* pins: rise in turn after a mode change, nearest drawn last */
    var order = E.ports.slice().sort(function (A, B) { return tmProj(A.x, A.y, 0).d - tmProj(B.x, B.y, 0).d; });
    order.forEach(function (P) {
      var on = P.n === TM.onIdx, k = Math.max(0, Math.min(1, TM.rise * 1.6 - P.n * .08)), ek = 1 - Math.pow(1 - k, 3);
      var hgt = (on ? PIN + 16 : PIN) * ek;
      var b = tmProj(P.x, P.y, 0), h = tmProj(P.x, P.y, hgt);
      P.foot.setAttribute('cx', b.x.toFixed(1)); P.foot.setAttribute('cy', b.y.toFixed(1));
      P.foot.setAttribute('rx', (13 * b.s).toFixed(1)); P.foot.setAttribute('ry', (13 * b.s * Math.cos(TILT * TM.pitch)).toFixed(1));
      P.stem.setAttribute('x1', b.x.toFixed(1)); P.stem.setAttribute('y1', b.y.toFixed(1)); P.stem.setAttribute('x2', h.x.toFixed(1)); P.stem.setAttribute('y2', h.y.toFixed(1));
      [P.head, P.hit, P.pulse].forEach(function (c) { c.setAttribute('cx', h.x.toFixed(1)); c.setAttribute('cy', h.y.toFixed(1)); });
      P.head.setAttribute('r', ((on ? 13 : 10) * h.s).toFixed(1));
      var right = (h.x >= tmProj(0, 0, 0).x - 20);
      P.label.setAttribute('x', (h.x + (right ? 1 : -1) * 20 * h.s * TM.ls).toFixed(1)); P.label.setAttribute('y', h.y.toFixed(1)); P.label.setAttribute('dominant-baseline', 'central');
      var fs = (on ? 24 : 21) * h.s * TM.ls, tw = (P.tw || (P.tw = P.label.getComputedTextLength() / (parseFloat(P.label.getAttribute('font-size')) || 16))) || P.name.length * .55;
      P.label.setAttribute('text-anchor', right ? 'start' : 'end'); P.label.setAttribute('font-size', fs.toFixed(1));
      var lx = +P.label.getAttribute('x'), pw = tw * fs + fs * .9, ph = fs * 1.5;
      P.plate.setAttribute('x', (right ? lx - fs * .45 : lx - tw * fs - fs * .45).toFixed(1)); P.plate.setAttribute('y', (h.y - ph / 2).toFixed(1));
      P.plate.setAttribute('width', pw.toFixed(1)); P.plate.setAttribute('height', ph.toFixed(1)); P.plate.setAttribute('rx', (fs * .3).toFixed(1));
      P.box = [right ? lx - fs * .45 : lx - tw * fs - fs * .45, h.y - ph / 2, pw, ph];
      P.g.style.opacity = ek;
      P.g.classList.toggle('is-on', on); P.route.classList.toggle('is-on', on);
      E.pins.appendChild(P.g);
      P.route.setAttribute('d', tmArc(P, 0, on ? ek : ek));
    });
    var sel = E.ports[TM.onIdx]; if (sel) { E.pins.appendChild(sel.g); E.routes.appendChild(sel.route); }
    /* labels that would cover one already placed step aside; the chosen lane's always shows, then nearest first */
    var placed = [];
    [sel].concat(order.slice().reverse()).forEach(function (P) {
      if (!P || P.placed === placed) return; P.placed = placed;
      var B = P.box, hit = B && placed.some(function (Q) { return B[0] < Q[0] + Q[2] + 4 && Q[0] < B[0] + B[2] + 4 && B[1] < Q[1] + Q[3] + 2 && Q[1] < B[1] + B[3] + 2; });
      P.plate.style.display = P.label.style.display = hit ? 'none' : '';
      if (!hit && B) placed.push(B);
    });
    /* a ship riding the chosen route, out and on again */
    if (sel && !reduce) {
      var u = ((now - TM.t0) / 4200) % 1, hh = 30 + sel.r * .42;
      p = tmProj(sel.x * u, sel.y * u, 4 * hh * u * (1 - u)); E.ship.setAttribute('cx', p.x.toFixed(1)); E.ship.setAttribute('cy', p.y.toFixed(1)); E.ship.setAttribute('r', (7 * p.s).toFixed(1));
      E.ship.style.opacity = Math.min(1, u * 8, (1 - u) * 8) * Math.min(1, TM.rise);
    } else E.ship.style.opacity = 0;
    /* the hub: a short mast with its name tag on top */
    b = tmProj(0, 0, 0); h = tmProj(0, 0, 34);
    E.hubStem.setAttribute('x1', b.x.toFixed(1)); E.hubStem.setAttribute('y1', b.y.toFixed(1)); E.hubStem.setAttribute('x2', h.x.toFixed(1)); E.hubStem.setAttribute('y2', h.y.toFixed(1));
    E.hubBase.setAttribute('cx', b.x.toFixed(1)); E.hubBase.setAttribute('cy', b.y.toFixed(1)); E.hubBase.setAttribute('rx', (16 * b.s).toFixed(1)); E.hubBase.setAttribute('ry', (16 * b.s * Math.cos(TILT * TM.pitch)).toFixed(1));
    E.hubTag.setAttribute('transform', 'translate(' + h.x.toFixed(1) + ' ' + (h.y - 22 * h.s * TM.ls).toFixed(1) + ') scale(' + (h.s * TM.ls).toFixed(3) + ')');
  }
  /* on a narrow screen the scene is drawn small, so its words grow to stay readable */
  function tmFit() { TM.ls = Math.max(1, Math.min(1.45, 560 / ((tmap && tmap.clientWidth) || 560))); }
  TM.ls = 1;
  window.addEventListener('resize', function () { tmFit(); if (TM.els) tmFrame(performance.now()); });
  var tmLast = 0;
  function tmLoop(now) {
    TM.raf = 0;
    var dt = Math.min(64, now - (tmLast || now)); tmLast = now;
    TM.hx = TM.hx || 0; TM.hy = TM.hy || 0;
    TM.pitch += (TM.pitchT - TM.hy * .12 - TM.pitch) * Math.min(1, dt / 260); /* hover: lean toward the pointer */
    TM.rise = Math.min(1, TM.rise + dt / 1100);
    if (!TM.drag) TM.yaw += (TM.yawT + Math.sin(now / 5200) * .06 - TM.hx * .22 - TM.yaw) * Math.min(1, dt / (TM.hover ? 420 : 900));
    TM.sweep = (TM.sweep + dt / 4200 * 2 * Math.PI) % (2 * Math.PI);
    tmFrame(now);
    if (TM.seen && !reduce) TM.raf = requestAnimationFrame(tmLoop);
  }
  function tmKick() { if (!reduce && TM.seen && !TM.raf) { tmLast = 0; TM.raf = requestAnimationFrame(tmLoop); } }
  function pickLane(li) {
    if (!li) return;
    laneOn = li;
    var lis = $$('#lane-list li[data-mode="' + lmode + '"]'), n = lis.indexOf(li);
    $$('#lane-list li').forEach(function (x) { x.classList.toggle('is-on', x === li); });
    $$('#lane-list li button').forEach(function (b) { b.setAttribute('aria-pressed', b.parentNode === li); });
    TM.onIdx = n; TM.t0 = performance.now();
    if (reduce || !TM.seen) tmFrame(performance.now());
    var cap = $('#tmap-cap');
    $('[data-l="when"]', cap).textContent = laneWhen(li);
    $('[data-l="name"]', cap).textContent = $('b', li).textContent;
    $('[data-l="price"]', cap).textContent = 'from ' + $('.lane__price', li).textContent;
    var go = $('[data-l="go"]', cap), dest = li.getAttribute('data-dest');
    go.setAttribute('href', dest ? '#quote' : '#contact');
    go.firstChild.nodeValue = dest ? 'Quote this lane ' : 'Ask the desk ';
  }
  if (tmap) {
    /* clicks on a pin pick its lane; a drag turns the disc instead */
    tmap.addEventListener('click', function (e) {
      if (TM.moved) { TM.moved = false; return; }
      var g = e.target.closest && e.target.closest('.tm-port');
      if (g) pickLane($$('#lane-list li[data-mode="' + lmode + '"]')[+g.getAttribute('data-i')]);
    });
    tmap.addEventListener('pointerdown', function (e) { TM.drag = { x: e.clientX, yaw: TM.yaw, id: e.pointerId }; TM.moved = false; });
    tmap.addEventListener('pointermove', function (e) {
      if (!TM.drag) return;
      var dx = e.clientX - TM.drag.x;
      if (Math.abs(dx) > 4 && !TM.moved) { TM.moved = true; try { tmap.setPointerCapture(TM.drag.id); } catch (er) {} tmap.classList.add('is-dragging'); }
      if (TM.moved) { TM.yaw = TM.drag.yaw - dx / tmap.clientWidth * 2.4; if (reduce) tmFrame(performance.now()); }
    });
    /* hover tilt: the pointer's place over the map steers the camera a little */
    if (!reduce) {
      tmap.addEventListener('pointermove', function (e) {
        if (e.pointerType !== 'mouse' || TM.drag) return;
        var r = tmap.getBoundingClientRect();
        TM.hover = true; TM.hx = Math.max(-1, Math.min(1, (e.clientX - r.left) / r.width * 2 - 1)); TM.hy = Math.max(-1, Math.min(1, (e.clientY - r.top) / r.height * 2 - 1));
        tmKick();
      });
      tmap.addEventListener('pointerleave', function () { TM.hover = false; TM.hx = TM.hy = 0; tmKick(); });
    }
    var tmUp = function () { if (!TM.drag) return; TM.drag = null; tmap.classList.remove('is-dragging'); TM.yawT = 0; tmKick(); };
    tmap.addEventListener('pointerup', tmUp); tmap.addEventListener('pointercancel', tmUp);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) {
      TM.seen = es[0].isIntersecting;
      if (TM.seen) tmKick();
    }, { threshold: .15 }).observe(tmap);
    else { TM.seen = true; TM.pitch = 1; TM.rise = 1; }
    $$('#lane-list li button').forEach(function (b) { b.addEventListener('click', function () { pickLane(b.parentNode); }); });
    $('[data-l="go"]').addEventListener('click', function () {
      var li = laneOn, dest = li && li.getAttribute('data-dest');
      if (!dest || !form) return;
      form.dest.value = dest;
      var m = { sea: dest === 'shanghai' ? 'f20' : 'lcl', air: 'air', road: 'road' }[li.getAttribute('data-mode')];
      var r = $('input[name="mode"][value="' + m + '"]', form); if (r) { r.checked = true; setQtyDefault(m); }
      setTab('quote'); quote();
    });
    var ltabs = $$('.lanes__tabs [role="tab"]');
    ltabs.forEach(function (t, i) {
      t.addEventListener('click', function () { setLmode(t.getAttribute('data-lmode')); });
      t.addEventListener('keydown', function (e) {
        var j = e.key === 'ArrowRight' ? (i + 1) % 3 : e.key === 'ArrowLeft' ? (i + 2) % 3 : -1;
        if (j > -1) { e.preventDefault(); setLmode(ltabs[j].getAttribute('data-lmode')); ltabs[j].focus(); }
      });
    });
    function setLmode(m) {
      lmode = m;
      ltabs.forEach(function (t) { var is = t.getAttribute('data-lmode') === m; t.setAttribute('aria-selected', is); t.tabIndex = is ? 0 : -1; });
      $$('#lane-list li').forEach(function (li) { li.hidden = li.getAttribute('data-mode') !== m; });
      drawTimeMap();
      pickLane($('#lane-list li[data-mode="' + m + '"]'));
    }
    setLmode('sea');
  }

  /* ================================================================ PORTAL */
  var toastT = 0;
  function toast(t) {
    var el = $('#toast'); if (!el) return;
    el.textContent = t; el.classList.add('is-on');
    clearTimeout(toastT); toastT = setTimeout(function () { el.classList.remove('is-on'); }, 4200);
  }
  var st = function (k) { return '<span class="pt-st pt-st--' + k + '">' + flag(k) + FLAG[k] + '</span>'; };

  var filterFlag = 'all';
  function renderShipments() {
    var list = allShipments();
    $('[data-count="active"]').textContent = list.filter(function (s) { return s.f !== 'c'; }).length;
    $('[data-count="due"]').textContent = INV.filter(function (i) { return i.status !== 'paid'; }).length;
    var count = function (k) { return list.filter(function (s) { return s.f === k; }).length; };
    $('#kpis').innerHTML = [['p', count('p') + count('h'), 'On the water or in the air'], ['q', count('q'), 'With customs'], ['l', count('l'), 'On hold, needs you'], ['c', count('c'), 'Delivered this week']]
      .map(function (k) { return '<li' + (k[0] === 'l' && k[1] ? ' class="is-warn"' : '') + '>' + flag(k[0]) + '<b>' + k[1] + '</b><span>' + k[2] + '</span></li>'; }).join('');
    var opts = [['all', 'All'], ['k', 'Booked'], ['p', 'Departed'], ['h', 'Arriving'], ['q', 'Customs'], ['l', 'On hold'], ['c', 'Delivered']];
    $('#sh-filters').innerHTML = opts.map(function (o) {
      return '<button type="button" data-f="' + o[0] + '" aria-pressed="' + (filterFlag === o[0]) + '">' + (o[0] === 'all' ? '' : flag(o[0])) + o[1] + '</button>';
    }).join('');
    var qy = ($('#sh-search').value || '').toLowerCase().trim();
    var rows = list.filter(function (s) {
      return (filterFlag === 'all' || s.f === filterFlag) && (!qy || (s.id + s.to + s.port + s.vessel + s.mode).toLowerCase().indexOf(qy) > -1);
    });
    $('#sh-table tbody').innerHTML = rows.length ? rows.map(function (s) {
      return '<tr data-id="' + s.id + '"><td>' + st(s.f) + '</td>' +
        '<td class="ref"><a href="#portal/track/' + s.id + '">' + s.id + '</a>' + (s.fresh ? '<small>New, from your quote</small>' : '') + '</td>' +
        '<td>Singapore → ' + esc(s.to) + '<small>' + esc(s.port) + '</small></td><td class="nowrap">' + s.mode + '</td><td' + (s.hold ? ' class="hold"' : '') + '>' + esc(s.cargo) + (s.hold ? '<small>' + esc(s.hold) + '</small>' : '') + '</td><td class="nowrap">' + esc(s.eta) + '</td></tr>';
    }).join('') : '<tr><td colspan="6" class="pt-empty">No shipments with that status. Try All.</td></tr>';
  }

  /* The dashboard's tracking map: the same solid disc as the lanes map, for one shipment.
     Singapore at the hub, the port as far out as the trip takes, the route arcing over the water,
     solid as far as the vessel has come and dotted after, the vessel flying its current flag.
     Hover leans the disc toward the pointer, a drag turns it, both ease back. Reduced motion: still. */
  var TD = { pt: .74, el: null, raf: 0, seen: false, yaw: 0, pitch: 1, hx: 0, hy: 0, hover: false, drag: null, moved: false, rise: 1, sweep: 0, last: 0, E: null };
  function tdProj(x, y, z) {
    var a = TD.yaw, t = TILT * TD.pitch;
    var x1 = x * Math.cos(a) - y * Math.sin(a), y1 = x * Math.sin(a) + y * Math.cos(a);
    var up = y1 * Math.cos(t) + z * Math.sin(t), depth = -y1 * Math.sin(t) + z * Math.cos(t), s = FOC / (DIST - depth);
    return { x: CX + x1 * s, y: CY - up * s, s: s, d: depth };
  }
  function tdRing(r, z, n) { var d = '', i, p; for (i = 0; i <= n; i++) { p = tdProj(r * Math.cos(i / n * 2 * Math.PI), r * Math.sin(i / n * 2 * Math.PI), z); d += (i ? 'L' : 'M') + p.x.toFixed(1) + ' ' + p.y.toFixed(1); } return d + 'Z'; }
  function drawTrackDisc(el, s) {
    var d = DEST[s.dest] || DEST.jakarta, m = s.mode.indexOf('Sea') === 0 ? 'sea' : s.mode === 'Air' ? 'air' : 'road';
    var li = $('#lane-list li[data-mode="' + m + '"][data-dest="' + s.dest + '"]');
    var t = m === 'sea' ? (d.sea || 3) : li ? +li.getAttribute('data-t') : 3;
    var step = RINGS[m].step, max = Math.max(step * 2, Math.ceil(t * 1.35 / step) * step), unit = RINGS[m].unit;
    var sc = function (v) { return Math.sqrt(v / max) * RMAX; };
    var th = bearing(d.lon, d.lat), r = sc(t);
    el.innerHTML = '';
    el.setAttribute('role', 'img');
    el.setAttribute('aria-label', 'Route from Singapore to ' + s.to + ', ' + Math.round(s.p * 100) + ' percent of the way');
    var svg = tmEl('svg', { viewBox: '40 30 920 780', preserveAspectRatio: 'xMidYMid meet', 'aria-hidden': 'true' }, el);
    svg.innerHTML = '<defs><radialGradient id="td-top" cx=".42" cy=".34" r=".78"><stop offset="0" stop-color="#1E4670"/><stop offset=".6" stop-color="#13335A"/><stop offset="1" stop-color="#0C2440"/></radialGradient>' +
      '<filter id="td-blur" x="-20%" y="-40%" width="140%" height="180%"><feGaussianBlur stdDeviation="22"/></filter><filter id="td-soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.5"/></filter></defs>';
    var E = { s: s, r: r, x: r * Math.sin(th), y: r * Math.cos(th), h: 30 + r * .42 };
    E.shadow = tmEl('path', { class: 'tm3-shadow', filter: 'url(#td-blur)' }, svg);
    E.side = tmEl('g', {}, svg);
    E.top = tmEl('path', { class: 'tm3-top', fill: 'url(#td-top)' }, svg);
    E.sweep = tmEl('g', { class: 'tm3-sweep' }, svg);
    E.sweepParts = []; for (var w = 0; w < 10; w++) E.sweepParts.push(tmEl('path', { 'fill-opacity': (0.012 + w * 0.011).toFixed(3) }, E.sweep));
    E.rings = [];
    for (var i = step; i <= max; i += step) E.rings.push({ r: sc(i), el: tmEl('path', { class: 'tm3-ring' + (i === max ? ' tm3-ring--edge' : '') }, svg), tx: tmEl('text', { class: 'tm3-ringlabel' }, svg), t: i + (unit === 'days' ? (i === max ? ' days' : '') : ' h'), last: i === max });
    E.rings.forEach(function (k, ki) { k.tx.textContent = k.t; if (E.rings.length > 4 && !k.last && ki % 2 === 0) k.tx.style.display = 'none'; });
    E.cross = [tmEl('path', { class: 'tm3-axis' }, svg), tmEl('path', { class: 'tm3-axis' }, svg)];
    E.north = tmEl('text', { class: 'tm3-n', 'text-anchor': 'middle' }, svg); E.north.textContent = 'N';
    E.ahead = tmEl('path', { class: 'tm3-route' }, svg);
    E.done = tmEl('path', { class: 'tm3-route is-on' }, svg);
    E.pin = tmEl('g', { class: 'tm-port is-on td-port' }, svg);
    E.foot = tmEl('ellipse', { class: 'tm3-foot', filter: 'url(#td-soft)' }, E.pin);
    E.stem = tmEl('line', { class: 'tm3-stem' }, E.pin);
    E.head = tmEl('circle', { class: 'dot' }, E.pin);
    E.plate = tmEl('rect', { class: 'tm3-plate' }, E.pin);
    E.label = tmEl('text', {}, E.pin); E.label.textContent = s.to;
    E.hub = tmEl('g', { class: 'tm-sg' }, svg);
    E.hubStem = tmEl('line', { class: 'tm3-hubstem' }, E.hub);
    E.hubBase = tmEl('ellipse', { class: 'tm3-hubbase' }, E.hub);
    E.hubTag = tmEl('g', {}, E.hub);
    tmEl('rect', { x: -74, y: -25, width: 148, height: 50, rx: 6 }, E.hubTag);
    tmEl('text', { y: 8, 'text-anchor': 'middle' }, E.hubTag).textContent = 'Singapore';
    E.ship = tmEl('g', { class: 'td-ship' }, svg);
    E.mast = tmEl('line', {}, E.ship);
    E.flag = tmEl('use', { href: '#f-' + s.f, width: 30, height: 20 }, E.ship);
    E.dot = tmEl('circle', { class: 'tm3-ship', r: 7 }, E.ship);
    TD.E = E; TD.el = el; TD.yaw = 0; TD.pitch = reduce ? TD.pt : TD.pt * .55; TD.rise = reduce ? 1 : 0;
    tdFrame();
    if (!el.dataset.disc) { el.dataset.disc = 1; tdWire(el); }
    tdKick();
  }
  function tdArc(E, a, b) { var d = '', i, u, p, n = 40; for (i = 0; i <= n; i++) { u = a + (b - a) * i / n; p = tdProj(E.x * u, E.y * u, 4 * E.h * u * (1 - u)); d += (i ? 'L' : 'M') + p.x.toFixed(1) + ' ' + p.y.toFixed(1); } return d; }
  function tdFrame() {
    var E = TD.E; if (!E) return;
    var i, p, q, b, h, n = 96, f = [], scl = Math.min((TD.el.clientWidth || 620) / 920, (TD.el.clientHeight || 520) / 780), ls = Math.max(1, Math.min(1.9, .67 / (scl || .67)));
    E.shadow.setAttribute('d', tdRing(RMAX * .96, -THICK - 60, 64));
    for (i = 0; i < n; i++) {
      var a0 = i / n * 2 * Math.PI, a1 = (i + 1) / n * 2 * Math.PI, am = (a0 + a1) / 2;
      var t0 = tdProj(RMAX * Math.cos(a0), RMAX * Math.sin(a0), 0), t1 = tdProj(RMAX * Math.cos(a1), RMAX * Math.sin(a1), 0);
      var b0 = tdProj(RMAX * Math.cos(a0), RMAX * Math.sin(a0), -THICK), b1 = tdProj(RMAX * Math.cos(a1), RMAX * Math.sin(a1), -THICK);
      if ((t1.x - t0.x) * (b0.y - t0.y) - (t1.y - t0.y) * (b0.x - t0.x) <= 0) continue;
      var lit = .5 + .5 * Math.cos(am + TD.yaw - 2.4);
      f.push('<path d="M' + t0.x.toFixed(1) + ' ' + t0.y.toFixed(1) + 'L' + t1.x.toFixed(1) + ' ' + t1.y.toFixed(1) + 'L' + b1.x.toFixed(1) + ' ' + b1.y.toFixed(1) + 'L' + b0.x.toFixed(1) + ' ' + b0.y.toFixed(1) + 'Z" fill="rgb(' + Math.round(8 + lit * 22) + ',' + Math.round(24 + lit * 34) + ',' + Math.round(44 + lit * 48) + ')"/>');
    }
    E.side.innerHTML = f.join('');
    E.top.setAttribute('d', tdRing(RMAX, 0, 96));
    E.rings.forEach(function (k) {
      k.el.setAttribute('d', tdRing(k.r, .5, 72));
      var ra = k.last ? .3 : -.17; p = tdProj(k.r * Math.cos(ra) + (k.last ? -12 : 8), k.r * Math.sin(ra), 1);
      k.tx.setAttribute('text-anchor', k.last ? 'end' : 'start'); k.tx.setAttribute('x', p.x.toFixed(1)); k.tx.setAttribute('y', (p.y + 22 * p.s).toFixed(1)); k.tx.setAttribute('font-size', (19 * p.s * ls).toFixed(1));
    });
    p = tdProj(-RMAX, 0, .5); q = tdProj(RMAX, 0, .5); E.cross[0].setAttribute('d', 'M' + p.x + ' ' + p.y + 'L' + q.x + ' ' + q.y);
    p = tdProj(0, -RMAX, .5); q = tdProj(0, RMAX, .5); E.cross[1].setAttribute('d', 'M' + p.x + ' ' + p.y + 'L' + q.x + ' ' + q.y);
    p = tdProj(0, RMAX + 30, 1); E.north.setAttribute('x', p.x.toFixed(1)); E.north.setAttribute('y', (p.y + 7).toFixed(1)); E.north.setAttribute('font-size', (20 * p.s * ls).toFixed(1));
    var sw = TD.sweep, span = .7, c0 = tdProj(0, 0, 1);
    E.sweepParts.forEach(function (el, k) {
      var s0 = sw - span + span * k / 10, s1 = sw - span + span * (k + 1) / 10, d = 'M' + c0.x.toFixed(1) + ' ' + c0.y.toFixed(1), mm;
      for (mm = 0; mm <= 4; mm++) { var ang = s0 + (s1 - s0) * mm / 4; p = tdProj(RMAX * Math.sin(ang), RMAX * Math.cos(ang), 1); d += 'L' + p.x.toFixed(1) + ' ' + p.y.toFixed(1); }
      el.setAttribute('d', d + 'Z');
    });
    /* the route draws out to the vessel as the disc settles */
    var k = 1 - Math.pow(1 - TD.rise, 3), pv = E.s.p * k;
    E.done.setAttribute('d', tdArc(E, 0, Math.max(.001, pv)));
    E.ahead.setAttribute('d', tdArc(E, pv, 1));
    /* the port: a pin on a stalk, its name on an orange plate */
    b = tdProj(E.x, E.y, 0); h = tdProj(E.x, E.y, (PIN + 16) * k);
    E.foot.setAttribute('cx', b.x.toFixed(1)); E.foot.setAttribute('cy', b.y.toFixed(1)); E.foot.setAttribute('rx', (13 * b.s).toFixed(1)); E.foot.setAttribute('ry', (13 * b.s * Math.cos(TILT * TD.pitch)).toFixed(1));
    E.stem.setAttribute('x1', b.x.toFixed(1)); E.stem.setAttribute('y1', b.y.toFixed(1)); E.stem.setAttribute('x2', h.x.toFixed(1)); E.stem.setAttribute('y2', h.y.toFixed(1));
    E.head.setAttribute('cx', h.x.toFixed(1)); E.head.setAttribute('cy', h.y.toFixed(1)); E.head.setAttribute('r', (13 * h.s).toFixed(1));
    var right = h.x >= tdProj(0, 0, 0).x - 20, fs = 24 * h.s * ls;
    E.label.setAttribute('font-size', fs.toFixed(1)); E.label.setAttribute('dominant-baseline', 'central'); E.label.setAttribute('text-anchor', right ? 'start' : 'end');
    E.label.setAttribute('x', (h.x + (right ? 1 : -1) * 20 * h.s * ls).toFixed(1)); E.label.setAttribute('y', h.y.toFixed(1));
    var tw = E.tw || (E.tw = (E.label.getComputedTextLength() / fs) || E.s.to.length * .55), lx = +E.label.getAttribute('x'), pw = tw * fs + fs * .9, ph = fs * 1.5;
    E.plate.setAttribute('x', (right ? lx - fs * .45 : lx - tw * fs - fs * .45).toFixed(1)); E.plate.setAttribute('y', (h.y - ph / 2).toFixed(1));
    E.plate.setAttribute('width', pw.toFixed(1)); E.plate.setAttribute('height', ph.toFixed(1)); E.plate.setAttribute('rx', (fs * .25).toFixed(1));
    E.pin.style.opacity = k;
    /* the hub */
    b = tdProj(0, 0, 0); h = tdProj(0, 0, 34);
    E.hubStem.setAttribute('x1', b.x.toFixed(1)); E.hubStem.setAttribute('y1', b.y.toFixed(1)); E.hubStem.setAttribute('x2', h.x.toFixed(1)); E.hubStem.setAttribute('y2', h.y.toFixed(1));
    E.hubBase.setAttribute('cx', b.x.toFixed(1)); E.hubBase.setAttribute('cy', b.y.toFixed(1)); E.hubBase.setAttribute('rx', (16 * b.s).toFixed(1)); E.hubBase.setAttribute('ry', (16 * b.s * Math.cos(TILT * TD.pitch)).toFixed(1));
    E.hubTag.setAttribute('transform', 'translate(' + h.x.toFixed(1) + ' ' + (h.y - 22 * h.s * ls).toFixed(1) + ') scale(' + (h.s * ls).toFixed(3) + ')');
    /* the vessel, flying its current flag on a short mast */
    p = tdProj(E.x * pv, E.y * pv, 4 * E.h * pv * (1 - pv)); q = { x: p.x, y: p.y - 46 * p.s * ls };
    E.mast.setAttribute('x1', p.x.toFixed(1)); E.mast.setAttribute('y1', p.y.toFixed(1)); E.mast.setAttribute('x2', q.x.toFixed(1)); E.mast.setAttribute('y2', q.y.toFixed(1));
    var fw = 36 * p.s * ls; E.flag.setAttribute('x', (q.x + 1).toFixed(1)); E.flag.setAttribute('y', q.y.toFixed(1)); E.flag.setAttribute('width', fw.toFixed(1)); E.flag.setAttribute('height', (fw * 2 / 3).toFixed(1));
    E.dot.setAttribute('cx', p.x.toFixed(1)); E.dot.setAttribute('cy', p.y.toFixed(1)); E.dot.setAttribute('r', (8 * p.s).toFixed(1));
    E.ship.style.opacity = E.s.p < .12 ? 0 : Math.min(1, k * 1.5);
    svg_raise(E);
  }
  function svg_raise(E) { var svg = E.ship.parentNode; if (svg.lastChild !== E.ship) svg.appendChild(E.ship); }
  function tdLoop(now) {
    TD.raf = 0;
    var dt = Math.min(64, now - (TD.last || now)); TD.last = now;
    TD.pitch += (TD.pt - TD.hy * .1 - TD.pitch) * Math.min(1, dt / 260);
    TD.rise = Math.min(1, TD.rise + dt / 1300);
    if (!TD.drag) TD.yaw += (Math.sin(now / 5200) * .06 - TD.hx * .22 - TD.yaw) * Math.min(1, dt / (TD.hover ? 420 : 900));
    TD.sweep = (TD.sweep + dt / 4200 * 2 * Math.PI) % (2 * Math.PI);
    tdFrame();
    if (TD.seen && !reduce) TD.raf = requestAnimationFrame(tdLoop);
  }
  function tdKick() { if (reduce) { tdFrame(); return; } if (TD.seen && !TD.raf) { TD.last = 0; TD.raf = requestAnimationFrame(tdLoop); } }
  function tdWire(el) {
    if (!reduce) {
      el.addEventListener('pointermove', function (e) {
        if (TD.drag) { var dx = e.clientX - TD.drag.x; if (Math.abs(dx) > 4 && !TD.moved) { TD.moved = true; try { el.setPointerCapture(TD.drag.id); } catch (er) {} el.classList.add('is-dragging'); } if (TD.moved) TD.yaw = TD.drag.yaw - dx / el.clientWidth * 2.4; return; }
        if (e.pointerType !== 'mouse') return;
        var r = el.getBoundingClientRect();
        TD.hover = true; TD.hx = Math.max(-1, Math.min(1, (e.clientX - r.left) / r.width * 2 - 1)); TD.hy = Math.max(-1, Math.min(1, (e.clientY - r.top) / r.height * 2 - 1)); tdKick();
      });
      el.addEventListener('pointerleave', function () { TD.hover = false; TD.hx = TD.hy = 0; tdKick(); });
      el.addEventListener('pointerdown', function (e) { TD.drag = { x: e.clientX, yaw: TD.yaw, id: e.pointerId }; TD.moved = false; });
      var up = function () { if (!TD.drag) return; TD.drag = null; TD.moved = false; el.classList.remove('is-dragging'); tdKick(); };
      el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    }
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { TD.seen = es[0].isIntersecting; if (TD.seen) tdKick(); }, { threshold: .1 }).observe(el);
    else { TD.seen = true; TD.rise = 1; }
    window.addEventListener('resize', function () { if (TD.E && TD.el.offsetParent) tdFrame(); });
  }

  function renderTrack(id) {
    var s = find(id) || SH[0];
    $('#tr-ref').textContent = s.id + ' · ' + s.mode;
    $('#tr-title').textContent = 'Singapore to ' + s.to;
    $('#tr-now').innerHTML = '<span class="status">' + flag(s.f) + FLAG[s.f] + (s.f === 'h' ? ' · pilot on board' : s.f === 'l' ? ' · needs you' : '') + '</span>';
    $('#tr-facts').innerHTML = '<div class="pt-prog"><dt>' + Math.round(s.p * 100) + '% of the way <small>· sample position</small></dt><dd><i style="--p:' + s.p + '"><b></b></i></dd></div>' + [['Vessel or flight', s.vessel], ['Equipment', s.box], ['Cargo', s.cargo], ['Estimated arrival', s.eta]]
      .map(function (f) { return '<div><dt>' + f[0] + '</dt><dd>' + esc(f[1]) + '</dd></div>'; }).join('') + (s.hold ? '<div class="is-hold"><dt>Why it is on hold</dt><dd>' + esc(s.hold) + '</dd></div>' : '');
    $('#tr-log').innerHTML = s.next.slice().reverse().map(function (e) { return '<li class="is-next">' + flag(e[0]) + '<div><b>' + esc(e[1]) + '</b><span>Expected ' + esc(e[2]) + '</span></div></li>'; }).join('') +
      s.log.map(function (e, i) { return '<li' + (i === 0 ? ' class="is-now"' : '') + '>' + flag(e[0]) + '<div><b>' + esc(e[1]) + '</b><span>' + esc(e[2]) + '</span></div></li>'; }).join('');
    /* around the disc: where it is now and what comes next, the distance run, and the five stages */
    var D = DEST[s.dest] || DEST.jakarta, rr = Math.PI / 180;
    var km = Math.round(6371 * 2 * Math.asin(Math.sqrt(Math.pow(Math.sin((D.lat - SG.lat) * rr / 2), 2) + Math.cos(SG.lat * rr) * Math.cos(D.lat * rr) * Math.pow(Math.sin((D.lon - SG.lon) * rr / 2), 2))) * (s.mode === 'Air' ? 1 : 1.18) / 10) * 10;
    var nowE = s.log[0], nextE = s.next[0];
    $('#tr-head').innerHTML = '<div class="pt-mapcard__now">' + flag(nowE[0]) + '<div><small>Latest · ' + esc(nowE[2]) + '</small><b>' + esc(nowE[1]) + '</b></div></div>' +
      (nextE ? '<div class="pt-mapcard__next"><small>Next · expected ' + esc(nextE[2]) + '</small><b>' + esc(nextE[1]) + '</b></div>' : '');
    var fmt = function (n) { return n.toLocaleString('en-SG') + ' km'; };
    $('#tr-stats').innerHTML = [['Route', fmt(km), s.mode === 'Air' ? 'Changi to ' + s.port : 'Singapore to ' + s.port], ['Covered', fmt(Math.round(km * s.p / 10) * 10), Math.round(s.p * 100) + '% of the way'], ['To go', fmt(Math.round(km * (1 - s.p) / 10) * 10), s.f === 'l' ? 'waiting to sail' : s.p >= .99 ? 'arrived' : 'on the water'.replace('water', s.mode === 'Air' ? 'way' : 'water')], ['Arrives', s.eta, s.f === 'l' ? 'once released' : 'estimated']]
      .map(function (x) { return '<div><dt>' + x[0] + '</dt><dd>' + esc(x[1]) + '<small>' + esc(x[2]) + '</small></dd></div>'; }).join('');
    var ORDER = ['k', 'p', 'h', 'q', 'c'], cur = s.f === 'l' ? 1 : ORDER.indexOf(s.f);
    $('#tr-stages').innerHTML = ORDER.map(function (f, i) {
      var done = s.log.filter(function (e) { return e[0] === f; }), fut = s.next.filter(function (e) { return e[0] === f; })[0];
      var when = done.length ? (f === 'k' ? done[done.length - 1][2] : done[0][2]).replace(/ \d\d:\d\d$/, '') : fut ? fut[2] : '';
      var st = s.f === 'l' && i === 1 ? 'hold' : i < cur ? 'done' : i === cur ? 'now' : 'next';
      return '<li class="is-' + st + '">' + flag(st === 'hold' ? 'l' : f) + '<b>' + (st === 'hold' ? 'On hold' : FLAG[f]) + '</b><small>' + (when ? (st === 'next' || (st === 'hold' && !done.length) ? 'Due ' : '') + esc(when) : '') + '</small></li>';
    }).join('');
    drawTrackDisc($('#tr-map'), s);
    /* on the map: the vessel, where it is, and a key */
    var air = s.mode === 'Air', hdg = Math.round((bearing(D.lon, D.lat) * 180 / Math.PI + 360) % 360);
    var plat = SG.lat + (D.lat - SG.lat) * s.p, plon = SG.lon + (D.lon - SG.lon) * s.p;
    var pos = Math.abs(plat).toFixed(2) + '° ' + (plat < 0 ? 'S' : 'N') + ' · ' + Math.abs(plon).toFixed(2) + '° ' + (plon < 0 ? 'W' : 'E');
    var spd = s.f === 'l' || s.f === 'k' ? (s.f === 'l' ? 'Held at Penjuru CFS' : 'Booked, not yet sailed')
      : air ? (s.f === 'q' || s.f === 'c' ? 'On the ground at ' + s.port : '830 km/h · heading ' + hdg + '°')
      : s.f === 'h' ? '4 kn at the pilot station' : (km / ((D.sea || 3) * 24) / 1.852).toFixed(1) + ' kn · heading ' + hdg + '°';
    $('#tr-map').insertAdjacentHTML('beforeend',
      '<div class="td-chip td-chip--vessel">' + ico(air ? 'i-plane' : 'i-ship') + '<div><small>' + (air ? 'Flight' : 'Vessel') + '</small><b>' + esc(s.vessel) + '</b><span>' + esc(spd) + '</span></div></div>' +
      '<div class="td-chip td-chip--pos"><small>Position · ' + esc(nowE[2].replace(/^\w+ /, '')) + '</small><b class="mono">' + (s.f === 'l' || s.f === 'k' ? '1.26° N · 103.82° E' : pos) + '</b><span>' + (s.f === 'l' || s.f === 'k' ? 'Singapore' : 'Sample position, updated hourly') + '</span></div>' +
      '<ul class="td-key" aria-hidden="true"><li><i class="td-key__done"></i>' + (air ? 'Flown' : 'Sailed') + '</li><li><i class="td-key__ahead"></i>To go</li><li><i class="td-key__ring"></i>' + (air ? 'Hours out' : 'Days out') + '</li></ul>');
    doc.title = s.id + ' · Tracking · Halyard';
  }

  function renderDocs() {
    $('#doc-list').innerHTML = allShipments().map(function (s) {
      var kind = s.mode.indexOf('Sea') === 0 ? 'sea' : s.mode === 'Air' ? 'air' : 'road';
      var ready = s.f === 'k' ? 2 : s.f === 'c' ? 9 : s.f === 'l' ? 1 : 4;
      return '<article class="pt-doc"><h2>' + s.id + '<small>Singapore → ' + esc(s.to) + ' · ' + s.mode + '</small></h2><ul>' +
        DOCS[kind].map(function (n, i) {
          var fix = s.f === 'l' && n === 'Commercial invoice', ok = i < ready;
          var label = fix ? 'Needs a new copy' : ok ? 'PDF' : 'Not yet issued';
          return '<li><button type="button"' + (fix ? ' class="is-fix"' : '') + ' data-doc="' + esc(n) + '" data-sh="' + s.id + '"' + (ok || fix ? '' : ' disabled') + '>' + esc(n) + '<span>' + label + '</span></button></li>';
        }).join('') + '</ul></article>';
    }).join('');
  }

  function renderInvoices() {
    var money = function (n) { return n.toLocaleString('en-SG', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
    var open = 0;
    $('#inv-table tbody').innerHTML = INV.map(function (i) {
      var gst = i.local * 0.09, total = i.freight + i.local + gst;
      if (i.status !== 'paid') open += total;
      var stt = i.status === 'paid' ? '<span class="pt-status pt-status--paid">Paid</span>' : (i.status === 'late' ? '<span class="pt-status pt-status--late">Overdue</span>' : '<span class="pt-status pt-status--due">Open</span>') + '<button class="pt-pay" type="button" data-pay="' + i.id + '">Pay</button>';
      return '<tr><td class="nowrap"><b>' + i.id + '</b></td><td class="nowrap">' + i.sh + '</td><td class="nowrap">' + i.issued + '</td><td class="nowrap">' + i.due + '</td><td class="num">' + money(i.freight + i.local) + '</td><td class="num">' + money(gst) + '</td><td class="num"><b>' + money(total) + '</b></td><td class="nowrap">' + stt + '</td></tr>';
    }).join('');
    $('#inv-sum').textContent = 'S$ ' + money(open) + ' open across ' + INV.filter(function (i) { return i.status !== 'paid'; }).length + ' invoices. One is overdue.';
  }

  function portal(r) {
    var login = $('[data-pt="login"]'), app = $('[data-pt="app"]');
    if (!r.sub && !store.get('hly-in')) { login.hidden = false; app.hidden = true; doc.title = 'Shipper portal · Halyard'; barLogin(true); return; }
    if (!r.sub) { location.replace(store.get('hly-next') || '#portal/overview'); store.set('hly-next', null); return; }
    store.set('hly-in', 1);
    login.hidden = true; app.hidden = false;
    var pane = ['overview', 'book', 'shipments', 'track', 'documents', 'invoices', 'messages', 'settings'].indexOf(r.sub) > -1 ? r.sub : 'overview';
    $$('[data-pane]').forEach(function (p) { p.hidden = p.getAttribute('data-pane') !== pane; });
    $$('.pt-nav a').forEach(function (a) { if (a.getAttribute('data-tab') === pane) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    renderShipments();
    if (pane === 'shipments') {
      doc.title = 'Shipments · Halyard';
      if (store.get('hly-booking') && !store.get('hly-toasted')) { store.set('hly-toasted', 1); toast('Booking HLY-24132 is in. Flag K is up, and Nurul will call you within the hour.'); }
    }
    if (pane === 'track') renderTrack(r.arg || 'HLY-24117');
    if (pane === 'documents') { renderDocs(); doc.title = 'Documents · Halyard'; }
    if (pane === 'invoices') { renderInvoices(); doc.title = 'Invoices · Halyard'; }
    if (pane === 'overview') { renderOverview(); doc.title = 'Overview · Halyard'; }
    if (pane === 'book') { openBooking(); doc.title = 'New booking · Halyard'; }
    if (pane === 'messages') { renderMessages(); doc.title = 'Messages · Halyard'; }
    if (pane === 'settings') { renderSettings(); doc.title = 'Settings · Halyard'; }
    portalCounts();
  }

  if ($('.pt')) {
    var eye = $('.pt-login__eye'), pw = $('#login-pw');
    if (eye) eye.addEventListener('click', function () { var show = pw.type === 'password'; pw.type = show ? 'text' : 'password'; eye.setAttribute('aria-pressed', show ? 'true' : 'false'); eye.setAttribute('aria-label', show ? 'Hide password' : 'Show password'); });
    var mlink = $('.pt-login__link');
    if (mlink) mlink.addEventListener('click', function () { var em = $('#login-form').email; if (!em.value.trim() || !em.checkValidity()) { lerr(em, $('#le-err'), em.value.trim() ? 'That email looks incomplete, like name@company.sg' : 'Enter your email and we will send the link there'); em.focus(); return; } lerr(em, $('#le-err'), ''); toast('Sign-in link sent to ' + em.value + '. It works for 15 minutes.'); });
    /* sign in: each mistake shown under its own field, Caps Lock flagged, a short busy state on the button */
    var lf = $('#login-form'), lgo = $('.pt-login__go', lf), lglab = $('.pt-login__golabel', lf);
    function lerr(input, box, msg) { if (msg) { input.setAttribute('aria-invalid', 'true'); box.textContent = msg; box.hidden = false; } else { input.removeAttribute('aria-invalid'); box.hidden = true; } }
    var lmail = store.get('hly-mail'); if (lmail) lf.email.value = lmail;
    ['email', 'password'].forEach(function (n) { lf[n].addEventListener('input', function () { lerr(lf[n], $(n === 'email' ? '#le-err' : '#lp-err'), ''); }); });
    ['keydown', 'keyup'].forEach(function (t) { pw.addEventListener(t, function (e) { if (e.getModifierState) $('#lp-caps').hidden = !e.getModifierState('CapsLock'); }); });
    pw.addEventListener('blur', function () { $('#lp-caps').hidden = true; });
    lf.addEventListener('submit', function (e) {
      e.preventDefault(); if (lgo.getAttribute('aria-busy') === 'true') return;
      var em = lf.email, bad = false;
      if (!em.value.trim()) { lerr(em, $('#le-err'), 'Enter the email you use with Halyard'); bad = true; }
      else if (!em.checkValidity()) { lerr(em, $('#le-err'), 'That email looks incomplete, like name@company.sg'); bad = true; }
      if (!pw.value) { lerr(pw, $('#lp-err'), 'Enter your password, or use Forgot password'); bad = true; }
      if (bad) { lf.querySelector('[aria-invalid="true"]').focus(); return; }
      store.set('hly-mail', em.value.trim());
      lgo.setAttribute('aria-busy', 'true'); lgo.disabled = true; lglab.textContent = 'Signing in…';
      setTimeout(function () {
        lgo.removeAttribute('aria-busy'); lgo.disabled = false; lglab.textContent = 'Sign in';
        store.set('hly-in', 1); var nx = store.get('hly-next'); store.set('hly-next', null); location.hash = nx || '#portal/overview';
      }, reduce ? 0 : 650);
    });
    $('#sh-filters').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; filterFlag = b.getAttribute('data-f'); renderShipments(); });
    $('#sh-search').addEventListener('input', renderShipments);
    $('#sh-table').addEventListener('click', function (e) { var tr = e.target.closest('tr[data-id]'); if (tr && !e.target.closest('a')) location.hash = '#portal/track/' + tr.getAttribute('data-id'); });
    $('#doc-list').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-doc]'); if (!b) return;
      if (b.classList.contains('is-fix')) { pickFile(fixHold); return; }
      toast(b.getAttribute('data-doc') + ' for ' + b.getAttribute('data-sh') + ' would download as a PDF.');
    });
    $('#inv-table').addEventListener('click', function (e) { var b = e.target.closest('[data-pay]'); if (b) payInvoice(b.getAttribute('data-pay')); });
    $$('[data-signout]').forEach(function (a) { a.addEventListener('click', function () { store.set('hly-in', 0); }); });
  }

  /* ================================================================ THE JOURNEY
     Overview, booking, messages and settings in the portal; service pages, public tracking and the legal pages outside it.
     All sample data, kept for the visit in sessionStorage so what a shipper does stays done. */

  var paidIds = store.get('hly-paid') || [];
  INV.forEach(function (i) { if (paidIds.indexOf(i.id) > -1) i.status = 'paid'; });
  var LANES_USED = [['jakarta', 'lcl'], ['klang', 'f40'], ['shanghai', 'f20'], ['kl', 'road']];
  var money2 = function (n) { return n.toLocaleString('en-SG', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
  var invTotal = function (i) { return i.freight + i.local + i.local * 0.09; };
  var hm = function (ms) { var m = Math.max(0, Math.round(ms / 60000)), d = Math.floor(m / 1440), h = Math.floor(m % 1440 / 60); return d ? d + 'd ' + String(h).padStart(2, '0') + 'h' : h + 'h ' + String(m % 60).padStart(2, '0') + 'm'; };
  var ico = function (id) { return '<svg aria-hidden="true"><use href="#' + id + '"/></svg>'; };

  /* ---------- small shared actions ---------- */
  function pickFile(done) {
    var inp = doc.createElement('input'); inp.type = 'file'; inp.accept = '.pdf,.jpg,.png,.xlsx,.doc,.docx';
    inp.addEventListener('change', function () { if (inp.files && inp.files[0]) done(inp.files[0].name); });
    inp.click();
  }
  function fixHold(name) {
    store.set('hly-fixed', 1);
    toast('Got ' + (name || 'the corrected invoice') + '. Flag L is down: HLY-24112 is back on Thursday’s sailing.');
    refreshPortal();
  }
  function refreshPortal() { var r = parse(); if (r.name === 'portal') { portal(r); tagReveals(); requestAnimationFrame(observeAll); } }
  function portalCounts() {
    var unread = msgs().filter(function (m) { return m.unread; }).length;
    var m = $('[data-count="msgs"]'); if (m) m.textContent = unread || '';
    var t = $('[data-count="todo"]'); if (t) t.textContent = todos().length || '';
  }

  /* PayNow: a dialog with the QR and the reference, then the invoice is marked paid */
  var payDlg = null;
  function payInvoice(id) {
    var inv = INV.filter(function (i) { return i.id === id; })[0]; if (!inv) return;
    if (!payDlg) {
      payDlg = doc.createElement('dialog'); payDlg.className = 'pay'; payDlg.setAttribute('aria-labelledby', 'pay-h');
      ($('.pt') || doc.body).appendChild(payDlg);
      payDlg.addEventListener('click', function (e) {
        if (e.target === payDlg || e.target.closest('[data-pay-close]')) payDlg.close();
        var ok = e.target.closest('[data-pay-ok]'); if (!ok) return;
        var pid = ok.getAttribute('data-pay-ok'), it = INV.filter(function (i) { return i.id === pid; })[0];
        it.status = 'paid'; paidIds.push(pid); store.set('hly-paid', paidIds);
        payDlg.close(); toast('Payment for ' + pid + ' received. Thank you, a receipt is in Documents.'); refreshPortal();
      });
    }
    var qr = '', seed = 7, fin = function (x, y) { return '<rect x="' + x + '" y="' + y + '" width="7" height="7" fill="none" stroke="currentColor"/><rect x="' + (x + 2) + '" y="' + (y + 2) + '" width="3" height="3"/>'; };
    for (var y = 0; y < 25; y++) for (var x = 0; x < 25; x++) {
      if ((x < 8 && y < 8) || (x > 16 && y < 8) || (x < 8 && y > 16)) continue;
      if ((seed = (seed * 9301 + 49297) % 233280) / 233280 > .5) qr += '<rect x="' + x + '" y="' + y + '" width="1" height="1"/>';
    }
    qr += fin(.5, .5) + fin(17.5, .5) + fin(.5, 17.5);
    payDlg.innerHTML = '<div class="pay__in"><p class="pt-ref">PayNow · ' + id + '</p><h2 id="pay-h">S$ ' + money2(invTotal(inv)) + '</h2>' +
      '<svg class="pay__qr" viewBox="-1 -1 27 27" role="img" aria-label="PayNow QR code, sample">' + qr + '</svg>' +
      '<dl class="pay__dl"><div><dt>Pay to</dt><dd>Halyard Freight Pte. Ltd.</dd></div><div><dt>UEN</dt><dd class="mono">201912345K</dd></div><div><dt>Reference</dt><dd class="mono">' + id + '</dd></div></dl>' +
      '<p class="pt-small">Scan with your banking app. Put the invoice number as the reference so it matches on its own.</p>' +
      '<div class="pay__go"><button class="btn btn--ghost btn--sm" type="button" data-pay-close>Later</button><button class="btn btn--blue btn--sm" type="button" data-pay-ok="' + id + '">I have paid</button></div></div>';
    if (payDlg.showModal) payDlg.showModal(); else payDlg.setAttribute('open', '');
  }

  /* ---------------------------------------------------------------- OVERVIEW */
  function todos() {
    var t = [];
    allShipments().forEach(function (s) { if (s.f === 'l') t.push({ k: 'hold', f: 'l', h: s.id + ' to ' + s.to + ' is on hold', p: s.hold, cta: 'Upload invoice' }); });
    INV.forEach(function (i) { if (i.status === 'late') t.push({ k: 'pay', id: i.id, h: i.id + ' is overdue', p: 'S$ ' + money2(invTotal(i)) + ' for ' + i.sh + ', due ' + i.due + '.', cta: 'Pay now' }); });
    if (BK && !BK.done && BK.step > 1) t.push({ k: 'draft', h: 'Finish your booking to ' + DEST[BK.dest].name, p: 'You got to step ' + BK.step + ' of 4. Everything you entered is kept.', cta: 'Continue' });
    msgs().forEach(function (m) { if (m.unread) t.push({ k: 'msg', h: 'Nurul wrote about ' + (m.sh || 'your shipments'), p: m.t.length > 90 ? m.t.slice(0, 88) + '…' : m.t, cta: 'Read' }); });
    return t;
  }
  function renderOverview() {
    var now = new Date(), list = allShipments(), live = list.filter(function (s) { return s.f !== 'c'; });
    $('#ov-date').textContent = DAYS[now.getDay()] + ' ' + now.getDate() + ' ' + MONTHS[now.getMonth()] + ' · Lumen Kitchenware';
    $('#ov-title').textContent = 'Overview';
    /* open invoices: overdue first, each payable from here */
    var open = INV.filter(function (i) { return i.status !== 'paid'; }).sort(function (a, b) { return (b.status === 'late') - (a.status === 'late'); });
    var money = function (n) { return 'S$ ' + n.toLocaleString('en-SG', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
    var oi = $('#ov-inv');
    if (oi) {
      oi.innerHTML = open.length ? open.slice(0, 3).map(function (i) {
        return '<li' + (i.status === 'late' ? ' class="is-late"' : '') + '><div><b>' + esc(i.id) + '</b><span>' + esc(i.sh) + ' · ' + (i.status === 'late' ? 'overdue, ' : 'due ') + esc(i.due) + '</span></div><span class="ov-inv__amt">' + money(i.freight + i.local) + '</span><button class="pt-pay" type="button" data-ovpay="' + i.id + '">Pay</button></li>';
      }).join('') : '<li class="ov-inv__none"><span>Nothing to pay. Every invoice is settled.</span></li>';
      var tot = open.reduce(function (n, i) { return n + i.freight + i.local; }, 0);
      $('#ov-inv-sum').innerHTML = open.length ? '<span>' + open.length + ' open</span><b>' + money(tot) + '</b>' : '';
      if (!oi.dataset.wired) { oi.dataset.wired = 1; oi.addEventListener('click', function (e) { var b = e.target.closest('[data-ovpay]'); if (b) payInvoice(b.getAttribute('data-ovpay')); }); }
    }
    var T = todos();
    $('#ov-sub').textContent = T.length ? (T.length === 1 ? 'One thing needs you today.' : T.length + ' things need you today.') + ' Everything else is moving.' : 'Nothing needs you today. Every flag is where it should be.';
    var open = INV.filter(function (i) { return i.status !== 'paid'; }).reduce(function (a, i) { return a + invTotal(i); }, 0);
    $('#ov-stats').innerHTML = [
      ['p', live.length, 'Shipments moving'],
      ['h', list.filter(function (s) { return s.f === 'h' || s.f === 'q'; }).length, 'Arriving this week'],
      ['c', '96%', 'On time, last 90 days'],
      ['k', 'S$ ' + Math.round(open).toLocaleString('en-SG'), 'Open invoices']
    ].map(function (k) { return '<li>' + flag(k[0]) + '<b>' + k[1] + '</b><span>' + k[2] + '</span></li>'; }).join('');
    $('#ov-todo-n').textContent = T.length ? T.length + ' to do' : '';
    $('#ov-todo').innerHTML = T.length ? T.map(function (t, i) {
      var mark = t.f ? flag(t.f) : '<i class="ov-ico ov-ico--' + t.k + '">' + ico(t.k === 'pay' ? 'i-doc' : t.k === 'msg' ? 'i-mail' : 'i-arrow') + '</i>';
      return '<li>' + mark + '<div><b>' + esc(t.h) + '</b><span>' + esc(t.p) + '</span></div><button class="btn btn--sm ' + (i === 0 ? 'btn--blue' : 'btn--ghost') + '" type="button" data-todo="' + t.k + '"' + (t.id ? ' data-id="' + t.id + '"' : '') + '>' + t.cta + '</button></li>';
    }).join('') : '<li class="ov-clear">' + flag('c') + '<div><b>All clear</b><span>No holds, nothing overdue, no unread messages.</span></div></li>';
    renderCuts();
    var flagOf = { h: 'Arriving', p: 'Departed', q: 'Customs', l: 'On hold', k: 'Booked' };
    $('#ov-fleet-key').innerHTML = live.map(function (s) {
      return '<li><a href="#portal/track/' + s.id + '" data-ship="' + s.id + '">' + flag(s.f) + '<span><b>' + s.id + '</b> ' + esc(s.to) + '<small>' + (flagOf[s.f] && flagOf[s.f] !== s.eta ? flagOf[s.f] + ' · ' : '') + esc(s.eta) + '</small></span><i style="--p:' + s.p + '"><b></b></i></a></li>';
    }).join('');
    drawFleet3D($('#ov-fleet'), live);
    var feed = [];
    list.forEach(function (s) { s.log.slice(0, 2).forEach(function (e, j) { feed.push({ s: s, e: e, j: j }); }); });
    feed.sort(function (a, b) { return a.j - b.j; });
    $('#ov-feed').innerHTML = feed.slice(0, 5).map(function (x) {
      return '<li>' + flag(x.e[0]) + '<div><b>' + esc(x.e[1]) + '</b><span><a href="#portal/track/' + x.s.id + '">' + x.s.id + '</a> · ' + esc(x.e[2]) + '</span></div></li>';
    }).join('');
  }
  var cutTimer = 0;
  function renderCuts() {
    var el = $('#ov-cuts'); if (!el) return;
    var now = new Date();
    el.innerHTML = LANES_USED.map(function (l) {
      var d = DEST[l[0]], Q = calcQuote(l[0], l[1], MODE[l[1]].def, ''), soon = Q.cut && Q.cut - now < 864e5;
      var what = { lcl: 'LCL', f20: '20′ box', f40: '40′ box', air: 'Air', road: 'Truck' }[l[1]];
      return '<li' + (soon ? ' class="is-soon"' : '') + '><div><b>' + d.name + '</b><span>' + what + ' · ' + (Q.cut ? dateFmt(Q.cut, true) : 'on request') + '</span></div><span class="ov-cuts__t mono">' + (Q.cut ? hm(Q.cut - now) : '—') + '</span><button class="btn btn--ghost btn--sm" type="button" data-lane="' + l[0] + '" data-mode="' + l[1] + '">Book</button></li>';
    }).join('');
    clearTimeout(cutTimer);
    cutTimer = setTimeout(function () { if (!$('[data-pane="overview"]').hidden) renderCuts(); }, 30000);
  }

  /* the fleet: every live shipment on one navy chart, Singapore at the hub */
  function drawFleet3D(el, list) {
    if (!el) return;
    var VW = 1000, VH = 560, lon0 = 76, lon1 = 158, lat0 = -38, lat1 = 35, W = 1000, H = W * (lat1 - lat0) / (lon1 - lon0);
    var G = function (lon, lat) { return [((lon - lon0) / (lon1 - lon0) - .5) * W, ((lat - lat0) / (lat1 - lat0) - .5) * H]; };
    var tilt = 52 * Math.PI / 180, FOC = 1600, DIST = 2100, TH = 20, hw = W / 2, hh = H / 2;
    var raw = function (x, y, z) { var up = y * Math.cos(tilt) + z * Math.sin(tilt), dep = -y * Math.sin(tilt) + z * Math.cos(tilt), sc = FOC / (DIST - dep); return [x * sc, -up * sc, sc]; };
    var cs = [[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]], bx = [1e9, -1e9, 1e9, -1e9];
    cs.forEach(function (c) { [0, -TH].forEach(function (z) { var p = raw(c[0], c[1], z); bx[0] = Math.min(bx[0], p[0]); bx[1] = Math.max(bx[1], p[0]); bx[2] = Math.min(bx[2], p[1]); bx[3] = Math.max(bx[3], p[1]); }); });
    var fit = Math.min((VW - 30) / (bx[1] - bx[0]), (VH - 60) / (bx[3] - bx[2])), ox = VW / 2 - (bx[0] + bx[1]) / 2 * fit, oy = VH / 2 + 22 - (bx[2] + bx[3]) / 2 * fit;
    var P = function (x, y, z) { var p = raw(x, y, z || 0); return { x: ox + p[0] * fit, y: oy + p[1] * fit, s: p[2] * fit }; };
    var f1 = function (v) { return v.toFixed(1); }, pt = function (p) { return f1(p.x) + ' ' + f1(p.y); };
    var poly = function (ps) { return 'M' + ps.map(pt).join('L') + 'Z'; };
    var id = 'fl' + (++uid), out = [];
    out.push('<defs><linearGradient id="' + id + 't" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0E2846"/><stop offset="1" stop-color="#1B4169"/></linearGradient><filter id="' + id + 'b" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="16"/></filter><filter id="' + id + 's" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2"/></filter></defs>');
    out.push('<path d="' + poly(cs.map(function (c) { return P(c[0] * .94, c[1] * .9 - 30, -TH - 50); })) + '" fill="rgba(8,20,38,.35)" filter="url(#' + id + 'b)"/>');
    for (var i = 0; i < 4; i++) {
      var A = cs[i], B = cs[(i + 1) % 4], t0 = P(A[0], A[1], 0), t1 = P(B[0], B[1], 0), b0 = P(A[0], A[1], -TH), b1 = P(B[0], B[1], -TH);
      if ((t1.x - t0.x) * (b0.y - t0.y) - (t1.y - t0.y) * (b0.x - t0.x) <= 0) continue;
      out.push('<path d="' + poly([t0, t1, b1, b0]) + '" fill="' + (i === 0 ? '#0A1E36' : '#12304F') + '"/>');
    }
    out.push('<path d="' + poly(cs.map(function (c) { return P(c[0], c[1], 0); })) + '" fill="url(#' + id + 't)" stroke="rgba(255,255,255,.28)" stroke-width="1.5"/>');
    var dots = '';
    for (var gx = -hw + 22; gx < hw; gx += 36) for (var gy = -hh + 22; gy < hh; gy += 36) { var q = P(gx, gy, 0); dots += 'M' + f1(q.x - 1.4 * q.s) + ' ' + f1(q.y) + 'h' + f1(2.8 * q.s); }
    out.push('<path d="' + dots + '" stroke="rgba(255,255,255,.18)" stroke-width="2.6" stroke-linecap="round"/>');
    var sg = G(SG.lon, SG.lat), ships = [];
    list.forEach(function (s) {
      var d = DEST[s.dest]; if (!d) return;
      var b = G(d.lon, d.lat), mx = (sg[0] + b[0]) / 2, my = (sg[1] + b[1]) / 2, dx = b[0] - sg[0], dy = b[1] - sg[1], c = [mx + dy * .18, my - dx * .18];
      var road = function (u) { var v = 1 - u; return [v * v * sg[0] + 2 * v * u * c[0] + u * u * b[0], v * v * sg[1] + 2 * v * u * c[1] + u * u * b[1]]; };
      var rp = ''; for (var k = 0; k <= 32; k++) { var r = road(k / 32); rp += (k ? 'L' : 'M') + pt(P(r[0], r[1], 0)); }
      var dp = P(b[0], b[1], 0), at = road(Math.max(.04, s.p)), g0 = P(at[0], at[1], 0), g1 = P(at[0], at[1], 46), held = s.f === 'l';
      out.push('<g class="fl-route" data-ship="' + s.id + '"><path d="' + rp + '" fill="none" stroke="rgba(255,255,255,.4)" stroke-width="2" stroke-dasharray="1 7" stroke-linecap="round"/><path class="fl-done" d="' + rp + '" pathLength="1" stroke-dasharray="' + s.p.toFixed(3) + ' 1" fill="none" stroke="' + (held ? '#FFC53D' : '#FF6A3D') + '" stroke-width="3.5" stroke-linecap="round"/>' +
        '<ellipse cx="' + f1(dp.x) + '" cy="' + f1(dp.y) + '" rx="' + f1(5 * dp.s) + '" ry="' + f1(5 * dp.s * Math.cos(tilt)) + '" fill="rgba(255,255,255,.7)"/><text x="' + f1(dp.x + 10 * dp.s) + '" y="' + f1(dp.y + 16 * dp.s) + '" font-size="' + f1(19 * dp.s) + '" fill="rgba(255,255,255,.8)" font-family="Hanken Grotesk, sans-serif">' + esc(s.to) + '</text></g>');
      ships.push({ d: g0.y, html: '<g class="fl-ship" data-ship="' + s.id + '" role="link" tabindex="-1"><ellipse cx="' + f1(g0.x) + '" cy="' + f1(g0.y) + '" rx="' + f1(12 * g0.s) + '" ry="' + f1(12 * g0.s * Math.cos(tilt)) + '" fill="rgba(0,8,20,.5)" filter="url(#' + id + 's)"/>' +
        '<line x1="' + f1(g0.x) + '" y1="' + f1(g0.y) + '" x2="' + f1(g1.x) + '" y2="' + f1(g1.y) + '" stroke="#fff" stroke-width="' + f1(2.6 * g1.s) + '" stroke-linecap="round"/>' +
        '<svg x="' + f1(g1.x) + '" y="' + f1(g1.y) + '" width="' + f1(40 * g1.s) + '" height="' + f1(27 * g1.s) + '" viewBox="0 0 30 20"><use href="#f-' + s.f + '"/></svg>' +
        '<circle cx="' + f1(g0.x) + '" cy="' + f1(g0.y) + '" r="' + f1(7 * g0.s) + '" fill="' + (held ? '#FFC53D' : '#FF6A3D') + '" stroke="#fff" stroke-width="' + f1(2.5 * g0.s) + '"/>' +
        '<circle class="fl-hit" cx="' + f1(g1.x + 14 * g1.s) + '" cy="' + f1(g1.y + 6 * g1.s) + '" r="' + f1(34 * g1.s) + '"/></g>' });
    });
    var h0 = P(sg[0], sg[1], 0), h1 = P(sg[0], sg[1], 40);
    ships.push({ d: h0.y, html: '<line x1="' + f1(h0.x) + '" y1="' + f1(h0.y) + '" x2="' + f1(h1.x) + '" y2="' + f1(h1.y) + '" stroke="#fff" stroke-width="' + f1(3 * h1.s) + '"/><g transform="translate(' + f1(h1.x) + ' ' + f1(h1.y - 8 * h1.s) + ') scale(' + (h1.s * 1.2).toFixed(3) + ')"><rect x="-58" y="-40" width="116" height="38" rx="19" fill="#fff"/><text y="-15" text-anchor="middle" font-size="19" font-weight="700" font-family="Hanken Grotesk, sans-serif" fill="#0E1116">Singapore</text></g>' });
    ships.sort(function (a, b) { return a.d - b.d; }).forEach(function (x) { out.push(x.html); });
    el.innerHTML = '<svg viewBox="0 0 ' + VW + ' ' + VH + '" role="img" aria-label="Map of ' + list.length + ' live shipments from Singapore">' + out.join('') + '</svg>';
  }

  /* ---------------------------------------------------------------- BOOKING: four steps, the price beside you the whole way */
  var BK = null;
  var ADDR = [
    { id: 'tuas', name: 'Lumen warehouse', line: '21 Tuas Avenue 3, Singapore 639414', kind: 'pickup' },
    { id: 'penjuru', name: 'Drop at Halyard, Penjuru', line: '7 Penjuru Close, #05-11 · we open 07:00 to 19:00', kind: 'pickup' },
    { id: 'cikarang', name: 'PT Dapur Lumen', line: 'Jl. Industri Selatan 5, Cikarang, Bekasi 17530', kind: 'delivery' },
    { id: 'shahalam', name: 'Lumen MY, Shah Alam', line: 'Lot 9, Jalan Kemajuan 13/18, 40100 Shah Alam', kind: 'delivery' }
  ];
  var STEPS = [['Route', 'k'], ['Cargo', 'p'], ['Papers', 'q'], ['Review', 'c']];
  function newBooking(draft) {
    var t = new Date(); t.setDate(t.getDate() + 1);
    var ready = t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0');
    var b = { step: 1, dest: 'jakarta', mode: 'lcl', qty: MODE.lcl.def, ready: ready, desc: '', pieces: '', weight: '', dg: 'no', pickup: 'tuas', delivery: 'cikarang', po: '', files: {}, insure: false, value: '', agree: false, done: false, err: {} };
    if (draft) { b.dest = draft.dest; b.mode = draft.mode; b.qty = draft.qty; if (draft.ready) b.ready = draft.ready; b.step = 2; b.fromQuote = true; }
    return b;
  }
  function openBooking() {
    var dr = store.get('hly-draft');
    if (dr && DEST[dr.dest]) { BK = newBooking(dr); store.set('hly-draft', null); }
    else if (!BK || BK.done) BK = newBooking();
    drawBooking();
  }
  function bkQuote() { return calcQuote(BK.dest, BK.mode, BK.qty, BK.ready); }
  function docsFor(m) { return DOCS[m === 'air' ? 'air' : m === 'road' ? 'road' : 'sea']; }
  var YOURS = ['Commercial invoice', 'Packing list'];
  var UNIT = { lcl: 'cbm', f20: '× 20′ box', f40: '× 40′ box', air: 'kg', road: 'pallets' };
  function drawBooking() {
    var b = BK, Q = bkQuote(), d = DEST[b.dest];
    $('#bk-steps').innerHTML = b.done ? '' : STEPS.map(function (s, i) {
      var n = i + 1, st = n < b.step ? 'is-done' : n === b.step ? 'is-on' : '';
      return '<li class="' + st + '"' + (n === b.step ? ' aria-current="step"' : '') + '>' + (n < b.step ? '<button type="button" data-go="' + n + '">' : '<span>') + '<i>' + (n < b.step ? ico('i-check') : n) + '</i>' + s[0] + (n < b.step ? '</button>' : '</span>') + '</li>';
    }).join('');
    $('#bk-steps').hidden = b.done;
    var F = $('#bk-form'), html = '';
    var err = function (k) { return b.err[k] ? '<span class="fld__err" id="e-' + k + '">' + b.err[k] + '</span>' : ''; };
    var inv = function (k) { return b.err[k] ? ' aria-invalid="true" aria-describedby="e-' + k + '"' : ''; };
    if (b.done) {
      html = '<div class="bk-done"><div class="bk-done__mast" aria-hidden="true"><i></i><svg class="flag" viewBox="0 0 30 20"><use href="#f-k"/></svg></div>' +
        '<p class="pt-ref">HLY-24132 · ' + esc(b.modeName) + '</p><h2>Booked. Flag K is up.</h2><p class="bk-done__lead">Singapore to ' + esc(d.name) + ', ' + esc(b.qtyText) + '. Nurul will call you within the hour to confirm the space and the price.</p>' +
        '<ol class="bk-next"><li><i>1</i><div><b>Nurul confirms</b><span>Within the hour, on +65 9123 4567. Nothing is charged before this.</span></div></li>' +
        '<li><i>2</i><div><b>' + (b.pickup === 'penjuru' ? 'Drop the cargo at Penjuru' : 'We collect from ' + esc(ADDR.filter(function (a) { return a.id === b.pickup; })[0].name)) + '</b><span>Before the cut-off, ' + esc(Q.cutText) + '.</span></div></li>' +
        '<li><i>3</i><div><b>Follow every flag</b><span>Each step lands here, by email and on WhatsApp, as it happens.</span></div></li></ol>' +
        '<div class="bk-nav"><a class="btn btn--blue" href="#portal/track/HLY-24132">Track HLY-24132 ' + ico('i-arrow') + '</a><a class="btn btn--ghost" href="#portal/overview">Back to overview</a><button class="btn btn--ghost" type="button" data-again>Book another</button></div></div>';
    } else if (b.step === 1) {
      var modes = [['lcl', 'Sea LCL', 'Share a box, pay by the cbm'], ['f20', 'Sea 20′', 'A box of your own'], ['f40', 'Sea 40′', 'High cube, a box of your own'], ['air', 'Air', 'Next flight out of Changi'], ['road', 'Road', 'Sealed truck over the Causeway']];
      html = '<fieldset class="bk-sec"><legend>Where is it going?</legend>' +
        '<label class="fld"><span class="fld__k">Destination</span><select name="dest">' + Object.keys(DEST).map(function (k) { return '<option value="' + k + '"' + (k === b.dest ? ' selected' : '') + '>' + DEST[k].name + (DEST[k].port ? ', ' + DEST[k].port : '') + '</option>'; }).join('') + '</select></label></fieldset>' +
        '<fieldset class="bk-sec"><legend>How should it travel?</legend><div class="bk-modes">' + modes.map(function (m) {
          var ok = modeOk(b.dest, m[0]);
          return '<label class="bk-mode' + (ok ? '' : ' is-off') + '"><input type="radio" name="mode" value="' + m[0] + '"' + (m[0] === b.mode ? ' checked' : '') + (ok ? '' : ' disabled') + '><b>' + m[1] + '</b><span>' + (ok ? m[2] : 'Not on this lane') + '</span></label>';
        }).join('') + '</div></fieldset>' +
        '<fieldset class="bk-sec bk-two"><legend>When is it ready?</legend><label class="fld"><span class="fld__k">Ready to collect</span><input type="date" name="ready" value="' + b.ready + '"></label>' +
        '<label class="fld"><span class="fld__k">' + MODE[b.mode].unit + '</span><input type="number" name="qty" min="1" step="any" inputmode="decimal" value="' + b.qty + '"' + inv('qty') + '>' + err('qty') + '</label></fieldset>';
    } else if (b.step === 2) {
      html = (b.fromQuote ? '<p class="bk-note">' + ico('i-check') + 'We carried over your quote: ' + esc(DEST[b.dest].name) + ', ' + { lcl: 'Sea LCL', f20: 'Sea 20′', f40: 'Sea 40′', air: 'Air', road: 'Road' }[b.mode] + '. <button type="button" class="link" data-go="1">Change</button></p>' : '') +
        '<fieldset class="bk-sec"><legend>What are you sending?</legend>' +
        '<label class="fld"><span class="fld__k">Describe the goods</span><input name="desc" value="' + esc(b.desc) + '" placeholder="e.g. Stainless steel cookware, boxed"' + inv('desc') + '>' + err('desc') + '</label>' +
        '<div class="bk-three"><label class="fld"><span class="fld__k">' + MODE[b.mode].unit + '</span><input type="number" name="qty" min="1" step="any" inputmode="decimal" value="' + b.qty + '"' + inv('qty') + '>' + err('qty') + '</label>' +
        '<label class="fld"><span class="fld__k">Cartons or pieces</span><input type="number" name="pieces" min="1" inputmode="numeric" value="' + esc(b.pieces) + '"' + inv('pieces') + '>' + err('pieces') + '</label>' +
        '<label class="fld"><span class="fld__k">Gross weight, kg</span><input type="number" name="weight" min="1" inputmode="decimal" value="' + esc(b.weight) + '"' + inv('weight') + '>' + err('weight') + '</label></div>' +
        '<div class="fld"><span class="fld__k">Any dangerous goods? <small>Batteries, aerosols, chemicals</small></span><div class="bk-seg"><label><input type="radio" name="dg" value="no"' + (b.dg === 'no' ? ' checked' : '') + '><span>No</span></label><label><input type="radio" name="dg" value="yes"' + (b.dg === 'yes' ? ' checked' : '') + '><span>Yes</span></label></div>' + (b.dg === 'yes' ? '<p class="bk-warn">That is fine. Nurul will ask for the safety data sheet when she calls, and we file the DG declaration.</p>' : '') + '</div></fieldset>' +
        '<fieldset class="bk-sec bk-two"><legend>From and to</legend>' +
        '<div class="fld"><span class="fld__k">Collect from</span>' + ADDR.filter(function (a) { return a.kind === 'pickup'; }).map(function (a) { return '<label class="bk-addr"><input type="radio" name="pickup" value="' + a.id + '"' + (b.pickup === a.id ? ' checked' : '') + '><b>' + esc(a.name) + '</b><span>' + esc(a.line) + '</span></label>'; }).join('') + '</div>' +
        '<div class="fld"><span class="fld__k">Deliver to</span>' + ADDR.filter(function (a) { return a.kind === 'delivery'; }).map(function (a) { return '<label class="bk-addr"><input type="radio" name="delivery" value="' + a.id + '"' + (b.delivery === a.id ? ' checked' : '') + '><b>' + esc(a.name) + '</b><span>' + esc(a.line) + '</span></label>'; }).join('') + '<a class="link" href="#portal/settings">Manage addresses</a></div>' +
        '<label class="fld fld--full"><span class="fld__k">Your reference <small>optional, e.g. a PO number</small></span><input name="po" value="' + esc(b.po) + '"></label></fieldset>';
    } else if (b.step === 3) {
      var list = docsFor(b.mode);
      html = '<fieldset class="bk-sec"><legend>Papers for this shipment</legend><p class="bk-hint">Two come from you. We prepare and file the rest. You can upload yours now or any time before the cut-off.</p><ul class="bk-docs">' +
        list.map(function (n) {
          var mine = YOURS.indexOf(n) > -1, f = b.files[n];
          return '<li class="' + (mine ? 'is-mine' : '') + (f ? ' is-up' : '') + '">' + ico('i-doc') + '<div><b>' + esc(n) + '</b><span>' + (mine ? (f ? esc(f) : 'From you') : 'We prepare this') + '</span></div>' +
            (mine ? '<button class="btn btn--sm ' + (f ? 'btn--ghost' : 'btn--dark') + '" type="button" data-up="' + esc(n) + '">' + (f ? 'Replace' : 'Upload') + '</button>' : '<span class="bk-docs__ok">' + ico('i-check') + 'Included</span>') + '</li>';
        }).join('') + '</ul></fieldset>' +
        '<fieldset class="bk-sec"><legend>Cover</legend><label class="bk-toggle"><input type="checkbox" name="insure"' + (b.insure ? ' checked' : '') + '><span><b>Insure the cargo</b><small>0.35% of the value, minimum S$ 35. Covers loss and damage door to door.</small></span></label>' +
        (b.insure ? '<label class="fld"><span class="fld__k">Cargo value, S$</span><input type="number" name="value" min="1" inputmode="decimal" value="' + esc(b.value) + '"' + inv('value') + '>' + err('value') + '</label>' : '') + '</fieldset>';
    } else {
      var pk = ADDR.filter(function (a) { return a.id === b.pickup; })[0], dl = ADDR.filter(function (a) { return a.id === b.delivery; })[0];
      var row = function (k, v, step) { return '<div><dt>' + k + '</dt><dd>' + v + '</dd><button type="button" class="link" data-go="' + step + '">Edit</button></div>'; };
      html = '<fieldset class="bk-sec"><legend>Check it over</legend><dl class="bk-review">' +
        row('Route', 'Singapore to ' + esc(d.name) + (d.port ? ', ' + esc(d.port) : ''), 1) +
        row('Travels', { lcl: 'Sea LCL', f20: 'Sea, 20′ box', f40: 'Sea, 40′ high cube', air: 'Air', road: 'Road' }[b.mode] + ', ready ' + esc(b.ready.split('-').reverse().join('/')), 1) +
        row('Goods', esc(b.desc) + '<small>' + esc(b.qty + ' ' + UNIT[b.mode]) + ' · ' + esc(b.pieces) + ' pieces · ' + esc(b.weight) + ' kg' + (b.dg === 'yes' ? ' · dangerous goods' : '') + '</small>', 2) +
        row('Collect', esc(pk.name) + '<small>' + esc(pk.line) + '</small>', 2) +
        row('Deliver', esc(dl.name) + '<small>' + esc(dl.line) + '</small>', 2) +
        row('Papers', YOURS.map(function (n) { return esc(n) + ': ' + (b.files[n] ? 'uploaded' : 'to upload before the cut-off'); }).join('<br>'), 3) +
        row('Cover', b.insure ? 'Insured for S$ ' + Number(b.value).toLocaleString('en-SG') : 'Not insured', 3) +
        '</dl></fieldset>' +
        '<label class="bk-toggle bk-agree' + (b.err.agree ? ' is-err' : '') + '"><input type="checkbox" name="agree"' + (b.agree ? ' checked' : '') + (b.err.agree ? ' aria-invalid="true" aria-describedby="e-agree"' : '') + '><span><b>I agree to the <a href="#terms" target="_blank">trading terms</a></b><small>Standard SIFFA conditions. Nothing is charged until Nurul confirms with you.</small></span></label>' + err('agree');
    }
    if (!b.done) html += '<div class="bk-nav">' + (b.step > 1 ? '<button class="btn btn--ghost" type="button" data-back>' + ico('i-back') + 'Back</button>' : '<a class="btn btn--ghost" href="#portal/overview">Cancel</a>') +
      '<button class="btn btn--blue" type="submit">' + (b.step < 4 ? 'Continue to ' + STEPS[b.step][0].toLowerCase() : 'Confirm booking') + ' ' + ico('i-arrow') + '</button></div>';
    F.innerHTML = html;
    drawSum();
    if (b.focus) { var fe = $('[aria-invalid="true"]', F) || $('[name="' + b.focus + '"]', F); if (fe) fe.focus(); b.focus = ''; }
  }
  /* the price, always in view; redrawn alone while typing so focus never jumps */
  function drawSum() {
    var b = BK, Q = bkQuote(), d = DEST[b.dest];
    var unitShort = UNIT[b.mode], ins = b.insure && +b.value ? Math.max(35, +b.value * .0035) : 0;
    $('#bk-sum').innerHTML = '<p class="pt-ref">Your shipment</p><p class="bk-sum__route"><b>Singapore</b>' + ico('i-arrow') + '<b>' + esc(d.name) + '</b></p>' +
      '<ul class="bk-sum__chain" aria-label="The flags it will fly">' + Q.chain.split('').map(function (k) { return '<li title="' + FLAG[k] + '">' + flag(k) + '</li>'; }).join('') + '</ul>' +
      '<dl class="bk-sum__dl"><div><dt>Travels</dt><dd>' + { lcl: 'Sea LCL', f20: 'Sea 20′', f40: 'Sea 40′', air: 'Air', road: 'Road' }[b.mode] + ' · ' + Q.qty + ' ' + unitShort + '</dd></div><div><dt>Door to door</dt><dd>' + Q.days + '</dd></div><div><dt>Next cut-off</dt><dd>' + Q.cutText + '</dd></div>' + (ins ? '<div><dt>Cover</dt><dd>S$ ' + Math.round(ins) + '</dd></div>' : '') + '</dl>' +
      '<p class="bk-sum__price"><span>' + Q.price + '</span><small>' + MODE[b.mode].basis + (ins ? ', plus cover' : '') + '</small></p><p class="pt-small">Sample rates. Nurul confirms the final price before anything is charged.</p>';
  }
  function bkRead() {
    var F = $('#bk-form'), b = BK;
    ['dest', 'ready', 'qty', 'desc', 'pieces', 'weight', 'po', 'value'].forEach(function (n) { var el = F.elements[n]; if (el) b[n] = el.value; });
    ['mode', 'dg', 'pickup', 'delivery'].forEach(function (n) { var el = $('[name="' + n + '"]:checked', F); if (el) b[n] = el.value; });
    ['insure', 'agree'].forEach(function (n) { var el = F.elements[n]; if (el) b[n] = el.checked; });
    if (!modeOk(b.dest, b.mode)) { b.mode = ['lcl', 'air', 'road', 'f20', 'f40'].filter(function (m) { return modeOk(b.dest, m); })[0]; b.qty = MODE[b.mode].def; }
  }
  function bkCheck() {
    var b = BK, e = {};
    if (b.step === 1 || b.step === 2) { if (!(+b.qty > 0)) e.qty = 'Enter how much, more than zero.'; }
    if (b.step === 2) {
      if (!b.desc.trim()) e.desc = 'Tell us what the goods are, in a few words.';
      if (!(+b.pieces > 0)) e.pieces = 'How many cartons or pieces?';
      if (!(+b.weight > 0)) e.weight = 'Roughly how heavy, in kg?';
    }
    if (b.step === 3 && b.insure && !(+b.value > 0)) e.value = 'Enter the cargo value to insure it.';
    if (b.step === 4 && !b.agree) e.agree = 'Please agree to the trading terms to book.';
    b.err = e; return !Object.keys(e).length;
  }
  if ($('#bk-form')) {
    var F = $('#bk-form');
    F.addEventListener('change', function (e) {
      bkRead();
      if (e.target.name === 'mode') BK.qty = MODE[BK.mode].def;
      if (['dest', 'mode', 'dg', 'insure'].indexOf(e.target.name) > -1) { BK.focus = e.target.name; drawBooking(); }
      else drawSum();
    });
    F.addEventListener('input', function (e) { if (['qty', 'value', 'ready'].indexOf(e.target.name) > -1) { bkRead(); drawSum(); } });
    F.addEventListener('submit', function (e) {
      e.preventDefault(); bkRead();
      if (!bkCheck()) { drawBooking(); var fe = $('[aria-invalid="true"]', F); if (fe) fe.focus(); return; }
      if (BK.step < 4) { BK.step++; drawBooking(); stepIn(); return; }
      var Q = bkQuote();
      BK.modeName = { lcl: 'Sea LCL', f20: 'Sea FCL', f40: 'Sea FCL', air: 'Air', road: 'Road' }[BK.mode];
      BK.qtyText = Q.qty + ' ' + UNIT[BK.mode];
      store.set('hly-booking', { dest: BK.dest, mode: BK.mode, qty: Q.qty, price: Q.price, days: Q.days, cut: Q.cut ? dateFmt(Q.cut, false) : '' });
      store.set('hly-toasted', 1);
      BK.done = true; drawBooking(); stepIn(); portalCounts();
    });
    F.addEventListener('click', function (e) {
      if (e.target.closest('[data-back]')) { bkRead(); BK.err = {}; BK.step--; drawBooking(); stepIn(); }
      var up = e.target.closest('[data-up]'); if (up) { bkRead(); pickFile(function (name) { BK.files[up.getAttribute('data-up')] = name; drawBooking(); toast(name + ' is attached.'); }); }
      if (e.target.closest('[data-again]')) { BK = newBooking(); drawBooking(); stepIn(); }
      var go = e.target.closest('[data-go]'); if (go) { bkRead(); BK.err = {}; BK.step = +go.getAttribute('data-go'); drawBooking(); stepIn(); }
    });
    $('#bk-steps').addEventListener('click', function (e) { var go = e.target.closest('[data-go]'); if (go) { bkRead(); BK.err = {}; BK.step = +go.getAttribute('data-go'); drawBooking(); stepIn(); } });
  }
  function stepIn() { /* each step enters like a page: its parts one after another */
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    if (!reduce) { tagReveals(); replay($('#bk-form')); replay($('#bk-steps')); requestAnimationFrame(observeAll); }
  }

  /* ---------------------------------------------------------------- MESSAGES */
  function msgs() {
    var m = store.get('hly-msgs');
    if (!m) {
      m = [
        { me: false, t: 'Hi Wei Ling, HLY-24117 has the pilot on board off Tanjung Priok. Customs is booked for Monday morning.', at: 'Sat 21:14', sh: 'HLY-24117' },
        { me: true, t: 'Great, thanks. Can Cikarang take delivery on Tuesday morning?', at: 'Sat 21:30' },
        { me: false, t: 'Yes, they are down for Tue 9 Dec, 09:00 to 12:00. I will send the driver details on Monday.', at: 'Sat 21:41' },
        { me: false, t: 'One more thing: HLY-24112 to Manila is held because the commercial invoice has no unit values. Upload a corrected copy by Wednesday and it sails Thursday.', at: 'Sun 09:05', sh: 'HLY-24112', unread: true }
      ];
      store.set('hly-msgs', m);
    }
    return m;
  }
  function nowAt() { var n = new Date(); return DAYS[n.getDay()] + ' ' + String(n.getHours()).padStart(2, '0') + ':' + String(n.getMinutes()).padStart(2, '0'); }
  function renderMessages() {
    var m = msgs().map(function (x) { x.unread = false; return x; }); store.set('hly-msgs', m);
    var log = $('#msg-log');
    log.innerHTML = m.map(function (x) {
      return '<li class="msg__m' + (x.me ? ' is-me' : '') + '"><p>' + esc(x.t).replace(/(HLY-\d{5})/g, '<a href="#portal/track/$1">$1</a>') + '</p><time>' + esc(x.at) + '</time></li>';
    }).join('');
    $('#msg-quick').innerHTML = ['Where is HLY-24117 now?', store.get('hly-fixed') ? 'Is HLY-24112 back on?' : 'I have uploaded the corrected invoice', 'Please call me back', 'Can you quote a 40′ to Shanghai?']
      .map(function (q) { return '<button type="button" data-q>' + esc(q) + '</button>'; }).join('');
    log.scrollTop = log.scrollHeight;
    portalCounts();
  }
  function replyTo(t) {
    t = t.toLowerCase();
    var s17 = find('HLY-24117');
    if (/where|24117|jakarta/.test(t)) return 'HLY-24117 is ' + FLAG[s17.f].toLowerCase() + ': ' + s17.log[0][1].toLowerCase() + ', ' + s17.log[0][2] + '. Delivery to Cikarang is set for Tue 9 Dec, 09:00 to 12:00.';
    if (/invoice|upload|24112|back on/.test(t)) return store.get('hly-fixed') ? 'Got it, thank you. HLY-24112 is back on Thursday’s sailing to Manila, and flag L is down.' : 'I do not see it yet. You can upload it under Documents, next to HLY-24112, or reply to my email with the file.';
    if (/call/.test(t)) return 'Of course. I will call you on +65 9123 4567 within 15 minutes.';
    if (/quote|40|shanghai|price|rate/.test(t)) return 'A 40′ high cube to Shanghai is S$ 1,880 plus S$ 320 local charges, sailing Friday, six days at sea. Want me to hold space? You can also book it under New booking.';
    if (/thank/.test(t)) return 'Any time. I am here until 23:00.';
    return 'Thanks, I am on it. I will reply here within the hour, usually much sooner.';
  }
  if ($('#msg-form')) {
    var mf = $('#msg-form'), mt = $('#msg-text');
    var send = function (text) {
      text = text.trim(); if (!text) return;
      var m = msgs(); m.push({ me: true, t: text, at: nowAt() }); store.set('hly-msgs', m); renderMessages();
      mt.value = ''; mt.style.height = '';
      var log = $('#msg-log'), typing = doc.createElement('li'); typing.className = 'msg__m msg__typing'; typing.innerHTML = '<p><i></i><i></i><i></i></p>'; typing.setAttribute('aria-label', 'Nurul is typing');
      setTimeout(function () { log.appendChild(typing); log.scrollTop = log.scrollHeight; $('#msg-state').textContent = 'Typing…'; }, 500);
      setTimeout(function () {
        var mm = msgs(); mm.push({ me: false, t: replyTo(text), at: nowAt() }); store.set('hly-msgs', mm);
        $('#msg-state').textContent = 'Online · usually replies in minutes';
        if (!$('[data-pane="messages"]').hidden) renderMessages(); else { mm[mm.length - 1].unread = true; store.set('hly-msgs', mm); portalCounts(); toast('Nurul replied.'); }
      }, 1900);
    };
    mf.addEventListener('submit', function (e) { e.preventDefault(); send(mt.value); });
    mt.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(mt.value); } });
    mt.addEventListener('input', function () { mt.style.height = 'auto'; mt.style.height = Math.min(160, mt.scrollHeight) + 'px'; });
    $('#msg-quick').addEventListener('click', function (e) { var q = e.target.closest('[data-q]'); if (q) send(q.textContent); });
  }

  /* ---------------------------------------------------------------- SETTINGS */
  function settings() {
    return store.get('hly-settings') || {
      co: { name: 'Lumen Kitchenware Pte. Ltd.', uen: '201823456W', bill: 'accounts@lumenkitchen.sg', phone: '+65 6123 4500' },
      team: [['Wei Ling Tan', 'weiling.tan@lumenkitchen.sg', 'Admin'], ['Arif Rahman', 'arif@lumenkitchen.sg', 'Bookings'], ['Grace Lim', 'grace.lim@lumenkitchen.sg', 'Finance']],
      notify: { k: [1, 0], p: [1, 1], h: [1, 1], q: [1, 0], l: [1, 1], c: [1, 1], inv: [1, 0] }
    };
  }
  function renderSettings() {
    var S = settings();
    var ev = [['k', 'Booked'], ['p', 'Departed'], ['h', 'Arriving'], ['q', 'In customs'], ['l', 'On hold, needs you'], ['c', 'Delivered'], ['inv', 'Invoice issued']];
    $('#set').innerHTML =
      '<form class="pt-card set__sec" data-set="co"><header><h2>Company</h2><p>On every booking, bill of lading and invoice.</p></header><div class="set__grid">' +
      [['name', 'Company name'], ['uen', 'UEN'], ['bill', 'Billing email'], ['phone', 'Main phone']].map(function (f) { return '<label class="fld"><span class="fld__k">' + f[1] + '</span><input name="' + f[0] + '" value="' + esc(S.co[f[0]]) + '"></label>'; }).join('') +
      '</div><div class="set__go"><button class="btn btn--dark btn--sm" type="submit">Save company</button></div></form>' +
      '<section class="pt-card set__sec"><header><h2>Team</h2><p>Who can book, track and pay.</p></header><ul class="set__team">' +
      S.team.map(function (m, i) { return '<li><span class="pt-co__av pt-co__av--b" aria-hidden="true">' + m[0].split(' ').map(function (w) { return w[0]; }).join('').slice(0, 2) + '</span><div><b>' + esc(m[0]) + (i === 0 ? ' <small>you</small>' : '') + '</b><span>' + esc(m[1]) + '</span></div><span class="set__role">' + esc(m[2]) + '</span></li>'; }).join('') +
      '</ul><form class="set__invite" data-set="invite"><label class="fld"><span class="fld__k">Invite by email</span><input type="email" name="email" placeholder="name@lumenkitchen.sg" required></label><label class="fld"><span class="fld__k">Can</span><select name="role"><option>Bookings</option><option>Finance</option><option>View only</option><option>Admin</option></select></label><button class="btn btn--dark btn--sm" type="submit">Send invite</button></form></section>' +
      '<form class="pt-card set__sec" data-set="notify"><header><h2>Updates</h2><p>Each flag can reach you by email, WhatsApp, or both.</p></header><table class="set__table"><thead><tr><th scope="col">When</th><th scope="col">Email</th><th scope="col">WhatsApp</th></tr></thead><tbody>' +
      ev.map(function (e) { var v = S.notify[e[0]]; return '<tr><th scope="row"><span class="set__ev">' + (e[0] !== 'inv' ? flag(e[0]) : '<i class="set__ev-gap" aria-hidden="true"></i>') + e[1] + '</span></th>' + [0, 1].map(function (c) { return '<td><label class="sw"><input type="checkbox" name="' + e[0] + '-' + c + '"' + (v[c] ? ' checked' : '') + '><span class="vh">' + e[1] + ' by ' + (c ? 'WhatsApp' : 'email') + '</span><i></i></label></td>'; }).join('') + '</tr>'; }).join('') +
      '</tbody></table><div class="set__go"><button class="btn btn--dark btn--sm" type="submit">Save updates</button></div></form>' +
      '<section class="pt-card set__sec"><header><h2>Addresses</h2><p>Picked from when you book.</p></header><ul class="set__addr">' +
      ADDR.map(function (a) { return '<li><b>' + esc(a.name) + '</b><span>' + esc(a.line) + '</span><small>' + (a.kind === 'pickup' ? 'Collect from' : 'Deliver to') + '</small></li>'; }).join('') +
      '</ul><form class="set__invite" data-set="addr"><label class="fld"><span class="fld__k">Name</span><input name="name" required placeholder="e.g. Lumen AU, Sydney"></label><label class="fld"><span class="fld__k">Address</span><input name="line" required></label><label class="fld"><span class="fld__k">Use for</span><select name="kind"><option value="delivery">Deliver to</option><option value="pickup">Collect from</option></select></label><button class="btn btn--dark btn--sm" type="submit">Add address</button></form></section>';
  }
  if ($('#set')) $('#set').addEventListener('submit', function (e) {
    e.preventDefault();
    var f = e.target, k = f.getAttribute('data-set'), S = settings();
    if (k === 'co') { ['name', 'uen', 'bill', 'phone'].forEach(function (n) { S.co[n] = f.elements[n].value; }); toast('Company details saved.'); }
    if (k === 'notify') { Object.keys(S.notify).forEach(function (n) { S.notify[n] = [f.elements[n + '-0'].checked ? 1 : 0, f.elements[n + '-1'].checked ? 1 : 0]; }); toast('Saved. You will hear about each flag the way you chose.'); }
    if (k === 'invite') { if (!f.email.value || !f.email.checkValidity()) { f.email.setAttribute('aria-invalid', 'true'); f.email.focus(); return; } S.team.push([f.email.value.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, function (c) { return c.toUpperCase(); }), f.email.value, f.role.value + ' · invited']); toast('Invite sent to ' + f.email.value + '.'); }
    if (k === 'addr') { if (!f.elements.name.value.trim() || !f.line.value.trim()) { (f.elements.name.value.trim() ? f.line : f.elements.name).focus(); return; } ADDR.push({ id: 'a' + ADDR.length, name: f.elements.name.value, line: f.line.value, kind: f.kind.value }); toast('Address added. It is ready to pick when you book.'); }
    store.set('hly-settings', S);
    if (k === 'invite' || k === 'addr') { renderSettings(); tagReveals(); requestAnimationFrame(observeAll); }
  });

  /* overview and fleet actions */
  if ($('[data-pane="overview"]')) $('[data-pane="overview"]').addEventListener('click', function (e) {
    var t = e.target.closest('[data-todo]');
    if (t) {
      var k = t.getAttribute('data-todo');
      if (k === 'hold') pickFile(fixHold);
      if (k === 'pay') payInvoice(t.getAttribute('data-id'));
      if (k === 'draft') location.hash = '#portal/book';
      if (k === 'msg') location.hash = '#portal/messages';
    }
    var l = e.target.closest('[data-lane]');
    if (l) { store.set('hly-draft', { dest: l.getAttribute('data-lane'), mode: l.getAttribute('data-mode'), qty: MODE[l.getAttribute('data-mode')].def }); location.hash = '#portal/book'; }
    var sh = e.target.closest('.fl-ship'); if (sh) location.hash = '#portal/track/' + sh.getAttribute('data-ship');
  });
  if ($('#ov-fleet-key')) {
    var hl = function (id) { $$('.fl-route, .fl-ship', $('#ov-fleet')).forEach(function (g) { g.classList.toggle('is-dim', !!id && g.getAttribute('data-ship') !== id); }); };
    $('#ov-fleet-key').addEventListener('mouseover', function (e) { var a = e.target.closest('[data-ship]'); hl(a && a.getAttribute('data-ship')); });
    $('#ov-fleet-key').addEventListener('mouseleave', function () { hl(null); });
    $('#ov-fleet').addEventListener('mouseover', function (e) { var g = e.target.closest('.fl-ship'); hl(g && g.getAttribute('data-ship')); });
    $('#ov-fleet').addEventListener('mouseleave', function () { hl(null); });
  }

  /* ================================================================ PUBLIC PAGES */
  var SERV = {
    sea: { title: 'Sea freight', f: 'p', pic: 'media/sea.webp', alt: 'Container stacks and gantry cranes at a Singapore terminal, seen from above', where: 'From Pasir Panjang and Tuas',
      lede: 'Full boxes and shared LCL from Singapore to nine ports across Asia and Australia. We consolidate at our own CFS in Penjuru, so your cartons are never waiting on someone else’s warehouse.',
      steps: [['k', 'Book in two minutes', 'Online or with the desk. The price is fixed when you book.'], ['p', 'We collect or you drop', 'Collected from your door, or dropped at Penjuru before the cut-off.'], ['p', 'Packed and sailed', 'Loaded at our CFS, export permit filed on TradeNet, gated in at the terminal.'], ['q', 'Cleared at the other end', 'Our partner brokers clear it the day it lands.'], ['c', 'Delivered to the door', 'With a signed proof of delivery in your portal.']],
      faqs: [['LCL or a full box?', 'Under about 15 cbm, LCL is usually cheaper. Above it, a 20′ box often costs the same and travels sealed from your door.'], ['What is a cut-off?', 'The last moment your cargo can reach us for a sailing. Miss it and it goes on the next one, usually a week later on LCL.'], ['Can you collect from my warehouse?', 'Yes, anywhere in Singapore. Collection is included in the all-in LCL price.']] },
    air: { title: 'Air freight', f: 'h', pic: 'media/air.webp', alt: 'Netted air cargo pallets on dollies on an airport apron', where: 'From Changi Airfreight Centre',
      lede: 'When it cannot wait for a ship. Next flight out or consolidated with other shippers, booked and screened at Changi Airfreight Centre, and delivered the next day across most of the region.',
      steps: [['k', 'Book by 16:00', 'For the evening flights. Earlier for Hong Kong.'], ['p', 'Screened and built', 'Security screened and built onto a pallet at Changi.'], ['p', 'Flown', 'On the next direct flight with space.'], ['q', 'Cleared on arrival', 'Papers filed while it is in the air.'], ['c', 'Delivered next day', 'To the door, most cities.']],
      faqs: [['How is air freight charged?', 'By the kilo, or by volume if it is light and bulky: one cbm counts as 167 kg.'], ['Can you fly batteries?', 'Yes, packed and labelled right. Tell us when you book and we handle the DG paperwork.']] },
    road: { title: 'Road to Malaysia', f: 'r', pic: 'media/road.webp', alt: 'The Johor–Singapore Causeway seen from the Singapore side', where: 'Over the Causeway and the Second Link',
      lede: 'Sealed trucks to Johor, the Klang Valley and Penang every night, with permits filed on both sides of the border before the truck leaves Penjuru.',
      steps: [['k', 'Book by 11:00', 'For same-day Johor; by 18:00 for overnight Kuala Lumpur.'], ['p', 'Loaded and sealed', 'At Penjuru, with the seal number in your portal.'], ['q', 'Across the border', 'Singapore and Malaysian customs filed ahead.'], ['c', 'Delivered', 'Johor the same day, KL next morning.']],
      faqs: [['Do you need a K1 or K8?', 'We file the Malaysian declaration for you. Just send the commercial invoice and packing list.'], ['What fits on a pallet?', 'Up to 1.2 × 1.0 × 1.6 m and 800 kg.']] },
    customs: { title: 'Customs and permits', f: 'q', where: 'Filed by our own declarants',
      lede: 'TradeNet permits, HS codes, GST and certificates of origin, filed by declarants who sit next to the people moving your cargo. Most permits come back within the hour.',
      steps: [['k', 'Send the papers', 'Commercial invoice and packing list, as PDF or a photo.'], ['q', 'We classify and file', 'HS codes checked, the permit filed on TradeNet.'], ['p', 'Approved', 'Usually within the hour, on working days.'], ['c', 'GST settled', 'Paid on your behalf and shown on one invoice.']],
      faqs: [['Do I need an import permit?', 'For almost everything entering Singapore, yes. We file it with the GST payable.'], ['What is a certificate of origin for?', 'It can cut the duty at the other end under a trade agreement. We apply for it with the permit.']] },
    storage: { title: 'Bonded storage', f: 'k', where: 'Penjuru, under bond',
      lede: 'Keep stock in Singapore under bond and pay GST only on what you release into the country. Pallets in and out the same day, with stock counts you can see in the portal.',
      steps: [['k', 'Arrives under bond', 'Straight from the ship or the plane, duty and GST suspended.'], ['q', 'Stored and counted', 'Every pallet on the system, counts in your portal.'], ['p', 'Released as you sell', 'GST paid only on what leaves into Singapore.'], ['c', 'Or re-exported', 'With no GST at all.']],
      faqs: [['What is bonded storage?', 'A licensed warehouse where imported goods wait with duty and GST suspended until they enter the country.'], ['Is there a minimum?', 'One pallet, one week.']] }
  };
  /* ---------- the service page below its hero: numbered chapters, like the home page */
  var NUMW = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six'];
  function spHead(n, kicker, title) { return '<header class="sp-head"><p class="ch__stamp"><span class="mono">0' + n + '</span>' + kicker + '</p><h2 class="sp-h2">' + title + '</h2></header>'; }
  function spRates(k) {
    var cutTxt = function (c) { return c ? c.map(function (x) { return DAYS[x[0]]; }).join(', ') + ' ' + String(c[0][1]).padStart(2, '0') + ':00' : ''; };
    var rows = [], head = [], max = 1, lane = true;
    if (k === 'sea') {
      head = ['Destination', 'LCL', '20′ box', '40′ box', 'At sea', 'Cut-off'];
      Object.keys(DEST).filter(function (d) { return DEST[d].lcl; }).forEach(function (d) { var x = DEST[d]; max = Math.max(max, x.sea);
        rows.push({ n: x.name, sub: x.port, p: 'S$ ' + x.lcl, u: 'per cbm', c: ['S$ ' + x.f20.toLocaleString('en-SG'), 'S$ ' + x.f40.toLocaleString('en-SG')], d: x.sea, dt: x.sea + (x.sea === 1 ? ' day' : ' days'), cut: cutTxt(x.cut), dk: d, m: 'lcl' }); });
    } else if (k === 'air') {
      head = ['Destination', 'Per kg', 'Minimum', 'Door to door', 'Cut-off'];
      Object.keys(DEST).filter(function (d) { return DEST[d].air; }).forEach(function (d) { var x = DEST[d]; rows.push({ n: x.name, sub: x.port || '', p: 'S$ ' + x.air.toFixed(2), u: 'per kg', c: ['45 kg'], d: 2.5, dt: '2 to 3 days', cut: 'Daily 16:00', dk: d, m: 'air' }); }); max = 9;
    } else if (k === 'road') {
      head = ['Destination', 'Per pallet', 'Transit', 'Departs'];
      rows = [{ n: 'Johor Bahru', sub: 'Over the Causeway', p: 'S$ 180', u: 'per pallet', c: [], d: .5, dt: 'Same day', cut: 'Mon to Sat, book by 11:00', dk: 'kl', m: 'road' }, { n: 'Kuala Lumpur', sub: 'and the Klang Valley', p: 'S$ 240', u: 'per pallet', c: [], d: 1, dt: 'Next morning', cut: 'Mon to Sat, 22:00', dk: 'kl', m: 'road' }, { n: 'Penang', sub: 'via the North–South Expressway', p: 'S$ 320', u: 'per pallet', c: [], d: 2, dt: 'Two nights', cut: 'Mon, Wed, Fri', dk: 'kl', m: 'road' }]; max = 3;
    } else {
      lane = false;
      head = k === 'customs' ? ['Service', 'Price', 'Usually'] : ['Service', 'Price', 'Unit'];
      rows = k === 'customs'
        ? [['Export permit', 'TradeNet', 'S$ 45', 'Within the hour'], ['Import permit', 'plus GST payable', 'S$ 45', 'Within the hour'], ['Certificate of origin', 'for a lower duty abroad', 'S$ 60', 'Same day'], ['HS classification', 'checked on every line', 'Included', 'With the permit'], ['Strategic goods permit', 'for controlled items', 'On request', '1 to 3 days']]
        : [['Bonded storage', 'duty and GST suspended', 'S$ 9', 'per pallet, per week'], ['Handling in or out', 'forklift, either way', 'S$ 12', 'per pallet'], ['Pick and pack', 'to your order', 'S$ 1.20', 'per carton'], ['Stock count', 'live in the portal', 'Included', 'monthly']];
    }
    var body;
    if (lane) {
      body = rows.map(function (r) {
        return '<tr><th scope="row"><b>' + esc(r.n) + '</b>' + (r.sub ? '<small>' + esc(r.sub) + '</small>' : '') + '</th>' +
          '<td class="sp-price"><b>' + r.p + '</b><small>' + r.u + '</small></td>' + r.c.map(function (c) { return '<td class="num">' + c + '</td>'; }).join('') +
          '<td class="sp-days"><span class="sp-bar" aria-hidden="true"><i style="--w:' + Math.max(.08, r.d / max).toFixed(3) + '"></i></span>' + r.dt + '</td>' +
          '<td class="sp-cut">' + esc(r.cut) + '</td><td class="sp-go"><button class="btn btn--ghost btn--sm" type="button" data-lane="' + r.dk + '" data-mode="' + r.m + '">Book</button></td></tr>';
      }).join('');
      head = head.concat(['']);
    } else {
      body = rows.map(function (r) { return '<tr><th scope="row"><b>' + esc(r[0]) + '</b><small>' + esc(r[1]) + '</small></th><td class="sp-price"><b>' + r[2] + '</b></td><td class="sp-cut">' + esc(r[3]) + '</td></tr>'; }).join('');
    }
    return '<div class="sp-rates"><div class="pt-table-wrap"><table class="sp-table' + (lane ? '' : ' sp-table--svc') + '"><thead><tr>' + head.map(function (h, i) { return '<th scope="col">' + (h || '<span class="vh">Book this lane</span>') + '</th>'; }).join('') + '</tr></thead><tbody>' + body + '</tbody></table></div>' +
      '<p class="sp-note">Sample rates from Singapore, before duties and destination charges. Your price is fixed when you book.</p></div>';
  }
  function serviceBody(k, S) {
    var docs = k === 'customs' || k === 'storage' ? ['Commercial invoice', 'Packing list', 'Import or export permit'] : docsFor(k === 'air' ? 'air' : k === 'road' ? 'road' : 'lcl');
    var mine = docs.filter(function (n) { return YOURS.indexOf(n) > -1; }), ours = docs.filter(function (n) { return YOURS.indexOf(n) < 0; });
    var lane = { sea: ['jakarta', 'lcl'], air: ['jakarta', 'air'], road: ['kl', 'road'] }[k], Q = lane ? calcQuote(lane[0], lane[1], MODE[lane[1]].def, '') : null;
    var next = Q && Q.cut ? 'Next ' + { sea: 'Jakarta LCL sailing', air: 'flight out of Changi', road: 'truck to Kuala Lumpur' }[k] + ' closes ' + Q.cutText : k === 'customs' ? 'Most permits come back within the hour, 07:00 to 23:00' : 'Pallets in and out the same day, Monday to Saturday';
    var n = S.steps.length;
    return '<div class="sp">' +
      '<section class="wrap sp-sec">' + spHead(1, 'How it works', NUMW[n] + ' steps, ' + NUMW[n].toLowerCase() + ' flags') +
        '<ol class="sp-route" style="--n:' + n + '">' + S.steps.map(function (s, i) {
          return '<li><span class="sp-route__mast" aria-hidden="true"><i></i>' + flag(s[0]) + '</span><span class="sp-route__dot" aria-hidden="true"></span><span class="sp-route__n mono">0' + (i + 1) + '</span><b>' + esc(s[1]) + '</b><p>' + esc(s[2]) + '</p></li>';
        }).join('') + '</ol></section>' +
      '<section class="wrap sp-sec">' + spHead(2, k === 'customs' || k === 'storage' ? 'What it costs' : 'Lanes and rates', k === 'customs' || k === 'storage' ? 'Priced per item, with nothing hidden' : 'Every lane, its price and its cut-off') + spRates(k) + '</section>' +
      '<section class="wrap sp-sec">' + spHead(3, 'Papers', NUMW[mine.length] + ' from you. We prepare the rest') +
        '<div class="sp-papers"><div class="sp-papers__col"><p class="sp-papers__h">From you <span class="mono">' + mine.length + '</span></p><ul>' + mine.map(function (d) { return '<li>' + ico('i-doc') + '<span><b>' + esc(d) + '</b><small>Upload it in the portal, or reply to our email</small></span></li>'; }).join('') + '</ul></div>' +
        '<div class="sp-papers__col sp-papers__col--ours"><p class="sp-papers__h">We prepare <span class="mono">' + ours.length + '</span></p><ul>' + ours.map(function (d) { return '<li>' + ico('i-check') + '<span><b>' + esc(d) + '</b><small>Filed by our declarants, copied to your portal</small></span></li>'; }).join('') + '</ul></div></div></section>' +
      '<section class="wrap sp-sec sp-qa">' + '<div class="sp-qa__side">' + spHead(4, 'Questions', 'What shippers ask first') +
        '<div class="sp-coord"><span class="pt-co__av pt-co__av--b" aria-hidden="true">NH</span><div><b>Nurul Huda</b><small>Coordinator · replies within the hour, 07:00 to 23:00</small></div>' +
        '<div class="sp-coord__go"><a class="btn btn--dark btn--sm" href="tel:+6560184720">Call +65 6018 4720</a><a class="btn btn--ghost btn--sm" href="#contact">Write to the desk</a></div></div></div>' +
        '<div class="sp-faq">' + S.faqs.map(function (q, i) { return '<details' + (i === 0 ? ' open' : '') + '><summary><span class="mono">0' + (i + 1) + '</span>' + esc(q[0]) + '</summary><p>' + esc(q[1]) + '</p></details>'; }).join('') + '</div></section>' +
      '<section class="wrap sp-sec"><div class="sp-band"><div class="sp-band__copy"><ul class="sp-band__flags" aria-hidden="true">' + S.steps.map(function (s) { return '<li>' + flag(s[0]) + '</li>'; }).join('') + '</ul>' +
        '<h2>Ready when your cargo is</h2><p>' + esc(next) + '.</p></div><div class="sp-band__go"><a class="btn btn--blue" href="#quote">Get a price ' + ico('i-arrow') + '</a><a class="btn btn--light" href="#portal">Shipper log in</a></div></div></section>' +
      '<section class="wrap sp-sec sp-sec--last"><p class="sp-more__h">Also from the desk</p><ul class="sp-more">' + Object.keys(SERV).filter(function (x) { return x !== k; }).map(function (x) {
        return '<li><a href="#service/' + x + '"><span class="sp-more__pic"><img src="media/svc-' + x + '-card.webp" width="800" height="450" alt="" loading="lazy" decoding="async"></span><span class="sp-more__t">' + flag(SERV[x].f) + '<b>' + SERV[x].title + '</b>' + ico('i-arrow') + '</span></a></li>';
      }).join('') + '</ul></section></div>';
  }
  function pgHero(o) {
    return '<section class="pg-hero' + (o.vid ? ' pg-hero--pic' : '') + '"><div class="hero__mesh" aria-hidden="true"><i></i><i></i><i></i><i></i></div>' +
      '<div class="wrap pg-hero__in"><div class="pg-hero__copy"><nav class="pg-crumbs" aria-label="Breadcrumb"><a href="#home">Home</a>' + (o.crumb ? '<span>/</span>' + o.crumb : '') + '<span>/</span><span aria-current="page">' + esc(o.here) + '</span></nav>' +
      (o.stamp ? '<p class="ch__stamp">' + o.stamp + '</p>' : '') + '<h1 class="display pg-h1">' + o.title + '</h1>' + (o.lede ? '<p class="lead">' + o.lede + '</p>' : '') + (o.cta || '') + '</div>' +
      (o.vid ? '<figure class="pg-hero__pic pg-hero__pic--vid"><video class="pg-vid" muted loop playsinline preload="metadata" poster="media/svc-' + o.vid + '-poster.webp" aria-label="' + esc(o.alt || '') + '"><source src="media/svc-' + o.vid + '.mp4" type="video/mp4"></video>' +
        '<button class="pass__play pg-vid__btn" type="button" aria-label="Pause the video" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="i-pause" d="M9 5v14m6-14v14"/><path class="i-play" d="M8 5l11 7-11 7z"/></svg></button></figure>' : '') + '</div></section>';
  }
  function renderPage(r) {
    var el = $('#page'), html = '';
    if (r.name === 'service') {
      var k = SERV[r.sub] ? r.sub : 'sea', S = SERV[k];
      html = pgHero({ here: S.title, crumb: '<a href="#services">Services</a>', stamp: flag(S.f) + esc(S.where), title: S.title, lede: S.lede, pic: S.pic, alt: S.alt,
        vid: k, cta: '<div class="pg-cta"><a class="btn btn--blue" href="#quote">Get a price ' + ico('i-arrow') + '</a><a class="btn btn--ghost" href="#contact">Talk to the desk</a></div>' }) +
        serviceBody(k, S);
      doc.title = S.title + ' · Halyard';
    }
    if (r.name === 'track') {
      var ref = decodeURIComponent(r.sub || '').toUpperCase(), s = find(ref);
      html = pgHero({ here: 'Track a shipment', title: 'Track a shipment', lede: 'Every Halyard shipment flies a flag for the step it is on. No account needed.',
        vid: 'track', alt: 'A time lapse of orange gantry cranes over a container ship at its berth, as dusk turns to night',
        cta: '<form class="pg-trackf" id="pg-trackf" novalidate><label class="fld"><span class="vh">Booking reference or container number</span><span class="trackf__box">' + ico('i-search') + '<input name="ref" value="' + esc(ref || 'HLY-24117') + '" autocomplete="off" spellcheck="false" aria-describedby="pg-track-msg"></span></label><button class="btn btn--blue" type="submit">Find</button><p class="pg-trackf__msg" id="pg-track-msg" role="status">' + (ref && !s ? 'No shipment with that reference. Check it, or call the desk on +65 6018 4720.' : '') + '</p></form>' });
      if (s) {
        html += '<section class="wrap pg-sec"><div class="pg-track"><div class="pt-card pg-track__main"><header class="pg-track__head"><div><p class="pt-ref">' + s.id + ' · ' + esc(s.mode) + '</p><h2>Singapore to ' + esc(s.to) + '</h2></div><span class="status">' + flag(s.f) + FLAG[s.f] + '</span></header>' +
          '<div class="pg-track__map" id="pg-map"></div><div class="pt-prog pg-track__prog"><span>' + Math.round(s.p * 100) + '% of the way</span><i style="--p:' + s.p + '"><b></b></i><span>' + esc(s.eta) + '</span></div></div>' +
          '<div class="pg-track__side"><ol class="pt-card pt-log">' + s.next.slice().reverse().map(function (e) { return '<li class="is-next">' + flag(e[0]) + '<div><b>' + esc(e[1]) + '</b><span>Expected ' + esc(e[2]) + '</span></div></li>'; }).join('') +
          s.log.map(function (e, i) { return '<li' + (i === 0 ? ' class="is-now"' : '') + '>' + flag(e[0]) + '<div><b>' + esc(e[1]) + '</b><span>' + esc(e[2]) + '</span></div></li>'; }).join('') + '</ol>' +
          '<div class="pt-card pg-track__more"><b>Is this your shipment?</b><p>Sign in for its documents and invoices, and to message your coordinator.</p><a class="btn btn--dark btn--sm" href="#portal/track/' + s.id + '">Open in the portal ' + ico('i-arrow') + '</a></div></div></div></section>';
      }
      doc.title = (s ? s.id + ' · ' : '') + 'Track a shipment · Halyard';
    }
    if (r.name === 'terms' || r.name === 'privacy') {
      var L = r.name === 'terms' ? {
        t: 'Trading terms', lede: 'How we work with you, in plain English. Last updated 1 December 2026.',
        s: [['Who we are', 'Halyard Freight Pte. Ltd. (UEN 201912345K) is a freight forwarder and customs agent in Singapore, and a member of the Singapore Logistics Association.'], ['The conditions we trade on', 'Every booking is handled under the SLA Standard Trading Conditions, which most Singapore forwarders use. Where these terms and those conditions differ, these terms apply.'], ['Prices', 'A quote is valid for 14 days. The price is fixed when your coordinator confirms the booking. Duties, GST and destination charges are passed on at cost and shown separately.'], ['Paying', 'Invoices are due 30 days from issue for account customers, and before release for everyone else. We take PayNow, GIRO and bank transfer.'], ['Cut-offs and delays', 'Cargo that misses a cut-off travels on the next sailing or flight. We are not liable for delays caused by carriers, weather, ports or customs, but we will always tell you first.'], ['Liability and insurance', 'Our liability is limited as set out in the SLA conditions. We recommend cargo insurance, which you can add to any booking.'], ['Questions', 'Write to desk@halyard-freight.sg, or call +65 6018 4720.']]
      } : {
        t: 'Privacy notice', lede: 'What we keep about you, why, and for how long, under Singapore’s Personal Data Protection Act. Last updated 1 December 2026.',
        s: [['What we collect', 'Names, work emails and phone numbers of the people who book with us, and the names and addresses on shipping documents.'], ['Why we use it', 'To move your cargo, clear it through customs, send you updates and invoice you. We do not sell it, and we do not use it for advertising.'], ['Who we share it with', 'Carriers, terminals, customs authorities and our partner brokers abroad, only as each shipment needs.'], ['How long we keep it', 'Shipping records for five years, as Singapore Customs requires. Portal accounts until you close them.'], ['Your rights', 'You can ask to see, correct or withdraw consent for your personal data at any time.'], ['Our data protection officer', 'Write to dpo@halyard-freight.sg. We reply within 30 days.']]
      };
      html = pgHero({ here: L.t, title: L.t, lede: L.lede }) +
        '<section class="wrap pg-sec pg-legal"><nav class="pg-toc" aria-label="On this page"><p>On this page</p>' + L.s.map(function (x, i) { return '<a href="#' + r.name + '" data-to="lg-' + i + '">' + esc(x[0]) + '</a>'; }).join('') + '</nav><article class="pg-article">' +
        L.s.map(function (x, i) { return '<section id="lg-' + i + '"><h2>' + esc(x[0]) + '</h2><p>' + esc(x[1]) + '</p></section>'; }).join('') + '</article></section>';
      doc.title = L.t + ' · Halyard';
    }
    el.innerHTML = html;
    if (r.name === 'track') {
      var pm = $('#pg-map'), ts = find(decodeURIComponent(r.sub || '').toUpperCase());
      if (pm && ts) drawRoute3D(pm, ts, { onView: true });
      $('#pg-trackf').addEventListener('submit', function (e) {
        e.preventDefault();
        var v = this.ref.value.trim().toUpperCase().replace(/\s+/g, ''); if (/^\d{5}$/.test(v)) v = 'HLY-' + v;
        var hit = allShipments().filter(function (x) { return x.id === v || x.box.replace(/\s+/g, '') === v; })[0];
        if (!hit) { $('#pg-track-msg').textContent = 'No shipment with that reference. Check it, or call the desk on +65 6018 4720.'; this.ref.setAttribute('aria-invalid', 'true'); this.ref.focus(); return; }
        location.hash = '#track/' + hit.id;
      });
    }
    $$('.sp-go [data-lane]', el).forEach(function (bt) { bt.addEventListener('click', function () {
      var m = bt.getAttribute('data-mode'); store.set('hly-draft', { dest: bt.getAttribute('data-lane'), mode: m, qty: MODE[m].def });
      if (store.get('hly-in')) location.hash = '#portal/book'; else { store.set('hly-next', '#portal/book'); location.hash = '#portal'; }
    }); });
    $$('[data-to]', el).forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); var t = doc.getElementById(a.getAttribute('data-to')); if (t) slideTo(t.getBoundingClientRect().top + window.scrollY - 110); }); });
    var v = $('.pg-vid', el);
    if (v) {
      var btn = $('.pg-vid__btn', el), userPaused = false;
      var sync = function () { btn.setAttribute('aria-pressed', v.paused ? 'true' : 'false'); btn.setAttribute('aria-label', v.paused ? 'Play the video' : 'Pause the video'); btn.classList.toggle('is-off', v.paused); };
      var play = function () { if (!userPaused && !reduce) { var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); } };
      v.addEventListener('play', sync); v.addEventListener('pause', sync);
      btn.addEventListener('click', function () { if (v.paused) { userPaused = false; v.play(); } else { userPaused = true; v.pause(); } });
      if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) play(); else v.pause(); }); }, { threshold: .2 }).observe(v); else play();
      if (reduce) sync();
    }
    tiltAll();
  }

  /* hover tilt for every navy chart: the slab leans toward the pointer */
  function tiltAll() {
    if (reduce || !window.matchMedia('(hover:hover) and (pointer:fine)').matches) return;
    $$('.peek__map, .ov-fleet__map, .pg-track__map').forEach(function (m) {
      if (m.dataset.tilt) return; m.dataset.tilt = 1; m.classList.add('tilt3d');
      m.addEventListener('pointermove', function (e) {
        var r = m.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        m.style.setProperty('--rx', ((.5 - y) * 10).toFixed(2) + 'deg'); m.style.setProperty('--ry', ((x - .5) * 12).toFixed(2) + 'deg'); m.classList.add('is-tilt');
      });
      m.addEventListener('pointerleave', function () { m.classList.remove('is-tilt'); m.style.setProperty('--rx', '0deg'); m.style.setProperty('--ry', '0deg'); });
    });
  }
  tiltAll();

  /* clips that stand in for photos: fetched when near, played only while in view, still under reduced motion */
  if (!reduce && 'IntersectionObserver' in window) {
    var loopIO = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting) {
          if (!v.src && v.dataset.src) { v.src = v.dataset.src; v.preload = 'auto'; }
          var pr = v.play(); if (pr && pr.catch) pr.catch(function () {});
        } else if (!v.paused) v.pause();
      });
    }, { rootMargin: '200px 0px', threshold: 0.01 });
    $$('.loopvid').forEach(function (v) { loopIO.observe(v); });
  }
  /* stills for videos on hidden views wait until the view is on screen, even with reduced motion */
  if ('IntersectionObserver' in window) {
    var posterIO = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.poster = e.target.dataset.poster; posterIO.unobserve(e.target); } }); }, { rootMargin: '400px 0px' });
    $$('video[data-poster]').forEach(function (v) { posterIO.observe(v); });
  } else $$('video[data-poster]').forEach(function (v) { v.poster = v.dataset.poster; });
  route(true);
  stick();
})();
