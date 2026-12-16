# Jollibee · redesign concept

Static prototype. Open `index.html` directly (works from file://).

## Why the platform exists
jollibee.com.ph should be the shortest way from "gutom na ako" to food on the table, and the place
families plan their celebrations. Today it's a brochure: six hero banners, no prices, and "Order now"
sends people to GrabFood or foodpanda.

## Why people visit (and where each one lands)
| Job | Where it starts |
|---|---|
| Feel the brand | Hero "Langhap-sarap." (Jollibee's own line). Slide 1 is Christmas: "Maligayang Pasko." over Jollibee's own Christmas film ("Buo ang saya ng Pasko", played through YouTube's player from 0:04, the drive-thru scene), with a Pexels family clip underneath as the fallback, and one Start your order button. Then four favourites (Chickenjoy, Jolly Spaghetti, 2-pc Burger Steak, Palabok Fiesta), one at a time: the colour follows the dish, steam rises off it and the line condenses out of a blur; Add to bag, arrows, swipe, auto-advance. `?hero=bee` shows option 1 (the bee mark on stage with the favourites on a ring). The YouTube film only plays when the site is served over http(s), not from file:// |
| Order for a group, split the bill | Kain tayo. Ilan kayo?, Group meal tab: set how many are eating and a live order ticket prints the set line by line with prices, the total and the Ambagan share per person; pick a set (Handaan, Sulit, Tipid) for the total and each person's share (ambagan); copy it for the group chat |
| Check the menu and prices | Menu: one card per dish, Solo / + Drink / Spicy as a switch |
| Find a store (open now, drive-thru, 24h) | Bento: store finder |
| Book a kids party | Same section, Kids party tab: planner with a live invitation and estimate |
| Track or repeat an order | "May iba pa po?" (the cashier's "anything else?"): four rows, one stage — store map, order route, e-gift, crew badge |
| Send a treat | Bento: e-Gift |
| Feed an office or a reunion | Same section, Big Order tab: sample receipt on a delivery route |

## Season editions
`seasons.js` keeps one structure with fillable slots (tokens, headline, hero lineup, table names, decor, feature band, footer line). `everyday` is the only live edition; Christmas, New Year and Chinese New Year are planned there. A light site-wide Christmas switch was tried and dropped: trims under the header weren't worth a theme. Christmas lives in the hero's first slide instead.

## Brand
- Logo: `media/logo.svg`, the file jollibee.com.ph serves today.
- Colours: red `#DA001C`, deep red `#AE0016`, text `#2E2E2E` / `#5B5B5D`, light grey `#F8F9FA` (all from their CSS); yellow `#FFC72C`.
- Type: their site uses VAG Rounded Next (Monotype, licensed). The stack asks for it first; Nunito stands in where it isn't installed.
- Product photos: official menu images from jollibee.com.ph. `media/m/` are the originals on white (menu cards); `media/p/` are cutouts for the red hero and the table.
- Hero line "Bida ang saya" is Jollibee's own brand line.

The Big Order route map is drawn in code. Crew photo: Jollibee careers page (jollibeefoods.com). Hero photos: jollibee.com.ph news and about pages, cropped. Party decor photo: Lidya Nada, Unsplash. Christmas family clip: Pexels (6289653). The site credits sit behind the ⓘ icon in the home footer. Prices are sample figures.


## Preloader and page transitions

Every page opens on a Jollibee preloader modelled on kahera.co's: a spotlight switches on and sways over the stage, the bee's head flips in like a coin under it (and flips again every few seconds, with a glint running across it), Chickenjoy, fries and a pie burst out of it, the wordmark rises letter by letter, a sun-yellow tape runs and the line under it changes (Heating up the fryer, Plating the Chickenjoy, Pouring the gravy). It then zooms and blurs away. The first page of a visit plays the full intro (about 2 s); after that each page change uses a quick version (about 0.4 s), so moving between pages feels like one site rather than hard cuts. It respects reduced motion and lifts itself after 6 s if a script fails.

**New pages get it automatically** as long as they follow the same template as the others: link `styles.css` in the head and load `shared.js` before the closing body tag. The screen is drawn on `<html>` by CSS, so no extra markup is needed. Links to other `.html` pages are handled for you; when a script needs to change page, call `JB.go('page.html')` instead of setting `location.href`.

## Discounts

All sample, for this concept.

- **Promo prices.** A dish on promo carries a `was` price in `shared.js`. Its card shows a red "Save ₱X" tag and the old price struck through, the bag shows the struck price too, and the menu has an "On promo" filter. Five dishes are set up this way.
- **Promo codes.** Step 3 at checkout takes one code: JOLLY50 (₱50 off orders of ₱300 or more), BIDA10 (10% off up to ₱100) or FREEDEL (free delivery, delivery orders only). Wrong codes, a total below the minimum and a delivery code on a pickup order each get their own message. A code that stops qualifying when the bag changes is removed with a note.
- **Senior Citizen and PWD.** A switch in the same step asks for the type of ID, the ID number and the name on it. The discount follows the Philippine rule: VAT is taken off the cardholder's share of the food, then 20% off what is left (share − share ÷ 1.12 × 0.8). On a group order the share is the subtotal split by the number eating, times the number of cardholders. It cannot be combined with a promo code; turning it on removes the code and says so.
- The summary lists each discount in green and a "You save" line that adds the promo prices and the discounts. The order page and the Ambagan split use the discounted total.

## Full menu

`menu.html` lists 80 dishes in 14 sections, the same ones as jollibee.com.ph/menu: Breakfast, Chickenjoy, Burger Steak & Fillet, Burgers, Spaghetti & Palabok, Super Meals, Family Meals, Nuggets, Sandwiches & Pies, Fries & Sides, Desserts, Drinks and Kids Meals, plus Favourites at the top. Versions of a dish (Solo, + Drink, Spicy, 6-pc or 8-pc) are a switch on one card, not separate listings. There is search, the category bar follows your scroll, and Add goes to the same bag as the home page. The home page shows the eight favourites and links to the full menu. Product names and photos come from jollibee.com.ph (`media/menu/`); descriptions and prices are samples written for this concept.

## Inner pages

All pages share one header, footer, icon set, catalogue, store list and barkada names from `shared.js`, and are built only from the home page's parts (`styles.css`, "Inner pages" section). `pages.js` runs each page; the bag and the last order travel between pages in localStorage.

| Page | Journey |
|---|---|
| `checkout.html` | Bag → delivery or pickup, when, Ambagan split (on by default for a group meal), pay with GCash, Maya, card or cash, details → place order |
| `order.html` | Confirmation and live tracking (Received, Frying, On the way, At your door), route map, rider, Ambagan tracker with the link for the group chat |
| `ambag.html` | What a friend opens from the chat: the order, their share, pick your name, pay; the payer's tracker updates |
| `bigorder.html` | Event, date, time, guests, food builder with a fill for your guest count, delivery or pickup and store, details and payment, live receipt → booked with a reference |
| `party.html` | Prefilled from the home planner: child, package, kids, date, time, party room or home, extras, parent details, live invite and estimate → request sent, copy the invite |
| `egift.html` | Prefilled from the Send joy card (amount, name): amount or your own (₱100 to ₱5,000), three card designs (classic red, gift wrap, sunny), name, from, text or email, a note with ideas, now or on a date, GCash, Maya or card, live card preview → sent or scheduled, with a code and a message to copy |
| `stores.html` | 17 sample stores nearest first, search, Luzon / Visayas / Mindanao, filters (open now, drive-thru, 24 hours, party room, delivery); picking one shows hours, services and Order pickup here, Book a party here, Directions. `?q=` prefills the search (the home finder's Go buttons use it) |
| `careers.html` | Light hero with a swinging crew badge; "A day at the store": a 6:00 to 22:00 timeline, one role per time, the section's light changing with the hour; a three-step application (role cards, store and shifts, about you) with numbers that turn into checks, a live crew badge and a checklist → application sent |
| `franchise.html` | Four steps, then an inquiry: city, kind of site, own, lease or still looking, about you → inquiry sent. No costs are quoted |
| `about.html` | Light hero with the sundae; the year stays pinned (1975, 1978, The bee, Today) and rolls over as the chapters scroll; 1975 is a drawn parlour; a red "Bida ang saya" photo rail; big links that show a picture on hover |
| `privacy.html` | A plain-words notice written for the concept (Data Privacy Act of 2012), with a button that clears the bag from the browser |

Every Order now button opens `menu.html`. Every header and footer link goes to a real page; none point to `#`.
