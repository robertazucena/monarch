/* Jollibee concept · Monarch Labs
 * pages.js: the inner pages. Every price, name and store comes from shared.js,
 * so the home page, checkout, order, Ambagan, Big Order and party pages agree. */
(function () {
  'use strict';
  var J = window.JB, $ = J.$, $$ = J.$$, peso = J.peso, M = J.M, toast = J.toast;
  var page = document.body.dataset.page;
  var FEE = 49;

  /* ---------- shared bits ---------- */
  function lineName(l) {
    var m = M[l.id], v = l.variant && l.variant !== 'Solo' && l.variant !== 'Regular' && m.name.indexOf(l.variant) < 0 ? ' (' + l.variant + ')' : '';
    return m.name + v;
  }
  function ticketLines(lines) {
    return lines.map(function (l) { return '<li><span>' + l.qty + ' × ' + lineName(l) + '</span><b>' + peso(l.unit * l.qty) + '</b></li>'; }).join('');
  }
  /* the barkada without the payer, so a name never shows up twice */
  function friends(payer) { return J.PEOPLE.filter(function (n) { return n !== payer; }); }
  function people(n, paid, payer, asFriend) {
    var F = friends(payer);
    var show = Math.min(n, 7), h = '';
    for (var i = 0; i < show; i++) {
      var on = paid && paid.indexOf(i) > -1;
      h += '<li class="' + (i === 0 ? (asFriend ? 'paid' : 'me') : '') + (on && i > 0 ? ' paid' : '') + '"><i>' + (i === 0 ? (asFriend ? payer[0] : 'You') : F[i - 1][0]) + '</i></li>';
    }
    if (n > show) h += '<li class="ambag__more"><i>+' + (n - show) + '</i></li>';
    return h;
  }
  function storeChips(el, name, pick, filter) {
    el.innerHTML = J.STORES.filter(filter || function (s) { return s.km < 20; }).map(function (s) {
      return '<label><input type="radio" name="' + name + '" value="' + s.name + '"' + (s.name === pick ? ' checked' : '') + '><span class="chip">' + s.name + ' <em>' + s.km.toFixed(1) + ' km</em></span></label>';
    }).join('');
  }
  function modeSwitch(root, cb) {
    $$('.mode__b', root).forEach(function (b) {
      b.addEventListener('click', function () {
        $$('.mode__b', root).forEach(function (x) { var on = x === b; x.classList.toggle('is-on', on); x.setAttribute('aria-pressed', on); });
        cb(b.dataset.mode);
      });
    });
  }
  function need(ids, err, msg) {
    var bad = ids.filter(function (id) { return !$('#' + id).value.trim(); });
    $('#' + err).textContent = bad.length ? (msg || 'Add your name and mobile so the store can reach you.') : '';
    if (bad.length) $('#' + bad[0]).focus();
    return !bad.length;
  }
  function copy(text, msg) {
    var done = function () { toast(msg); };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done, done);
    else { var t = document.createElement('textarea'); t.value = text; t.style.position = 'fixed'; t.style.opacity = '0'; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); } catch (e) {} t.remove(); done(); }
  }
  function niceDate(v, opt) {
    if (!v) return 'Pick a date';
    return new Date(v + 'T00:00').toLocaleDateString('en-PH', opt || { weekday: 'short', day: 'numeric', month: 'short' });
  }
  document.addEventListener('click', function (e) { var b = e.target.closest('[data-t]'); if (b) toast(b.dataset.t); });

  /* a sample order, so the order and Ambagan pages also open straight from a link */
  function sampleOrder() {
    var lines = [
      { id: 'bucket', variant: '6-pc', unit: 499, qty: 1 }, { id: 'spag', variant: 'Solo', unit: 65, qty: 2 },
      { id: 'rice', variant: '', unit: 25, qty: 5 }, { id: 'drink', variant: '', unit: 35, qty: 5 }
    ];
    var sub = 929;
    return { id: 'JB-204193', lines: lines, sub: sub, fee: FEE, total: sub + FEE, mode: 'delivery', where: 'Makati City', store: 'Ayala Triangle',
      pay: 'GCash', name: 'Mika', at: Date.now() - 4000, label: 'Sulit set for 5', split: { n: 5, each: Math.ceil((sub + FEE) / 5), paid: [0, 2] } };
  }

  /* =========================================================
     Full menu: every category, the same card as home
     ========================================================= */
  if (page === 'menu') {
    var cats = J.CATS, secs = $('#msecs'), tabsEl = $('#mtabs'), q = $('#mq'), on = {};
    var THUMB = { favourites: 'cj', breakfast: 'bfcj', chickenjoy: 'bucket', burgersteak: 'bs', burgers: 'yum', spaghetti: 'spag', supermeals: 'smbs', family: 'famb', nuggets: 'nug6', sandwiches: 'tuna', sides: 'fries', desserts: 'pie', drinks: 'float', kids: 'kcj' };
    var FILTERS = {
      cheap: function (m) { return m.price < 100; },
      deal: function (m) { return !!m.was; },
      spicy: function (m) { return /spicy|crispy hot/i.test(m.name + ' ' + (m.vars || []).map(function (v) { return v[0]; }).join(' ')); },
      share: function (m) { return m.cat === 'family' || /bucket|family|pan|box|10-pc|trio/i.test(m.name + ' ' + (m.vars || []).map(function (v) { return v[0]; }).join(' ')); }
    };
    var SUGG = ['Chickenjoy', 'Spaghetti', 'Peach Mango Pie', 'Burger Steak', 'Sundae', 'Coffee'];
    var catName = {}; cats.forEach(function (c) { catName[c[0]] = c[1]; });
    var esc = function (t) { return t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); };
    var words = function () { return q.value.trim().toLowerCase().split(/\s+/).filter(Boolean); };
    var match = function (k, ws) {
      var m = M[k];
      for (var f in on) if (on[f] && !FILTERS[f](m)) return false;
      if (!ws.length) return true;
      var hay = (m.name + ' ' + (m.desc || '') + ' ' + catName[m.cat] + ' ' + (m.vars || []).map(function (v) { return v[0]; }).join(' ')).toLowerCase().replace('coffee', 'coffee').replace(/brew|latte|mocha|caramel|vanilla/, function (x) { return x + ' coffee'; });
      return ws.every(function (w) { return hay.indexOf(w) > -1; });
    };
    var busy = function () { return words().length > 0 || Object.keys(on).some(function (f) { return on[f]; }); };
    var drawMenu = function () {
      var ws = words(), active = busy(), shown = 0, html = '', tabs = '';
      cats.forEach(function (c) {
        if (c[0] === 'favourites' && active) return;
        var ids = (c[0] === 'favourites' ? J.FAVS : Object.keys(M).filter(function (k) { return M[k].cat === c[0]; })).filter(function (k) { return match(k, ws); });
        tabs += '<a class="mcat' + (ids.length ? '' : ' is-empty') + '" href="#' + c[0] + '" data-cat="' + c[0] + '"' + (ids.length ? '' : ' aria-disabled="true" tabindex="-1"') + '><img src="' + J.pic(M[THUMB[c[0]]]) + '" alt="" loading="lazy"><span class="mcat__n">' + c[1] + '</span><span class="mcat__c">' + ids.length + '</span></a>';
        if (!ids.length) return;
        shown += ids.length;
        html += '<section class="msec" id="' + c[0] + '" aria-labelledby="h-' + c[0] + '"><div class="msec__h"><h2 id="h-' + c[0] + '">' + c[1] + '</h2><span>' + ids.length + (ids.length === 1 ? ' dish' : ' dishes') + '</span></div><div class="grid">' + ids.map(J.card).join('') + '</div></section>';
      });
      secs.innerHTML = html; tabsEl.innerHTML = tabs;
      if (ws.length) {
        var re = new RegExp('(' + ws.map(esc).join('|') + ')', 'gi');
        $$('.card h3', secs).forEach(function (h) { h.innerHTML = h.textContent.replace(re, '<mark>$1</mark>'); });
      }
      var nf = Object.keys(on).filter(function (f) { return on[f]; }).length;
      var bits = [];
      if (on.cheap) bits.push('under ₱100'); if (on.spicy) bits.push('that come in spicy'); if (on.share) bits.push('for sharing'); if (on.deal) bits.push('on promo');
      $('#mstatus').innerHTML = active
        ? '<strong>' + shown + (shown === 1 ? ' dish' : ' dishes') + '</strong>' + (ws.length ? ' for “' + q.value.trim().replace(/</g, '&lt;') + '”' : '') + (bits.length ? ' ' + bits.join(', ') : '')
        : '<strong>80 dishes</strong> in 13 categories, favourites first';
      $('#mreset').hidden = !active;
      $('#mqx').hidden = !q.value; $('.msearch__k').hidden = !!q.value;
      $('#mfn').hidden = !nf; $('#mfn').textContent = nf;
      $('#mnone').hidden = shown > 0;
      spy();
    };
    var spy = function () {
      var cur = null, line = (innerWidth <= 900 ? $('#mside').getBoundingClientRect().bottom : 100) + 120, all = $$('.msec', secs);
      all.forEach(function (sec) { if (sec.getBoundingClientRect().top < line) cur = sec.id; });
      if (!cur && all.length) cur = all[0].id;
      if (all.length && innerHeight + scrollY >= document.documentElement.scrollHeight - 4) cur = all[all.length - 1].id;
      $$('.mcat', tabsEl).forEach(function (t) {
        var isOn = t.dataset.cat === cur;
        t.classList.toggle('is-on', isOn);
        if (isOn) { t.setAttribute('aria-current', 'true'); if (tabsEl.scrollWidth > tabsEl.clientWidth + 4) tabsEl.scrollTo({ left: t.offsetLeft - 16, behavior: 'smooth' }); }
        else t.removeAttribute('aria-current');
      });
    };
    var reset = function () { q.value = ''; on = {}; $$('.mf').forEach(function (b) { b.setAttribute('aria-pressed', 'false'); }); drawMenu(); scrollTo({ top: $('.mpage').offsetTop - 80 }); };
    var toTop = function () { var t = $('.mpage').offsetTop - 72; if (scrollY > t) scrollTo({ top: t }); };
    var barH = function () { var b = $('.bar'); if (b) document.documentElement.style.setProperty('--bar-h', b.offsetHeight + 'px'); };
    barH(); addEventListener('resize', barH);
    addEventListener('scroll', spy, { passive: true });
    q.addEventListener('input', function () { drawMenu(); toTop(); });
    q.addEventListener('keydown', function (e) { if (e.key === 'Escape') { q.value = ''; drawMenu(); } });
    $('#mqx').addEventListener('click', function () { q.value = ''; drawMenu(); q.focus(); });
    addEventListener('keydown', function (e) {
      if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); q.focus(); }
    });
    $$('.mf').forEach(function (b) {
      b.addEventListener('click', function () {
        on[b.dataset.f] = !on[b.dataset.f];
        b.setAttribute('aria-pressed', on[b.dataset.f] ? 'true' : 'false');
        drawMenu(); toTop();
      });
    });
    $('#mfbtn').addEventListener('click', function () {
      var open = $('#mside').classList.toggle('is-open');
      this.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    $('#mreset').addEventListener('click', reset);
    $('#mreset2').addEventListener('click', reset);
    $('#msugg').innerHTML = SUGG.map(function (w) { return '<button type="button" class="chip">' + w + '</button>'; }).join('');
    $('#msugg').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      on = {}; $$('.mf').forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
      q.value = b.textContent; drawMenu();
    });
    tabsEl.addEventListener('click', function (e) {
      var t = e.target.closest('.mcat'); if (!t) return;
      e.preventDefault();
      if (t.classList.contains('is-empty')) return;
      var sec = document.getElementById(t.dataset.cat); if (!sec) return;
      var off = innerWidth <= 900 ? $('#mside').offsetHeight + 72 : 96;
      scrollTo({ top: sec.getBoundingClientRect().top + scrollY - off, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      history.replaceState(null, '', '#' + t.dataset.cat);
    });
    secs.addEventListener('click', function (e) {
      var cardEl = e.target.closest('.card'); if (!cardEl) return;
      var m = M[cardEl.dataset.id], sb = e.target.closest('.seg button');
      if (sb) {
        $$('.seg button', cardEl).forEach(function (x) { x.classList.toggle('is-on', x === sb); });
        cardEl.dataset.v = sb.dataset.v;
        JB.setPrice(cardEl, m, m.vars[+sb.dataset.v][1]);
        return;
      }
      var add = e.target.closest('.add'); if (!add) return;
      var v = m.vars ? m.vars[+cardEl.dataset.v] : ['', 0], lines = J.bag.load(), key = cardEl.dataset.id + '|' + v[0];
      var line = lines.filter(function (l) { return l.key === key; })[0];
      if (line) line.qty++; else lines.push({ key: key, id: cardEl.dataset.id, variant: v[0], unit: m.price + v[1], qty: 1 });
      J.bag.save(lines);
      $('#bagCount').textContent = J.bag.count();
      add.classList.add('ok'); add.innerHTML = '<svg><use href="#i-check"/></svg>';
      setTimeout(function () { add.classList.remove('ok'); add.innerHTML = '<svg><use href="#i-plus"/></svg>'; }, 1100);
      toast(m.name + (v[0] && v[0] !== 'Solo' && v[0] !== 'Regular' ? ' (' + v[0] + ')' : '') + ' added. Bag: ' + J.bag.count());
    });
    drawMenu();
    var jump = location.hash && document.getElementById(location.hash.slice(1));
    if (jump) requestAnimationFrame(function () {
      var off = innerWidth <= 900 ? $('#mside').offsetHeight + 72 : 96;
      scrollTo({ top: jump.getBoundingClientRect().top + scrollY - off, behavior: 'instant' }); spy();
    });
  }

  /* =========================================================
     Checkout
     ========================================================= */
  if (page === 'checkout') {
    var lines = J.bag.load(), group = J.bag.group(), mode = 'delivery', split = group ? group.seats : 2;
    if (!lines.length) { $('#emptyBag').hidden = false; $('#coGrid').hidden = true; return; }
    storeChips($('#coStores'), 'store', 'Ayala Triangle');
    if (group) { $('#coSplit').checked = true; $('#coSplitBox').hidden = false; }
    var code = '', sc = { on: false, n: 1 };
    var diners = function () { return group ? group.seats : $('#coSplit').checked ? split : 1; };
    var co = function () {
      var sub = lines.reduce(function (s, l) { return s + l.unit * l.qty; }, 0), baseFee = mode === 'delivery' ? FEE : 0;
      if (code && !J.promoCheck(code, sub, mode).ok) { var lost = J.promoCheck(code, sub, mode).msg; code = ''; promoUI(lost, true); }
      var scType = ($('input[name=scType]:checked') || {}).value;
      var pu = J.priceUp({ sub: sub, fee: baseFee, mode: mode, code: code, sc: { on: sc.on, n: sc.n, diners: diners(), type: scType } });
      var fee = pu.fee, total = pu.total;
      $('#tkDisc').hidden = !pu.rows.length;
      $('#tkDisc').innerHTML = pu.rows.map(function (r) { return '<li><span>' + r.label + '</span><b>−' + peso(r.amt) + '</b></li>'; }).join('');
      var saved = J.lineSavings(lines) + pu.rows.reduce(function (s, r) { return s + r.amt; }, 0);
      $('#tkSave').hidden = !saved; $('#tkSave').textContent = 'You save ' + peso(saved) + ' on this order';
      var dn = diners(); sc.n = Math.min(sc.n, dn);
      $('#scN').textContent = sc.n; $('#scL').textContent = (sc.n === 1 ? 'cardholder' : 'cardholders') + ' of ' + dn + ' eating';
      $('#scCount').hidden = dn < 2; $('#scMinus').disabled = sc.n <= 1; $('#scPlus').disabled = sc.n >= dn;
      var count = lines.reduce(function (s, l) { return s + l.qty; }, 0), on = $('#coSplit').checked, each = Math.ceil(total / split);
      var store = ($('input[name=store]:checked') || {}).value || 'Ayala Triangle';
      $('#tkK').textContent = group ? 'Group meal · ' + group.set + ' set' : 'Your order';
      $('#tkH').textContent = count + (count === 1 ? ' item' : ' items');
      $('#tkM').textContent = mode === 'delivery' ? 'Delivery · about 28 min' : 'Pickup at Jollibee ' + store + ' · about 12 min';
      $('#tkL').innerHTML = ticketLines(lines);
      $('#coAdd').innerHTML = J.addOnsHTML(lines);
      $('#tkSub').textContent = peso(sub);
      $('#tkFeeRow').hidden = !baseFee; $('#tkFee').textContent = peso(baseFee);
      $('#tkT').textContent = peso(total);
      $('#tkA').hidden = !on;
      $('#tkE').textContent = peso(each) + ' each';
      $('#tkP').innerHTML = people(split, [0], ($('#coName').value.trim().split(' ')[0]));
      $('#spN').textContent = split;
      $('#spMinus').disabled = split <= 2; $('#spPlus').disabled = split >= 30;
      $('#whenNow').textContent = 'As soon as possible · about ' + (mode === 'delivery' ? 28 : 12) + ' min';
      $('#cashL').textContent = mode === 'delivery' ? 'Cash' : 'At the counter';
      $('#cashE').textContent = mode === 'delivery' ? 'Pay the rider' : 'Pay when you pick up';
      $('#coGoT').textContent = 'Place order · ' + peso(total);
      return { sub: sub, fee: fee, total: total, each: each, store: store, on: on, disc: pu.rows };
    };
    $('#coAdd').addEventListener('click', function (e) {
      var b = e.target.closest('[data-add]'); if (!b) return;
      J.addOn(lines, b.dataset.add); J.bag.save(lines); co();
      var c = $('#bagCount'); if (c) c.textContent = J.bag.count();
      toast(M[b.dataset.add].name + ' added');
    });
    var promoUI = function (msg, bad) {
      $('#promoEntry').hidden = !!code; $('#promoOn').hidden = !code;
      if (code) { $('#promoCode').textContent = code; $('#promoLabel').textContent = J.PROMOS[code].label; }
      $('#coCodeMsg').textContent = msg || 'Sample codes for this concept: JOLLY50, BIDA10, FREEDEL';
      $('#coCodeMsg').classList.toggle('is-bad', !!bad);
      $('#coCode').setAttribute('aria-invalid', bad ? 'true' : 'false');
    };
    var applyCode = function () {
      var v = $('#coCode').value.trim().toUpperCase(); if (!v) { promoUI('Type a code first.', true); return; }
      if (sc.on) { promoUI("A promo code can't be used with the Senior or PWD discount.", true); return; }
      var sub = lines.reduce(function (s, l) { return s + l.unit * l.qty; }, 0);
      var r = J.promoCheck(v, sub, mode);
      if (r.ok) { code = v; promoUI(r.msg); co(); toast(v + ' applied'); } else promoUI(r.msg, true);
    };
    $('#coApply').addEventListener('click', applyCode);
    $('#coCode').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); applyCode(); } });
    $('#coRemove').addEventListener('click', function () { code = ''; $('#coCode').value = ''; promoUI(); co(); $('#coCode').focus(); });
    $('#coSc').addEventListener('change', function () {
      sc.on = this.checked; $('#coScBox').hidden = !sc.on;
      if (sc.on && code) { code = ''; $('#coCode').value = ''; promoUI("Promo code removed. It can't be used with the Senior or PWD discount."); }
      $('#coCode').disabled = sc.on; $('#coApply').disabled = sc.on;
      co();
    });
    $('#scMinus').addEventListener('click', function () { sc.n = Math.max(1, sc.n - 1); co(); });
    $('#scPlus').addEventListener('click', function () { sc.n = sc.n + 1; co(); });
    modeSwitch($('#coForm'), function (m) { mode = m; $('#modeDel').hidden = m !== 'delivery'; $('#modePick').hidden = m === 'delivery'; co(); });
    $('#coSplit').addEventListener('change', function () { $('#coSplitBox').hidden = !this.checked; co(); });
    $('#spMinus').addEventListener('click', function () { split = Math.max(2, split - 1); co(); });
    $('#spPlus').addEventListener('click', function () { split = Math.min(30, split + 1); co(); });
    $('#coForm').addEventListener('change', co);
    $('#coForm').addEventListener('input', co);
    $('#coForm').addEventListener('submit', function (e) {
      e.preventDefault();
      if (sc.on && !need(['coScId', 'coScName'], 'coErr', 'Add the ID number and the name on the ID for the Senior or PWD discount.')) return;
      if (!need(['coName', 'coTel'], 'coErr')) return;
      var r = co();
      J.order.save({
        id: J.ref('JB'), lines: lines, sub: r.sub, fee: r.fee, disc: r.disc, total: r.total, mode: mode,
        where: mode === 'delivery' ? $('#coAddr').value : r.store, store: mode === 'delivery' ? 'Ayala Triangle' : r.store,
        pay: $('input[name=pay]:checked').value, name: $('#coName').value.trim().split(' ')[0], at: Date.now(),
        label: group ? group.set + ' set for ' + group.seats : lines.length + ' items',
        split: r.on ? { n: split, each: r.each, paid: [0] } : null
      });
      J.bag.clear();
      JB.go('order.html');
    });
    co();
  }

  /* =========================================================
     Order: confirmation and tracking
     ========================================================= */
  if (page === 'order') {
    var o = J.order.load() || sampleOrder();
    var count = o.lines.reduce(function (s, l) { return s + l.qty; }, 0);
    $('#oName').textContent = o.name;
    $('#oRef').textContent = 'Order #' + o.id;
    $('#oMode').textContent = o.mode === 'delivery' ? 'Delivery to ' + o.where : 'Pickup at Jollibee ' + o.where;
    $('#oK').textContent = 'Order #' + o.id;
    $('#oH').textContent = count + (count === 1 ? ' item' : ' items') + ' · ' + o.label;
    $('#oM').textContent = o.pay === 'Cash' ? (o.mode === 'delivery' ? 'Cash to the rider' : 'Pay at the counter') : 'Paid with ' + o.pay;
    $('#oStamp').textContent = o.pay === 'Cash' ? 'Confirmed' : 'Paid';
    $('#oL').innerHTML = ticketLines(o.lines);
    $('#oSub').textContent = peso(o.sub);
    $('#oFeeRow').hidden = !o.fee && !(o.disc || []).some(function (r) { return /delivery/.test(r.label); }); $('#oFee').textContent = peso(o.fee || FEE);
    var od = $('#oDisc'); if (od) { od.hidden = !(o.disc && o.disc.length); od.innerHTML = (o.disc || []).map(function (r) { return '<li><span>' + r.label + '</span><b>−' + peso(r.amt) + '</b></li>'; }).join(''); }
    $('#oT').textContent = peso(o.total);
    $('#oFrom').textContent = 'Jollibee ' + o.store;
    $('#oTo').textContent = o.mode === 'delivery' ? 'You' : 'Pickup counter';
    if (o.mode !== 'delivery') { $('#oRider').hidden = true; $('#oMap').hidden = true; }
    var stepsAt = [0, 8, 20, 50], full = o.mode === 'delivery' ? 28 : 12;
    var tick = function () {
      var t = (Date.now() - o.at) / 1000, step = 0;
      stepsAt.forEach(function (s, i) { if (t >= s) step = i; });
      if (o.mode !== 'delivery' && step === 2) step = 3;
      $$('#oTrack li').forEach(function (li, i) { li.className = i < step ? 'is-done' : i === step ? (step === 3 ? 'is-done' : 'is-now') : ''; });
      if (o.mode !== 'delivery') $$('#oTrack li')[2].hidden = true;
      var left = Math.max(0, Math.round(full * (1 - Math.min(t, 50) / 50)));
      $('#oEta').textContent = step === 3 ? '0' : left;
      $('#oEtaL').textContent = step === 3 ? (o.mode === 'delivery' ? 'At your door. Kain na' : 'Ready at the counter') : (o.mode === 'delivery' ? 'min to your door' : 'min until it is ready');
    };
    tick(); setInterval(tick, 1000);

    if (o.split) {
      $('#oSplit').hidden = false;
      var paintSplit = function () {
        var s = o.split, got = s.paid.length;
        $('#oPaidN').textContent = got + ' of ' + s.n;
        $('#oPaidV').textContent = peso(Math.min(got * s.each, o.total)) + ' of ' + peso(o.total);
        $('#oPaidBar').style.width = Math.round(got / s.n * 100) + '%';
        var h = '';
        for (var i = 0; i < s.n; i++) {
          var nm = i === 0 ? o.name + ' (you)' : friends(o.name)[i - 1], p = s.paid.indexOf(i) > -1;
          h += '<li class="' + (p ? 'is-paid' : '') + '"><i>' + nm[0] + '</i><b>' + nm + '</b><span>' + (i === 0 ? 'Paid the order' : p ? 'Paid ' + peso(s.each) : 'Waiting') + '</span></li>';
          if (i === 7 && s.n > 9) { h += '<li><i>+</i><b>' + (s.n - 8) + ' more</b><span></span></li>'; break; }
        }
        $('#oPeople').innerHTML = h;
      };
      paintSplit();
      $('#oCopy').addEventListener('click', function () {
        var link = new URL('ambag.html', location.href).href;
        copy('Jollibee order is on the way. ' + peso(o.split.each) + ' each, pay me back here: ' + link, 'Link copied. Paste it in the group chat');
      });
      addEventListener('storage', function () { var n = J.order.load(); if (n && n.split) { o.split = n.split; paintSplit(); } });
    }
  }

  /* =========================================================
     Ambagan: what a friend opens from the group chat
     ========================================================= */
  if (page === 'ambag') {
    var a = J.order.load();
    if (!a || !a.split) { a = sampleOrder(); }
    var me = null;
    var paintA = function () {
      var s = a.split;
      $('#aPayer').textContent = a.name;
      $('#tkK').textContent = 'Order #' + a.id;
      $('#tkH').textContent = a.label;
      $('#tkM').textContent = a.mode === 'delivery' ? 'Delivery to ' + a.where : 'Pickup at Jollibee ' + a.where;
      $('#tkL').innerHTML = ticketLines(a.lines) + (a.fee ? '<li><span>Delivery</span><b>' + peso(a.fee) + '</b></li>' : '');
      $('#tkT').textContent = peso(a.total);
      $('#tkPaid').textContent = s.paid.length + ' of ' + s.n + ' paid';
      $('#tkE').textContent = peso(s.each) + ' each';
      $('#tkP').innerHTML = people(s.n, s.paid, a.name, true);
      $('#aGoT').textContent = 'Pay my share · ' + peso(s.each);
    };
    var h = '';
    for (var i = 1; i < Math.min(a.split.n, 10); i++) {
      var nm = friends(a.name)[i - 1], paid = a.split.paid.indexOf(i) > -1;
      h += '<label><input type="radio" name="who" value="' + i + '"' + (paid ? ' disabled' : '') + '><span><i>' + nm[0] + '</i>' + nm + (paid ? ' · paid' : '') + '</span></label>';
    }
    $('#aWho').innerHTML = h;
    var first = $('#aWho input:not(:disabled)'); if (first) { first.checked = true; }
    $('#aForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var w = $('input[name=who]:checked');
      if (!w) { toast('Pick your name first'); return; }
      me = +w.value;
      a.split.paid.push(me);
      if (J.order.load()) J.order.save(a);
      paintA();
      $('#aForm').hidden = true; $('#aDone').hidden = false;
      $('#aDoneH').textContent = 'Paid. Salamat, ' + friends(a.name)[me - 1] + '.';
      $('#aDoneP').textContent = a.name + ' gets your ' + peso(a.split.each) + ' by ' + $('input[name=apay]:checked').value + '. ' + a.split.paid.length + ' of ' + a.split.n + ' have paid.';
      $('#aLede').textContent = 'Your share is in. Follow the order below.';
      scrollTo({ top: 0, behavior: 'smooth' });
    });
    paintA();
  }

  /* =========================================================
     Big Order booking
     ========================================================= */
  if (page === 'bigorder') {
    var BO = ['bucket', 'pan', 'palabok', 'yum', 'pie', 'fries', 'rice', 'drink'];
    var qty = { bucket: 10, pan: 12, palabok: 0, yum: 0, pie: 60, fries: 0, rice: 0, drink: 0 };
    var guests = 60, bmode = 'delivery';
    storeChips($('#boStores'), 'bostore', 'SM Megamall');
    $('#boItems').innerHTML = BO.map(function (id) {
      var m = M[id];
      return '<li class="item" data-id="' + id + '">' + (m.pic || m.img ? '<img src="' + J.pic(m) + '" alt="">' : '<span class="line__ph"></span>') +
        '<div><h4>' + m.name + '</h4><small>' + peso(m.price) + ' each' + (m.desc ? ' · ' + m.desc : '') + '</small></div>' +
        '<div class="qty"><button type="button" data-d="-1" aria-label="Less ' + m.name + '"><svg><use href="#i-minus"/></svg></button><span></span><button type="button" data-d="1" aria-label="More ' + m.name + '"><svg><use href="#i-plus"/></svg></button></div></li>';
    }).join('');
    var bo = function () {
      var lines = BO.filter(function (id) { return qty[id] > 0; }).map(function (id) { return { id: id, qty: qty[id], unit: M[id].price, variant: '' }; });
      var total = lines.reduce(function (s, l) { return s + l.unit * l.qty; }, 0);
      var store = ($('input[name=bostore]:checked') || {}).value || 'SM Megamall';
      $$('#boItems .item').forEach(function (li) { $('span', $('.qty', li)).textContent = qty[li.dataset.id]; });
      $('#gN').textContent = guests;
      $('#gMinus').disabled = guests <= 20; $('#gPlus').disabled = guests >= 300;
      $('#boFill').textContent = 'Fill for ' + guests + ' guests';
      $('#bkH').textContent = $('#boName').value.trim() || 'Big Order';
      $('#bkM').textContent = niceDate($('#boDate').value) + ' · ' + $('#boTime').value + ' · ' + guests + ' guests';
      $('#bkL').innerHTML = lines.length ? ticketLines(lines) : '<li><span>Add food from step 2</span><b></b></li>';
      $('#bkT').textContent = peso(total);
      $('#bkF').textContent = peso(Math.ceil(total / guests)) + ' a guest · ' + (bmode === 'delivery' ? 'Prepared at ' : 'Pickup at ') + store;
      $('#boAddrF').hidden = bmode !== 'delivery';
      return { total: total, store: store };
    };
    $('#boItems').addEventListener('click', function (e) {
      var b = e.target.closest('[data-d]'); if (!b) return;
      var id = b.closest('.item').dataset.id; qty[id] = Math.max(0, qty[id] + +b.dataset.d * (id === 'rice' || id === 'drink' || id === 'pie' ? 10 : 1)); bo();
    });
    $('#gMinus').addEventListener('click', function () { guests = Math.max(20, guests - 10); bo(); });
    $('#gPlus').addEventListener('click', function () { guests = Math.min(300, guests + 10); bo(); });
    $('#boFill').addEventListener('click', function () {
      var g = guests, c = Math.ceil;
      qty = { bucket: c(g / 6), pan: c(g / 5), palabok: 0, yum: 0, pie: g, fries: 0, rice: g, drink: g };
      bo(); toast('Filled for ' + g + ' guests. Change anything you like');
    });
    $$('#boOcc input').forEach(function (r) { r.addEventListener('change', function () { $('#boName').value = r.value; bo(); }); });
    modeSwitch($('#boForm'), function (m) { bmode = m; bo(); });
    $('#boForm').addEventListener('input', bo);
    $('#boForm').addEventListener('change', bo);
    $('#boDate').min = new Date().toISOString().slice(0, 10);
    $('#boForm').addEventListener('submit', function (e) {
      e.preventDefault();
      if (!need(['boWho', 'boTel'], 'boErr')) return;
      var r = bo(), id = J.ref('BO');
      $('#bkS').textContent = 'booked';
      $('#bdRef').textContent = id;
      $('#bdP').textContent = r.store + ' has your order for ' + niceDate($('#boDate').value, { weekday: 'short', day: 'numeric', month: 'short' }) + ', ' + $('#boTime').value + '. ' +
        ($('input[name=bopay]:checked').value === 'now' ? 'Paid in full.' : 'You pay on the day.');
      $('#bdStore').textContent = 'From Jollibee ' + r.store;
      var t = $('#boGrid .ticket'); t.insertAdjacentHTML('afterbegin', '<span class="stamp">Booked</span>');
      $('#bdSide').appendChild(t);
      $('#boGrid').hidden = true; $('#boDone').hidden = false;
      scrollTo({ top: 0, behavior: 'smooth' });
    });
    bo();
  }

  /* =========================================================
     Kids party booking (prefilled from the home planner)
     ========================================================= */
  /* phone: on the party and e-gift forms the steps come first and the summary last; a bar at the bottom
     keeps the running total and the send button in reach until the summary itself is on screen */
  (function () {
    var cfg = { party: ['#paGrid', '#pTotal', '#paDone', 'Estimate', 'Review and send'], egift: ['#egGrid', '#egTotal', '#egDone', 'You pay', 'Review and pay'], franchise: ['#frGrid', null, '#frDone', '', 'Review and send'] }[page];
    if (!cfg) return;
    var grid = $(cfg[0]), side = grid && grid.querySelector('.pside'), tot = cfg[1] && $(cfg[1]); if (!side) return;
    var bar = document.createElement('div'); bar.className = 'pbar';
    if (!tot) bar.classList.add('pbar--solo');
    bar.innerHTML = (tot ? '<p class="pbar__t" style="margin:0">' + cfg[3] + '<b></b></p>' : '') + '<button type="button" class="btn btn--red">' + cfg[4] + '<svg><use href="#i-arrow"/></svg></button>';
    document.body.appendChild(bar);
    if (tot) { var out = bar.querySelector('b'), sync = function () { out.textContent = tot.textContent; };
      sync(); new MutationObserver(sync).observe(tot, { childList: true, characterData: true, subtree: true }); }
    bar.querySelector('button').addEventListener('click', function () { side.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }); });
    var hide = function () { var done = $(cfg[2]); bar.classList.toggle('is-hid', grid.hidden || side.getBoundingClientRect().top < innerHeight * .8 || !!(done && !done.hidden)); };
    addEventListener('scroll', hide, { passive: true }); addEventListener('resize', hide); hide();
  })();

  if (page === 'party') {
    var q = new URLSearchParams(location.search);
    if (q.get('kid')) $('#fKid').value = q.get('kid');
    if (q.get('age')) $('#fAge').value = q.get('age');
    if (q.get('kids')) $('#fKids').value = q.get('kids');
    if (q.get('pkg')) { var pk = $('input[name=pkg][value="' + q.get('pkg') + '"]'); if (pk) pk.checked = true; }
    var d = new Date(); d.setDate(d.getDate() + ((6 - d.getDay() + 7) % 7 || 7) + 21);
    $('#fDate').value = q.get('date') || d.toISOString().slice(0, 10);
    $('#fDate').min = new Date().toISOString().slice(0, 10);
    storeChips($('#paStores'), 'pastore', 'SM Megamall', function (s) { return s.tags.indexOf('Party room') > -1; });
    var pa = function () {
      var kids = +$('#fKids').value, pkgEl = $('input[name=pkg]:checked'), rate = +pkgEl.value;
      var pkgName = pkgEl.closest('.pkg').querySelector('strong').textContent, home = rate === 390;
      var store = ($('input[name=pastore]:checked') || {}).value || 'SM Megamall';
      $('#fKidsOut').textContent = kids;
      $('#fKids').style.setProperty('--p', ((kids - 10) / 50 * 100) + '%');
      $('#paStoreF').hidden = home; $('#paAddrF').hidden = !home;
      var rows = [[pkgName + ' · ' + kids + ' kids × ' + peso(rate), kids * rate]];
      $$('#paAdd input:checked').forEach(function (c) { var v = +c.value * (c.dataset.each ? kids : 1); rows.push([c.dataset.n + (c.dataset.each ? ' · ' + kids + ' × ' + peso(+c.value) : ''), v]); });
      var total = rows.reduce(function (s, r) { return s + r[1]; }, 0);
      $('#paL').innerHTML = rows.map(function (r) { return '<li><span>' + r[0] + '</span><b>' + peso(r[1]) + '</b></li>'; }).join('');
      $('#pTotal').textContent = peso(total);
      $('#pKid').textContent = $('#fKid').value.trim() || 'Your child';
      $('#pAge').textContent = $('#fAge').value || '?';
      $('#pDate').textContent = niceDate($('#fDate').value, { weekday: 'short', day: 'numeric', month: 'long' }) + ' · ' + $('#fTime').value;
      var where = home ? ($('#paAddr').value.trim() || 'At home') : 'Jollibee ' + store;
      $('#pWhere').textContent = where;
      return { total: total, store: store, home: home, where: where };
    };
    $('#paForm').addEventListener('input', pa);
    $('#paForm').addEventListener('change', pa);
    $('#paForm').addEventListener('submit', function (e) {
      e.preventDefault();
      if (!need(['paWho', 'paTel'], 'paErr')) return;
      var r = pa();
      $('#pdRef').textContent = J.ref('JP');
      $('#pdP').textContent = (r.home ? 'The party team' : 'The party host at ' + r.store) + ' calls ' + $('#paWho').value.trim().split(' ')[0] + ' to confirm ' + $('#pKid').textContent + '’s party. Estimate ' + peso(r.total) + '.';
      $('#pdSide').appendChild($('#paGrid .partymini'));
      $('#paGrid').hidden = true; $('#paDone').hidden = false;
      $('#pdCopy').addEventListener('click', function () {
        copy('You are invited to ' + $('#pKid').textContent + '’s Jollibee party. ' + $('#pKid').textContent + ' turns ' + $('#pAge').textContent + '. ' + $('#pDate').textContent + ', ' + r.where + '.', 'Invite copied. Paste it in the parents’ chat');
      });
      scrollTo({ top: 0, behavior: 'smooth' });
    });
    pa();
  }

  /* =========================================================
     E-gift (prefilled from the Send joy card on home)
     ========================================================= */
  if (page === 'egift') {
    var gq = new URLSearchParams(location.search), via = 'text', when = 'now';
    if (gq.get('amt')) { var ga = $('input[name=amt][value="' + gq.get('amt') + '"]'); if (ga) ga.checked = true; }
    if (gq.get('to')) $('#egTo').value = gq.get('to');
    var gd = new Date(); gd.setDate(gd.getDate() + 7);
    $('#egDate').value = gd.toISOString().slice(0, 10);
    $('#egDate').min = new Date().toISOString().slice(0, 10);
    var HINT = [[2000, 'Feeds a whole table: a Family Pan or two buckets with sides and drinks.'], [1000, 'Feeds a small family: a Chickenjoy bucket, spaghetti and drinks.'], [500, 'Feeds about two: a pair of Chickenjoy meals with spaghetti and drinks.'], [300, 'A good treat for one: a Chickenjoy meal, a sundae and a pie.'], [0, 'A snack: a Yumburger and fries, or a pie and a float.']];
    var amount = function () {
      var r = $('input[name=amt]:checked').value;
      $('#egOtherF').hidden = r !== 'other';
      if (r !== 'other') return +r;
      var v = +$('#egOther').value;
      return v >= 100 && v <= 5000 ? Math.round(v) : 0;
    };
    var eg = function () {
      var a = amount(), to = $('#egTo').value.trim() || 'someone special', from = $('#egFrom').value.trim(), msg = $('#egMsg').value.trim();
      var design = $('input[name=design]:checked').value;
      $('#egCard').dataset.design = design;
      var v = $('#egV'), nv = a ? peso(a) : '₱—';
      if (v.textContent !== nv) { v.textContent = nv; v.classList.remove('tick'); void v.offsetWidth; v.classList.add('tick'); }
      $('#egCTo').textContent = to;
      $('#egCFrom').textContent = from ? ' · from ' + from : '';
      $('#egCMsg').textContent = msg ? '“' + msg + '”' : ''; $('#egCMsg').hidden = !msg;
      $('#egMsgN').textContent = $('#egMsg').value.length + ' / 120';
      $('#egHint').textContent = a ? HINT.filter(function (h) { return a >= h[0]; })[0][1] : 'Type an amount from ₱100 to ₱5,000.';
      var sendOn = when === 'now' ? 'Sent right away' : 'Sent ' + niceDate($('#egDate').value) + ', ' + $('#egTime').value;
      $('#egL').innerHTML = '<li><span>Joy e-Gift for ' + to + '</span><b>' + (a ? peso(a) : '—') + '</b></li>' +
        '<li><span>' + sendOn + ' by ' + (via === 'text' ? 'text' : 'email') + '</span><b>Free</b></li>';
      $('#egTotal').textContent = a ? peso(a) : '—';
      $('#egGo').firstChild.textContent = a ? 'Pay ' + peso(a) + (when === 'now' ? ' and send' : ' and schedule') : 'Pay and send';
      return { a: a, to: to, from: from, msg: msg, sendOn: sendOn };
    };
    modeSwitch($('#egTelF').previousElementSibling, function (m) { via = m; $('#egTelF').hidden = m !== 'text'; $('#egMailF').hidden = m !== 'email'; eg(); });
    modeSwitch($('#egWhen'), function (m) { when = m; $('#egLaterF').hidden = m !== 'later'; eg(); });
    $('#egNotes').addEventListener('click', function (e) { var c = e.target.closest('.chip'); if (!c) return; $('#egMsg').value = c.textContent; eg(); });
    $('#egForm').addEventListener('input', eg);
    $('#egForm').addEventListener('change', eg);
    $('#egForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var r = eg(), err = $('#egErr');
      if (!r.a) { err.textContent = 'Pick an amount, or type one from ₱100 to ₱5,000.'; $('#egOther').focus(); return; }
      if (!need(['egTo', 'egFrom', via === 'text' ? 'egTel' : 'egMail'], 'egErr', 'Add their name, your name and their ' + (via === 'text' ? 'mobile' : 'email') + '.')) return;
      if (via === 'email' && !/^\S+@\S+\.\S+$/.test($('#egMail').value.trim())) { err.textContent = 'That email looks incomplete.'; $('#egMail').focus(); return; }
      var gref = J.ref('JG'), code = 'JOY-' + gref.slice(3, 6) + '-' + gref.slice(6);
      $('#edH').firstChild.textContent = when === 'now' ? 'Gift sent. ' : 'Gift scheduled. ';
      $('#edRef').textContent = gref;
      $('#edP').textContent = r.to + (when === 'now' ? ' gets ' : ' will get ') + 'a ' + peso(r.a) + ' Joy e-Gift by ' + (via === 'text' ? 'text' : 'email') + (when === 'now' ? ' in a minute.' : ', ' + r.sendOn.replace('Sent ', '') + '.') + ' Paid by ' + $('input[name=pay]:checked').value + '.';
      $('#edR1').textContent = via === 'text' ? 'A text with the gift' : 'An email with the gift';
      $('#edR1s').textContent = 'Code ' + code + ' and a link to the card';
      $('#edSide').appendChild($('#egStage'));
      $('#egGrid').hidden = true; $('#egDone').hidden = false;
      $('#edCopy').addEventListener('click', function () {
        copy('Hi ' + r.to + ', I sent you a ' + peso(r.a) + ' Jollibee e-Gift' + (r.msg ? ': ' + r.msg : '.') + ' Use code ' + code + ' at the counter or for delivery. ' + r.from, 'Message copied. Paste it in your chat');
      });
      scrollTo({ top: 0, behavior: 'smooth' });
    });
    eg();
  }

  /* =========================================================
     Find a store: the home finder, full size, with a store card
     ========================================================= */
  /* Locations, desktop: list on the left, the picked store's card on the right */
  if (page === 'stores') (function () {
    var REG = { 'Makati City': 'Luzon', 'Mandaluyong': 'Luzon', 'Quezon City': 'Luzon', 'Pasig City': 'Luzon', 'Cebu City': 'Visayas', 'Tawi-Tawi': 'Mindanao' };
    var MORE = [
      { name: 'Robinsons Galleria', area: 'Quezon City', km: 7.4, open: [10, 21], drive: false, tags: ['Party room', 'Delivery'] },
      { name: 'BGC High Street', area: 'Taguig City', km: 5.3, open: [7, 23], drive: false, tags: ['Delivery'], reg: 'Luzon' },
      { name: 'Alabang Zapote', area: 'Las Piñas', km: 18.6, open: [0, 24], drive: true, tags: ['Drive-thru', '24 hours', 'Delivery'], reg: 'Luzon' },
      { name: 'Session Road', area: 'Baguio City', km: 246, open: [6, 22], drive: false, tags: ['Party room'], reg: 'Luzon' },
      { name: 'Legazpi Port', area: 'Legazpi City', km: 334, open: [6, 22], drive: false, tags: ['Delivery'], reg: 'Luzon' },
      { name: 'SM City Iloilo', area: 'Iloilo City', km: 461, open: [10, 21], drive: false, tags: ['Party room'], reg: 'Visayas' },
      { name: 'Real Street', area: 'Tacloban City', km: 579, open: [0, 24], drive: true, tags: ['Drive-thru', '24 hours'], reg: 'Visayas' },
      { name: 'Abreeza', area: 'Davao City', km: 958, open: [10, 21], drive: false, tags: ['Party room', 'Delivery'], reg: 'Mindanao' },
      { name: 'Limketkai', area: 'Cagayan de Oro', km: 785, open: [0, 24], drive: true, tags: ['Drive-thru', '24 hours', 'Delivery'], reg: 'Mindanao' },
      { name: 'Batanes Basco', area: 'Batanes', km: 668, open: [7, 20], drive: false, tags: [], reg: 'Luzon' }
    ];
    var ALL = J.STORES.map(function (s) { return Object.assign({ reg: REG[s.area] || 'Luzon' }, s); }).concat(MORE.map(function (s) { return Object.assign({ reg: 'Luzon' }, s); }))
      .sort(function (a, b) { return a.km - b.km; });
    var shr = new Date().getHours(), reg = 'all', fl = {}, pick = ALL[0].name;
    var sOpen = function (s) { return shr >= s.open[0] && shr < s.open[1]; };
    var is24 = function (s) { return s.open[1] - s.open[0] === 24; };
    var h12 = function (h) { return h === 0 || h === 24 ? '12 mn' : h === 12 ? '12 nn' : h > 12 ? h - 12 + ' pm' : h + ' am'; };
    var kmT = function (s) { return s.km < 10 ? s.km.toFixed(1) : Math.round(s.km).toLocaleString('en-PH'); };
    var hours = function (s) { return is24(s) ? 'Open 24 hours' : sOpen(s) ? 'Open until ' + h12(s.open[1]) : 'Opens ' + h12(s.open[0]); };
    var has = function (s, t) { return s.tags.indexOf(t) > -1; };
    var TEST = { open: sOpen, drive: function (s) { return s.drive; }, '24h': is24, party: function (s) { return has(s, 'Party room'); }, del: function (s) { return has(s, 'Delivery') || s.km < 3; } };
    /* a drawn street map of the area, different for every store (an illustration, not a real map) */
    var mapArt = function (s) {
      var h = 0; for (var i = 0; i < s.name.length; i++) h = (h * 31 + s.name.charCodeAt(i)) >>> 0;
      var rnd = function () { h = (h * 1664525 + 1013904223) >>> 0; return h / 4294967296; };
      var W = 520, H = 210, g = '', x, y;
      var ox = -20 + rnd() * 30, oy = -10 + rnd() * 20, cw = 86 + rnd() * 14, ch = 62 + rnd() * 10;
      for (y = oy; y < H; y += ch) for (x = ox; x < W; x += cw) {
        var r = rnd();
        g += '<rect x="' + (x + 8).toFixed(1) + '" y="' + (y + 8).toFixed(1) + '" width="' + (cw - 16).toFixed(1) + '" height="' + (ch - 16).toFixed(1) + '" rx="8" fill="' + (r < .12 ? '#DCEBC6' : r < .2 ? '#F7DCAA' : '#FBE7C2') + '"/>';
      }
      var ay = 40 + rnd() * 120, by = 40 + rnd() * 120;
      var px = 300 + rnd() * 120, py = 70 + rnd() * 60, near = s.km < 30;
      var route = near ? '<path class="scm__route" d="M70 186 C ' + (110 + rnd() * 60).toFixed(0) + ' ' + (120 + rnd() * 40).toFixed(0) + ', ' + (px - 120).toFixed(0) + ' ' + (py + 70).toFixed(0) + ', ' + px.toFixed(0) + ' ' + (py + 6).toFixed(0) + '"/><circle class="scm__you" cx="70" cy="186" r="7"/>' : '';
      return '<svg class="scm" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="' + W + '" height="' + H + '" fill="#FFF3DA"/>' + g +
        '<path d="M-10 ' + ay.toFixed(0) + ' L ' + (W + 10) + ' ' + by.toFixed(0) + '" stroke="#fff" stroke-width="16" fill="none"/>' +
        '<path d="M' + (px - 40).toFixed(0) + ' -10 L ' + (px + 30).toFixed(0) + ' ' + (H + 10) + '" stroke="#fff" stroke-width="11" fill="none"/>' + route +
        '<g transform="translate(' + px.toFixed(0) + ' ' + py.toFixed(0) + ')"><circle class="scm__pulse" r="14"/><path d="M0 8 C -12 -4 -14 -10 -14 -16 A14 14 0 0 1 14 -16 C 14 -10 12 -4 0 8Z" fill="#DA001C"/><circle cx="0" cy="-16" r="5.5" fill="#fff"/></g></svg>';
    };
    var pct = function (hr) { return (hr / 24 * 100).toFixed(2) + '%'; };
    var card = function (s) {
      var addr = s.name + ', ' + s.area, open = sOpen(s) || is24(s), now = new Date(), nowH = now.getHours() + now.getMinutes() / 60;
      var svc = [['Dine-in', true, 'dine'], ['Takeout', true, 'bag'], ['Delivery', TEST.del(s), 'ride'], ['Drive-thru', s.drive, 'car'], ['Party room', has(s, 'Party room'), 'cake'], ['24 hours', is24(s), 'clock']];
      var state = is24(s) ? ['Open 24 hours', 'every day'] : sOpen(s) ? ['Open now', 'until ' + h12(s.open[1])] : ['Closed now', 'opens ' + h12(s.open[0])];
      $('#stCard').innerHTML =
        '<div class="sc__map">' + mapArt(s) + '<span class="sc__km"><b>' + kmT(s) + '</b> km away</span><span class="sc__reg">' + s.reg + '</span></div>' +
        '<div class="sc__body">' +
          '<div><h2 class="sc__name">Jollibee ' + s.name + '</h2><p class="sc__addr"><svg><use href="#i-pin"/></svg>' + addr + '</p></div>' +
          '<div class="sc__now' + (open ? ' is-open' : '') + '"><span class="sc__dot" aria-hidden="true"></span><b>' + state[0] + '</b><span>' + state[1] + '</span></div>' +
          '<div class="sday" role="img" aria-label="Open ' + (is24(s) ? 'all day' : h12(s.open[0]) + ' to ' + h12(s.open[1])) + '"><div class="sday__track"><span class="sday__open" style="left:' + pct(s.open[0]) + ';width:' + pct(s.open[1] - s.open[0]) + '"></span><i class="sday__now' + (nowH < 2.5 ? ' at-s' : nowH > 21.5 ? ' at-e' : '') + '" style="left:' + pct(nowH) + '"><em>Now</em></i></div>' +
            '<div class="sday__ticks"><span>12 am</span><span>6 am</span><span>12 nn</span><span>6 pm</span><span>12 mn</span></div></div>' +
          '<ul class="sc__svc">' + svc.map(function (x) { return '<li class="' + (x[1] ? 'on' : 'off') + '"><svg><use href="#i-' + x[2] + '"/></svg><span>' + x[0] + '</span>' + (x[1] ? '' : '<small>Not here</small>') + '</li>'; }).join('') + '</ul>' +
          '<div class="sc__acts"><a class="btn btn--red sc__go" href="menu.html" data-store="' + s.name + '">Order pickup here<svg><use href="#i-arrow"/></svg></a>' +
            '<div class="sc__row"><button type="button" class="btn btn--line" data-t="Opening directions to Jollibee ' + s.name + '"><svg><use href="#i-pin"/></svg>Directions</button>' +
            '<button type="button" class="btn btn--line" id="scCopy"><svg><use href="#i-copy"/></svg>Copy address</button>' +
            (has(s, 'Party room') ? '<a class="btn btn--line" href="party.html"><svg><use href="#i-cake"/></svg>Book a party</a>' : '') + '</div></div>' +
        '</div>';
      $('#scCopy').addEventListener('click', function () { copy('Jollibee ' + addr, 'Address copied'); });
    };
    var draw = function () {
      var q = $('#stQ').value.trim().toLowerCase();
      var list = ALL.filter(function (s) {
        if (reg !== 'all' && s.reg !== reg) return false;
        if (q && (s.name + ' ' + s.area + ' ' + s.reg).toLowerCase().indexOf(q) < 0) return false;
        return Object.keys(fl).every(function (f) { return !fl[f] || TEST[f](s); });
      });
      $('#stCount').innerHTML = list.length ? '<b>' + list.length + (list.length === 1 ? ' store' : ' stores') + '</b>' + (q ? ' for “' + $('#stQ').value.trim().replace(/</g, '&lt;') + '”' : '') + '<span>Nearest first</span>' : '';
      $('#stList').innerHTML = list.length ? list.map(function (s, i) {
        return '<li><button type="button" class="store st-row' + (s.name === pick ? ' is-on' : '') + '" data-s="' + s.name + '" aria-pressed="' + (s.name === pick) + '" style="animation-delay:' + Math.min(i, 8) * 30 + 'ms">' +
          '<span class="store__km">' + kmT(s) + '<small>km</small></span><span class="st-row__b"><b>' + s.name + '</b><span class="store__meta"><span class="' + (sOpen(s) || is24(s) ? 'store__open' : 'store__shut') + '"><i class="st-dot"></i>' + hours(s) + '</span><span>' + s.area + '</span>' +
          s.tags.filter(function (t) { return t !== '24 hours'; }).map(function (t) { return '<span>' + t + '</span>'; }).join('') + '</span></span><svg class="st-row__go"><use href="#i-arrow"/></svg></button></li>';
      }).join('') : '<li class="stores__none">No stores match. Try another city, or clear a filter.</li>';
      var cur = list.filter(function (s) { return s.name === pick; })[0] || list[0];
      if (cur) { pick = cur.name; card(cur); $$('#stList .st-row').forEach(function (r) { var on = r.dataset.s === pick; r.classList.toggle('is-on', on); r.setAttribute('aria-pressed', on); }); }
    };
    $('#stQ').addEventListener('input', draw);
    modeSwitch($('#stReg'), function (m) { reg = m; draw(); });
    $$('#stF .chip').forEach(function (b) { b.addEventListener('click', function () { fl[b.dataset.f] = !fl[b.dataset.f]; b.classList.toggle('is-on', fl[b.dataset.f]); b.setAttribute('aria-pressed', fl[b.dataset.f]); draw(); }); });
    $('#stList').addEventListener('click', function (e) {
      var r = e.target.closest('[data-s]'); if (!r) return;
      pick = r.dataset.s; draw();
      if (innerWidth < 900) scrollTo({ top: $('#stCard').getBoundingClientRect().top + scrollY - 88, behavior: 'smooth' });
    });
    $('#stLoc').addEventListener('click', function () {
      $('#stQ').value = ''; reg = 'all'; fl = {}; pick = ALL[0].name;
      $$('#stF .chip').forEach(function (x) { x.classList.remove('is-on'); x.setAttribute('aria-pressed', 'false'); });
      $$('#stReg .mode__b').forEach(function (x) { var on = x.dataset.mode === 'all'; x.classList.toggle('is-on', on); x.setAttribute('aria-pressed', on); });
      draw(); toast('Showing the stores nearest you');
    });
    var sq = new URLSearchParams(location.search).get('q'); if (sq) $('#stQ').value = sq;
    draw();
  })();

  /* Locations, phone: one search, one switch, one list */
  if (page === 'stores') (function () {
    var REG = { 'Makati City': 'Luzon', 'Mandaluyong': 'Luzon', 'Quezon City': 'Luzon', 'Pasig City': 'Luzon', 'Cebu City': 'Visayas', 'Tawi-Tawi': 'Mindanao' };
    var MORE = [
      { name: 'Robinsons Galleria', area: 'Quezon City', km: 7.4, open: [10, 21], drive: false, tags: ['Party room', 'Delivery'] },
      { name: 'BGC High Street', area: 'Taguig City', km: 5.3, open: [7, 23], drive: false, tags: ['Delivery'], reg: 'Luzon' },
      { name: 'Alabang Zapote', area: 'Las Piñas', km: 18.6, open: [0, 24], drive: true, tags: ['Drive-thru', '24 hours', 'Delivery'], reg: 'Luzon' },
      { name: 'Session Road', area: 'Baguio City', km: 246, open: [6, 22], drive: false, tags: ['Party room'], reg: 'Luzon' },
      { name: 'Legazpi Port', area: 'Legazpi City', km: 334, open: [6, 22], drive: false, tags: ['Delivery'], reg: 'Luzon' },
      { name: 'SM City Iloilo', area: 'Iloilo City', km: 461, open: [10, 21], drive: false, tags: ['Party room'], reg: 'Visayas' },
      { name: 'Real Street', area: 'Tacloban City', km: 579, open: [0, 24], drive: true, tags: ['Drive-thru', '24 hours'], reg: 'Visayas' },
      { name: 'Abreeza', area: 'Davao City', km: 958, open: [10, 21], drive: false, tags: ['Party room', 'Delivery'], reg: 'Mindanao' },
      { name: 'Limketkai', area: 'Cagayan de Oro', km: 785, open: [0, 24], drive: true, tags: ['Drive-thru', '24 hours', 'Delivery'], reg: 'Mindanao' },
      { name: 'Batanes Basco', area: 'Batanes', km: 668, open: [7, 20], drive: false, tags: [], reg: 'Luzon' }
    ];
    var ALL = J.STORES.map(function (s) { return Object.assign({ reg: REG[s.area] || 'Luzon' }, s); }).concat(MORE.map(function (s) { return Object.assign({ reg: 'Luzon' }, s); }))
      .sort(function (a, b) { return a.km - b.km; });
    var shr = new Date().getHours(), onlyOpen = false, pick = ALL[0].name;
    var sOpen = function (s) { return shr >= s.open[0] && shr < s.open[1]; };
    var is24 = function (s) { return s.open[1] - s.open[0] === 24; };
    var openNow = function (s) { return is24(s) || sOpen(s); };
    var h12 = function (h) { return h === 0 || h === 24 ? '12 mn' : h === 12 ? '12 nn' : h > 12 ? h - 12 + ' pm' : h + ' am'; };
    var kmT = function (s) { return s.km < 10 ? s.km.toFixed(1) : Math.round(s.km).toLocaleString('en-PH'); };
    var hours = function (s) { return is24(s) ? 'Open 24 hours' : sOpen(s) ? 'Open until ' + h12(s.open[1]) : 'Closed · opens ' + h12(s.open[0]); };
    var has = function (s, t) { return s.tags.indexOf(t) > -1; };
    var offers = function (s) {
      return ['Dine-in', 'Takeout'].concat(has(s, 'Delivery') || s.km < 3 ? ['Delivery'] : [], s.drive ? ['Drive-thru'] : [], has(s, 'Party room') ? ['Party room'] : []).join(' · ');
    };
    var more = function (s) {
      return '<div class="sl__more" id="sm-' + ALL.indexOf(s) + '">' +
        '<p class="sl__addr"><svg aria-hidden="true"><use href="#i-pin"/></svg>Jollibee ' + s.name + ', ' + s.area + '</p>' +
        '<dl class="sl__facts"><div><dt>Today</dt><dd>' + (is24(s) ? 'Open 24 hours' : h12(s.open[0]) + ' to ' + h12(s.open[1])) + '</dd></div><div><dt>Has</dt><dd>' + offers(s) + '</dd></div></dl>' +
        '<div class="sl__acts"><a class="btn btn--red" href="menu.html" data-store="' + s.name + '">Order pickup<svg><use href="#i-arrow"/></svg></a>' +
        '<button type="button" class="btn btn--line" data-t="Opening directions to Jollibee ' + s.name + '"><svg><use href="#i-pin"/></svg>Directions</button></div></div>';
    };
    var draw = function () {
      var qv = $('#slQ').value.trim(), q = qv.toLowerCase();
      var list = ALL.filter(function (s) {
        if (q && (s.name + ' ' + s.area + ' ' + s.reg).toLowerCase().indexOf(q) < 0) return false;
        return !onlyOpen || openNow(s);
      });
      $('#slCount').innerHTML = list.length ? '<b>' + list.length + (list.length === 1 ? ' store' : ' stores') + '</b>' + (qv ? ' for “' + qv.replace(/</g, '&lt;') + '”' : ', nearest first') : '';
      if (!list.some(function (s) { return s.name === pick; })) pick = list.length ? list[0].name : null;
      $('#slList').innerHTML = list.length ? list.map(function (s) {
        var on = s.name === pick;
        return '<li class="sl__item' + (on ? ' is-on' : '') + '"><button type="button" class="sl__row" data-s="' + s.name + '" aria-expanded="' + on + '" aria-controls="sm-' + ALL.indexOf(s) + '">' +
          '<span class="sl__km">' + kmT(s) + '<small>km</small></span>' +
          '<span class="sl__b"><b>' + s.name + '</b><span class="sl__meta"><span class="' + (openNow(s) ? 'is-open' : 'is-shut') + '">' + hours(s) + '</span> · ' + s.area + '</span></span>' +
          '<svg class="sl__chev" aria-hidden="true"><use href="#i-down"/></svg></button>' + (on ? more(s) : '') + '</li>';
      }).join('') : '<li class="sl__none">No stores match. Try another city' + (onlyOpen ? ', or turn off Open now' : '') + '.</li>';
    };
    $('#slQ').addEventListener('input', draw);
    $('#slOpen').addEventListener('change', function () { onlyOpen = this.checked; draw(); });
    $('#slList').addEventListener('click', function (e) {
      var r = e.target.closest('.sl__row'); if (!r) return;
      pick = r.dataset.s === pick ? null : r.dataset.s; draw();
      var row = $('#slList .sl__row[data-s="' + r.dataset.s + '"]'); if (row) row.focus({ preventScroll: true });
    });
    $('#slLoc').addEventListener('click', function () {
      $('#slQ').value = ''; onlyOpen = false; $('#slOpen').checked = false; pick = ALL[0].name;
      draw(); toast('Showing the stores nearest you');
    });
    var sq = new URLSearchParams(location.search).get('q'); if (sq) $('#slQ').value = sq;
    draw();
  })();

  /* =========================================================
     Careers: a day at the store, then three steps to apply
     ========================================================= */
  if (page === 'careers') {
    var ROLES = [
      { id: 'kitchen', t: '6:00', when: 'Before the doors open', name: 'Kitchen crew', icon: 'cake', img: 'media/p/cj.webp', cut: 1, what: 'Fires up the fryers and cooks Chickenjoy, spaghetti and pies to the Jollibee standard, on a timer.', shift: 'Full or part-time', open: 9 },
      { id: 'crew', t: '11:30', when: 'The lunch rush', name: 'Store crew', icon: 'bag', img: 'media/mem/merienda.webp', what: 'Takes orders at the counter and the drive-thru, and keeps the dining area ready for the next table.', shift: 'Full or part-time', open: 14 },
      { id: 'rider', t: '12:15', when: 'Orders go out', name: 'Rider', icon: 'ride', img: 'media/p/bucket.webp', cut: 1, what: 'Takes orders out on a company motorbike, never far from the store. Needs a professional licence.', shift: 'Full-time', open: 6 },
      { id: 'party', t: '14:00', when: 'Party time', name: 'Party host', icon: 'group', img: 'media/mem/mascot.webp', what: 'Runs kids parties: the games, the program and the photos. Good with a crowd and a microphone.', shift: 'Weekends', open: 4 },
      { id: 'shift', t: '18:00', when: 'The dinner rush', name: 'Shift manager', icon: 'user', img: 'media/mem/catchup.webp', what: 'Runs a shift: the team, the cash and the customer who needs a hand.', shift: 'Full-time', open: 3 },
      { id: 'rm', t: '22:00', when: 'Closing up', name: 'Restaurant manager', icon: 'tag', img: 'media/bee.svg', cut: 2, what: 'Closes the day, checks the kitchen and the numbers, and plans tomorrow’s team.', shift: 'Full-time', open: 2 }
    ];
    var roleOf = function (id) { return ROLES.filter(function (r) { return r.id === id; })[0]; };

    /* ---- the day ---- */
    var dayI = -1, dayEl = $('#day'), line = $('#dayLine');
    line.insertAdjacentHTML('beforeend', ROLES.map(function (r, i) {
      return '<button type="button" class="dstop" role="tab" aria-selected="false" tabindex="-1" data-i="' + i + '" style="--x:' + (i / (ROLES.length - 1) * 100) + '%"><i aria-hidden="true"></i><time>' + r.t + '</time><span>' + r.name + '</span></button>';
    }).join(''));
    var stops = $$('.dstop');
    var dayShow = function (i, focus) {
      if (i === dayI) return;
      var dir = i > dayI ? 1 : -1; dayI = i;
      var r = ROLES[i];
      dayEl.dataset.tod = i;
      line.style.setProperty('--p', (i / (ROLES.length - 1) * 100) + '%');
      stops.forEach(function (s, k) { var on = k === i; s.setAttribute('aria-selected', on); s.tabIndex = on ? 0 : -1; s.classList.toggle('is-past', k < i); });
      $('#dayStage').innerHTML = '<div class="dcard" style="--dir:' + dir + '">' +
        '<div class="dcard__art' + (r.cut ? ' dcard__art--cut' + (r.cut === 2 ? ' dcard__art--sign' : '') : '') + '"><img src="' + r.img + '" alt="" loading="lazy"></div>' +
        '<div class="dcard__b"><p class="dcard__k"><time>' + r.t + '</time> · ' + r.when + '</p><h3>' + r.name + '</h3><p>' + r.what + '</p>' +
        '<ul class="dcard__m"><li><svg aria-hidden="true"><use href="#i-cal"/></svg>' + r.shift + '</li><li><svg aria-hidden="true"><use href="#i-pin"/></svg>' + r.open + ' stores hiring</li></ul>' +
        '<button type="button" class="btn btn--red" data-role="' + r.id + '">Apply as ' + r.name.toLowerCase() + '<svg><use href="#i-arrow"/></svg></button></div></div>';
      if (focus) stops[i].focus();
    };
    var dayT;
    stops.forEach(function (s, k) {
      s.addEventListener('click', function () { dayShow(k); });
      if (matchMedia('(hover: hover)').matches) {
        s.addEventListener('mouseenter', function () { clearTimeout(dayT); dayT = setTimeout(function () { dayShow(k); }, 110); });
        s.addEventListener('mouseleave', function () { clearTimeout(dayT); });
      }
      s.addEventListener('keydown', function (e) {
        var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (d) { e.preventDefault(); dayShow((dayI + d + stops.length) % stops.length, true); }
      });
    });
    dayShow(0);

    /* moves through the day on its own; resting the pointer or focus on it holds it, so the
       card can be read and the Apply button reached. Off-screen, hidden tab or reduced motion: stays put. */
    var DAY_MS = 4800, dayAuto, dayHold = false, dayVis = false;
    var reduceDay = matchMedia('(prefers-reduced-motion: reduce)').matches;
    function dayTick() {
      clearTimeout(dayAuto);
      if (reduceDay || dayHold || !dayVis || document.hidden) return;
      dayAuto = setTimeout(function () { dayShow((dayI + 1) % stops.length); dayTick(); }, DAY_MS);
    }
    dayEl.addEventListener('mouseenter', function () { dayHold = true; dayTick(); });
    dayEl.addEventListener('mouseleave', function () { dayHold = false; dayTick(); });
    dayEl.addEventListener('focusin', function () { dayHold = true; dayTick(); });
    dayEl.addEventListener('focusout', function (e) { if (!dayEl.contains(e.relatedTarget)) { dayHold = false; dayTick(); } });
    stops.forEach(function (s) { s.addEventListener('click', dayTick); });
    new IntersectionObserver(function (es) { dayVis = es[0].isIntersecting; dayTick(); }, { threshold: 0.35 }).observe(dayEl);
    document.addEventListener('visibilitychange', dayTick);

    /* ---- apply ---- */
    var role = new URLSearchParams(location.search).get('role') || 'crew';
    if (!roleOf(role)) role = 'crew';
    $('#cvPick').innerHTML = ROLES.map(function (r) {
      return '<label class="arole"><input type="radio" name="cvrole" value="' + r.id + '"' + (r.id === role ? ' checked' : '') + '><span><i aria-hidden="true"><svg><use href="#i-' + r.icon + '"/></svg></i><b>' + r.name + '</b><small>' + r.shift + '</small></span></label>';
    }).join('');
    $('#cvStores').innerHTML = J.STORES.filter(function (s) { return s.km < 20; }).map(function (s, i) {
      return '<label class="astore"><input type="radio" name="cvstore" value="' + s.name + '"' + (i ? '' : ' checked') + '><span><b>' + s.name + '</b><small>' + s.km.toFixed(1) + ' km · ' + s.area + '</small></span></label>';
    }).join('');
    $('#cvNoteBtn').addEventListener('click', function () {
      var n = $('#cvNote'), open = n.hidden; n.hidden = !open; this.setAttribute('aria-expanded', open);
      this.querySelector('use').setAttribute('href', open ? '#i-minus' : '#i-plus'); if (open) $('#cvMore').focus();
    });
    var cv = function () {
      var r = roleOf($('input[name=cvrole]:checked').value), st = ($('input[name=cvstore]:checked') || {}).value || 'Ayala Triangle';
      var sh = $$('#cvShift input:checked').map(function (c) { return c.value; });
      var who = $('#cvWho').value.trim(), tel = $('#cvTel').value.trim();
      $('#bName').textContent = who ? who.split(' ')[0] : 'Your name';
      $('#bInit').textContent = who ? who[0].toUpperCase() : '?';
      $('#bRole').textContent = r.name; $('#bStore').textContent = 'Jollibee ' + st;
      var done = [true, sh.length > 0, !!(who && tel)];
      $$('.astep').forEach(function (f, k) { f.classList.toggle('is-done', done[k]); });
      $('#cvCheck').innerHTML = [['Role', r.name, true], ['Store', st, true], ['Shifts', sh.length ? sh.join(', ') : 'Pick at least one', sh.length > 0], ['Your details', who && tel ? who + ' · ' + tel : 'Name and mobile', !!(who && tel)]].map(function (x) {
        return '<li class="' + (x[2] ? 'ok' : '') + '"><i aria-hidden="true"><svg><use href="#i-' + (x[2] ? 'check' : 'plus') + '"/></svg></i><span>' + x[0] + '</span><b>' + x[1] + '</b></li>';
      }).join('');
      return { r: r, st: st, sh: sh };
    };
    document.addEventListener('click', function (e) {
      var b = e.target.closest('[data-role]'); if (!b) return;
      $('input[name=cvrole][value="' + b.dataset.role + '"]').checked = true; cv();
      $('#apply').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    $('#cvForm').addEventListener('input', cv);
    $('#cvForm').addEventListener('change', cv);
    $('#cvForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var a = cv();
      if (!a.sh.length) { $('#cvErr').textContent = 'Pick at least one shift you can work.'; $('#aS2').scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
      if (!need(['cvWho', 'cvTel'], 'cvErr', 'Add your name and mobile so the store can text you.')) return;
      $('#cdRef').textContent = J.ref('JC');
      $('#cdP').textContent = 'The manager at Jollibee ' + a.st + ' gets your application for ' + a.r.name.toLowerCase() + ' and texts ' + $('#cvWho').value.trim().split(' ')[0] + ' to set an interview.';
      $('#cvApply').hidden = true; $('.apply__head').hidden = true; $('#cvDone').hidden = false;
      $('#apply').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    cv();
  }

  /* =========================================================
     Franchising inquiry
     ========================================================= */
  if (page === 'franchise') {
    var have = 'own', HAVE = { own: 'Owns the site', lease: 'Can lease the site', none: 'Still looking for a site' };
    var fr = function () {
      $('#frL').innerHTML = '<li><span>Where</span><b>' + ($('#frCity').value.trim() || '—') + '</b></li><li><span>Site</span><b>' + $('#frKind').value + '</b></li><li><span>Status</span><b>' + HAVE[have] + '</b></li>' +
        '<li><span>Runs it</span><b>' + ($('#frRun').checked ? 'Yes, full-time' : 'Not stated') + '</b></li><li><span>Food business</span><b>' + ($('#frFood').checked ? 'Yes' : 'Not yet') + '</b></li>';
    };
    modeSwitch($('#frHave'), function (m) { have = m; fr(); });
    $('#frForm').addEventListener('input', fr); $('#frForm').addEventListener('change', fr);
    $('#frForm').addEventListener('submit', function (e) {
      e.preventDefault();
      if (!need(['frCity', 'frWho', 'frTel'], 'frErr', 'Add the city, your name and your mobile.')) return;
      $('#fdRef').textContent = J.ref('JF');
      $('#fdP').textContent = 'The franchising team reviews your site in ' + $('#frCity').value.trim() + ' (' + $('#frKind').value.toLowerCase() + ') and calls ' + $('#frWho').value.trim().split(' ')[0] + ' if it fits.';
      $('#frGrid').hidden = true; $('.fr-route').hidden = true; $('#frDone').hidden = false;
      scrollTo({ top: 0, behavior: 'smooth' });
    });
    fr();
  }

  /* ---------- privacy: the one thing this site keeps is the bag ---------- */
  if (page === 'privacy') {
    /* the section links follow the reading position */
    (function () {
      var links = $$('.pv-toc a'), secs = links.map(function (l) { return $(l.getAttribute('href')); });
      var spy = function () {
        var at = 0; secs.forEach(function (x, i) { if (x && x.getBoundingClientRect().top < 160) at = i; });
        if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) at = secs.length - 1;
        links.forEach(function (l, i) { l.classList.toggle('is-on', i === at); if (i === at) l.setAttribute('aria-current', 'true'); else l.removeAttribute('aria-current'); });
        var on = links[at], toc = $('.pv-toc'); if (on && toc.scrollWidth > toc.clientWidth) toc.scrollTo({ left: toc.scrollLeft + on.getBoundingClientRect().left - toc.getBoundingClientRect().left - 16, behavior: 'auto' });
      };
      addEventListener('scroll', spy, { passive: true }); spy();
    })();
    $('#pvClear').addEventListener('click', function () { J.bag.clear(); toast('Your bag is cleared from this browser'); var c = $('#bagCount'); if (c) c.textContent = '0'; });
  }

  /* =========================================================
     About: the pinned year follows the chapter in view
     ========================================================= */
  if (page === 'about') {
    var chaps = $$('.chap'), yrs = $$('.story__yr span'), dots = $$('.story__dots li'), at = 0;
    var setChap = function (i) {
      if (i === at && chaps[i].classList.contains('is-on')) return;
      at = i;
      chaps.forEach(function (c, k) { c.classList.toggle('is-on', k === i); });
      yrs.forEach(function (y, k) { y.classList.toggle('is-on', k === i); y.classList.toggle('is-up', k < i); });
      dots.forEach(function (d, k) { d.classList.toggle('is-on', k === i); });
    };
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) setChap(+e.target.dataset.i); });
      }, { rootMargin: '-45% 0px -45% 0px' });
      chaps.forEach(function (c) { io.observe(c); });
    }
    setChap(0);
    /* a picture follows the pointer over the links at the end */
    var peek = $('#nextPeek'), sec = $('.nexts');
    if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
      $$('.nexts__l a').forEach(function (a) {
        a.addEventListener('mouseenter', function () { if (peek.getAttribute('src') !== a.dataset.img) peek.src = a.dataset.img; peek.classList.add('on'); });
        a.addEventListener('mouseleave', function () { peek.classList.remove('on'); });
      });
      sec.addEventListener('mousemove', function (e) {
        var r = sec.getBoundingClientRect();
        peek.style.left = (e.clientX - r.left + 170) + 'px'; peek.style.top = (e.clientY - r.top) + 'px';
      });
    }
  }
})();
