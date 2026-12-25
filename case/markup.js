/* The words and pictures of a project page, for build.py: it writes them into work/<id>/index.html, so a visitor never waits for them.
   Industry, place and services come from work.js. Halyard is written out in halyard.html. */
window.CaseMarkup = (id, own) => {
  "use strict";
  const foot = '<footer class="st-foot"><span>© Monarch 2026 · Manila / Singapore</span><span>PHT / SGT · UTC +8</span></footer>';   /* the same line as on Studio Lab and the others */
  if (own) return own.replace('<!--opening-->', () => Project.opening(id)).replace('<div id="next"></div>', () => Project.next(id) + foot).replace('<figure id="flow"></figure>', () => Flow(id));
  const $ = (s, r) => r.querySelector(s), d = MLWork.project(id), p = PAGES[id];
  const [work, trade] = d.field.split(" · "), cut = trade.lastIndexOf(", "), [a, b] = p.ph || [0, 1], ui = UI[id];
  const fact = (t, v) => `<div><dt>${t}</dt><dd>${v}</dd></div>`;
  const pic = (f, alt, at) => `<img src="/case/img/${id}-${f}.webp" alt="${alt}" loading="lazy"${at ? ` style="object-position:${at}% 50%"` : ""}>`;
  const say = (h, ps) => `<section class="say"><h2>${h}</h2>${ps.map(s => `<p>${s}</p>`).join("")}</section>`;
  /* the project's own moving display from the service pages */
  const t = document.createElement("template"); t.innerHTML = MLCards.card(id, d, ["helion-energy", "cipher", "nowhere"].includes(id) ? 0 : 1);

  return `<div class="wrap">${Project.opening(id)}<section class="intro" aria-label="About the project"><div class="copy">${p.p.map(s => `<p>${s}</p>`).join("")}</div>
      <dl class="facts">${cut > 0 ? fact("Industry", trade.slice(0, cut)) + fact("Location", trade.slice(cut + 2)) : fact("Industry", trade)}${fact("Work", work)}</dl></section>
    ${say("The challenge", p.c)}
    <div class="set"><figure class="cover wide c-still">${pic("wide", p.wide, p.at[2])}</figure></div>
    ${say("Our approach", p.a)}
    <div class="set">
      ${$(".x", t.content).outerHTML}
      <figure class="cover c-still">${pic("still", p.still)}</figure></div>
    ${say(p.u[0], p.u.slice(1))}
    <div class="set">${Flow(id)}</div>
    ${say("The design", p.d)}
    <div class="set"><figure class="cover wide c-still">${pic("phone", `${d.name} on a phone`, p.at[1])}</figure></div>
    ${say("What we built", p.b)}
    <div class="set">
      <figure class="cover wide c-portal brow"><i aria-hidden="true"></i>${pic("long", p.long)}</figure>
      <figure class="cover c-two" style="--t:#E6EAF0"><div class="ph">${pic("m" + a, `${d.name}’s first screen on a phone`)}</div><div class="ph">${pic("m" + b, `${d.name}, another page on a phone`)}</div></figure>
      <figure class="cover c-ui" id="ui" role="img" aria-label="${ui.say}"><svg viewBox="0 0 400 408" aria-hidden="true">${ui.art}</svg></figure></div>
    ${Project.next(id)}${foot}</div>`;
};
