/* Jollibee concept · season layer
 *
 * The site has one structure and many "editions". An edition never moves
 * sections around; it only fills a fixed set of slots:
 *
 *   tokens    colour variables written onto <html> (accent, table surface, runner)
 *   hero      the dishes that ride the ring around the bee
 *   table     the group-order headline
 *   names     what each table size is called in this edition
 *   decor     ornaments drawn on the table (none for everyday)
 *   feature   the promo band: title, copy, image, CTA
 *   footer    the season line in the footer
 *
 * Only "everyday" is built. The others are listed so the slots are planned,
 * and they stay off until their art and copy are approved.
 * Preview with ?season=<id> once an edition is filled in.
 */
window.JB_SEASONS = {
  everyday: {
    label: 'Everyday',
    live: true,
    tokens: {
      '--accent': '#DA001C',      /* Jollibee red, as on jollibee.com.ph */
      '--accent-deep': '#AE0016',
      '--sun': '#FFC72C',         /* Jollibee yellow */
      '--table': '#DA001C',
      '--runner-a': '#ffffff',
      '--runner-b': '#DA001C'
    },
    hero: { dishes: ['cj', 'spag', 'yum', 'fries', 'pie', 'sundae'] },
    table: { headline: 'Kain tayo. Ilan kayo?' },
    names: { 1: 'Solo Joy', 2: 'Table for two', 3: 'Barkada table', 6: 'Family table', 10: 'Party table' },
    decor: [],
    feature: {
      title: 'Feeding 20? Or 200?',
      copy: 'Book a Big Order ahead for the office, the reunion or the team that just won. One store prepares it and one rider brings it, at the time you pick.',
      cta: 'Plan a Big Order'
    },
    footer: 'Everyday edition'
  },

  /* Planned editions. Same slots, different fill. Not built yet. */
  christmas: { label: 'Christmas', live: false, note: 'Hero lineup led by the Salu-Salo Bucket, parol lights over the red, Noche Buena table with a parol garland, gift-card focus in the bento.' },
  newyear:   { label: 'New Year', live: false, note: 'Media Noche table: twelve round fruits ring the plates, countdown above the headline, Big Order featured for 31 Dec.' },
  lunar:     { label: 'Chinese New Year', live: false, note: 'Round table with a lazy Susan that turns, red and gold tokens, lucky-number bundles (8 seats).' }
};

/* Which edition is on: ?season=<id> first, then the visitor's saved choice. Runs in <head> so the
   page never flashes the wrong edition. */
window.JB_SEASON_ID = (function () {
  var q = new URLSearchParams(location.search).get('season'), saved = null;
  try { saved = localStorage.getItem('jbSeason'); } catch (e) {}
  var id = q || saved;
  return (id && window.JB_SEASONS[id] && window.JB_SEASONS[id].live) ? id : 'everyday';
})();
