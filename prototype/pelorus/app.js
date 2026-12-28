/* Pelorus prototype: router, home motion, and the assistant.
   The assistant is scripted on the page: it reads places, sizes, dates and intents
   out of what you type and answers with live-looking quotes, bookings and tracking. */
(function(){
'use strict';
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const money=n=>'S$ '+Math.round(n).toLocaleString('en-SG');
const DAYS=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const fmt=d=>`${DAYS[d.getDay()]} ${d.getDate()} ${MON[d.getMonth()]}`;
const addDays=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const TODAY=(()=>{const d=new Date();d.setHours(9,0,0,0);return d})();
const nextBiz=(d,n=1)=>{let x=addDays(d,n);while(x.getDay()===0||x.getDay()===6)x=addDays(x,1);return x};

/* ---------------- places (bearing and distance from Singapore) ---------------- */
const PLACES=[
  {k:/jakarta|tanjung priok|indonesia/i,name:'Jakarta',port:'Tanjung Priok',cc:'Indonesia',brg:161,nm:482},
  {k:/surabaya/i,name:'Surabaya',port:'Tanjung Perak',cc:'Indonesia',brg:125,nm:750},
  {k:/batam/i,name:'Batam',port:'Batu Ampar',cc:'Indonesia',brg:150,nm:14,ferry:1},
  {k:/johor|\bjb\b/i,name:'Johor Bahru',port:'Pasir Gudang',cc:'Malaysia',brg:345,nm:14,land:1},
  {k:/kuala lumpur|\bkl\b|malaysia/i,name:'Kuala Lumpur',port:'KL',cc:'Malaysia',brg:322,nm:170,land:1},
  {k:/port klang|klang/i,name:'Port Klang',port:'Westport',cc:'Malaysia',brg:315,nm:180,land:1},
  {k:/penang/i,name:'Penang',port:'Butterworth',cc:'Malaysia',brg:320,nm:330,land:1},
  {k:/bangkok|laem chabang|thailand/i,name:'Bangkok',port:'Laem Chabang',cc:'Thailand',brg:350,nm:760,land:1},
  {k:/ho chi minh|saigon|hcmc|vietnam/i,name:'Ho Chi Minh City',port:'Cat Lai',cc:'Vietnam',brg:18,nm:600},
  {k:/manila|philippines/i,name:'Manila',port:'Manila South',cc:'Philippines',brg:52,nm:1290},
  {k:/hong kong|\bhk\b/i,name:'Hong Kong',port:'Kwai Tsing',cc:'Hong Kong',brg:32,nm:1440},
  {k:/shanghai|china/i,name:'Shanghai',port:'Yangshan',cc:'China',brg:30,nm:2200},
  {k:/tokyo|yokohama|japan/i,name:'Tokyo',port:'Yokohama',cc:'Japan',brg:40,nm:2900},
  {k:/sydney|australia/i,name:'Sydney',port:'Port Botany',cc:'Australia',brg:132,nm:3400},
  {k:/melbourne/i,name:'Melbourne',port:'Swanson Dock',cc:'Australia',brg:140,nm:3250},
  {k:/chennai|madras|india\b/i,name:'Chennai',port:'Chennai',cc:'India',brg:298,nm:1580},
  {k:/dubai|jebel ali/i,name:'Dubai',port:'Jebel Ali',cc:'UAE',brg:296,nm:3500},
  {k:/rotterdam|netherlands|europe/i,name:'Rotterdam',port:'Maasvlakte',cc:'Netherlands',brg:305,nm:8300},
  {k:/hamburg/i,name:'Hamburg',port:'Hamburg',cc:'Germany',brg:310,nm:8450},
  {k:/los angeles|\bla\b|long beach|\busa?\b|america/i,name:'Los Angeles',port:'Long Beach',cc:'USA',brg:58,nm:7650}
];
const SG=/singapore|\btuas\b|jurong|pasir panjang|changi|\bsg\b|woodlands|penjuru/i;
const sgName=t=>{const m=t.match(/tuas|jurong|pasir panjang|changi|woodlands|penjuru/i);return m?m[0].replace(/\b\w/g,c=>c.toUpperCase()):'Singapore'};

const WORDN={one:1,a:1,an:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12,twenty:20};
const num=s=>{s=String(s).toLowerCase();return WORDN[s]!=null?WORDN[s]:parseFloat(s)};

/* ---------------- reading a message ---------------- */
function readShipment(t){
  const s={};
  // places in the order they appear
  const hits=[];
  PLACES.forEach(p=>{const m=t.match(p.k);if(m)hits.push({p,i:m.index})});
  hits.sort((a,b)=>a.i-b.i);
  if(hits.length){
    s.place=hits[0].p;
    const fromRe=new RegExp('from\\s+(?:the\\s+)?'+hits[0].p.name.split(' ')[0],'i');
    s.import=fromRe.test(t)||(/\bto\b\s+(singapore|tuas|jurong|pasir panjang|changi|woodlands)/i.test(t));
  }
  s.sg=sgName(t);
  // containers
  let m=t.match(/(\d+|one|two|three|four|five|six|a)\s*(?:[x×]\s*)?(40|20)\s*(?:-?\s*(?:ft|foot|footers?|′|'|hc|hq))/i)||t.match(/(\d+|one|two|three|four|five|six)\s*(?:[x×]\s*)?(40|20)\b/i);
  if(m){s.boxes=num(m[1]);s.box=m[2]}
  else if((m=t.match(/\b(40|20)\s*(?:ft|foot|footer|′|')/i))){s.boxes=1;s.box=m[1]}
  // loose cargo
  if(!s.boxes){
    if((m=t.match(/(\d+(?:\.\d+)?|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|twenty)\s*(pallets?|plts?|skids?)/i))){s.pallets=num(m[1])}
    else if((m=t.match(/(\d+(?:\.\d+)?)\s*(cbm|m3|m³|cubic)/i))){s.cbm=num(m[1])}
    else if((m=t.match(/(\d[\d,]*(?:\.\d+)?)\s*(kg|kilos?|kgs)\b/i))){s.kg=parseFloat(m[1].replace(/,/g,''))}
    else if((m=t.match(/(\d+(?:\.\d+)?)\s*(tons?|tonnes?|t)\b/i))){s.kg=num(m[1])*1000}
    else if((m=t.match(/(\d+)\s*(cartons?|boxes|parcels?|cases?)/i))){s.cartons=num(m[1])}
  }
  if(s.pallets){s.cbm=s.pallets*1.2;s.kg=s.kg||s.pallets*300}
  if(s.cartons){s.cbm=Math.max(.3,s.cartons*.06);s.kg=s.cartons*12}
  if(s.kg&&!s.cbm)s.cbm=Math.max(.2,s.kg/280);
  if(s.cbm&&!s.kg)s.kg=s.cbm*250;
  s.reefer=/cold|frozen|chill|reefer|vaccine|pharma|-\s?\d+\s?°|−\s?\d+|°c|degrees/i.test(t);
  if((m=t.match(/([-−]\s?\d+(?:\.\d+)?)\s?°?\s?c\b/i)))s.temp=m[1].replace('−','-').replace(/\s/g,'');
  else if(s.reefer)s.temp=/frozen|-18/i.test(t)?'-18':'+4';
  s.urgent=/urgent|asap|rush|today|tomorrow|fastest|quick/i.test(t);
  // deadline
  if((m=t.match(/(?:before|by|land(?:s|ing)? by|need it by)\s+(?:the\s+)?(\d{1,2})(?:st|nd|rd|th)?\b/i))){
    let d=new Date(TODAY);d.setDate(+m[1]);if(d<=TODAY)d.setMonth(d.getMonth()+1);s.deadline=d;
  }
  const wd=t.match(/\b(monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/i);
  if(wd){const want=['sunday','monday','tuesday','wednesday','thursday','friday','saturday'].indexOf(wd[1].toLowerCase());let d=addDays(TODAY,1);while(d.getDay()!==want)d=addDays(d,1);s.when=d}
  s.goods=(t.match(/(skincare|cosmetics|seafood|fish|spare parts|electronics|furniture|garments|apparel|machinery|food|wine|coffee|vaccines?|chemicals?|textiles|books)/i)||[])[1];
  return s;
}

/* ---------------- the rate engine ---------------- */
function quote(s){
  const p=s.place,nm=p.nm,opts=[];
  const pick=s.when?nextBiz(addDays(s.when,-1),1):nextBiz(TODAY,2);
  const R=s.reefer?1.45:1;
  if(s.boxes){
    const base=s.boxes*(640+nm*.41)*R;
    const d=Math.ceil(nm/330)+4;
    opts.push({id:'fcl',ic:'i-ship',name:`Sea, ${s.boxes} × ${s.box}′${s.reefer?' reefer':''}`,price:base,days:d});
    if(nm>1200)opts.push({id:'fclx',ic:'i-ship',name:`Sea, premium carrier`,price:base*1.17,days:Math.max(3,d-3)});
    if(nm>2000)opts.push({id:'rail',ic:'i-ship',name:'Sea–air via Dubai',price:base*2.6,days:Math.ceil(d*.55)});
  }else{
    const cbm=Math.max(1,s.cbm||1),kg=s.kg||250;
    if(p.ferry){
      opts.push({id:'ferry',ic:'i-ship',name:s.reefer?'Reefer ferry and truck':'Ferry and truck',price:(Math.ceil(cbm/1.2)*52+190)*R,days:1});
      opts.push({id:'ferryx',ic:'i-ship',name:'Same-day ferry',price:(Math.ceil(cbm/1.2)*74+260)*R,days:0});
    }else{
      if(p.land){
        const pal=Math.ceil(cbm/1.2);
        opts.push({id:'road',ic:'i-truck',name:s.reefer?'Reefer truck':'Truck, shared load',price:(pal*(55+nm*.85)+140)*R,days:Math.ceil(nm/420)+1});
        if(pal>=8)opts.push({id:'ftl',ic:'i-truck',name:'Truck, dedicated',price:(780+nm*4.2)*R,days:Math.max(1,Math.ceil(nm/500))});
      }
      if(!p.land||nm>300){
        opts.push({id:'lcl',ic:'i-ship',name:s.reefer?'Sea, reefer LCL':'Sea LCL',price:(cbm*(26+nm*.052)+110)*R,days:Math.ceil(nm/330)+4});
        if(nm>300&&nm<4000)opts.push({id:'lclx',ic:'i-ship',name:'Sea express',price:(cbm*(26+nm*.052)+110)*1.28*R,days:Math.ceil(nm/330)+1});
      }
      if(nm>150){
        const ch=Math.max(kg,cbm*167);
        opts.push({id:'air',ic:'i-plane',name:s.reefer?'Air, cool chain':'Air',price:(ch*(1.7+nm*.00062)+90)*R,days:nm>2500?3:2});
      }
    }
  }
  opts.forEach(o=>{o.land=addDays(pick,o.days)});
  opts.sort((a,b)=>a.price-b.price);
  let best;
  if(s.deadline){best=opts.find(o=>o.land<=s.deadline)||opts.reduce((a,b)=>a.land<b.land?a:b)}
  else if(s.urgent){best=opts.reduce((a,b)=>a.land<b.land?a:b)}
  else best=opts[0];
  opts.forEach(o=>o.best=o===best);
  return {opts,pick};
}

/* ---------------- shipments ---------------- */
const STEPS={
  sea:['Booked','Picked up','At Pasir Panjang','Sailing','Arrived','Delivered'],
  air:['Booked','Picked up','At Changi','Flying','Customs','Delivered'],
  road:['Booked','Picked up','Woodlands checkpoint','On the road','Customs','Delivered'],
  ferry:['Booked','Loaded','At Batu Ampar','On the ferry','Customs','Delivered']
};
const P=n=>PLACES.find(p=>p.name===n);
const D=n=>fmt(addDays(TODAY,n));

const THREADS=[
  {id:'t1',ref:'PLR-4471',facts:[['Cargo','Skincare · 6 pallets · 1.82 t'],['Route','Pasir Panjang → Tanjung Priok'],['Sails','Thu, weekly LCL'],['All in','S$ 478']],title:'Tuas → Jakarta',kind:'sea',ic:'i-ship',place:P('Jakarta'),mode:'Sea LCL · 6 pallets',status:['On time','ok'],step:2,eta:addDays(TODAY,8),
   docs:[['Commercial invoice',1],['Packing list',1],['TradeNet export permit',1],['BPOM import permit',1],['HS codes',1]],
   msgs:[
    ['me','6 pallets of skincare, Tuas to Jakarta. Has to land by '+D(9)+'.'],
    ['bot',`<p>About 7.2 cbm and 1.8 t. Three ways to make it:</p><div class="opts"><button class="opt opt--best is-picked" disabled><svg><use href="#i-ship"/></svg><span><b>Sea LCL</b><small>Lands ${D(8)}</small></span><b class="opt__p">S$ 478</b></button><button class="opt" disabled><svg><use href="#i-ship"/></svg><span><b>Sea express</b><small>Lands ${D(5)}</small></span><b class="opt__p">S$ 611</b></button><button class="opt" disabled><svg><use href="#i-plane"/></svg><span><b>Air</b><small>Lands ${D(3)}</small></span><b class="opt__p">S$ 3,688</b></button></div>`],
    ['me','Sea LCL. Book it.'],
    ['bot',`<p>Booked as <b>PLR-4471</b>. Pickup ${D(-1)}, 9 to 12 at Tuas. I've drafted the invoice and the BPOM permit; just confirm the HS codes.</p>`],
    ['me','HS codes are 3304.99 for all of it.'],
    ['bot',`<p>Done, all six lines on 3304.99 and both permits filed. Picked up yesterday at 10:42: six pallets, 1.82 t on the scale. They're at Pasir Panjang and sail on Thursday.</p>`]
   ]},
  {id:'t2',ref:'PLR-4462',facts:[['Cargo','Furniture · 2 × 40′ high cube'],['Route','Colombo, then Suez'],['Discharge','Maasvlakte, Rotterdam'],['All in','S$ 6,940']],title:'Singapore → Rotterdam',kind:'sea',ic:'i-ship',place:P('Rotterdam'),mode:'Sea · 2 × 40′',status:['At sea','sea'],step:3,eta:addDays(TODAY,26),
   docs:[['Bill of lading',1],['Commercial invoice',1],['EUR export declaration',1],['Certificate of origin',1]],
   msgs:[
    ['me','Any news on the Rotterdam boxes?'],
    ['bot',`<p>Both boxes passed Colombo at 06:10 this morning on the <i>Maersk Kowloon</i>. Still holding the ${D(26)} arrival at Maasvlakte, and the Suez slot is confirmed.</p>`],
    ['me','Can we get the trucker in Rotterdam lined up?'],
    ['bot',`<p>Booked with our Rotterdam partner for the morning after discharge. I'll send you the delivery window once the ship is 48 hours out.</p>`]
   ]},
  {id:'t3',ref:'PLR-4450',facts:[['Cargo','Spare parts · 180 kg'],['Flight','Direct, Changi → Sydney'],['On hold for','Supplier declaration'],['All in','S$ 1,310']],title:'Changi → Sydney',kind:'air',ic:'i-plane',place:P('Sydney'),mode:'Air · 180 kg',status:['Customs check','warn'],step:4,eta:addDays(TODAY,1),
   docs:[['Air waybill',1],['Commercial invoice',1],['Supplier declaration',0]],
   msgs:[
    ['bot',`<p>Your parts landed in Sydney at 05:55. Australian Border Force has asked for a supplier declaration before release.</p><p>I've drafted it from your invoice. Sign it and it goes straight back to them; release is usually inside two hours.</p>`],
    ['me','What do they need it for?'],
    ['bot',`<p>Two lines were described as "assorted parts". The declaration gives the material and use for each, so they can confirm the 0% duty rate. Nothing's wrong; it's a routine hold.</p>`]
   ]},
  {id:'t4',ref:'PLR-4458',facts:[['Cargo','Frozen seafood · 12 pallets'],['Setpoint','−18°C, logged every 5 min'],['Signed by','A. Rahman, 07:18'],['All in','S$ 1,180']],title:'Batam → Jurong',kind:'ferry',ic:'i-snow',place:P('Batam'),mode:'Reefer · 12 pallets · −18°C',status:['Delivered','done'],step:5,eta:addDays(TODAY,-2),imp:1,
   docs:[['Health certificate',1],['Import permit',1],['Temperature log',1],['Proof of delivery',1]],
   msgs:[
    ['bot',`<p>Delivered to your Jurong cold room at 07:18, signed by A. Rahman. The box held between −18.4°C and −17.6°C the whole way.</p><div class="card"><div class="card__h">Temperature log <span>every 5 min</span></div><div class="card__b"><div class="temp">${Array.from({length:36},(_,i)=>`<i style="height:${40+Math.round(Math.sin(i*.7)*6+Math.cos(i*.31)*5)}%"></i>`).join('')}</div><dl class="kv"><dt>Lowest</dt><dd>−18.4°C</dd><dt>Highest</dt><dd>−17.6°C</dd><dt>Door opened</dt><dd>Once, at customs, 4 min</dd></dl></div></div>`]
   ]}
];
let seq=4472;

/* ---------------- app state ---------------- */
let active=null;
const log=()=>$('[data-log]');

function renderThreads(filter=''){
  const ul=$('[data-threads]');
  const f=filter.trim().toLowerCase();
  ul.innerHTML=THREADS.filter(t=>!f||(t.title+t.ref+t.mode).toLowerCase().includes(f)).map(t=>`
    <li><button class="th${t===active?' is-on':''}${t.fresh?' is-new':''}" data-th="${t.id}">
      <span class="th__ic"><svg><use href="#${t.ic}"/></svg></span>
      <span class="th__t">${esc(t.title)}</span><span class="th__ref">${t.ref||'New'}</span>
      <span class="th__s ${t.status[1]}"><i></i>${esc(t.status[0])} · ${esc(t.mode)}</span>
    </button></li>`).join('');
  THREADS.forEach(t=>t.fresh=false);
}

function stepsFor(t){return STEPS[t.kind]||STEPS.sea}

function renderHead(){
  const h=$('[data-chathead]');
  if(!active.ref){h.innerHTML=`<h1>New shipment</h1><span>Not booked yet</span><span class="pill">Draft</span>`;return}
  h.innerHTML=`<h1>${esc(active.title)}</h1><span>${active.ref} · ${esc(active.mode)}</span><span class="pill pill--${active.status[1]}">${esc(active.status[0])}</span>`;
}

function renderDetail(){
  const el=$('[data-detail]');
  if(!active.ref&&!active.state.q){
    // nothing quoted yet: show what's already moving and a few live sample prices, so the panel is useful from the start
    const live=THREADS.filter(t=>t.ref);
    const lanes=['Jakarta','Kuala Lumpur','Bangkok'].map(n=>{
      try{const q=quote(readShipment('6 pallets from Tuas to '+n));const o=q.opts.find(x=>x.best);return {n,o}}catch(e){return null}
    }).filter(Boolean);
    el.innerHTML=`<p class="detail__empty">Start with what's moving. It lands on the plot above as soon as it's quoted.</p>
      <h3>Moving now</h3>
      <ul class="fleet">${live.map(t=>`<li><button type="button" data-th="${t.id}"><span class="fleet__dot ${t.status[1]}"></span><span class="fleet__t"><b>${esc(t.place.name)}</b><small>${esc(t.status[0])} · ${t.ref}</small></span><span class="fleet__b">${String(t.place.brg).padStart(3,'0')}° · ${t.place.nm.toLocaleString()} nm</span></button></li>`).join('')}</ul>
      ${lanes.length?`<h3>This week from Tuas · 6 pallets</h3><ul class="fleet fleet--lanes">${lanes.map(({n,o})=>`<li><button type="button" data-say="6 pallets from Tuas to ${n}"><span class="fleet__t"><b>${n}</b><small>${esc(o.name)} · lands ${fmt(o.land)}</small></span><span class="fleet__b">${money(o.price)}</span></button></li>`).join('')}</ul>`:''}
      ${desk()}`;
    return;
  }
  if(!active.ref){
    const q=active.state.q,p=q.s.place;
    el.innerHTML=`<div class="detail__route">${esc(q.s.import?p.name:q.s.sg)} <svg><use href="#i-arrow"/></svg> ${esc(q.s.import?q.s.sg:p.name)}</div>
      <p class="detail__sub">Quoted, not booked · ${q.opts.length} options</p>
      <h3>Best fit</h3><dl class="kv"><dt>Mode</dt><dd>${esc(q.opts.find(o=>o.best).name)}</dd><dt>All in</dt><dd>${money(q.opts.find(o=>o.best).price)}</dd><dt>Lands</dt><dd>${fmt(q.opts.find(o=>o.best).land)}</dd><dt>Bearing</dt><dd>${p.brg}° · ${p.nm.toLocaleString()} nm</dd></dl>
      ${desk()}`;
    return;
  }
  const steps=stepsFor(active);
  el.innerHTML=`<div class="detail__route">${esc(active.title.replace('→','')).replace(/\s{2,}/,' ')}</div>
    <p class="detail__sub">${esc(active.mode)} · ${active.ref}</p>
    ${active.facts?`<h3>Shipment</h3><dl class="kv">${active.facts.map(([k,v])=>`<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>`:''}
    <h3>${active.step>=5?'Delivered':'Lands'} ${fmt(active.eta)}</h3>
    <ol class="steps">${steps.map((s,i)=>`<li class="${i<active.step?'done':i===active.step?'now':''}"><span>${s}</span></li>`).join('')}</ol>
    <h3>Documents</h3>
    <div class="docs">${active.docs.map(([n,ok])=>`<span class="doc${ok?'':' doc--todo'}"><svg><use href="#${ok?'i-check':'i-doc'}"/></svg>${esc(n)}</span>`).join('')}</div>
    ${desk()}`;
  // fix the route line to show arrow
  const r=$('.detail__route',el);
  const [a,b]=active.title.split('→').map(x=>x.trim());
  r.innerHTML=`${esc(a)} <svg><use href="#i-arrow"/></svg> ${esc(b)}`;
}
const desk=()=>`<div class="desk"><span class="avatar">ML</span><span><b>Mei Lin Tan</b><small>Your coordinator · online</small></span><button class="btn btn--line" type="button" data-say="Can someone call me?">Call me</button></div>`;

/* radar */
const rScale=nm=>180*Math.log(1+nm/40)/Math.log(1+9000/40);
function renderRadar(){
  const g=$('[data-blips]');
  const items=THREADS.filter(t=>t.place&&(t.ref||t===active&&t.state.q));
  g.innerHTML=items.map(t=>{
    const r=Math.max(16,rScale(t.place.nm)),a=t.place.brg*Math.PI/180;
    const x=(r*Math.sin(a)).toFixed(1),y=(-r*Math.cos(a)).toFixed(1);
    const anchor=x>0?'start':'end',dx=x>0?10:-10;
    return `<g class="blip${t===active?' is-on':''}${t.pop?' is-new':''}" data-th="${t.id}"><line x1="0" y1="0" x2="${x}" y2="${y}"/><circle cx="${x}" cy="${y}" r="5"/><text x="${+x+dx}" y="${+y+3}" text-anchor="${anchor}">${t.place.name}</text></g>`;
  }).join('');
  items.forEach(t=>t.pop=false);
  const rd=$('[data-radar-read]');
  rd.textContent=active.place?`${active.place.brg}° · ${active.place.nm.toLocaleString()} nm`:'—';
}

function setSuggest(list){
  $('[data-suggest]').innerHTML=list.map(s=>`<button type="button" class="chip" data-say="${esc(s)}">${esc(s)}</button>`).join('');
}
function suggestFor(){
  if(!active.ref&&!active.state.q)return setSuggest(['6 pallets of skincare to Jakarta','Frozen seafood, Batam to Jurong, Friday','180 kg to Sydney, urgent']);
  if(!active.ref)return setSuggest(['Book the best fit','Anything cheaper?','What if it\'s 10 pallets?']);
  if(active.status[1]==='warn')return setSuggest(['Sign the declaration','What do they need it for?','Call me']);
  if(active.step>=5)return setSuggest(['Send me the proof of delivery','Book the same again for next week']);
  return setSuggest([`Where is ${active.ref}?`,'Which documents are still open?','Can someone call me?']);
}

function openThread(t){
  active=t;
  const L=log();L.innerHTML='';
  if(!t.msgs.length){
    L.innerHTML=`<div class="welcome"><h2>What's moving?</h2><p>Say it the way you'd tell a colleague: what it is, how much, from where to where, and when it has to land. Pelorus fills in the rest and shows you the options.</p></div>`;
  }else{
    L.insertAdjacentHTML('beforeend',`<div class="chat__day">${t.ref||'Draft'} · thread</div>`);
    t.msgs.forEach(([w,h])=>L.insertAdjacentHTML('beforeend',bubble(w,h)));
  }
  renderThreads($('[data-search]').value);renderHead();renderDetail();renderRadar();suggestFor();
  requestAnimationFrame(()=>{L.scrollTop=L.scrollHeight});
}
function bubble(w,h){
  if(w==='me')return `<div class="msg msg--me"><p>${esc(h)}</p></div>`;
  if(w==='desk')return `<div class="msg msg--bot msg--desk"><span class="msg__who">Mei Lin · Pelorus desk</span>${h}</div>`;
  return `<div class="msg msg--bot">${h}</div>`;
}
function newThread(){
  const t={id:'n'+Date.now(),ref:null,title:'New shipment',kind:'sea',ic:'i-plus',place:null,mode:'Draft',status:['Draft','done'],step:0,msgs:[],state:{},docs:[],fresh:1};
  THREADS.unshift(t);openThread(t);return t;
}

/* sending */
let busy=false;
async function say(text){
  text=text.trim();if(!text||busy)return;
  busy=true;
  const L=log();
  $('.welcome',L)?.remove();
  active.msgs.push(['me',text]);
  L.insertAdjacentHTML('beforeend',bubble('me',text));
  L.scrollTop=L.scrollHeight;
  try{await respond(text)}finally{busy=false}
}

async function botSay(html,{delay=650,who='bot'}={}){
  const L=log();
  const ty=document.createElement('div');ty.className='msg msg--bot'+(who==='desk'?' msg--desk':'');
  ty.innerHTML=(who==='desk'?'<span class="msg__who">Mei Lin · Pelorus desk</span>':'')+'<div class="typing"><i></i><i></i><i></i></div>';
  L.appendChild(ty);L.scrollTop=L.scrollHeight;
  await sleep(reduce?0:delay);
  ty.remove();
  active.msgs.push([who,html]);
  L.insertAdjacentHTML('beforeend',bubble(who,html));
  const el=L.lastElementChild;
  if(!reduce){ // stream the first paragraph word by word
    const p=el.querySelector('p');
    if(p&&p.childElementCount===0){
      const words=p.textContent.split(' ');p.textContent='';
      for(let i=0;i<words.length;i++){p.textContent+=(i?' ':'')+words[i];if(i%3===0){L.scrollTop=L.scrollHeight;await sleep(16)}}
    }
  }
  L.scrollTop=L.scrollHeight;
  return el;
}

function optsHTML(q){
  return `<div class="opts">${q.opts.map((o,i)=>`<button type="button" class="opt${o.best?' opt--best':''}" data-pick="${i}"><svg><use href="#${o.ic}"/></svg><span><b>${esc(o.name)}</b><small>${o.days===0?'Lands same day, ':'Lands '}${fmt(o.land)}</small></span><b class="opt__p">${money(o.price)}</b></button>`).join('')}</div>`;
}
function sizeLine(s){
  if(s.boxes)return `${s.boxes} × ${s.box}-foot ${s.boxes>1?'containers':'container'}`;
  const parts=[];
  if(s.pallets)parts.push(`${s.pallets} pallet${s.pallets>1?'s':''}`);
  else if(s.cartons)parts.push(`${s.cartons} cartons`);
  parts.push(`about ${(Math.round((s.cbm||1)*10)/10).toString()} cbm`);
  if(s.kg)parts.push(s.kg>=1000?`${(Math.round(s.kg/100)/10)} t`:`${Math.round(s.kg)} kg`);
  return parts.join(', ');
}

async function doQuote(s,{requote}={}){
  const q=quote(s);
  q.s=s;
  active.state.q=q;
  active.place=s.place;
  const p=s.place,from=s.import?p.name:s.sg,to=s.import?s.sg:p.name;
  if(!active.ref){active.title=`${from} → ${to}`;active.mode=s.boxes?`${s.boxes} × ${s.box}′`:(s.pallets?`${s.pallets} pallet${s.pallets>1?'s':''}`:sizeLine(s).split(',')[0]);active.ic=s.reefer?'i-snow':(q.opts.find(o=>o.best).ic);active.pop=1}
  const n=q.opts.length;
  let intro=requote?`Redrawn for ${sizeLine(s)}.`:`${cap(sizeLine(s))}${s.goods?` of ${s.goods}`:''}, ${from} to ${to}.`;
  if(s.reefer)intro+=` Held at ${s.temp.replace('-','−')}°C, logged every five minutes.`;
  const lead=s.deadline?` ${n===1?'One way':cap(words(n))+' ways'} to land by ${fmt(s.deadline)}:`:s.urgent?` Fastest first in mind; ${words(n)} options:`:` ${cap(words(n))} options, all in:`;
  const missing=!s.pallets&&!s.boxes&&!s.cbm&&!s.kg&&!s.cartons;
  const body=`<p>${esc(intro+lead)}</p>${optsHTML(q)}<p class="hint" style="font-size:13px;color:var(--ink-3)">${missing?'I assumed one pallet; tell me the size and I\'ll redraw. ':''}Pickup ${fmt(q.pick)} from ${esc(s.import?p.port:s.sg)}. Prices include handling, permits and duty filing.</p>`;
  await botSay(body,{delay:900});
  renderThreads($('[data-search]').value);renderHead();renderDetail();renderRadar();suggestFor();
}
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const words=n=>['no','one','two','three','four','five'][n]||String(n);

async function doBook(i){
  const q=active.state.q;if(!q)return;
  const o=q.opts[i];
  $$('.opt[data-pick]',log()).forEach(b=>{b.disabled=true;if(+b.dataset.pick===i)b.classList.add('is-picked')});
  // persist disabled state in history
  for(let k=active.msgs.length-1;k>=0;k--){
    const m=active.msgs[k];
    if(m[1].includes('data-pick=')){
      m[1]=m[1].replace(new RegExp(`class="opt([^"]*)" data-pick="${i}"`),`class="opt$1 is-picked" data-pick="${i}"`).replace(/<button type="button" class="opt/g,'<button type="button" disabled class="opt');
      break;
    }
  }
  const ref='PLR-'+(seq++);
  const s=q.s,p=s.place;
  active.ref=ref;
  active.kind=o.ic==='i-plane'?'air':o.ic==='i-truck'?'road':p.ferry?'ferry':'sea';
  active.ic=s.reefer?'i-snow':o.ic;
  active.mode=`${o.name.split(',')[0]} · ${active.mode}`;
  active.status=['Booked','ok'];active.step=0;active.eta=o.land;
  const dest=s.import?'Singapore':p.cc;
  const permits=permitsFor(s);
  active.docs=[['Commercial invoice',0],['Packing list',0],...permits.map(x=>[x,0])];
  active.fresh=0;active.pop=1;
  const body=`<p>Booked as ${ref}. ${o.days===0?'Same-day crossing':'Pickup'} ${fmt(q.pick)}, 9 to 12, lands ${fmt(o.land)} at ${money(o.price)} all in.</p>
    <div class="card"><div class="card__h"><svg><use href="#${o.ic}"/></svg>${esc(active.title)} <span>${ref}</span></div>
    <div class="card__b"><dl class="kv"><dt>Mode</dt><dd>${esc(o.name)}</dd><dt>Pickup</dt><dd>${fmt(q.pick)}, 09:00–12:00</dd><dt>Lands</dt><dd>${fmt(o.land)}</dd><dt>Bearing</dt><dd>${p.brg}° · ${p.nm.toLocaleString()} nm</dd></dl></div>
    <div class="card__f"><button class="btn btn--ink" type="button" data-say="Which documents are still open?">See documents</button><button class="btn btn--line" type="button" data-toast="Added to your calendar">Add pickup to calendar</button></div></div>
    <p>I've drafted the commercial invoice and packing list from this thread, plus ${permits.length>1?'the '+permits.join(' and '):'the '+permits[0]} for ${esc(dest)}. Upload your supplier invoice and I'll check the HS codes.</p>`;
  await botSay(body,{delay:1100});
  renderThreads($('[data-search]').value);renderHead();renderDetail();renderRadar();suggestFor();
  toast(`${ref} booked and added to your dial`);
  bumpLive();
}
function permitsFor(s){
  const p=s.place,out=[];
  if(s.import){out.push('TradeNet import permit');if(s.reefer||/seafood|fish|food/i.test(s.goods||''))out.push('SFA health certificate');return out}
  out.push('TradeNet export permit');
  if(p.cc==='Indonesia'&&/skin|cosmetic/i.test(s.goods||''))out.push('BPOM import permit');
  else if(p.cc==='Indonesia')out.push('Indonesian import declaration (PIB)');
  else if(p.cc==='Australia')out.push('Supplier declaration');
  else if(p.cc==='Malaysia')out.push('K1 customs form');
  else if(/Netherlands|Germany/.test(p.cc))out.push('EU export declaration');
  else out.push('Certificate of origin');
  return out;
}

function trackCard(t){
  const steps=stepsFor(t);
  const pct=Math.round((t.step/(steps.length-1))*100);
  return `<div class="card"><div class="card__h"><svg><use href="#${t.ic}"/></svg>${esc(t.title)} <span>${t.ref}</span></div><div class="card__b">
    <div class="bar"><i style="width:${Math.max(6,pct)}%"></i></div>
    <ol class="steps" style="margin-top:8px">${steps.map((s,i)=>`<li class="${i<t.step?'done':i===t.step?'now':''}"><span>${s}</span>${i===t.step?`<span>now</span>`:''}</li>`).join('')}</ol></div></div>`;
}

async function respond(text){
  const t=text.toLowerCase();
  const ref=text.match(/plr-?\s?(\d{4})/i);
  const q=active.state.q;

  // talk to a person
  if(/call me|human|person|someone|agent|speak to|talk to/i.test(t)){
    await botSay(`<p>Passing this thread to Mei Lin on the Jurong desk. She can see everything above, so you won't have to repeat yourself.</p>`,{delay:600});
    await botSay(`<p>Hi Rachel, Mei Lin here. I've got ${active.ref?esc(active.ref):'your thread'} open. I'll ring you on your mobile in about two minutes, or just reply here if that's easier.</p>`,{delay:1800,who:'desk'});
    return;
  }
  // booking from a pending quote
  if(q&&!active.ref&&/book|go with|take|that one|first|cheapest|fastest|best|yes|confirm|do it/i.test(t)){
    let i=q.opts.findIndex(o=>o.best);
    if(/cheap/i.test(t))i=0;
    else if(/fast|quick|air/i.test(t))i=q.opts.indexOf(q.opts.reduce((a,b)=>a.land<b.land?a:b));
    else if(/express/i.test(t))i=Math.max(0,q.opts.findIndex(o=>/express|premium|same-day/i.test(o.name)));
    else if(/truck|road/i.test(t))i=Math.max(0,q.opts.findIndex(o=>o.ic==='i-truck'));
    else if(/sea|lcl|ship/i.test(t))i=Math.max(0,q.opts.findIndex(o=>o.ic==='i-ship'));
    else if(/second/i.test(t))i=Math.min(1,q.opts.length-1);
    return doBook(i);
  }
  // re-quote with a new size or a cheaper/faster ask
  if(q&&!active.ref){
    const s2=readShipment(text);
    if(s2.pallets||s2.boxes||s2.cbm||s2.kg||s2.cartons){
      const s={...q.s};['pallets','boxes','box','cbm','kg','cartons'].forEach(k=>delete s[k]);
      Object.assign(s,Object.fromEntries(Object.entries(s2).filter(([k,v])=>['pallets','boxes','box','cbm','kg','cartons'].includes(k)&&v)));
      if(s2.place)s.place=s2.place;
      return doQuote(s,{requote:true});
    }
    if(/cheap|lower|less/i.test(t)){
      const o=q.opts[0];
      return botSay(`<p>${esc(o.name)} at ${money(o.price)} is the floor on this lane this week. If ${fmt(addDays(o.land,3))} works, I can consolidate with Thursday's box and take about 12% off. Want that?</p>`);
    }
    if(/fast|sooner|quicker|earlier/i.test(t)){
      const o=q.opts.reduce((a,b)=>a.land<b.land?a:b);
      return botSay(`<p>Fastest is ${esc(o.name)}, landing ${fmt(o.land)} for ${money(o.price)}. Say "book the fastest" and it's done.</p>`);
    }
  }
  // tracking
  if(ref||/where|track|status|eta|arriv|news|update/i.test(t)){
    const target=ref?THREADS.find(x=>x.ref&&x.ref.endsWith(ref[1])):(active.ref?active:THREADS.find(x=>x.ref));
    if(!target){return botSay(`<p>I can't find PLR-${esc(ref[1])} on your account. It may be under another company; send me the bill of lading number and I'll look it up.</p>`)}
    const steps=stepsFor(target);
    const line=target.step>=5?`Delivered ${fmt(target.eta)}.`:`${steps[target.step]} right now, landing ${fmt(target.eta)}.`;
    const extra=target.status[1]==='warn'?' It\'s waiting on one signature for customs; everything else is clear.':target.status[1]==='sea'?' Passed Colombo this morning, on schedule.':'';
    await botSay(`<p>${esc(target.ref)}, ${esc(target.title)}: ${esc(line+extra)}</p>${trackCard(target)}`);
    return;
  }
  // documents and permits
  if(/permit|customs|invoice|hs code|paperwork|docs?\b|document|declaration|sign/i.test(t)){
    if(/sign/i.test(t)&&active.status[1]==='warn'){
      active.docs=active.docs.map(([n])=>[n,1]);active.status=['Released','ok'];active.step=5;
      await botSay(`<p>Signed and sent to Border Force at ${new Date().toTimeString().slice(0,5)}. They released it eleven minutes later; it's on the truck to your Alexandria warehouse now.</p>`,{delay:1200});
      renderThreads();renderHead();renderDetail();return;
    }
    const s=readShipment(text);
    if(s.place&&!active.ref){
      const list=permitsFor({...s,goods:s.goods||(/cosmetic|skin/i.test(t)?'cosmetics':'')});
      return botSay(`<p>For ${esc(s.goods||'that')} to ${esc(s.place.cc)} you'll need a commercial invoice, a packing list${list.map(x=>', '+x).join('')}. I prepare all of them from the booking; you only confirm HS codes and sign.</p><div class="docs">${['Commercial invoice','Packing list',...list].map(n=>`<span class="doc"><svg><use href="#i-doc"/></svg>${esc(n)}</span>`).join('')}</div>`);
    }
    if(active.ref){
      const open=active.docs.filter(d=>!d[1]);
      return botSay(open.length?`<p>${open.length} still open on ${esc(active.ref)}: ${esc(open.map(d=>d[0]).join(', '))}. Upload a supplier invoice with the paperclip and I'll fill the rest.</p><div class="docs">${active.docs.map(([n,ok])=>`<span class="doc${ok?'':' doc--todo'}"><svg><use href="#${ok?'i-check':'i-doc'}"/></svg>${esc(n)}</span>`).join('')}</div>`:`<p>Everything on ${esc(active.ref)} is filed and accepted. Nothing for you to do.</p>`);
    }
  }
  // a new shipment
  let s=readShipment(text);
  if(s.place&&active.state.partial&&!s.pallets&&!s.boxes&&!s.cbm&&!s.kg&&!s.cartons){s=readShipment(active.state.partial+' to '+text);active.state.partial=null}
  if(s.place){
    if(active.ref){ // start a fresh thread for a new shipment
      const msg=active.msgs.pop();log().lastElementChild?.remove();
      newThread();active.msgs.push(msg);$('.welcome',log())?.remove();log().insertAdjacentHTML('beforeend',bubble('me',msg[1]));
    }
    if(!s.pallets&&!s.boxes&&!s.cbm&&!s.kg&&!s.cartons){s.pallets=1;s.cbm=1.2;s.kg=300}
    return doQuote(s);
  }
  if(/pallet|cbm|kg|container|40|20ft|ship|send|move|quote|price|how much/i.test(t)){
    active.state.partial=text;
    return botSay(`<p>Happy to price that. Where's it going, or coming from? A city or port is enough, for example Jakarta, Port Klang or Rotterdam.</p>`);
  }
  if(active.state.partial){
    const s2=readShipment(active.state.partial+' to '+text);
    if(s2.place){active.state.partial=null;if(!s2.pallets&&!s2.boxes&&!s2.cbm&&!s2.kg&&!s2.cartons){s2.pallets=1;s2.cbm=1.2;s2.kg=300}return doQuote(s2)}
  }
  if(/proof of delivery|pod/i.test(t))return botSay(`<p>Here's the signed proof of delivery for ${esc(active.ref||'this shipment')}.</p><div class="docs"><span class="doc"><svg><use href="#i-doc"/></svg>POD-${(active.ref||'PLR').slice(4)}.pdf</span></div>`);
  if(/same again|repeat|again/i.test(t)&&active.place){
    const s3={place:active.place,import:!!active.imp,sg:'Jurong',pallets:12,cbm:14.4,kg:3600,reefer:/reefer|−/i.test(active.mode),temp:'-18'};
    const nt=newThread();nt.msgs.push(['me',text]);log().innerHTML=bubble('me',text);return doQuote(s3);
  }
  if(/^(hi|hello|hey|good (morning|afternoon|evening))/i.test(t))return botSay(`<p>Hi Rachel. What are we moving today? Tell me what it is, roughly how much, and where it's going.</p>`);
  if(/thank/i.test(t))return botSay(`<p>Anytime. I'll message you here when anything changes.</p>`);
  return botSay(`<p>I can quote and book freight, track shipments, and prepare permits. Try something like "8 pallets to Port Klang on Friday", "where is PLR-4462?" or "which permits for cosmetics to Indonesia?". Type "call me" for a person.</p>`);
}

/* ---------------- toast & live ---------------- */
let toastT;
function toast(msg){const t=$('[data-toaster]');t.textContent=msg;t.classList.add('is-on');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('is-on'),2600)}
function bumpLive(){const el=$('[data-live-count]');el.textContent=+el.textContent+1}

/* ---------------- home ---------------- */
// the hero answers while you type: the same reader and rate engine the assistant uses
function liveQuote(text){
  const el=$('[data-live-q]');if(!el)return;
  const s=readShipment(text),ref=(text.match(/PLR-?\s?(\d{4})/i)||[])[1],t=ref&&THREADS.find(x=>x.ref==='PLR-'+ref);
  let html,go='#/ask?q='+encodeURIComponent(text);
  if(t){go='#/track?ref='+t.ref;html=`<svg><use href="#${t.ic}"/></svg><span><b>${esc(t.title)}</b> ${esc(t.status[0])}, ${t.step>=stepsFor(t).length-1?'arrived':'lands'} ${fmt(t.eta)}</span><b class="live-q__go">Track it</b>`}
  else if(s.place&&(s.boxes||s.cbm||s.kg||s.reefer)){
    const o=quote(s).opts.find(x=>x.best);
    html=`<svg><use href="#${o.ic}"/></svg><span><b>${esc(o.name)}</b> ${s.import?'from':'to'} ${esc(s.place.name)}, lands ${fmt(o.land)}</span><b class="live-q__go">${money(o.price)}</b>`;
  }else if(text.trim())html=`<span class="live-q__wait">${s.place?`${esc(s.place.name)}. How much is moving?`:'Reading your message. Add a place and an amount for a price.'}</span>`;
  else{go='#/ask';html='<span class="live-q__wait">Say what’s moving and where, and the price appears here.</span>'}
  if(el.dataset.h===html)return;
  el.dataset.h=html;el.href=go;el.innerHTML=html;
}
function typer(){
  const inp=$('[data-typer]');if(!inp)return;
  const lines=['6 pallets of skincare, Tuas to Jakarta','2 × 40′ to Rotterdam, first week of January','12 pallets of frozen seafood, Batam to Jurong','Where is PLR-4471?','180 kg of spare parts to Sydney, urgent'];
  inp.addEventListener('input',()=>liveQuote(inp.value));
  inp.addEventListener('focus',()=>{if(!inp.value){inp.placeholder='What’s moving, from where, to where?';liveQuote('')}});
  if(reduce){inp.placeholder=lines[0];liveQuote(lines[0]);return}
  let li=0,ci=0,hold=0;
  setInterval(()=>{
    if(document.activeElement===inp||inp.value||document.hidden)return;
    if(hold>0){if(--hold===0){li=(li+1)%lines.length;ci=0;liveQuote('')}return}
    const L=lines[li];ci++;
    inp.placeholder=L.slice(0,ci);
    if(ci>=L.length){hold=95;liveQuote(L)}
  },42);
  liveQuote('');
}
// hero film: sharp on big screens, light on phones; the still stays for reduced motion and data saver
function heroFilm(){
  const v=$('[data-hero-video]');if(!v)return;
  const phone=matchMedia('(max-width:700px)').matches,wide=innerWidth*devicePixelRatio>2100;
  if(phone)v.poster='media/hero-poster-phone.webp';
  if(reduce||navigator.connection?.saveData)return;
  v.src=phone?'media/hero-phone.mp4':wide?'media/hero-1440.mp4':'media/hero-1080.mp4';
  new IntersectionObserver(([en])=>{en.isIntersecting?v.play().catch(()=>{}):v.pause()},{threshold:.05}).observe(v);
}

// back on Home: the film starts from its first frame, the same picture that sits behind it, and the panel waits for it
function filmReady(){
  const v=$('[data-hero-video]');if(reduce||!v||!v.src)return;
  const shown=new Promise(r=>v.requestVideoFrameCallback?v.requestVideoFrameCallback(r):v.addEventListener('seeked',r,{once:true}));
  v.currentTime=0;v.play().catch(()=>{});
  return Promise.race([shown,sleep(900)]);
}

/* pricing calc */
function initCalc(){
  const to=$('[data-c-to]');if(!to)return;
  const pick=['Jakarta','Kuala Lumpur','Batam','Bangkok','Ho Chi Minh City','Manila','Sydney','Shanghai','Rotterdam'];
  to.insertAdjacentHTML('beforeend','<div>'+pick.map((n,k)=>`<label><input class="sr" type="radio" name="c-to" value="${n}"${k?'':' checked'}><span>${n}</span></label>`).join('')+'</div>');
  const out=$('[data-c-out]'),go=$('[data-c-go]'),qty=$('[data-c-qty]'),steps=$$('[data-c-step]');
  const city=()=>$('input:checked',to).value,words=()=>`${qty.value} pallet${qty.value>1?'s':''}, Tuas to ${city()}`;
  let chosen=null,q;                 // the visitor's pick is kept while they change the lane or size; until then the best fit leads
  const mark=()=>{
    const k=Math.max(0,q.opts.findIndex(o=>chosen?o.id===chosen:o.best)),o=q.opts[k];
    $$('input',out).forEach((el,n)=>{el.checked=n===k});
    go.href='#/ask?q='+encodeURIComponent(words())+'&book='+o.id;
    $('[data-c-gol]').textContent=`Book ${o.name}`;$('[data-c-gop]').textContent=money(o.price);
  };
  const run=()=>{
    const n=+qty.value;
    qty.style.setProperty('--p',(n-1)/23);steps[0].disabled=n===1;steps[1].disabled=n===24;
    $('[data-c-say]').textContent=words()+'.';
    q=quote({place:P(city()),sg:'Tuas',pallets:n,cbm:n*1.2,kg:n*300});
    $('[data-c-info]').innerHTML=`<b>Picked up ${fmt(q.pick)}</b><span>About ${+(n*1.2).toFixed(1)} cbm, ${+(n*.3).toFixed(1)} t</span>`;
    if(chosen&&!q.opts.some(o=>o.id===chosen))chosen=null;
    out.innerHTML=q.opts.map(o=>`<label class="opt${o.best?' opt--best':''}"><input class="sr" type="radio" name="c-opt" value="${o.id}"><svg><use href="#${o.ic}"/></svg><span><b>${esc(o.name)}</b><small>${o.days===0?'Same day':o.days+(o.days===1?' day':' days')} · lands ${fmt(o.land)}</small></span><b class="opt__p">${money(o.price)}</b></label>`).join('');
    mark();
  };
  out.addEventListener('change',ev=>{chosen=ev.target.value;mark()});
  steps.forEach(b=>b.addEventListener('click',()=>{qty.value=+qty.value+ +b.dataset.cStep;run()}));
  to.addEventListener('change',run);qty.addEventListener('input',run);run();
}

/* ---------------- router ---------------- */
function parse(){
  const h=location.hash.replace(/^#\/?/,'');
  const [path,qs]=h.split('?');
  const params=new URLSearchParams(qs||'');
  if(path==='terms'||path==='privacy')return {view:'legal',params,anchor:path};
  if(path==='what-moves'||path==='sectors')return {view:'home',params,anchor:'what-moves'};
  return {view:['ask','pricing','track','desk','contact'].includes(path)?path:'home',params};
}
let appBooted=false;
if('scrollRestoration' in history)history.scrollRestoration='manual';
function toSpot(){
  const {anchor}=parse(),el=anchor==='what-moves'&&document.getElementById(anchor);
  window.scrollTo({top:el?el.getBoundingClientRect().top+scrollY+(innerWidth>700?20:-12):0,behavior:'instant'});
}
function route(){
  const {view,params,anchor}=parse();
  $$('.view').forEach(v=>v.hidden=v.dataset.view!==view);
  $$('[data-nav]').forEach(a=>a.classList.toggle('is-on',a.dataset.nav===(anchor==='what-moves'?'moves':view)));
  document.body.classList.toggle('is-app',view==='ask');
  document.body.dataset.view=view;
  $('#top').classList.remove('is-open');
  toSpot();
  onScroll();
  if(view==='ask'){
    if(!appBooted){appBooted=true;openThread(THREADS[0])}
    const q=params.get('q');
    if(q){
      history.replaceState(null,'','#/ask');
      if(active.msgs.length||active.ref)newThread();
      const pre=params.get('book');
      say(q).then(()=>{                // came from the price calculator with an option already chosen
        const k=pre&&active.state.q?active.state.q.opts.findIndex(o=>o.id===pre):-1;
        if(k<0||busy)return;
        const line=`Book the ${active.state.q.opts[k].name}.`;
        busy=true;active.msgs.push(['me',line]);log().insertAdjacentHTML('beforeend',bubble('me',line));log().scrollTop=log().scrollHeight;
        doBook(k).finally(()=>busy=false);
      });
    }
    setTimeout(()=>$('#app-ask')?.focus({preventScroll:true}),300);
  }
  if(view==='track')renderTrack(params.get('ref'));
  if(view==='legal'){
    $$('[data-legal]').forEach(l=>l.classList.toggle('is-on',l.dataset.legal===anchor));
    const t=document.getElementById(anchor);if(t&&anchor==='privacy')window.scrollTo(0,t.getBoundingClientRect().top+scrollY-110);
  }
  document.title=({home:'Pelorus · Book freight in one message',ask:'Ask Pelorus',pricing:'Pricing · Pelorus',track:'Track a shipment · Pelorus',desk:'The desk · Pelorus',contact:'Contact · Pelorus',legal:(anchor==='privacy'?'Privacy':'Terms')+' · Pelorus'})[view];
}
function onScroll(){
  const home=document.body.dataset.view==='home';
  const f=$('.hero__frame');
  const on=home&&f&&window.scrollY<f.getBoundingClientRect().height-90+0*0;
  document.body.classList.toggle('on-photo',!!on);
}

/* ---------------- track ---------------- */
const TIMES=['09:12','10:42','16:20','06:10','05:55','07:18'];
// the dial: Singapore at the centre, every shipment on its real bearing, distance on a log scale
const RINGS=[[100,'100 nm'],[1000,'1,000'],[10000,'10,000']];
const dist=nm=>54+176*Math.min(1,Math.log10(Math.max(nm,10)/10)/3);
function trackMap(sel){
  const at=t=>{const r=dist(t.place.nm),a=t.place.brg*Math.PI/180;return [Math.sin(a)*r,-Math.cos(a)*r]};
  let ticks='';
  for(let a=0;a<360;a+=5)ticks+=`<line y1="-250" y2="${a%30?-244:-238}" transform="rotate(${a})"/>`;
  const line=t=>{
    const [x,y]=at(t),on=t===sel,p=t.step<3?0:t.step===3?.5:1,k=t.imp?1-p:p;
    const sx=x*k,sy=y*k,[ax,ay]=t.imp?[x,y]:[0,0],len=Math.hypot(sx-ax,sy-ay);
    const right=x>=0,far=Math.hypot(x,y)>150;
    return `<g class="dl${on?' is-on':''}" data-track="${t.ref}"><line class="hit" x2="${x}" y2="${y}"/><line class="route" x2="${x}" y2="${y}"/>
      ${on?`<line class="done" x1="${ax}" y1="${ay}" x2="${sx}" y2="${sy}" style="--len:${len.toFixed(1)}"/>`:''}
      <circle class="pt" cx="${x}" cy="${y}" r="5"/>${on?`<circle class="ship" cx="${sx}" cy="${sy}" r="9"/>`:''}
      <text class="big" x="${x+(far?0:right?14:-14)}" y="${y+(far?(y>0?26:-14):5)}" text-anchor="${far?'middle':right?'start':'end'}">${esc(t.place.name)}</text></g>`;
  };
  const list=THREADS.filter(t=>t.ref&&t.place);
  return `<svg viewBox="-280 -280 560 560" role="img" aria-label="${sel?`${esc(sel.title)}, bearing ${sel.place.brg} degrees, ${sel.place.nm.toLocaleString()} nautical miles`:'Shipments by direction and distance from Singapore'}">
    <circle class="face" r="250"/><g class="ticks">${ticks}</g>
    ${RINGS.map(([n,l])=>`<circle class="ring" r="${dist(n).toFixed(1)}"/><text class="rl" y="${(-dist(n)-5).toFixed(1)}" text-anchor="middle">${l}</text>`).join('')}
    ${[['N',0,-262],['E',266,5],['S',0,274],['W',-266,5]].map(([c,x,y])=>`<text class="card-pt" x="${x}" y="${y}" text-anchor="middle">${c}</text>`).join('')}
    ${list.filter(t=>t!==sel).map(line).join('')}${sel&&sel.place?line(sel):''}
    <circle class="home" r="6"/><text class="big" x="-14" y="5" text-anchor="end">Singapore</text>
  </svg>`;
}
function renderTrack(ref){
  ref=ref||'PLR-4471';              // never an empty page: open on the sample shipment
  const out=$('[data-track-out]'),inp=$('#track-ref');
  const key=(ref||'').toUpperCase().replace(/\s+/g,'');
  inp.value=ref?key:'';
  $$('.track__form [data-track]').forEach(c=>c.classList.toggle('is-on',c.dataset.track===key));
  const t=THREADS.find(x=>x.ref&&(x.ref===key||x.ref.replace('PLR-','')===key));
  $('[data-track-map]').innerHTML=trackMap(t);
  if(!t){
    out.innerHTML=`<div class="trk__none"><h2 class="h3">Nothing on ${esc(key)} yet.</h2><p>References start with PLR- and four digits. You'll find yours at the top of the thread and on every document. Still stuck? <a href="#/ask?q=${encodeURIComponent('I can\'t find my shipment '+key)}">Ask Pelorus</a>.</p></div>`;
    return;
  }
  const steps=stepsFor(t),last=steps.length-1,prog=Math.min(1,t.step/last);
  const days=Math.round((t.eta-TODAY)/864e5);
  const when=i=>i<=t.step?`${D(i-t.step)} · ${TIMES[i]}`:`Expected ${D(Math.round(days*(i-t.step)/(last-t.step)))}`;
  const [a,b]=t.title.split('→').map(x=>x.trim());
  out.innerHTML=`<article class="trk">
    <div class="trk__main">
      <div class="trk__top"><span class="pill pill--${t.status[1]}">${esc(t.status[0])}</span><span class="trk__ref">${t.ref}</span></div>
      <h2 class="trk__route">${esc(a)} <svg><use href="#i-arrow"/></svg> ${esc(b)}</h2>
      <p class="trk__mode">${esc(t.mode)}</p>
      <div class="trk__eta"><span>${t.step>=last?'Delivered':'Lands'}</span><b class="cond">${fmt(t.eta)}</b></div>
      <div class="trk__bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(prog*100)}" aria-label="Journey progress"><i style="width:${(prog*100).toFixed(0)}%"></i></div>
      <ol class="trk__ev">${steps.map((st,i)=>`<li class="${i<t.step?'done':i===t.step?'now':''}"><span>${esc(st)}</span><time>${when(i)}</time></li>`).join('')}</ol>
    </div>
    <aside class="trk__side">
      <h3>Shipment</h3>
      <dl class="trk__facts">${(t.facts||[]).map(([k,v])=>`<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
      <h3>Documents</h3>
      <div class="docs">${t.docs.map(([n,ok])=>`<span class="doc${ok?'':' doc--todo'}"><svg><use href="#${ok?'i-check':'i-doc'}"/></svg>${esc(n)}</span>`).join('')}</div>
      <a class="btn btn--line" href="#/ask?q=${encodeURIComponent('Where is '+t.ref+'?')}">Ask about this shipment <svg><use href="#i-arrow"/></svg></a>
    </aside>
  </article>`;
}
document.addEventListener('submit',e=>{
  const f=e.target;
  if(f.matches('[data-track-form]')){
    e.preventDefault();
    const v=f.ref.value.trim();
    if(!v){f.ref.focus();return}
    location.hash='#/track?ref='+encodeURIComponent(v);
  }
  if(f.matches('[data-note-form]')){
    e.preventDefault();
    toast(`Sent. ${f.name.value.split(' ')[0]||'Thanks'}, the desk will reply within the hour.`);
    f.reset();
  }
});
document.addEventListener('click',e=>{
  const c=e.target.closest('[data-track]');
  if(c){location.hash='#/track?ref='+c.dataset.track;}
});

/* ---------------- wiring ---------------- */
document.addEventListener('submit',e=>{
  const f=e.target;
  if(f.matches('[data-composer]')){
    e.preventDefault();
    const v=f.querySelector('input').value.trim()||f.querySelector('input').placeholder;
    location.hash='#/ask?q='+encodeURIComponent(v);
  }
  if(f.matches('[data-appcomposer]')){
    e.preventDefault();
    const i=f.querySelector('input');const v=i.value;i.value='';say(v);
  }
});
document.addEventListener('click',e=>{
  const a=e.target.closest('[data-ask]');
  if(a){location.hash='#/ask?q='+encodeURIComponent(a.dataset.ask);return}
  const sy=e.target.closest('[data-say]');
  if(sy){say(sy.dataset.say);return}
  const pk=e.target.closest('[data-pick]');
  if(pk&&!pk.disabled&&!busy){
    const o=active.state.q.opts[+pk.dataset.pick];
    busy=true;active.msgs.push(['me',`Book the ${o.name}.`]);log().insertAdjacentHTML('beforeend',bubble('me',`Book the ${o.name}.`));
    doBook(+pk.dataset.pick).finally(()=>busy=false);return;
  }
  const th=e.target.closest('[data-th]');
  if(th&&!busy){const t=THREADS.find(x=>x.id===th.dataset.th);if(t&&t!==active)openThread(t);return}
  if(e.target.closest('[data-new]')&&!busy){if(active.msgs.length||active.ref)newThread();$('#app-ask').focus();return}
  if(e.target.closest('[data-attach]')){toast('supplier-invoice.pdf attached');if(!busy)say('Here is the supplier invoice.');return}
  const tt=e.target.closest('[data-toast]');if(tt){toast(tt.dataset.toast);return}
  if(e.target.closest('[data-menu]')){const t=$('#top');t.classList.toggle('is-open');e.target.closest('[data-menu]').setAttribute('aria-expanded',t.classList.contains('is-open'));}
});
$('[data-search]')?.addEventListener('input',e=>renderThreads(e.target.value));

// home panels: hover or focus opens one
$$('[data-panels] .panel').forEach(p=>{
  const on=()=>{$$('[data-panels] .panel').forEach(x=>x.classList.toggle('is-on',x===p))};
  p.addEventListener('mouseenter',on);p.addEventListener('focus',on);
});

// scroll reveal: each section's components arrive one by one, left to right, like the page entrance
const REVEAL='.h2,.h3,.lede,.points li,.demo,.demo__go,.chapter__panel p,.chapter__panel .btn,.chapter__photo,.panel,.channels__list>li,.composer--cta,.cta__small,.split-head>*,.crew>li,.facts>div,.office';
const io=new IntersectionObserver(es=>es.forEach(en=>{
  if(!en.isIntersecting)return;
  const sec=en.target;io.unobserve(sec);
  playIn([...sec.querySelectorAll(REVEAL)],80);
  sec.classList.add('is-in');
  setTimeout(()=>$('.demo',sec)?.classList.add('is-play'),700);
}),{threshold:.15});
$$('[data-reveal]').forEach(el=>io.observe(el));

addEventListener('scroll',onScroll,{passive:true});
$$('[data-d]').forEach(el=>{el.textContent=D(+el.dataset.d)});
typer();heroFilm();
// questions: the height eases open and shut, and turns round cleanly if clicked midway
$$('.faq details').forEach(d=>{
  const sum=$('summary',d);let an,open=d.open;
  sum.addEventListener('click',e=>{
    if(reduce)return;
    e.preventDefault();
    const from=d.offsetHeight;an?.cancel();
    open=!open;d.open=true;d.classList.toggle('is-open',open);
    const cs=getComputedStyle(d),edge=d.offsetHeight-d.clientHeight;
    const to=edge+(open?d.scrollHeight:sum.offsetHeight+parseFloat(cs.paddingTop)+parseFloat(cs.paddingBottom));
    d.style.overflow='hidden';
    an=d.animate({height:[from+'px',to+'px']},{duration:380,easing:'cubic-bezier(.22,1,.36,1)'});
    an.onfinish=()=>{d.open=open;d.style.overflow='';an=null};
  });
  d.addEventListener('toggle',()=>{if(!an){open=d.open;d.classList.toggle('is-open',open)}});   // opened by the browser, e.g. find in page
});
initCalc();route();

// preloader: on load, refresh and every page change the needle takes a bearing, settles on north, then the panel lifts
const loader=$('[data-loader]'),needle=$('.loader__needle',loader);
const PAGE={home:'Platform',ask:'Ask Pelorus',pricing:'Pricing',track:'Track',desk:'The desk',contact:'Contact',legal:'Legal'};
function takeBearing(){
  // needle and readout share one easing: a quick swing, a small overshoot past north, then settle
  const from=(Math.random()<.5?-1:1)*(120+Math.random()*150),deg=$('[data-loader-deg]'),t0=performance.now(),D=1050;
  const ease=p=>{const c=1.4;return 1+(c+1)*(p-1)**3+c*(p-1)**2};
  (function tick(now){
    const p=Math.min(1,(now-t0)/D),a=from*(1-ease(p));
    needle.style.transform=`rotate(${a}deg)`;
    deg.textContent=String(Math.round((a%360+360)%360)%360).padStart(3,'0')+'°';
    if(p<1)requestAnimationFrame(tick);
  })(t0);
}
// what enters, per page; sorted by position so they arrive one by one from left to right
const STAGGER={
  all:'.top .brand,.top .nav a,.top__r>.live,.top__r>.btn',
  home:'.hero__copy .display,.hero__lede,.composer--hero',
  ask:'.threads,.chat,.side',
  pricing:'[data-view=pricing] .h1,[data-view=pricing] .lede,.plans>*',
  track:'[data-view=track] .h1,[data-view=track] .lede,.track__map,.track__form .composer__row,.track__form .chip,.trk__main,.trk__side,.trk__none',
  desk:'[data-view=desk] .h1,[data-view=desk] .page__head .lede,.handoff>li',
  contact:'[data-view=contact] .h1,[data-view=contact] .lede,.ways>li,.note-form',
  legal:'[data-view=legal] .h1,.legal__flag,.legal__nav,.legal__body'
};
const STEP=120;                       // gap between one component and the next
function playIn(els,start=0){
  if(reduce)return;
  els.map(el=>({el,r:el.getBoundingClientRect()})).filter(o=>o.r.width)
    .sort((a,b)=>(document.body.dataset.view==='home'?0:Math.round(a.r.left/60)-Math.round(b.r.left/60))||a.r.top-b.r.top)
    .forEach(({el},i)=>el.animate(
      {opacity:[0,1],translate:['-32px 0','0 0']},
      {duration:850,delay:start+i*STEP,easing:'cubic-bezier(.2,.7,.2,1)',fill:'backwards'}
    ));
}
let first=true;                       // the menu bar enters once, on load; it stays put between pages
function stagger(){
  const view=document.body.dataset.view;
  const sel=(first?STAGGER.all+',':'')+STAGGER[view];first=false;
  playIn([...document.querySelectorAll(sel)].filter(el=>{
    const r=el.getBoundingClientRect();return r.top<innerHeight&&r.bottom>0;
  }),220);
}
let clearT;
function lift(){
  if(first)toSpot();
  stagger();
  loader.classList.add('is-out');
  document.documentElement.classList.remove('is-loading');
  clearT=setTimeout(()=>{loader.classList.add('no-tr');loader.classList.remove('is-on','is-out');loader.getBoundingClientRect();loader.classList.remove('no-tr')},750);
}
if(reduce){setTimeout(lift,350)}
else{
  takeBearing();
  const minShow=sleep(1250),loaded=new Promise(r=>document.readyState==='complete'?r():addEventListener('load',r,{once:true}));
  Promise.race([Promise.all([minShow,loaded]),sleep(3200)]).then(lift);
}
// the page only ever changes behind a closed panel; the latest click wins
let curView=parse().view,going=0;
addEventListener('hashchange',async()=>{
  const v=parse().view,shut=loader.classList.contains('is-on')&&!loader.classList.contains('is-out');
  if(v===curView&&!(v==='home'&&!shut)){if(!shut)route();return}
  curView=v;const me=++going;
  $('[data-loader-to]').textContent=PAGE[v];
  clearTimeout(clearT);
  loader.classList.remove('is-out');loader.classList.add('is-on');
  if(!reduce&&!shut)takeBearing();
  await sleep(reduce?260:820);
  if(me!==going)return;
  try{route()}catch(err){console.error(err)}   // whatever happens on a page, the panel still opens
  await Promise.all([sleep(reduce?60:420),v==='home'?filmReady():0]);
  if(me===going)lift();
});

// background videos: only play while on screen; stay on the poster frame for reduced motion
$$('[data-bgvideo]').forEach(v=>{
  if(reduce){v.removeAttribute('autoplay');v.pause();return}
  new IntersectionObserver(([en])=>{en.isIntersecting?v.play().catch(()=>{}):v.pause()},{threshold:.05}).observe(v);
});

})();
