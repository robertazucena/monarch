# Monarch — website

Static site. Serve the folder (`python3 -m http.server 8123`); addresses start from the root, so opening the file directly does not work.

`index.html` is the source. Every view, service and project also has a page of its own (`/studio/`, `/services/strategy/`,
`/work/nowhere/` ...), written by `build.py`: projects from `case/`, the rest from `index.html`. After any change to `index.html`, `case/`, `work.js` or `cards.js`:

    python3 build.py          # rewrite the pages, share pictures, sitemap.xml and robots.txt
    python3 build.py --check  # only say whether they are out of date

```
index.html          Hero: service reel (Strategy, Experience, Intelligence, Knowledge, Automation, Creative)
build.py            Writes the pages below
services/ studio/ capabilities/ logistics/ contact/ design-system/ work/<id>/   Written pages: do not edit
capabilities.html, studio.html, contact.html   Older addresses, forwarding to the new ones
styles.css          Site styles      studio.css  Inner-page styles
preload.js          Preloader        hero.js     Reel, menu, scroll steps
work.js             Work view: projects by service   studio.js / contact.js  Inner pages
work/               Project screens (WebP)
case/               Project pages: words (projects.js, halyard.html), drawings (flow.js, ui.js), page (page.html, case.css, case.js), pictures (img/)
prototype/<id>/     Live project prototypes (Pelorus, American Club, Halyard, Helio Energy, DOST, Sentron, DepEd, Howely, DFA, Nowhere, Courtly, Steady, Jollibee)
favicon.svg
```

All concept studies use fictional brands.
