/* Jollibee concept · Monarch Labs
 * shared.js: the one catalogue, store list, bag and order record every page reads,
 * plus the header and footer for the inner pages, so all pages show the same things. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var peso = function (n) { return '\u20B1' + Math.round(n).toLocaleString('en-PH'); };

  /* ---------- catalogue (sample prices) ---------- */
  var M = {
    cjspag: { name: 'Chickenjoy with Jolly Spaghetti', desc: 'Chickenjoy and rice beside a plate of Jolly Spaghetti.', price: 139, img: 'cjspag', cat: 'chickenjoy', vars: [['Solo', 0], ['+ Drink', 30]] },
    cj:     { name: '1-pc Chickenjoy', desc: 'Crispylicious, juicylicious, with steamed rice.', price: 99, img: 'cj', cat: 'chickenjoy', vars: [['Solo', 0], ['+ Drink', 30], ['Spicy', 10]] },
    spicy:  { name: 'Spicy Chickenjoy', desc: 'The same Chickenjoy with a slow-burn glaze.', price: 109, img: 'spicy', cat: 'chickenjoy', vars: [['Solo', 0], ['+ Drink', 30]], tag: 'New Spicy' },
    bucket: { name: '6-pc Chickenjoy Bucket', desc: 'Six pieces for the table. Rice sold apart.', price: 499, was: 549, img: 'bucket', cat: 'chickenjoy', vars: [['6-pc', 0], ['8-pc', 160]] },
    spag:   { name: 'Jolly Spaghetti', desc: 'Sweet-style sauce, hotdog slices, cheese on top.', price: 65, img: 'spag', cat: 'spaghetti', vars: [['Solo', 0], ['+ Drink', 30], ['+ Sauce', 15]] },
    palabok:{ name: 'Palabok Fiesta', desc: 'Rice noodles, garlicky shrimp sauce, egg and chicharon.', price: 99, img: 'palabok', cat: 'spaghetti', vars: [['Solo', 0], ['+ Drink', 30]] },
    pan:    { name: 'Jolly Spaghetti Family Pan', desc: 'Good for five to six. The party favourite.', price: 259, img: 'pan', cat: 'family', vars: [['Regular', 0]] },
    yum:    { name: 'Yumburger', desc: 'Beefy patty, the dressing you grew up with.', price: 45, img: 'yum', cat: 'burgers', vars: [['Solo', 0], ['Cheese', 17], ['+ Drink', 30]] },
    champ:  { name: 'Champ', desc: 'Quarter-pound patty, lettuce, tomato, cheese.', price: 189, img: 'champ', cat: 'burgers', vars: [['Solo', 0], ['+ Fries', 45]] },
    pie:    { name: 'Peach Mango Pie', desc: 'Real Philippine mangoes in a crisp, golden crust.', price: 44, img: 'pie', cat: 'desserts', vars: [['1 pie', 0], ['3 to go', 88]] },
    fries:  { name: 'Jolly Crispy Fries', desc: 'Golden, crisp and salted just right.', price: 55, pic: 'media/menu/fries.webp', cat: 'sides', vars: [['Regular', 0], ['Medium', 20], ['Large', 40], ['Bucket', 110]] },
    rice:   { name: 'Extra rice', desc: 'A cup of steamed rice.', price: 25, pic: 'media/menu/rice.webp', cat: 'sides', vars: [['Regular', 0]] },
    drink:  { name: 'Drink', desc: 'Iced soda in a Jollibee cup.', price: 35, pic: 'media/menu/drink.webp', cat: 'x', vars: [['Regular', 0]] },
    bfcj: { name: 'Breakfast Chickenjoy', desc: 'A piece of Chickenjoy with garlic rice and egg, for mornings.', price: 115, pic: 'media/menu/bfcj.webp', cat: 'breakfast', vars: [['Solo',  0],  ['+ Drink',  30],  ['Spicy',  10]] },
    longganisa: { name: 'Longganisa', desc: 'Sweet garlicky sausages with rice and egg.', price: 105, pic: 'media/menu/longganisa.webp', cat: 'breakfast', vars: [['Solo',  0],  ['+ Drink',  30]] },
    tapa: { name: 'Beef Tapa', desc: 'Cured beef strips with rice and egg.', price: 115, pic: 'media/menu/tapa.webp', cat: 'breakfast', vars: [['Solo',  0],  ['+ Drink',  30]] },
    corned: { name: 'Corned Beef', desc: 'Savoury corned beef with rice and egg.', price: 105, pic: 'media/menu/corned.webp', cat: 'breakfast', vars: [['Solo',  0],  ['+ Drink',  30]] },
    bfbs: { name: 'Breakfast Burger Steak', desc: 'Burger Steak and mushroom gravy to start the day.', price: 89, pic: 'media/menu/bfbs.webp', cat: 'breakfast', vars: [['Solo',  0],  ['+ Drink',  30]] },
    bfhotdog: { name: 'Breakfast Hotdog', desc: 'Jolly Hotdog slices with rice and egg.', price: 85, pic: 'media/menu/bfhotdog.webp', cat: 'breakfast', vars: [['Solo',  0],  ['+ Drink',  30]] },
    pancakes: { name: '2-pc Pancakes', desc: 'Two fluffy pancakes with syrup and butter.', price: 69, pic: 'media/menu/pancakes.webp', cat: 'breakfast', vars: [['Solo',  0],  ['+ Drink',  30]] },
    becpan: { name: 'Bacon, Egg & Cheese Pancake Sandwich', desc: 'Bacon, egg and cheese between two pancakes.', price: 99, pic: 'media/menu/becpan.webp', cat: 'breakfast', vars: [['Solo',  0],  ['+ Drink',  30]] },
    becs: { name: 'Bacon, Egg & Cheese Sandwich', desc: 'A warm breakfast sandwich to go.', price: 89, pic: 'media/menu/becs.webp', cat: 'breakfast', vars: [['Solo',  0]] },
    bes: { name: 'Bacon & Egg Breakfast Sandwich', desc: 'Bacon and egg on a soft bun.', price: 79, pic: 'media/menu/bes.webp', cat: 'breakfast', vars: [['Solo',  0]] },
    brew: { name: 'Hot Fresh Brew', desc: 'Hot brewed coffee.', price: 49, pic: 'media/menu/brew.webp', cat: 'breakfast', vars: [['Regular',  0]] },
    cjmash: { name: 'Chickenjoy with Mashed Potato', desc: 'Chickenjoy with creamy mashed potato and gravy.', price: 119, pic: 'media/menu/cjmash.webp', cat: 'chickenjoy', vars: [['Original',  0],  ['Spicy',  10],  ['Crispy Hot',  10]] },
    cjsoup: { name: 'Chickenjoy with Macaroni Soup', desc: 'Chickenjoy with a cup of Chicken Macaroni Soup.', price: 129, pic: 'media/menu/cjsoup.webp', cat: 'chickenjoy', vars: [['Original',  0],  ['Spicy',  10],  ['Crispy Hot',  10]] },
    cjfloat: { name: 'Chickenjoy with Float', desc: 'Chickenjoy and rice with a Coke or Pepsi Float.', price: 149, was: 159, pic: 'media/menu/cjfloat.webp', cat: 'chickenjoy', vars: [['Coke',  0],  ['Pepsi',  0],  ['Spicy',  10]] },
    cjbox: { name: '4-pc Chickenjoy Family Box', desc: 'Four pieces in a box for the table.', price: 399, pic: 'media/menu/cjbox.webp', cat: 'chickenjoy', vars: [['Regular',  0]] },
    bs: { name: 'Burger Steak', desc: 'Beef patty in mushroom gravy, with rice.', price: 69, pic: 'media/menu/bs.webp', cat: 'burgersteak', vars: [['Solo',  0],  ['+ Drink',  30],  ['+ Fries & Drink',  75]] },
    bs2: { name: '2-pc Burger Steak', desc: 'Two patties, more gravy, with rice.', price: 119, pic: 'media/menu/bs2.webp', cat: 'burgersteak', vars: [['Solo',  0],  ['+ Drink',  30]] },
    bss: { name: 'Burger Steak Supreme', desc: 'Burger Steak topped with egg and extra gravy.', price: 89, pic: 'media/menu/bss.webp', cat: 'burgersteak', vars: [['1-pc',  0],  ['2-pc',  60],  ['+ Drink',  30]] },
    pepper: { name: 'Pepper Cream Chicken Fillet', desc: 'Crispy fillet in a peppery cream sauce, with a drink.', price: 129, pic: 'media/menu/pepper.webp', cat: 'burgersteak', vars: [['With drink',  0],  ['+ Fries',  45]] },
    pepspag: { name: 'Pepper Cream with Jolly Spaghetti', desc: 'Pepper Cream fillet beside a plate of Jolly Spaghetti.', price: 139, pic: 'media/menu/pepspag.webp', cat: 'burgersteak', vars: [['Solo',  0],  ['+ Drink',  30]] },
    spagbs: { name: 'Jolly Spaghetti with Burger Steak', desc: 'Two favourites on one plate.', price: 119, pic: 'media/menu/spagbs.webp', cat: 'burgersteak', vars: [['Solo',  0],  ['+ Drink',  30]] },
    cheesy: { name: 'Cheesy Yumburger', desc: 'The Yumburger with a slice of cheese.', price: 62, pic: 'media/menu/cheesy.webp', cat: 'burgers', vars: [['Solo',  0],  ['+ Drink',  30],  ['+ Fries & Drink',  75]] },
    dcheesy: { name: 'Double Original Cheesy Yumburger', desc: 'Two patties, two slices of cheese.', price: 99, pic: 'media/menu/dcheesy.webp', cat: 'burgers', vars: [['Solo',  0],  ['+ Drink',  30],  ['+ Fries & Drink',  75]] },
    special: { name: 'Special Cheesy Yumburger', desc: 'Cheesy Yumburger with lettuce and tomato.', price: 79, pic: 'media/menu/special.webp', cat: 'burgers', vars: [['Solo',  0],  ['+ Drink',  30],  ['+ Fries & Drink',  75]] },
    dspecial: { name: 'Double Special Cheesy Yumburger', desc: 'Double the patties, with a drink.', price: 149, pic: 'media/menu/dspecial.webp', cat: 'burgers', vars: [['With drink',  0],  ['+ Fries',  45]] },
    bacon: { name: 'Bacon Cheesy Yumburger', desc: 'Cheesy Yumburger with crisp bacon.', price: 89, pic: 'media/menu/bacon.webp', cat: 'burgers', vars: [['Solo',  0]] },
    aloha: { name: 'Amazing Aloha Champ Jr.', desc: 'Beef, pineapple, bacon and sweet sauce.', price: 139, pic: 'media/menu/aloha.webp', cat: 'burgers', vars: [['Solo',  0],  ['No bacon',  -10],  ['Double',  80]] },
    palpan: { name: 'Palabok Family Pan', desc: 'Palabok for five to six, for the table.', price: 399, pic: 'media/menu/palpan.webp', cat: 'spaghetti', vars: [['Regular',  0]] },
    spagyum: { name: 'Jolly Spaghetti with Yumburger', desc: 'Spaghetti and a Yumburger, with a drink.', price: 139, pic: 'media/menu/spagyum.webp', cat: 'spaghetti', vars: [['Yumburger',  0],  ['Cheesy',  17]] },
    smfries: { name: 'Chickenjoy, Spaghetti and Fries', desc: 'Chickenjoy, half Jolly Spaghetti, fries, rice and a drink.', price: 199, pic: 'media/menu/smfries.webp', cat: 'supermeals', vars: [['Original',  0],  ['Spicy',  10],  ['Crispy Hot',  10]] },
    smbs: { name: 'Chickenjoy, Spaghetti and Burger Steak', desc: 'Chickenjoy, half Jolly Spaghetti, Burger Steak, rice and a drink.', price: 219, pic: 'media/menu/smbs.webp', cat: 'supermeals', vars: [['Original',  0],  ['Spicy',  10],  ['Crispy Hot',  10]] },
    smyum: { name: 'Chickenjoy, Spaghetti and Yumburger', desc: 'Chickenjoy, half Jolly Spaghetti, Yumburger, rice and a drink.', price: 209, pic: 'media/menu/smyum.webp', cat: 'supermeals', vars: [['Regular',  0]] },
    smyf: { name: 'Yumburger, Spaghetti and Fries', desc: 'Yumburger, half Jolly Spaghetti, fries and a drink.', price: 149, pic: 'media/menu/smyf.webp', cat: 'supermeals', vars: [['Regular',  0]] },
    fama: { name: 'Family Super Meal A', desc: 'Chickenjoy bucket with rice, sides and drinks.', price: 699, pic: 'media/menu/fama.webp', cat: 'family', vars: [['6-pc',  0],  ['8-pc',  230]] },
    famb: { name: 'Family Super Meal B', desc: 'Chickenjoy bucket with a Jolly Spaghetti Family Pan.', price: 749, was: 799, pic: 'media/menu/famb.webp', cat: 'family', vars: [['6-pc',  0],  ['8-pc',  200]] },
    famc: { name: 'Family Super Meal C', desc: 'Bucket, Family Pan, rice, sides and drinks.', price: 999, pic: 'media/menu/famc.webp', cat: 'family', vars: [['6-pc',  0],  ['8-pc',  260]] },
    cjpal: { name: 'Chickenjoy with Palabok Family Pan', desc: 'A Chickenjoy bucket and a Palabok Family Pan.', price: 849, pic: 'media/menu/cjpal.webp', cat: 'family', vars: [['6-pc',  0],  ['8-pc',  200]] },
    bspan: { name: 'Burger Steak Family Pan', desc: 'Burger Steak and gravy for the table.', price: 349, pic: 'media/menu/bspan.webp', cat: 'family', vars: [['6-pc',  0],  ['8-pc',  110]] },
    bsspan: { name: 'Burger Steak with Jolly Spaghetti Family Pan', desc: 'Two family pans, one order.', price: 599, pic: 'media/menu/bsspan.webp', cat: 'family', vars: [['6-pc',  0],  ['8-pc',  110]] },
    bspalpan: { name: 'Burger Steak with Palabok Family Pan', desc: 'Burger Steak and Palabok for the table.', price: 649, pic: 'media/menu/bspalpan.webp', cat: 'family', vars: [['6-pc',  0],  ['8-pc',  110]] },
    bssave: { name: 'Burger Steak Family Savers', desc: 'Burger Steak, rice and drinks for the family.', price: 449, pic: 'media/menu/bssave.webp', cat: 'family', vars: [['Regular',  0]] },
    nug6: { name: '6-pc Chicken Nuggets', desc: 'Bite-size chicken with dip.', price: 99, pic: 'media/menu/nug6.webp', cat: 'nuggets', vars: [['Solo',  0],  ['+ Fries & Drink',  75]] },
    nug10: { name: '10-pc Chicken Nuggets', desc: 'Ten nuggets for sharing.', price: 159, pic: 'media/menu/nug10.webp', cat: 'nuggets', vars: [['Solo',  0]] },
    ccs: { name: 'Crunchy Chicken Sandwich', desc: 'A crunchy chicken fillet in a soft bun.', price: 119, pic: 'media/menu/ccs.webp', cat: 'sandwiches', vars: [['Solo',  0],  ['+ Drink',  30],  ['+ Fries & Drink',  75]] },
    ranch: { name: 'Creamy Ranch Crunchy Chicken Sandwich', desc: 'Crunchy chicken with creamy ranch.', price: 139, pic: 'media/menu/ranch.webp', cat: 'sandwiches', vars: [['Solo',  0],  ['+ Drink',  30],  ['+ Fries & Drink',  75]] },
    chili: { name: 'Chili Cheese Crunchy Chicken Sandwich', desc: 'Crunchy chicken with chili cheese.', price: 139, pic: 'media/menu/chili.webp', cat: 'sandwiches', vars: [['Solo',  0],  ['+ Drink',  30],  ['+ Fries & Drink',  75]] },
    bbq: { name: 'Golden BBQ Crunchy Chicken Sandwich', desc: 'Crunchy chicken in golden BBQ sauce, with a drink.', price: 169, pic: 'media/menu/bbq.webp', cat: 'sandwiches', vars: [['With drink',  0],  ['+ Fries',  45]] },
    hotdog: { name: 'Cheesy Classic Jolly Hotdog', desc: 'The Jolly Hotdog with cheese.', price: 79, pic: 'media/menu/hotdog.webp', cat: 'sandwiches', vars: [['Solo',  0],  ['+ Drink',  30],  ['+ Fries & Drink',  75]] },
    tuna: { name: 'Tuna Pie', desc: 'Creamy tuna in a crisp, golden crust.', price: 55, pic: 'media/menu/tuna.webp', cat: 'sandwiches', vars: [['1 pie',  0],  ['Trio',  100]] },
    spicytuna: { name: 'Spicy Tuna Pie', desc: 'Tuna Pie with a little heat.', price: 60, pic: 'media/menu/spicytuna.webp', cat: 'sandwiches', vars: [['1 pie',  0],  ['Trio',  110]] },
    frsun: { name: 'Fries with Choco Sundae', desc: 'Jolly Crispy Fries with a chocolate sundae for dipping.', price: 85, pic: 'media/menu/frsun.webp', cat: 'sides', vars: [['Regular',  0],  ['Medium',  30],  ['Large',  55]] },
    frfloat: { name: 'Fries with Float', desc: 'Jolly Crispy Fries with a Coke or Pepsi Float.', price: 99, pic: 'media/menu/frfloat.webp', cat: 'sides', vars: [['Coke Float',  0],  ['Pepsi Float',  0]] },
    soup: { name: 'Chicken Macaroni Soup', desc: 'Warm macaroni soup with chicken.', price: 55, pic: 'media/menu/soup.webp', cat: 'sides', vars: [['Regular',  0]] },
    mash: { name: 'Mashed Potato', desc: 'Creamy mashed potato with gravy.', price: 45, pic: 'media/menu/mash.webp', cat: 'sides', vars: [['Regular',  0]] },
    gravy: { name: 'Extra Chickenjoy Gravy', desc: 'More gravy, because there is never enough.', price: 15, pic: 'media/menu/gravy.webp', cat: 'sides', vars: [['Regular',  0]] },
    piel: { name: 'Large Peach Mango Pie', desc: 'A bigger Peach Mango Pie.', price: 59, pic: 'media/menu/piel.webp', cat: 'desserts', vars: [['1 pie',  0],  ['3 to go',  118]] },
    sundae: { name: 'Chocolate Sundae', desc: 'Soft serve with chocolate syrup.', price: 45, pic: 'media/menu/sundae.webp', cat: 'desserts', vars: [['Regular',  0],  ['Mini',  -15]] },
    cnc: { name: 'Cookies & Cream Sundae', desc: 'Soft serve with cookie crumbs.', price: 59, pic: 'media/menu/cnc.webp', cat: 'desserts', vars: [['Regular',  0]] },
    float: { name: 'Coke Float', desc: 'Coke with a swirl of soft serve.', price: 59, was: 69, pic: 'media/menu/float.webp', cat: 'drinks', vars: [['Coke',  0],  ['Pepsi',  0]] },
    latte: { name: 'Iced Latte', desc: 'Espresso and milk over ice.', price: 79, pic: 'media/menu/latte.webp', cat: 'drinks', vars: [['Regular',  0]] },
    vanilla: { name: 'Iced Vanilla', desc: 'Iced coffee with vanilla.', price: 89, pic: 'media/menu/vanilla.webp', cat: 'drinks', vars: [['Regular',  0],  ['Float',  20]] },
    caramel: { name: 'Iced Caramel', desc: 'Iced coffee with caramel.', price: 89, pic: 'media/menu/caramel.webp', cat: 'drinks', vars: [['Regular',  0],  ['Float',  20]] },
    mocha: { name: 'Iced Mocha', desc: 'Iced coffee with chocolate.', price: 89, pic: 'media/menu/mocha.webp', cat: 'drinks', vars: [['Regular',  0],  ['Float',  20]] },
    kcj: { name: 'Chickenjoy Kids Meal', desc: 'Chickenjoy with rice and a toy.', price: 129, was: 139, pic: 'media/menu/kcj.webp', cat: 'kids', vars: [['Solo',  0],  ['+ Drink',  30]] },
    kspag: { name: 'Jolly Spaghetti Kids Meal', desc: 'Jolly Spaghetti and a toy.', price: 109, pic: 'media/menu/kspag.webp', cat: 'kids', vars: [['Solo',  0],  ['+ Drink',  30]] },
    kyum: { name: 'Yumburger Kids Meal', desc: 'Yumburger and a toy.', price: 99, pic: 'media/menu/kyum.webp', cat: 'kids', vars: [['Solo',  0],  ['+ Drink',  30]] },
    kbs: { name: 'Burger Steak Kids Meal', desc: 'Burger Steak with rice and a toy.', price: 109, pic: 'media/menu/kbs.webp', cat: 'kids', vars: [['Solo',  0],  ['+ Drink',  30]] },
    knug: { name: '4-pc Chicken Nuggets Kids Meal', desc: 'Four nuggets and a toy.', price: 119, pic: 'media/menu/knug.webp', cat: 'kids', vars: [['Solo',  0],  ['+ Drink',  30]] }
  };
  /* the menu's order on every page */
  var CATS = [['favourites', 'Favourites'], ['breakfast', 'Breakfast'], ['chickenjoy', 'Chickenjoy'], ['burgersteak', 'Burger Steak & Fillet'], ['burgers', 'Burgers'], ['spaghetti', 'Spaghetti & Palabok'], ['supermeals', 'Super Meals'], ['family', 'Family Meals'], ['nuggets', 'Nuggets'], ['sandwiches', 'Sandwiches & Pies'], ['sides', 'Fries & Sides'], ['desserts', 'Desserts'], ['drinks', 'Drinks'], ['kids', 'Kids Meals']];
  var FAVS = ['cj', 'spicy', 'bucket', 'spag', 'palabok', 'yum', 'champ', 'pie'];
  function pic(m) { return m.pic || 'media/m/' + m.img + '.webp'; }
  /* one menu card, the same on home and on the full menu */
  function card(k, i) {
    var m = M[k];
    var seg = m.vars && m.vars.length > 1 ? '<div class="seg" role="group" aria-label="Choose a version">' + m.vars.map(function (v, j) {
      return '<button type="button" class="' + (j ? '' : 'is-on') + '" data-v="' + j + '">' + v[0] + '</button>';
    }).join('') + '</div>' : '';
    return '<article class="card r in" data-id="' + k + '" data-v="0" style="transition-delay:' + ((i || 0) % 8 * 30) + 'ms">' +
      '<div class="card__pic"><img src="' + pic(m) + '" alt="' + m.name + '" loading="lazy">' + (m.tag ? '<span class="card__tag">' + m.tag + '</span>' : m.was ? '<span class="card__tag card__tag--deal">Save ' + peso(m.was - m.price) + '</span>' : '') + '</div>' +
      '<div class="card__body"><h3>' + m.name + '</h3><p>' + m.desc + '</p>' + seg +
      '<div class="card__ft"><span class="card__pp"><span class="card__price">' + peso(m.price) + '</span>' + (m.was ? '<s class="card__was">' + peso(m.was) + '</s>' : '') + '</span><button type="button" class="add" aria-label="Add ' + m.name + '"><svg><use href="#i-plus"/></svg></button></div></div></article>';
  }

  /* ---------- stores ---------- */
  var STORES = [
    { name: 'Ayala Triangle', area: 'Makati City', km: .6, open: [6, 23], drive: false, tags: ['Delivery'] },
    { name: 'Buendia Ave', area: 'Makati City', km: 1.4, open: [0, 24], drive: true, tags: ['Drive-thru', '24 hours'] },
    { name: 'SM Megamall', area: 'Mandaluyong', km: 4.8, open: [10, 22], drive: false, tags: ['Party room'] },
    { name: 'Quezon Ave', area: 'Quezon City', km: 9.2, open: [0, 24], drive: true, tags: ['Drive-thru', '24 hours'] },
    { name: 'Ortigas Center', area: 'Pasig City', km: 6.1, open: [6, 22], drive: false, tags: ['Party room'] },
    { name: 'IT Park', area: 'Cebu City', km: 571, open: [0, 24], drive: true, tags: ['Drive-thru', '24 hours'] },
    { name: 'Bongao', area: 'Tawi-Tawi', km: 1090, open: [7, 21], drive: false, tags: [] }
  ];

  /* the barkada: the same names on the home ticket, the checkout and the pay page */
  var PEOPLE = ['Mika', 'Paolo', 'Bea', 'Jun', 'Ria', 'Carlo', 'Aly', 'Kat', 'Lito', 'Dina', 'Nico', 'Tess', 'Gab', 'Sol', 'Ella', 'Vince', 'Hana', 'Oli', 'Wena', 'Yuri'];

  /* ---------- storage: the bag and the last order travel between pages ---------- */
  function get(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function put(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  var bag = {
    load: function () { return get('jb-bag', []); },
    save: function (lines) { put('jb-bag', lines); },
    group: function (g) { if (g === undefined) return get('jb-group', null); put('jb-group', g); },
    count: function () { return bag.load().reduce(function (s, l) { return s + l.qty; }, 0); },
    clear: function () { put('jb-bag', []); put('jb-group', null); }
  };
  /* the quick add-ons offered in the bag and at checkout */
  var ADDONS = ['rice', 'drink'];
  function addOn(lines, id) {
    var m = M[id], v = m.vars ? m.vars[0][0] : '';
    var line = lines.filter(function (l) { return l.id === id; })[0];
    if (line) line.qty++; else lines.push({ key: id + '|' + v, id: id, variant: v, unit: m.price, qty: 1 });
    return lines;
  }
  function addOnsHTML(lines) {
    return '<p class="addons__h">Add to your order</p><div class="addons__r">' + ADDONS.map(function (id) {
      var m = M[id], have = lines.filter(function (l) { return l.id === id; }).reduce(function (s, l) { return s + l.qty; }, 0);
      return '<button type="button" class="addon" data-add="' + id + '" aria-label="Add ' + m.name.toLowerCase() + ', ' + peso(m.price) + '">' +
        '<img src="' + pic(m) + '" alt=""><span class="addon__t"><b>' + m.name + '</b><small>' + peso(m.price) + (have ? ' · ' + have + ' in bag' : '') + '</small></span>' +
        '<span class="addon__p"><svg><use href="#i-plus"/></svg></span></button>';
    }).join('') + '</div>';
  }
  /* a card's price after its switch changes, the struck-out promo price with it */
  function setPrice(cardEl, m, d) {
    cardEl.querySelector('.card__price').textContent = peso(m.price + d);
    var w = cardEl.querySelector('.card__was'); if (w) w.textContent = peso(m.was + d);
  }
  /* ---------- discounts (sample codes for this concept) ----------
     One promo code at a time. The Senior Citizen and PWD discount follows the
     Philippine rule: VAT is taken off the cardholder's share of the food, then
     20% off what is left. It cannot be combined with a promo code. */
  var PROMOS = {
    JOLLY50: { label: '₱50 off orders of ₱300 or more', min: 300, off: function () { return 50; } },
    BIDA10: { label: '10% off, up to ₱100', min: 0, off: function (sub) { return Math.min(100, Math.round(sub * 0.1)); } },
    FREEDEL: { label: 'Free delivery', min: 0, delivery: true, off: function () { return 0; } }
  };
  function promoCheck(code, sub, mode) {
    var p = PROMOS[(code || '').trim().toUpperCase()];
    if (!p) return { ok: false, msg: 'That code does not work. Check the spelling, or try JOLLY50.' };
    if (sub < p.min) return { ok: false, msg: 'Add ' + peso(p.min - sub) + ' more to use this code.' };
    if (p.delivery && mode !== 'delivery') return { ok: false, msg: 'This code is for delivery orders.' };
    return { ok: true, promo: p, msg: p.label + ' applied.' };
  }
  function priceUp(o) {
    /* o: { sub, fee, mode, code, sc: { on, n, diners } } */
    var rows = [], fee = o.fee, less = 0;
    if (o.sc && o.sc.on) {
      var diners = Math.max(1, o.sc.diners), n = Math.min(o.sc.n, diners);
      var share = o.sub * n / diners, cut = Math.round(share - share / 1.12 * 0.8);
      rows.push({ label: (o.sc.type || 'Senior or PWD') + ' discount' + (diners > 1 ? ' · ' + n + ' of ' + diners + ' diners' : ''), amt: cut });
      less += cut;
    } else if (o.code) {
      var r = promoCheck(o.code, o.sub, o.mode);
      if (r.ok) {
        if (r.promo.delivery) { rows.push({ label: 'Promo ' + o.code + ' · free delivery', amt: fee }); fee = 0; }
        else { var off = r.promo.off(o.sub); rows.push({ label: 'Promo ' + o.code, amt: off }); less += off; }
      }
    }
    return { rows: rows, fee: fee, less: less, total: Math.max(0, o.sub - less + fee) };
  }
  /* what promo prices saved on the lines themselves */
  function lineSavings(lines) {
    return lines.reduce(function (s, l) { var m = M[l.id]; return s + (m && m.was ? (m.was - m.price) * l.qty : 0); }, 0);
  }
  var order = {
    load: function () { return get('jb-order', null); },
    save: function (o) { put('jb-order', o); }
  };
  function ref(p) { return p + '-' + String(Math.floor(200000 + Math.random() * 799999)); }

  /* ---------- season tokens (the inner pages dress the same as home) ---------- */
  var seasons = window.JB_SEASONS || {};
  var S = seasons[window.JB_SEASON_ID] || seasons.everyday;
  if (S && S.tokens) Object.keys(S.tokens).forEach(function (k) { document.documentElement.style.setProperty(k, S.tokens[k]); });

  var tt;
  function toast(msg) {
    var t = $('#toast'); if (!t) return;
    t.textContent = msg; t.classList.add('on');
    clearTimeout(tt); tt = setTimeout(function () { t.classList.remove('on'); }, 2600);
  }

  /* ---------- inner-page chrome: same header, footer, icons and toast as home ---------- */
  var SPRITE = "<svg width=\"0\" height=\"0\" style=\"position:absolute\" aria-hidden=\"true\">\n  <symbol id=\"i-bag\" viewBox=\"0 0 24 24\"><path d=\"M5 8h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8L5 8Z\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linejoin=\"round\"/><path d=\"M9 10V7a3 3 0 0 1 6 0v3\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\"/></symbol>\n  <symbol id=\"i-cal\" viewBox=\"0 0 24 24\"><rect x=\"4\" y=\"5\" width=\"16\" height=\"15\" rx=\"2.5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\"/><path d=\"M4 10h16M9 3v4M15 3v4\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\"/></symbol>\n  <symbol id=\"i-ride\" viewBox=\"0 0 24 24\"><circle cx=\"6\" cy=\"17\" r=\"2.5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\"/><circle cx=\"18\" cy=\"17\" r=\"2.5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\"/><path d=\"M8.5 17h7M15 6h2l3.5 8.5M9 11h5l1.5 6M4 11h5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></symbol>\n  <symbol id=\"i-group\" viewBox=\"0 0 24 24\"><circle cx=\"9\" cy=\"8\" r=\"3.2\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\"/><path d=\"M3 19.5c.6-3.2 3-5 6-5s5.4 1.8 6 5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\"/><path d=\"M15.5 5.2a3 3 0 0 1 0 5.6M17.5 14.8c1.8.6 3 2.2 3.5 4.7\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\"/></symbol>\n  <symbol id=\"i-cake\" viewBox=\"0 0 24 24\"><path d=\"M4 20h16M5 20v-6.5A1.5 1.5 0 0 1 6.5 12h11a1.5 1.5 0 0 1 1.5 1.5V20\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M5 15.5c1.2 1 2.3 1 3.5 0s2.3-1 3.5 0 2.3 1 3.5 0 2.3-1 3.5 0M12 12V8.5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\"/><path d=\"M12 3.5c.9 1 1.3 1.8 1.3 2.5a1.3 1.3 0 0 1-2.6 0c0-.7.4-1.5 1.3-2.5Z\" fill=\"currentColor\"/></symbol>\n  <symbol id=\"i-pin\" viewBox=\"0 0 24 24\"><path d=\"M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21Z\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\"/><circle cx=\"12\" cy=\"9.5\" r=\"2.5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\"/></symbol>\n  <symbol id=\"i-down\" viewBox=\"0 0 24 24\"><path d=\"m7 10 5 5 5-5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></symbol>\n  <symbol id=\"i-arrow\" viewBox=\"0 0 24 24\"><path d=\"M5 12h14m-5-5 5 5-5 5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></symbol>\n  <symbol id=\"i-plus\" viewBox=\"0 0 24 24\"><path d=\"M12 5v14M5 12h14\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\"/></symbol>\n  <symbol id=\"i-minus\" viewBox=\"0 0 24 24\"><path d=\"M5 12h14\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\"/></symbol>\n  <symbol id=\"i-x\" viewBox=\"0 0 24 24\"><path d=\"m6 6 12 12M18 6 6 18\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\"/></symbol>\n  <symbol id=\"i-search\" viewBox=\"0 0 24 24\"><circle cx=\"11\" cy=\"11\" r=\"6.5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\"/><path d=\"m16 16 4 4\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\"/></symbol>\n  <symbol id=\"i-loc\" viewBox=\"0 0 24 24\"><circle cx=\"12\" cy=\"12\" r=\"3\" fill=\"currentColor\"/><circle cx=\"12\" cy=\"12\" r=\"7.5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\"/><path d=\"M12 2v3m0 14v3M2 12h3m14 0h3\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\"/></symbol>\n  <symbol id=\"i-phone\" viewBox=\"0 0 24 24\"><path d=\"M6.5 3.5h3l1.5 4-2 1.3a11 11 0 0 0 6.2 6.2l1.3-2 4 1.5v3a2 2 0 0 1-2.2 2A17 17 0 0 1 4.5 5.7a2 2 0 0 1 2-2.2Z\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linejoin=\"round\"/></symbol>\n  <symbol id=\"i-check\" viewBox=\"0 0 24 24\"><path d=\"m5 12.5 4.5 4.5L19 7.5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></symbol>\n  <symbol id=\"i-tag\" viewBox=\"0 0 24 24\"><path d=\"M3.5 12.2V5A1.5 1.5 0 0 1 5 3.5h7.2a1.5 1.5 0 0 1 1.06.44l7.3 7.3a1.5 1.5 0 0 1 0 2.12l-7.2 7.2a1.5 1.5 0 0 1-2.12 0l-7.3-7.3a1.5 1.5 0 0 1-.44-1.06Z\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linejoin=\"round\"/><circle cx=\"8.2\" cy=\"8.2\" r=\"1.6\" fill=\"currentColor\"/></symbol>\n  <symbol id=\"i-wallet\" viewBox=\"0 0 24 24\"><rect x=\"3.5\" y=\"6.5\" width=\"17\" height=\"13\" rx=\"2.5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\"/><path d=\"M6.5 6.5 15.4 4a1.5 1.5 0 0 1 1.9 1.45V6.5M20.5 11h-3.5a2 2 0 0 0 0 4h3.5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linejoin=\"round\"/></symbol>\n  <symbol id=\"i-user\" viewBox=\"0 0 24 24\"><circle cx=\"12\" cy=\"8.5\" r=\"3.6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\"/><path d=\"M5 20a7 7 0 0 1 14 0\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\"/></symbol>\n  <symbol id=\"i-car\" viewBox=\"0 0 24 24\"><path d=\"M4 16.5V12l2-5h12l2 5v4.5M4 12h16\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linejoin=\"round\"/><path d=\"M4 16.5h16v1.5a1 1 0 0 1-1 1h-1.5a1 1 0 0 1-1-1v-1.5M8 16.5V18a1 1 0 0 1-1 1H5.5a1 1 0 0 1-1-1v-1.5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linejoin=\"round\"/><circle cx=\"7.5\" cy=\"14\" r=\"1\" fill=\"currentColor\"/><circle cx=\"16.5\" cy=\"14\" r=\"1\" fill=\"currentColor\"/></symbol>\n  <symbol id=\"i-clock\" viewBox=\"0 0 24 24\"><circle cx=\"12\" cy=\"12\" r=\"8.5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\"/><path d=\"M12 7.5V12l3 2\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></symbol>\n  <symbol id=\"i-dine\" viewBox=\"0 0 24 24\"><path d=\"M7 3v7a2 2 0 0 0 2 2v9M11 3v7a2 2 0 0 1-2 2M9 3v6M17 21V3c-2.2 1.2-3 3.8-3 7v3h3\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></symbol>\n  <symbol id=\"i-copy\" viewBox=\"0 0 24 24\"><rect x=\"8.5\" y=\"8.5\" width=\"11\" height=\"11\" rx=\"2\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\"/><path d=\"M15.5 8.5V6.5a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h2\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\"/></symbol>\n  <symbol id=\"i-gift\" viewBox=\"0 0 24 24\"><rect x=\"3.5\" y=\"8\" width=\"17\" height=\"4\" rx=\"1\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\"/><path d=\"M5 12v7a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-7M12 8v12M12 8S10.6 4.2 8.3 4.6 7.6 8 12 8Zm0 0s1.4-3.8 3.7-3.4S16.4 8 12 8Z\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linejoin=\"round\"/></symbol>\n</svg>";
  function chrome() {
    if (!document.body.dataset.page) return;
    document.body.insertAdjacentHTML('afterbegin', SPRITE +
      '<header class="bar" id="top"><div class="wrap bar__in">' +
      '<a class="logo" href="index.html" aria-label="Jollibee home"><img src="media/logo.svg" alt="Jollibee" width="120" height="35"></a>' +
      '<nav class="nav" aria-label="Main"><a href="menu.html">Menu</a><a href="index.html#table-sec">Group orders</a><a href="stores.html">Locations</a><a href="party.html">Parties</a><a href="egift.html">Gift Cards</a></nav>' +
      '<div class="bar__end"><a class="bagbtn" href="checkout.html" aria-label="Your bag"><svg><use href="#i-bag"/></svg><span class="bagbtn__n" id="bagCount">' + bag.count() + '</span></a>' +
      '<a class="btn btn--white btn--sm bar__cta" href="menu.html">Order now</a></div></div></header>');
    document.body.insertAdjacentHTML('beforeend',
      '<footer class="foot foot--slim"><div class="wrap">' +
      '<div class="foot__live"><div><p class="foot__call">Call <a href="tel:87000">#8-7000</a></p><p class="foot__s">The Jollibee delivery hotline, or order here and follow it to your door</p></div><a class="btn btn--white" href="menu.html">Order now</a></div>' +
      '<div class="foot__grid"><div><a class="logo" href="index.html"><img src="media/logo.svg" alt="Jollibee" width="120" height="35"></a><p class="foot__p">Bringing joy to every Filipino table since 1978.</p></div>' +
      '<nav aria-label="Order"><h3>Order</h3><a href="menu.html">Full menu</a><a href="index.html#table-sec">Set a table</a><a href="bigorder.html">Big Orders</a><a href="egift.html">e-Gifts</a></nav>' +
      '<nav aria-label="Visit"><h3>Visit</h3><a href="stores.html">Find a store</a><a href="party.html">Kids parties</a><a href="menu.html#breakfast">Breakfast</a></nav>' +
      '<nav aria-label="Company"><h3>Company</h3><a href="about.html">About Jollibee</a><a href="careers.html">Careers</a><a href="franchise.html">Franchising</a><a href="privacy.html">Privacy</a></nav></div>' +
      '<p class="foot__fine">A redesign concept by Monarch Labs. Not affiliated with Jollibee Foods Corporation. Logo and product photos from jollibee.com.ph. Prices are sample figures.</p>' +
      '</div></footer><div class="toast" id="toast" role="status" aria-live="polite"></div>');
    var b = $('.bar');
    addEventListener('scroll', function () { b.classList.toggle('is-scrolled', scrollY > 8); }, { passive: true });
  }
  /* phone and tablet menu: the nav hides at 1100px and below, so a button opens it as a panel */
  function phoneMenu() {
    var bar = document.querySelector('.bar'), nav = bar && bar.querySelector('.nav'), end = bar && bar.querySelector('.bar__end');
    if (!nav || !end || bar.querySelector('.menubtn')) return;
    var links = Array.prototype.slice.call(nav.querySelectorAll('a')).map(function (a) {
      return '<a href="' + a.getAttribute('href') + '"' + (a.getAttribute('aria-current') ? ' aria-current="page"' : '') + '>' + a.textContent + '<svg aria-hidden="true"><use href="#i-arrow"/></svg></a>';
    }).join('');
    end.insertAdjacentHTML('beforeend', '<button type="button" class="menubtn" aria-expanded="false" aria-controls="phoneNav" aria-label="Menu"><i></i><i></i><i></i></button>');
    bar.insertAdjacentHTML('beforeend', '<div class="pnav" id="phoneNav" hidden><nav aria-label="Main">' + links + '</nav><a class="btn btn--red pnav__cta" href="menu.html">Order now<svg><use href="#i-arrow"/></svg></a></div>');
    var btn = bar.querySelector('.menubtn'), panel = bar.querySelector('.pnav');
    function set(open) {
      btn.setAttribute('aria-expanded', open); btn.setAttribute('aria-label', open ? 'Close menu' : 'Menu');
      if (open) { var cur = nav.querySelector('a[aria-current]'), h = cur && cur.getAttribute('href');
        Array.prototype.forEach.call(panel.querySelectorAll('nav a'), function (x) { if (h && x.getAttribute('href') === h) x.setAttribute('aria-current', 'page'); else x.removeAttribute('aria-current'); }); }
      if (open) { panel.hidden = false; requestAnimationFrame(function () { panel.classList.add('is-open'); }); }
      else { panel.classList.remove('is-open'); setTimeout(function () { if (!panel.classList.contains('is-open')) panel.hidden = true; }, 260); }
      document.documentElement.classList.toggle('pnav-open', open);
    }
    btn.addEventListener('click', function () { set(btn.getAttribute('aria-expanded') !== 'true'); });
    panel.addEventListener('click', function (e) { if (e.target.closest('a')) set(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') { set(false); btn.focus(); } });
    document.addEventListener('click', function (e) { if (btn.getAttribute('aria-expanded') === 'true' && !bar.contains(e.target)) set(false); });
    addEventListener('resize', function () { if (innerWidth > 1100) set(false); });
  }
  function dress() { chrome(); phoneMenu(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', dress); else dress();

  /* ---------- the nav marks where you are ---------- */
  function navNow() {
    var links = Array.prototype.slice.call(document.querySelectorAll('.nav a')); if (!links.length) return;
    var file = location.pathname.split('/').pop() || 'index.html';
    var PAGE = { 'menu.html': 'menu.html', 'stores.html': 'stores.html', 'party.html': 'party.html', 'egift.html': 'egift.html', 'bigorder.html': 'index.html#table-sec' };
    function mark(href) { links.forEach(function (a) { var on = !!href && a.getAttribute('href').replace(/^index\.html/, '') === href.replace(/^index\.html/, ''); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); }); }
    if (PAGE[file]) { mark(PAGE[file]); return; }
    if (file !== 'index.html') return;
    /* home: Group orders lights up while its section fills the screen */
    /* a plain position check: IntersectionObserver ignores rootMargin inside some frames (the portfolio viewer) */
    var sec = document.getElementById('table-sec'); if (!sec) return;
    var was = null, ticking = false;
    function check() {
      ticking = false;
      var r = sec.getBoundingClientRect(), h = innerHeight, on = r.top < h * 0.55 && r.bottom > h * 0.45;
      if (on !== was) { was = on; mark(on ? '#table-sec' : null); }
    }
    addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(check); } }, { passive: true });
    addEventListener('resize', check); check();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', navNow); else navNow();

  /* the logo on the home page glides back to the top instead of jumping to a stuck header */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href="#top"]'); if (!a) return;
    e.preventDefault();
    if (location.hash) history.replaceState(null, '', location.pathname + location.search);
    scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  });

    /* ---------- preloader and page transition ----------
     styles.css paints the page red from the first frame; this adds the
     preloader on top (after kahera.co's), lifts it once the page has loaded and
     brings it back before going to another page. The first page of a visit
     plays the full intro; pages after that get a quick version.
     Any page that loads shared.js gets this. Use JB.go(url) for navigation
     done in script so it gets the same transition. */
  var root = document.documentElement, LEAVE = 320;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var first = true;
  try { first = !sessionStorage.getItem('jb-pre'); sessionStorage.setItem('jb-pre', '1'); } catch (err) {}
  /* the bee's head from the logo, inline so the shine can be masked to it on file:// too */
  var BEE = "<path fill-rule=\"evenodd\" clip-rule=\"evenodd\" d=\"M99.6506 24.9522C99.6506 24.9522 97.9537 24.5495 96.6506 24.8985C95.3474 25.2475 94.0849 26.5093 94.2478 28.2676C94.4243 30.0395 96.0261 33.9455 106.451 34.0126C106.451 34.0126 109.737 35.2744 111.868 34.1871C113.999 33.0999 114.515 31.516 114.515 31.516C114.515 31.516 118.845 29.0059 119.823 24.3348C119.823 24.3348 119.877 18.7106 115.587 20.724C115.587 20.724 116.252 14.0797 110.035 14.026L105.827 11.1267L104.931 8.40187C104.931 8.40187 108.121 7.24751 107.782 3.83811C107.442 0.415295 102.854 0.697174 101.022 2.21395C101.022 2.21395 98.999 2.6569 96.5963 7.35489C96.5963 7.35489 91.7773 7.5965 90.3926 10.8985C89.008 14.2005 93.9763 15.6636 95.8768 14.6837L97.0714 15.4086C97.0714 15.4086 97.4515 22.6032 99.6506 24.9522Z\" fill=\"white\"/><path fill-rule=\"evenodd\" clip-rule=\"evenodd\" d=\"M105.502 8.69755C105.706 9.36869 105.882 10.0667 106.099 10.711C106.384 10.6976 106.629 10.7378 106.914 10.7244C106.955 9.77138 107.131 8.92574 107.552 8.16064C107.742 7.82507 107.959 7.51634 108.231 7.22104C108.489 6.95259 108.855 6.65728 109.194 6.59017C109.642 6.49621 110.036 6.71098 110.131 7.03312C110.24 7.43581 110.023 7.86534 109.873 8.14722C109.371 9.08681 108.529 9.62373 108.326 10.8049C108.394 10.872 108.489 10.8452 108.57 10.8586C111.081 11.2345 113.023 12.3351 114.475 13.7714C115.222 14.5096 115.873 15.409 116.362 16.4291C116.851 17.4627 117.204 18.6573 117.244 20.0667C118.9 20.1875 119.62 21.1942 119.932 22.5633C120.285 24.0935 119.823 25.6908 119.253 26.8184C118.113 29.06 116.28 30.8452 114.353 32.2814C114.285 32.3351 114.176 32.5633 114.108 32.6573C113.348 33.8519 112.14 34.6439 110.375 34.872C109.575 34.9794 108.638 34.8989 107.946 34.6975C107.864 34.6707 107.81 34.6439 107.742 34.6304C107.362 34.5499 106.927 34.5499 106.52 34.5096C104.565 34.3217 102.556 34.1606 100.751 33.7982C98.4297 33.3284 96.2714 32.4694 94.9818 30.9257C94.3302 30.1338 93.8279 29.1271 93.8279 27.7848C93.8279 26.4425 94.4931 25.6774 95.3483 25.0063C94.7374 23.57 94.4116 21.664 94.7239 19.7848C94.9411 18.5096 95.3619 17.3821 95.9184 16.4023C96.0406 16.1875 96.1764 15.9325 96.3528 15.7043C96.4071 15.6237 96.5293 15.5163 96.5293 15.5029C96.5293 15.4627 96.2578 15.1808 96.2171 15.1405C96.0813 14.9929 95.9863 14.872 95.8913 14.8049C95.2804 15.1673 94.4931 15.3553 93.665 15.315C92.8641 15.2882 92.0768 15.0063 91.561 14.6976C91.0316 14.3754 90.5429 13.8922 90.2714 13.2747C89.9999 12.6707 89.837 11.8251 90.0406 10.966C90.38 9.6103 91.5338 8.75124 92.6605 8.14722C93.8551 7.50292 95.2261 7.07339 96.7872 6.83178C97.6288 4.46936 99.2171 2.65728 101.43 1.55661C102.204 1.18077 103.045 0.845203 104.036 0.791512C105.312 0.710975 106.208 1.11366 106.887 1.67742C107.565 2.2546 108.081 3.03312 108.231 4.05326C108.407 5.23446 108.013 6.21433 107.511 6.93916C106.968 7.69084 106.262 8.20091 105.502 8.69755ZM106.9 6.8452C107.335 6.32171 107.701 5.65057 107.742 4.83178C107.823 3.59688 107.253 2.71098 106.642 2.13379C106.099 1.62373 105.271 1.23446 104.172 1.30158C103.059 1.36869 102.081 1.77138 101.253 2.22775C100.425 2.68413 99.7329 3.23447 99.1356 3.87876C98.0768 5.0197 97.2623 6.45594 96.7329 8.06668C96.665 8.28144 96.6243 8.61701 96.3528 8.63044C96.2442 8.4291 96.3528 8.18749 96.4071 7.98614C96.4614 7.77138 96.5429 7.55661 96.5972 7.36869C94.3845 7.85191 92.2533 8.46936 91.0723 9.99956C90.665 10.5231 90.3664 11.1673 90.4343 12.0801C90.5157 13.2345 91.2352 14.0398 92.1447 14.4694C93.027 14.8855 94.5745 15.06 95.4976 14.4828C95.1718 14.1472 94.8053 13.8385 94.4524 13.5298C94.1809 13.3016 93.8958 13.0734 93.6243 12.8586C93.5293 12.7915 93.38 12.7378 93.38 12.5902C93.7736 12.6439 94.1266 12.8452 94.4388 13.0197C95.389 13.57 96.1085 14.3351 96.8551 15.0734C97.8868 13.758 99.2714 12.7915 100.86 12.0398C100.602 11.5566 100.262 10.8452 100.167 10.0398C100.032 8.92574 100.235 7.57004 100.995 7.26131C101.457 7.07339 101.851 7.28816 102.013 7.58346C102.529 8.53648 101.837 10.4157 102.312 11.4627C103.262 11.1002 104.348 10.8586 105.57 10.7647C105.353 10.0533 105.122 9.26131 104.946 8.44252C104.81 7.79822 104.62 6.89889 104.742 6.13379C104.756 6.05326 104.728 5.89218 104.864 5.87876C104.986 6.03983 104.973 6.2546 105 6.44252C105.108 7.03312 105.271 7.6103 105.38 8.18749C105.95 7.83849 106.466 7.38212 106.9 6.8452ZM104.389 16.1069C103.724 15.7982 102.869 15.6371 102.041 15.7714C101.253 15.8922 100.642 16.2143 100.099 16.6304C99.027 17.4627 98.4297 18.7378 98.3619 20.4694C98.3347 21.3553 98.5112 22.2814 98.7284 22.9929C98.837 23.3553 98.9456 23.6908 99.0949 24.013C99.2442 24.3486 99.5293 24.6439 99.665 24.966C98.6469 24.7915 97.561 24.6707 96.665 24.9123C95.8098 25.1539 95.1175 25.6506 94.7103 26.3351C94.4931 26.711 94.3438 27.1539 94.3302 27.6371C94.2759 29.2345 95.0497 30.3888 95.8641 31.1405C97.0451 32.2143 98.6198 32.8452 100.493 33.2613C102.339 33.664 104.403 33.8922 106.466 34.0398C106.412 33.9593 106.276 33.8788 106.167 33.7848C106.059 33.6908 105.909 33.5969 105.937 33.4492C106.14 33.3821 106.344 33.5298 106.52 33.5969C107.457 33.9996 108.475 34.4291 109.778 34.4157C111.339 34.4022 112.466 33.758 113.253 32.9794C113.742 32.4962 114.041 31.8653 114.312 31.1808C114.339 31.1002 114.366 30.966 114.461 30.9257C114.57 31.0331 114.489 31.409 114.516 31.5432C114.516 31.5298 114.529 31.5298 114.529 31.5029C115.48 30.8049 116.375 29.9727 117.176 29.0465C117.95 28.1338 118.67 27.1137 119.131 25.9056C119.362 25.2747 119.525 24.5499 119.538 23.7848C119.552 23.0063 119.389 22.268 119.09 21.6908C118.805 21.1271 118.317 20.711 117.692 20.5365C117.136 20.3754 116.511 20.4291 116.036 20.5902C115.873 20.6439 115.751 20.7378 115.588 20.7647C115.656 17.9996 114.584 16.1069 112.955 14.8989C112.412 14.4962 111.611 14.1472 110.728 14.1472C109.724 14.1472 108.882 14.5365 108.353 15.1539\" fill=\"#222221\"/><path fill-rule=\"evenodd\" clip-rule=\"evenodd\" d=\"M114.706 20.8051C114.706 20.8722 114.801 20.7782 114.855 20.8051C115.181 20.993 114.692 21.1675 114.488 21.2614C113.239 21.9192 111.801 22.5366 110.633 23.1943C110.375 22.993 110.199 22.6842 110.022 22.3889C109.52 21.5299 109.126 20.4426 108.95 19.248C108.678 17.4091 109.303 15.9057 110.972 15.7849C111.651 15.7312 112.235 16.0131 112.669 16.3353C113.077 16.6306 113.416 17.0064 113.701 17.4628C114.298 18.3755 114.665 19.4762 114.706 20.8051ZM111.733 19.946C112.113 19.691 112.506 19.4359 112.887 19.1943C113.212 19.7983 113.511 20.4292 113.525 21.342C113.823 21.248 114.081 21.1004 114.353 20.9796C114.285 19.2212 113.647 17.7983 112.656 16.8453C112.33 16.5232 111.882 16.2279 111.366 16.1742C109.371 15.9863 108.991 18.0936 109.466 19.7983C109.52 18.8185 110.267 18.04 111.38 18.1473C111.76 18.1876 112.058 18.3755 112.316 18.5903C112.126 19.0332 111.896 19.5165 111.733 19.946Z\" fill=\"#222221\"/><path fill-rule=\"evenodd\" clip-rule=\"evenodd\" d=\"M106.453 24.375C104.675 24.3079 102.802 24.469 101.227 24.7106C101.051 24.7374 100.67 24.8448 100.657 24.63C100.643 24.4555 100.82 24.469 100.956 24.4018C100.385 23.2743 99.7609 21.8649 100.019 20.2005C100.141 19.4622 100.399 18.8851 100.847 18.4018C101.308 17.9052 102.001 17.4354 102.951 17.5025C103.684 17.5562 104.308 17.9186 104.784 18.3213C106.141 19.5025 106.765 21.8784 106.453 24.375ZM104.526 18.6703C104.078 18.281 103.48 17.8918 102.679 17.9589C100.996 18.0797 100.019 19.9992 100.494 21.9052C100.657 21.0059 101.254 20.0931 102.272 20.0126C102.707 19.9723 103.005 20.0797 103.277 20.2005C103.453 20.281 103.657 20.375 103.779 20.5227C103.562 21.0461 103.345 21.5562 103.127 22.0797C103.589 21.8381 103.969 21.5294 104.444 21.3012C104.865 21.932 105.001 22.9924 104.865 24.026C105.299 24.0394 105.679 23.9992 106.127 24.0126C106.222 21.7307 105.747 19.7441 104.526 18.6703Z\" fill=\"#222221\"/><path fill-rule=\"evenodd\" clip-rule=\"evenodd\" d=\"M110.349 24.5098H110.39C110.661 24.6574 110.851 25.1004 110.716 25.4628C110.539 25.946 109.86 26.2279 109.209 26.201C108.598 26.1742 107.933 25.8923 107.811 25.342C107.987 25.3822 108.15 25.5433 108.381 25.6104C109.1 25.8386 110.227 25.6641 110.43 25.0869C110.525 24.8856 110.444 24.6843 110.349 24.5098Z\" fill=\"#222221\"/><path fill-rule=\"evenodd\" clip-rule=\"evenodd\" d=\"M112.357 30.2139C112.099 31.14 111.271 31.7709 110.117 31.838C109.371 31.8783 108.692 31.6635 108.258 31.328C108.135 31.234 108 31.1132 107.945 30.9655C108.638 31.234 109.194 31.5025 110.131 31.4488C111.095 31.3817 111.801 30.8447 112.276 30.2676C112.289 30.2541 112.303 30.2139 112.33 30.2139H112.357Z\" fill=\"#222221\"/><path fill-rule=\"evenodd\" clip-rule=\"evenodd\" d=\"M112.331 27.6504C112.331 27.6504 111.992 29.5833 111.408 29.9323C110.838 30.2678 109.277 30.8182 107.295 29.4088C107.295 29.4088 107.499 28.4423 112.331 27.6504Z\" fill=\"#DA001C\"/><path fill-rule=\"evenodd\" clip-rule=\"evenodd\" d=\"M115.711 23.9194C115.711 23.906 115.711 23.8925 115.697 23.906C115.304 24.0804 114.801 24.2281 114.258 24.2013C114.096 24.1878 113.933 24.1207 113.756 24.1878C113.783 24.51 114.123 24.51 114.367 24.6174C113.973 25.4362 113.308 26.067 112.548 26.5771C111.788 27.0872 110.905 27.4898 109.901 27.7315C108.381 28.1207 106.304 28.1073 104.688 27.8657C104.132 27.7851 103.589 27.7046 103.154 27.4898C103.182 27.4093 103.263 27.3153 103.29 27.1945C103.317 27.1006 103.372 26.9395 103.249 26.8724C103.086 26.8455 103.032 27.0335 102.951 27.114C102.625 27.4764 102.191 27.718 101.634 27.8254C101.512 27.8523 101.363 27.8523 101.254 27.9462C101.308 28.067 101.485 28.0536 101.593 28.067C101.743 28.0804 101.919 28.067 102.055 28.0536C102.353 28.0268 102.611 27.9059 102.842 27.9059C102.991 27.9059 103.182 27.9731 103.358 28.0268C103.534 28.0804 103.711 28.1341 103.86 28.1744C104.865 28.5234 105.774 28.859 106.616 29.3019C107.715 29.8657 108.801 30.859 110.444 30.5368C111.842 30.2549 112.317 28.9261 112.847 27.7583C113.227 26.9127 113.729 26.0402 114.258 25.3019C114.435 25.0469 114.625 24.7382 114.842 24.5905C115.059 24.4429 115.372 24.3086 115.562 24.1476C115.657 24.0939 115.833 23.9865 115.711 23.9194ZM110.227 30.1341C108.761 30.4429 107.553 29.3825 107.512 29.2885C107.512 29.2885 109.249 28.2415 110.471 29.2214C110.471 29.2214 110.58 29.0066 110.172 28.8053C110.172 28.8053 110.838 27.9596 111.991 28.6174C112.005 28.6174 111.693 29.8254 110.227 30.1341Z\" fill=\"#222221\"/><path fill-rule=\"evenodd\" clip-rule=\"evenodd\" d=\"M99.5698 24.7509C99.5698 24.7509 97.5608 23.9321 95.7418 24.8448C95.7418 24.8448 93.6241 19.6905 97.045 15.6368C97.045 15.6368 98.5246 13.5965 100.968 12.3213L101.823 13.3952C101.823 13.3952 102.149 13.6099 102.054 13.2609C102.054 13.2609 101.878 12.9254 101.742 12.7509C101.606 12.5764 100.887 11.5697 100.71 10.5629C100.534 9.55623 100.52 8.46898 100.751 8.01261C100.982 7.55623 101.362 7.5965 101.538 7.71731C101.715 7.85153 101.932 8.10657 101.796 9.11328C101.66 10.12 101.701 11.0999 101.945 11.6905C102.176 12.2811 102.611 12.7777 102.746 12.8717C102.882 12.9656 103.031 12.9254 102.801 12.5898C102.583 12.2542 102.421 11.9052 102.393 11.7844C102.393 11.7844 104.307 11.0462 106.859 11.0999L106.9 11.8784C106.9 11.8784 106.927 12.0797 107.063 12.0529C107.199 12.026 107.253 11.8918 107.253 11.4891C107.253 11.0864 107.226 9.74415 107.579 8.88509C107.932 8.02603 108.638 7.01932 109.357 6.95221C110.077 6.88509 109.629 7.69046 109.534 7.85153C109.452 8.01261 108.57 9.08643 108.312 9.66361C108.04 10.2274 107.905 10.8448 107.932 11.9052C107.932 11.9052 107.959 12.1871 108.135 12.0931C108.312 11.9992 108.244 11.2341 108.244 11.2341C108.244 11.2341 112.737 11.516 115.303 15.3683C115.303 15.3683 116.783 17.3683 116.796 20.0395C116.796 20.0395 116.009 20.12 115.602 20.5227C115.602 20.5227 115.547 17.3817 113.633 15.6368C111.719 13.9052 110.402 13.9858 109.045 14.6435C109.045 14.6435 107.199 15.6233 107.362 18.8717C107.362 18.8717 105.176 14.8582 101.389 16.0663C101.389 16.0663 99.3527 16.724 98.7554 18.8448C98.1309 20.9791 98.7282 23.0596 99.5698 24.7509Z\" fill=\"#DA001C\"/>";
  var pre = document.createElement('div');
  pre.id = 'pre'; pre.className = first ? '' : 'quick';
  pre.setAttribute('role', 'status'); pre.setAttribute('aria-label', 'Loading Jollibee');
  pre.innerHTML = '<div class="pre-in"><div class="pre-mark"><span class="pre-spot"><i></i></span><span class="pre-pool"></span>' +
    '<span class="pre-bee"><svg viewBox="88.6 0 31.4 35" aria-hidden="true"><defs><g id="preBeeG">' + BEE + '</g>' +
    '<linearGradient id="preShineG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>' +
    '<mask id="preBeeM" style="mask-type:alpha"><use href="#preBeeG"/></mask></defs><use href="#preBeeG"/><g mask="url(#preBeeM)"><rect class="pre-glint" x="78" y="-6" width="9" height="48" fill="url(#preShineG)"/></g></svg></span>' +
    '<img class="pre-food f1" src="media/p/cj.webp" alt=""><img class="pre-food f2" src="media/p/fries.webp" alt=""><img class="pre-food f3" src="media/p/pie.webp" alt=""></div>' +
    '<div class="pre-word" aria-hidden="true">' + 'Jollibee'.split('').map(function (c) { return '<span>' + c + '</span>'; }).join('') + '</div>' +
    '<div class="pre-tape" aria-hidden="true"><i></i></div>' +
    '<div class="pre-msg" aria-hidden="true"><span>Heating up the fryer…</span><span>Plating the Chickenjoy…</span><span>Pouring the gravy…</span></div></div>';
  document.body.appendChild(pre);
  root.classList.add('has-pre');
  function lift() {
    var min = reduce ? 0 : first ? 2200 : 420;
    setTimeout(function () { pre.classList.add('done'); root.classList.add('is-ready'); }, Math.max(0, min - performance.now()));
  }
  if (document.readyState === 'complete') lift(); else addEventListener('load', lift);
  addEventListener('pageshow', function (e) { if (e.persisted) { root.classList.remove('is-leaving'); pre.classList.add('done'); } });
  function go(url) {
    if (root.classList.contains('is-leaving')) return;
    root.classList.add('is-leaving');
    pre.className = 'quick';
    setTimeout(function () { location.href = url; }, reduce ? 0 : LEAVE);
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if ((a.target && a.target !== '_self') || a.hasAttribute('download')) return;
    var url = new URL(a.getAttribute('href'), location.href);
    if (url.protocol !== location.protocol || url.host !== location.host) return;
    if (url.pathname === location.pathname && url.search === location.search) return; /* same page: a #section jump */
    if (!/\.html?$|\/$/.test(url.pathname)) return;
    e.preventDefault();
    go(url.href);
  });

  window.JB = { go: go, setPrice: setPrice, PROMOS: PROMOS, promoCheck: promoCheck, priceUp: priceUp, lineSavings: lineSavings, addOn: addOn, addOnsHTML: addOnsHTML, $: $, $$: $$, peso: peso, M: M, CATS: CATS, FAVS: FAVS, pic: pic, card: card, STORES: STORES, PEOPLE: PEOPLE, bag: bag, order: order, ref: ref, toast: toast, S: S,
    IMG: function (k) { return 'media/m/' + k + '.webp'; }, CUT: function (k) { return 'media/p/' + k + '.webp'; } };
})();
