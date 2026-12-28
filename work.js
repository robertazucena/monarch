/* Monarch — the work behind each service.
   "See the work" (or the word itself) opens the service's projects the way every page change works here: the preloader's
   panel covers, the work view is drawn under it on the service's own colours, the panel lifts. Closing is the same way back,
   on whichever service was open. The services menu, or "Next service" at the end, switch category with a crossfade.
   Each service is a category of projects, written as Monarch studies (overview, challenge / insight / solution, the four-phase
   approach, what we built). A project opens in two columns: its live HTML prototype (prototype/<id>/) on the left with four
   more screens (work/<id>-n.webp) below it, and the study on the right in its own scroll; picking a screen loads that page in
   the prototype. */
(() => {
  "use strict";
  const S = {
    pelorus: { name: "Pelorus", field: "Product design · Freight forwarding, Singapore", status: "2026",
      title: "A freight forwarder you book in one message: say what’s moving, and it prices, books and tracks it in the same thread.",
      caps: ["Brand", "Conversational product design", "Web design", "Prototype"],
      pages: [["Home", "index.html"], ["Ask Pelorus", "index.html#/ask"], ["What we move", "index.html#/what-moves"], ["Track", "index.html#/track?ref=PLR-4471"], ["Pricing", "index.html#/pricing"], ["The desk", "index.html#/desk"]],
      overview: "Pelorus is a concept freight forwarder out of Singapore where the whole service is a conversation. A shipper writes what’s moving the way they’d tell a colleague, and Pelorus reads the cargo, the lane and the deadline, prices it across 41 carriers and books the best fit, then files the permits and keeps every update in the same thread on the web, WhatsApp or email. The name is the sighting compass on a ship’s bridge, so the site takes bearings from Singapore: every shipment sits on a dial by its real direction and distance, from the chat to tracking. Behind the assistant, nine coordinators pick up anything it isn’t sure about.",
      story: ["Booking freight still means forms, quote requests and a wait for someone to email back, and a small importer loses a day before they even know the price.",
        "Shippers already describe a shipment in one sentence. <em>That sentence is the booking</em>; everything else is the forwarder’s job.",
        "Make the message the product: one thread that quotes, books, files and tracks, with a real desk a reply away."],
      steps: [["Research", "Mapped how Singapore businesses ship: LCL and full boxes from Tuas and Pasir Panjang, air from Changi, trucks over the Causeway, reefers from Batam, and the TradeNet permits each one needs."],
        ["Direction", "A pelorus as the idea: bearings and distances from Singapore, a loaded ship on open water and a cool paper, with one yellow for the next step to take."],
        ["Conversation", "Wrote the threads first: how a request is read back, how options are offered, what the assistant hands to a person, and what it says when it isn’t sure."],
        ["Build", "Hand-built in HTML, CSS and JavaScript as one hash-routed site that opens from a file, with a sentence parser, live quotes and SVG bearing plots, no libraries."]],
      built: [["Ask Pelorus", "A working chat that reads a sentence into cargo, lane and date, prices three options, books one and carries the shipment through its stages."],
        ["Bearing plot", "Every shipment on a dial by its real bearing and distance from Singapore, beside a summary of the cargo, the route, the documents and the coordinator."],
        ["Tracking without login", "Any reference opens its route on a bearing map, its stages with times, and the documents still open."],
        ["Pricing and the desk", "A calculator that writes the sentence as you pick a lane and a size, then books the price you choose, and a page for the nine coordinators who read every thread the assistant hands over."]] },
    "american-club": { name: "The American Club Singapore", field: "Web design · Private members’ club, Singapore", status: "2026",
      title: "A warmer front door for a club founded in 1948: walk through its rooms, see this week, and book a tour.",
      caps: ["Art direction", "Web design", "13 pages, desktop and phone", "Prototype"],
      pages: [["Home", "index.html"], ["This week", "index.html#whats-on"], ["The Club index", "index.html#club"], ["Membership", "pages/membership.html"], ["Reciprocal clubs", "pages/membership.html#reciprocal"], ["Membership finder", "pages/membership.html#fit"]],
      overview: "A concept redesign of The American Club Singapore’s website, written for the family deciding whether to join. The home page walks through seven rooms of the Club inside three panels cut like a club plaque, with 1948 split across them. Every page shares that hero and rhythm, from dining and fitness to a membership page that sells the week before the paperwork, with the Club’s real fees and categories and a tour form that takes a minute.",
      story: ["Club websites tend to speak to the people already inside. A family deciding whether to join has to dig to picture what a week there is like.",
        "People join a club for <em>next Tuesday evening</em>, not for the fee table.",
        "One welcoming front door that shows the week first and the paperwork after."],
      steps: [["Research", "Mapped the Club into seven rooms, from the clubhouse and dining to the pool, the spa and the kids’ Quad, and checked its real categories and fees."],
        ["Direction", "Heritage editorial: navy and red, an italic serif, pictures cut like an engraved club plaque, and 1948 cut out of a photo of the clubhouse."],
        ["Story", "Led every page with the life inside, then the facts: hours, menus, fees and steps, under the same hero so the site feels like one place."],
        ["Build", "Hand-built in HTML, CSS and JavaScript, working straight from the file system, with live clocks, filters and forms, and accessibility checks clean on desktop and phone."]],
      built: [["Rooms in plaques", "Seven rooms take turns in three plaque-shaped panels, with a pause button and a short film in the centre one on desktop."],
        ["This week", "A poster reel of nine events across seven days, each ready to add to a calendar."],
        ["Membership finder", "The Club’s real categories and fees, filtered by who you are, with a tour booked in one form."],
        ["Reciprocal clubs and sign-in", "150+ reciprocal clubs abroad, each with its local time, and a member sign-in with inline errors, a Caps Lock warning and a reset step."]] },
    halyard: { name: "Halyard", field: "Web design · Freight forwarding, Singapore", status: "2026",
      title: "A freight forwarder’s website built as one small 3D port, from the quote to the door.",
      caps: ["Brand", "Web design", "Shipper portal", "Real-time 3D", "Prototype"],
      pages: [["Home", "index.html"], ["Sea freight", "index.html#service/sea"], ["Tracking", "index.html#track/HLY-24117"], ["Sign in", "index.html#portal"], ["Dashboard", "index.html#portal/overview"], ["Booking", "index.html#portal/book"]],
      overview: "Halyard is a concept freight forwarder out of Singapore, moving sea, air and road freight from its own warehouse at Penjuru, with customs and bonded storage alongside. The site is one small 3D world: a port, an airport, a causeway and a street in Jakarta, and the page travels through it with a shipment. Visitors can price a lane on the first screen, read five services where they happen, and follow any shipment by its reference without an account. Shippers sign in to a portal that opens on what needs them, what arrives next, what closes soon and what to pay, with a four-step booking, documents, PayNow invoices and messages with their coordinator behind it.",
      story: ["Forwarders’ sites stop at a contact form and their portals read like spreadsheets, so a small importer can’t tell what a lane costs or where a box is without emailing someone.",
        "Shippers don’t want more data. They want <em>to see at a glance where their cargo is and what it needs from them</em>.",
        "Show the journey itself, put the price, the cut-off and the position in plain sight, and keep one coordinator a message away."],
      steps: [["Research", "Mapped how Singapore businesses ship: LCL and full boxes out of Pasir Panjang and Tuas, air from Changi, trucks over the Causeway, TradeNet permits, GST and the cut-offs that decide a week."],
        ["Direction", "One small 3D world you travel through, with a white panel in each scene that answers one question."],
        ["Brand", "An H made of four containers with one line rising through it. The same orange line is the rope behind the ship, the route on the map and the status of every shipment, set in Hanken Grotesk."],
        ["Build", "Hand-built in HTML, CSS and JavaScript as one hash-routed site, with the 3D world and the maps modelled in code and drawn live with Three.js. It lowers its own sharpness when a device struggles."]],
      built: [["Price desk", "Pick a port, a way to travel and a volume to get an all-in range and the days to the door, then book it in one click."],
        ["Five services in 3D", "The view moves from the berth to the airport, the Causeway, the customs gate and the bonded racks as you scroll."],
        ["Public tracking", "Any reference opens the world at the place that shipment has reached, with its route and every step, and no account needed."],
        ["Shipper portal", "What needs you, what arrives next, what closes and what to pay, then booking, documents, PayNow invoices and messages, behind one sign-in."]] },
    "helion-energy": { name: "Helio Energy", field: "Web design · Solar energy, Philippines", status: "2026",
      title: "A solar website that follows one day of sunlight, from the panel on the roof to the peso saved.",
      caps: ["Brand refresh", "Web design", "3D illustration", "Interactive tools", "Prototype"],
      pages: [["Home", "index.html"], ["Solutions", "index.html#solutions"], ["About", "index.html#about"], ["Projects", "index.html#projects"], ["Calculator", "index.html#calculator"], ["Contact", "index.html#contact"]],
      overview: "Helio Energy designs and installs solar for homes, businesses, factories and farms across the Philippines. This concept rebuilds its website around the day a solar system actually lives: a sunrise-to-sunset walk through the five steps of a project, a 3D model that shows where the power goes for each solution, a roof you peel back to see it producing, and a savings calculator that turns a monthly bill into a system size, a cost range and a payback year. Every page opens on the same panel-cell preloader and sits in one green mesh, from the hero video to the footer.",
      story: ["Solar sites lead with panels and percentages, so a family or a plant manager can’t picture what the system would do for their own roof, bill and evening.",
        "People don’t buy panels. They buy <em>a lower bill and power that stays on</em>.",
        "Show the energy moving, let visitors put in their own bill, and keep every step from survey to switch-on in plain sight."],
      steps: [["Research", "Started from the client’s sample sites and service list: residential, commercial, industrial, battery storage, design and maintenance, and the questions Filipino buyers ask about rain, typhoons and net metering."],
        ["Direction", "Took the bright, cinematic look of the client’s samples and gave it one thread: a day of sunlight, carried by the steps, the hero and the calculator."],
        ["Brand", "A Cell Sun mark made of panel cells, Sparq green on deep green-black, and one mesh gradient shared by the preloader, the photos and the footer."],
        ["Build", "Hand-built in HTML, CSS and JavaScript as one hash-routed page that opens from a file, with a generated isometric scene, a working estimate and a three-step enquiry."]],
      built: [["Energy model", "An isometric 3D scene of sun, panels, inverter, building, battery and grid; each solution lights the parts it uses and sends pulses down the live cables."],
        ["Sunrise to sunset", "The five steps of a project told as one day, with the photo, the light and the clock moving as you scroll."],
        ["Savings calculator", "Enter a monthly bill and building type to see the system size, cost range, payback year and 25-year savings."],
        ["One preloader", "Panel cells over a green mesh open every page and the menu, then release so the content can rise in one piece at a time."]] },
    cipher: { name: "Cipher", field: "Product design · AI operations", status: "2026",
      title: "An AI control room where six specialist divisions work as one intelligence, and every decision still waits for you.",
      caps: ["Product strategy", "AI experience design", "Dashboard design", "Prototype"],
      pages: [["Control room", "index.html#control"], ["Dashboard", "index.html#dashboard"], ["Ledger", "index.html#ledger"], ["Divisions", "index.html#divisions"], ["Protocol", "index.html#protocol"]],
      overview: "Cipher is an AI chief of staff, built as a control room. Six divisions sit behind it: Intelligence, Operations, Technology, Creative Studio, Knowledge Base and System Monitoring, and Cipher decides which of them an objective needs. This concept gives that system a face: a decoder wheel that locks onto the divisions an objective calls for, a dashboard where you talk to Cipher, approve or defer its decisions and watch the divisions report in, and a ledger that tracks every objective. It speaks like a composed British aide, never claims work it has not done, and keeps what it knows apart from what it assumes.",
      story: ["AI assistants arrive as a chat box: one voice, no sense of who is working on what, and no way to tell a plan from work actually done.",
        "People don’t want more answers. They want <em>a staff they can see, and the final say</em>.",
        "Show the divisions at work, route every objective in plain sight, and leave every decision with the person in charge."],
      steps: [["Research", "Started from the client’s operating brief: six divisions, nine operating rules and a voice that addresses the user as Sir. Every figure in the prototype is labelled sample data."],
        ["Direction", "Took the palette from a lavender health app and the frame from a travel dashboard, then replaced the usual bars, pills and line charts with one idea: a decoder wheel."],
        ["Brand", "A C emblem whose opening is the wheel’s window, used as the logo, the core of the wheel and the progress gauge, in lavender, deep indigo and electric violet, set in Outfit."],
        ["Build", "Hand-built in HTML, CSS and JavaScript as one hash-routed page that opens from a file. The control room and the dashboard share one state, so a decision approved in one moves the other."]],
      built: [["Decoder wheel", "The six divisions on a ring around the C; an objective spins the letter ring until it locks onto the divisions it needs."],
        ["Dashboard", "Talk to Cipher, focus on one division, and watch the objectives, the wire and the decisions move together."],
        ["Your judgement", "Decisions as a deck: approve and the card flies off, defer and it tucks under, and the day’s choices are logged."],
        ["Instruments", "C gauges for objectives, a capsule signal, a horizon of deadlines and a watch list that marks what is verified and what is assumed."]] },
    howely: { name: "Howely", field: "Web design · Logistics, Singapore", status: "2026",
      title: "A logistics website where one parcel carries you from port to porch.",
      caps: ["Brand refresh", "Web design", "3D motion", "Prototype"],
      pages: [["Home", "index.html"], ["About", "index.html#about"], ["Services", "index.html#services"], ["Resources", "index.html#resources"], ["Contact", "index.html#contact"], ["A guide", "index.html#customs-clearance"]],
      overview: "Howely is a Singapore third-party logistics company that moves, stores and ships for small businesses, start-ups and overseas brands landing in the city. This concept rebuilds its website around one idea: a single 3D parcel that travels the page with you, from the hero to a live waybill, a services setup, a packing slip and the footer, so the journey of the goods becomes the way you read the site. Ten services become a tick-box setup that follows you to the booking form, and every page sits in one paper, ink and signal-orange system.",
      story: ["Logistics sites list services in grids of icons and stock photos, so a small business can’t picture what handing over its supply chain would look like.",
        "People don’t buy a 3PL. They buy <em>the confidence that a parcel gets there</em>.",
        "Let one parcel make the journey on screen, and let visitors build their setup as they read."],
      steps: [["Research", "Read howely.com.sg end to end: ten services, the value-added extras, the industries served, the free consultation and seven guides."],
        ["Direction", "Split editorial frames, monochrome plus one signal orange, and an object that breaks the frame, chosen over the usual icon grid."],
        ["Brand", "Redrew the HS monogram as two posts with an orange box between them, set everything in Overpass, a typeface drawn from road signs, and kept the palette to paper, ink and signal."],
        ["Build", "Hand-built in HTML, CSS and JavaScript as one hash-routed site that opens from a file, with a CSS 3D parcel and no libraries."]],
      built: [["The travelling parcel", "One 3D box that spins in the preloader, lands on a looping port-to-porch reel in the hero and glides to a dock in every section."],
        ["Tick-box setup", "Pick from ten services, watch the chain build in a sticky bar, and find it waiting on the booking form."],
        ["Services catalogue", "A master-detail index with a route strip per service, a conveyor of seven bays and a clickable warehouse floor plan."],
        ["Guides and booking", "Seven guides on a manifest list with route-line contents, and a booking docket beside a map of the warehouse."]] },
    dfa: { name: "DFA Philippines", field: "Web design · Government, Philippines", status: "2026",
      title: "A foreign affairs website that answers the citizen’s errand first, and doubles as a template for every department.",
      caps: ["Information architecture", "Web design", "Design system", "Prototype"],
      pages: [["Home", "index.html"], ["Consular services", "services.html"], ["Passport", "passport.html"], ["Newsroom", "news.html"], ["Embassies & consulates", "posts.html"], ["Consular offices", "offices.html"], ["Assistance to Nationals", "atn.html"], ["Transparency", "transparency.html"], ["An advisory", "article.html?id=10"]],
      overview: "The Department of Foreign Affairs serves Filipinos at home and in more than 80 countries: passports, apostilles, visas and round-the-clock help for workers abroad. This concept rebuilds its website as a 14-page, citizen-first service. Requirements, fees and release times sit beside the consular office locator on the home page, advisories can be filtered and searched, embassies and consulates are grouped by region, and the 24/7 emergency line is never more than one tap away. The shell is built as a template, so another department can reuse it by editing one config block.",
      story: ["Government sites bury fees and requirements under press releases, so people pay fixers for appointments that are free.",
        "Citizens don’t visit a department. They come with <em>one errand and very little time</em>.",
        "Put every errand’s requirements, fees and nearest office up front, and warn against fixers before anything else."],
      steps: [["Research", "Mapped the original draft section by section and checked the real figures: ₱950 and ₱1,200 passports, ₱100 and ₱200 apostilles, released in five or two working days."],
        ["Direction", "Kept the draft’s seven sections and the flag’s navy, royal blue, red and gold, and raised the craft in type, spacing, contrast and motion."],
        ["Brand", "A sun-seal mark, a three-colour flag stripe across the header and footer, and Plus Jakarta Sans with Inter used the same way on every page."],
        ["Build", "Hand-built in HTML, CSS and JavaScript as 14 static pages that open from a file. One shared shell writes the header, menus and footer, and the department’s data lives in one file."]],
      built: [["Errand-first home", "Service cards, a requirements and fees panel with a checklist, and a consular office locator side by side."],
        ["Advisories and stories", "A crossfading carousel of featured stories with photos, plus advisories you can filter and search, each with its own article page."],
        ["Directory of posts", "Every Philippine embassy and consulate by region with search, and the consular offices across the Philippines."],
        ["A template for departments", "One config block for the name, seal, menus, hotlines and footer, so the next department starts from a working site."]] },
    sentron: { name: "Sentron Ops", field: "Product design · Building services, Singapore", status: "2026",
      title: "An operations console where every alarm runs one loop, from the first reading to a signed report.",
      caps: ["Product strategy", "Dashboard design", "Data visualisation", "Prototype"],
      pages: [["Overview", "index.html?theme=light#overview"], ["Plant", "index.html?theme=light#plant"], ["Faults", "index.html?theme=light#faults"], ["Dispatch", "index.html?theme=light#dispatch"], ["Buildings", "index.html?theme=light#buildings"], ["Reports", "index.html?theme=light#reports"]],
      overview: "Sentron Engineering services air-conditioning and smoke-control systems across Singapore, from Changi Airport and Raffles Hospital to condominiums and depots, and sells system-operation data analysis as a service. This concept turns that service into the console the ops desk would run on. Live building-system readings raise alarms, an alarm becomes a call in one tap, Dispatch suggests the crew with the right skills and the least travel, the crew checks in and works through a checklist, and the signed report clears the alarm when the reading falls back in range. The Overview tracks delivery the way software teams track releases: visits completed, alarm-to-crew time, repeat faults and time to restore, each against a target band.",
      story: ["Readings, phoned-in faults, crew schedules and service reports sit in separate places, so nobody can see whether a problem is actually fixed.",
        "An alarm isn’t done when a crew is sent. It’s done <em>when the reading is back in range</em>.",
        "One loop on one console: reading, alarm, call, dispatch, visit, report, and the reading again."],
      steps: [["Research", "Read sentron.com.sg end to end: its services, the buildings it looks after and its data-analysis offer. Client names are real; every reading and job is labelled sample data."],
        ["Direction", "Dropped the website redesign for the tool the business needs, then rebuilt a nine-screen console as one connected loop after a first pass felt disconnected."],
        ["Brand", "A new mark, an S drawn as one run of duct split by a damper blade, a riser-shaft navigation where each view is a floor, and light and dark themes."],
        ["Build", "Six floors in one static page that opens from a file, with simulated live readings every five seconds and chart colours checked for colour-blind readers."]],
      built: [["Overview", "Four delivery metrics with target bands and 12-week trends, alarms raised against restored, and a live event stream."],
        ["Plant", "Chiller-plant readings and every air handler per building, with a 24-hour efficiency trend."],
        ["Dispatch", "Drag a call onto a crew, or take one of three suggested slots; skills, clashes and travel between regions are checked."],
        ["Reports", "Every report traced back to the reading or call that started it, and filed straight from the crew’s checklist."]] },
    capture: { name: "Capture", field: "Web design · Photography studio", status: "2026",
      title: "A photography studio website that behaves like a camera: a shutter between pages, shoots that run sideways, clients shown as prints.",
      caps: ["Brand", "Web design", "Motion design", "Prototype"],
      pages: [["Home", "index.html"], ["Work", "index.html#work"], ["Services", "index.html#services"], ["Field notes", "index.html#journal"], ["Book a date", "index.html#book"], ["A shoot", "index.html#p-quiet-hours"]],
      overview: "Capture is a concept studio that photographs weddings, portraits, brands and events. Most photography sites are a grid of thumbnails and a contact form. This one treats the site as the camera: a shutter opens every page, photographs develop in from over-exposed as they arrive, and opening a shoot fills the screen, then runs sideways through its frames, brief and facts before growing into the next shoot. Clients appear as prints that develop in a darkroom tray as you scroll. Client names and photographs are illustrative.",
      story: ["Photography sites tend to show the pictures and nothing else, so a couple or a brand can’t tell how the studio works or what the day will feel like.",
        "People book a photographer for <em>how they work</em> as much as for the pictures.",
        "Let each shoot tell its story frame by frame, with the brief and the facts, and make the site itself behave like a camera."],
      steps: [["Research", "Studied editorial photography sites and the two motion references in the brief: a collage that scrolls with highlighted text, and a photo that opens and pins."],
        ["Direction", "Navy and grey, Bodoni for display and Geist for reading, and camera behaviour as the motion language: shutter, develop, focus, darkroom."],
        ["Brand", "A wordmark signed in a monoline script, as if written on the back of a print."],
        ["Build", "One static page that opens from a file, with a shutter on every route, a sideways reel for each shoot and a scroll-driven darkroom."]],
      built: [["Shutter between pages", "The same loader opens the site and every route: a slit of light, then the leaves part."],
        ["Shoots that run sideways", "A frame opens full screen, scrolls sideways through its photos and notes, then grows into the next shoot."],
        ["Clients as prints", "Each client develops as a print in a darkroom tray, and the ones with a shoot open it."],
        ["Words that focus", "The studio statement comes into focus word by word, with its subjects printed on a navy bar."]] },
    dost: { name: "DOST Philippines", field: "Web design · Government, Philippines", status: "2026",
      title: "A science department website that answers what DOST can do for you, built on the DFA template.",
      caps: ["Information architecture", "Web design", "Content design", "Prototype"],
      pages: [["Home", "index.html"], ["Programs & services", "programs.html"], ["Agencies & councils", "agencies.html"], ["Announcements", "announcements.html"], ["Regional offices", "offices.html"], ["About", "about.html"], ["News", "news.html"], ["Contact", "contact.html"], ["Transparency", "transparency.html"], ["A story", "article.html?id=8"]],
      overview: "The Department of Science and Technology funds research, gives out science scholarships, helps small businesses upgrade, and runs the country’s weather and earthquake warnings through PAGASA and PHIVOLCS. Its website spreads that across 19 agencies, 16 regional sites and years of uploads. This concept rebuilds it as 10 pages for students, business owners, researchers and anyone checking a hazard. Scholarships, SETUP, research grants and today’s outlook sit on the home page; announcements, the 19 agencies and the 16 regional offices can be filtered and searched; and site search reaches every program, office, call and story. It is the third department built on the DFA template.",
      story: ["DOST’s site files everything by the agency that owns it, so a student, a business owner or a researcher has to know the org chart first.",
        "People don’t look for an agency. They look for <em>a scholarship, a grant or a warning</em>.",
        "Lead with the four things people come for, put all 19 agencies and 16 regions on one searchable map, and keep the hazard bulletins one tap away."],
      steps: [["Research", "Read dost.gov.ph end to end and kept only what was verified there: the mandate, 19 agencies and their services, 16 regional sites, 10 announcements, 8 news stories and the Central Office locals."],
        ["Direction", "Kept the template’s sections and turned Issuances into Announcements, since DOST publishes calls and notices rather than numbered orders."],
        ["Brand", "Same seal style and type as DFA and DepEd; the deep blue of DOST’s seal with a laboratory cyan, and a four-circle seal from its logo."],
        ["Build", "10 static pages that open from a file, made by swapping the template’s tokens, config and data, with a photo banner on every inner page."]],
      built: [["Four front doors", "Scholarships, SETUP for small business, research grants and weather and hazard bulletins as the home page’s four cards."],
        ["One search for everything", "Programs, agencies, regional offices, calls and stories in one search box with suggestions as you type."],
        ["Agencies, explained", "All 19 councils, institutes and advisory bodies in four groups, each with what it does and its own website."],
        ["Template, proven again", "The third department on the DFA shell: same structure, its own colours, content and seal."]] },
    deped: { name: "DepEd Philippines", field: "Web design · Government, Philippines", status: "2026",
      title: "An education website that puts learners, parents and teachers ahead of the press releases, built on the DFA template.",
      caps: ["Information architecture", "Web design", "Design system", "Prototype"],
      pages: [["Home", "index.html"], ["K to 12", "k12.html"], ["Alternative Learning System", "als.html"], ["Teachers", "teachers.html"], ["Issuances", "issuances.html"], ["Regional offices", "offices.html"], ["Programs", "programs.html"], ["Newsroom", "news.html"], ["About", "about.html"], ["A story", "article.html?id=1"]],
      overview: "The Department of Education runs basic schooling for millions of Filipino learners, from Kindergarten to Grade 12, plus the Alternative Learning System for those who learn outside school. This concept rebuilds its website as a 13-page service for learners, parents and teachers. ALS enrolment, Senior High School and teacher support sit on the home page, DepEd Orders and Memoranda can be searched by number or topic, the 16 regional offices show whether they are open, and help with a school concern is one tap away. It is the second department built on the DFA template: same shell and type, its own colours.",
      story: ["DepEd’s site stacks orders, memos and news in one feed, so a parent looking for enrolment or a teacher looking for training has to dig.",
        "Families don’t read memoranda. They need <em>the next step for their learner</em>.",
        "Lead with the learner’s and teacher’s errands, make every order searchable, and keep the help line close."],
      steps: [["Research", "Read deped.gov.ph end to end and kept only what was verified there: DO 023 and DM 064 of 2026, the 231,725 teacher laptops, the PAAC lines and the 16 regions."],
        ["Direction", "Kept the DFA template’s sections and merged the thin pages: Senior High School into K to 12 and NEAP into Teachers."],
        ["Brand", "Same seal style, Plus Jakarta Sans and Inter as DFA; chalkboard green and marigold give DepEd its own character, with a book-and-flame seal."],
        ["Build", "13 static pages that open from a file, made by swapping the template’s tokens, config and data, with a photo banner on every inner page."]],
      built: [["Learner-first home", "ALS, Senior High School, teacher growth and learner protection as four cards under an El Niño advisory."],
        ["Issuances finder", "DepEd Orders, Memoranda and Official Statements with tabs and search by number or keyword."],
        ["Regional offices", "All 16 regions by island group, with the provinces they cover and whether they are open right now."],
        ["Template, proven", "The second department built from the DFA shell, so a third starts from a working site."]] },
    nowhere: { name: "Nowhere", field: "Product design · Singapore property", status: "2026",
      title: "Homes in Singapore, ranked by your week: door-to-door minutes and the cash you pay after CPF.",
      caps: ["Brand", "Product design", "Map UX", "Prototype"],
      pages: [["Landing", "index.html"], ["Find a home", "find.html"], ["Home details", "home.html?id=1"], ["Shortlist", "shortlist.html"], ["Viewings", "viewings.html"], ["Make an offer", "offer.html?id=1"], ["Agent workspace", "agent.html"], ["List a home", "list.html"]],
      overview: "Nowhere is a property platform for Singapore that ranks homes by the week you actually live. Buyers pin the places that fill their week, like work, their parents and their children’s school, add what they earn and what sits in CPF, and every home is ordered by door-to-door minutes and the cash they would pay each month after CPF and grants. On the other side, agents and owners get a workspace to list homes, handle viewing requests and see how well a buyer fits without ever seeing their income.",
      story: ["Property portals filter by price and bedrooms, so the real cost of a home, the hours spent getting to work, school and family, never shows up.",
        "People don’t buy a flat. They buy <em>the week that comes with it</em>.",
        "Tell it where your week happens, and every home is ranked for you."],
      steps: [["Research", "Read the 2026 market, grants, CPF and loan rules, and the pain points buyers report, from fake listings to stale ones."],
        ["Direction", "Three directions; the one that stayed put the buyer’s life, not the listing, at the centre of the search."],
        ["Brand", "A name that belongs to no single language, set in Bodoni on warm paper, with Home in English, Chinese, Malay and Tamil."],
        ["Build", "Hand-built in HTML, CSS and JavaScript on live OneMap tiles and address search, with every figure worked out in the browser."]],
      built: [["Life-first search", "Pin work, parents and school on the map, and the homes reorder by real door-to-door minutes."],
        ["Money after CPF", "Monthly cash after CPF, grants such as the Proximity Housing Grant, and the lease left when the loan ends."],
        ["Home details", "Photos, a filmed-style walkthrough tied to a floor plan you can expand and zoom, your week from this door and a viewing request."],
        ["Agent workspace", "Listings, viewing requests with a buyer’s fit but never their income, and a guided listing flow with address search."]] },
    courtly: { name: "Courtly", field: "Product design · Sports court booking", status: "Shipped · 2025",
      title: "Your all-in-one platform for sports court bookings.",
      caps: ["Product design", "Design system", "Prototypes"],
      pages: [["Dashboard", "index.html"], ["Court details", "court-details.html"], ["Booking", "booking.html"], ["Community games", "community.html"], ["Profile", "profile.html"], ["Edit profile", "edit-profile.html"]],
      overview: "Courtly helps people discover nearby venues, reserve courts and manage their bookings in one place. The dashboard offers personalised recommendations, upcoming schedules, booking history and activity streaks that encourage regular play. With a clean, intuitive interface, users can quickly find courts, join community matches and stay active.",
      story: ["Booking a court usually means calls, chat groups and guesswork about what’s free.",
        "People don’t want a court. They want <em>a game tonight</em>.",
        "Discovery, booking and community in one calm flow."],
      steps: [["Flow", "Mapped the shortest path from “I want to play” to a confirmed slot."],
        ["System", "Built a green and slate token system in Geist, shared across every page."],
        ["Design", "Designed in Figma with auto layout so every screen translated cleanly to code."],
        ["Build", "Hand-built six pages in HTML, CSS and JavaScript, with one stylesheet and one script."]],
      built: [["Dashboard", "Favourite-sport filters, nearby courts with ratings and prices, and your upcoming and past bookings."],
        ["Slot booking", "Facilities, today’s open slots and a clear checkout."],
        ["Community games", "Join open games like a basketball run tonight or a futsal league."],
        ["Profile", "Stats, achievements, activity, payment methods and notifications."]] },
    jollibee: { name: "Jollibee", field: "Web design · Quick-service restaurant, Philippines", status: "2026",
      title: "From “gutom na ako” to food on the table: a menu with prices, an order for the whole barkada, and a store around the corner.",
      caps: ["Art direction", "Web design", "13 pages, desktop and phone", "Prototype"],
      pages: [["Home", "index.html"], ["Full menu", "menu.html"], ["Big Orders", "bigorder.html"], ["Find a store", "stores.html"], ["Kids party", "party.html"], ["About", "about.html"], ["Careers", "careers.html"]],
      overview: "A concept redesign of jollibee.com.ph, written for the family that is hungry now and the one planning a celebration. Today the site is a set of hero banners with no prices, and Order now sends people to delivery apps. This concept makes it the shortest way to food on the table. The hero, Langhap-sarap, brings one favourite at a time, its colour following the dish as steam rises off it, and opens at Christmas on Jollibee’s own film. A group order works out each person’s share of the bill, the full menu lists 80 dishes with prices, the store finder shows what is open now, and kids parties, Big Orders and e-gifts each take a minute.",
      story: ["The brand Filipinos grew up with has a website that shows banners but never a price, so ordering happens somewhere else.",
        "Filipinos rarely eat Jollibee alone. The real question is <em>Ilan kayo?</em>: how many are eating, and who pays for what.",
        "One site that goes from craving to a confirmed order, for one person or the whole table, in Jollibee’s own voice."],
      steps: [["Research", "Read jollibee.com.ph and jollibeefoods.com end to end: the 14 menu sections, the store network, parties, Big Orders, careers and franchising, and the brand’s own lines and colours."],
        ["Direction", "Jollibee red and sun yellow on light pages, Taglish copy, the bee used only as drawn, and official product photos cut out cleanly for every plate."],
        ["Story", "Led with the food, then the table: Kain tayo. Ilan kayo? sets how many are eating, and the order, the split and the store follow from it."],
        ["Build", "Hand-built 13 pages in HTML, CSS and JavaScript with one shared header, catalogue and bag, a preloader that carries between pages, and phone layouts where every form reads in step order with the total pinned in reach."]],
      built: [["Langhap-sarap hero", "One favourite at a time with Add to bag, opening at Christmas on Jollibee’s own film from the drive-thru scene."],
        ["Group order and Ambagan", "Set how many are eating and a live ticket prints the set, the total and each person’s share for the group chat."],
        ["Menu to checkout", "80 dishes with prices and versions on one card, promo codes, and the Senior Citizen and PWD discount worked out the Philippine way."],
        ["Stores, parties and careers", "One store list that opens in place with today’s hours and pickup, a party planner with a live invitation, and a day at the store that walks through each role."]] },
    steady: { name: "Steady", field: "Product design · Health and wellness", status: "Shipped · 2026",
      title: "A calmer, smarter way to stay on top of your wellbeing.",
      caps: ["Product design", "Design system", "Prototypes"],
      pages: [["Today", "index.html"], ["Nourish", "health.html"], ["Sleep", "sleep.html"], ["Circle", "circle.html"], ["Rhythm", "rhythm.html"], ["Profile", "profile.html"]],
      overview: "Steady brings daily health habits into one calm view, reading heart rate, sleep, steps and meals as one line through the day. Every screen opens on a slow, quiet film of the time of day, with the sun or moon on its arc and the hours of daylight left. A two-minute breathing pause, a companion that answers when asked and a morning routine that can be skipped without guilt sit on top, and the same six screens work on a phone and as a web app on desktop.",
      story: ["Health apps tend to shout numbers at you. Most people just want to know how they’re doing today.",
        "Wellness data should feel <em>reassuring</em>, not clinical.",
        "Five calm spaces, one steady companion, and the time of day always in view."],
      steps: [["Tone", "Set a calm voice on a black page: a full-width film for each time of day, solid pearl cards that overlap it, brushed graphite panels and black pill actions."],
        ["Structure", "Split the day into five spaces plus a profile, with a tab bar on phones and a floating top bar on desktop whose highlight slides to the item under the cursor."],
        ["Components", "Defined the shell, charts, companion, sheets and toasts once and reused them on every screen."],
        ["Build", "Compiled self-contained pages from shared CSS and JavaScript, so they open anywhere."]],
      built: [["Today", "A daily overview of how you’re doing, with a two-minute breathing pause built in."],
        ["Nourish log", "Mindful eating, logged with a single “Log food” action."],
        ["Sleep and routine", "Sleep goals with a simple trend line and a morning routine."],
        ["Wellness circle", "Friends, peers and wellness pros, with peer chat built in."]] }
  };
  /* the four approach steps, Monarch's phases */
  /* the four screens under the prototype (indexes into pages; the prototype opens on page 0) */
  const FOUR = { pelorus: [1, 2, 3, 5], "american-club": [1, 3, 4, 5], halyard: [1, 2, 4, 5], "helion-energy": [1, 3, 4, 5], cipher: [1, 2, 3, 4], capture: [1, 2, 4, 5], dost: [1, 2, 3, 4], sentron: [1, 2, 3, 5], deped: [1, 2, 3, 4], howely: [1, 2, 3, 4], dfa: [1, 2, 3, 5], nowhere: [1, 2, 5, 6], courtly: [1, 2, 3, 4], steady: [1, 2, 3, 4], jollibee: [1, 3, 4, 5] };
  const PHASE = ["Frame", "Find", "Form", "Field"], STORY = ["Challenge", "Insight", "Solution"];
  const img = (f, w, h, alt) => `<img src="/work/${f}" width="${w}" height="${h}" alt="${alt}" loading="lazy" decoding="async">`;
  /* service → projects (a project can sit in more than one); order: Strategy, Experience, Intelligence, Knowledge, Automation, Creative */
  const BY = [["helion-energy", "cipher", "nowhere"], ["halyard", "howely", "jollibee", "american-club", "pelorus", "courtly", "sentron", "capture", "dfa", "dost", "deped", "steady"], ["cipher", "halyard", "nowhere", "pelorus", "steady", "sentron", "dost"], ["capture", "dost", "nowhere", "helion-energy"], ["cipher", "helion-energy", "sentron", "courtly"], ["american-club", "jollibee", "howely", "capture", "steady", "nowhere"]];

  const root = document.documentElement, work = document.getElementById("work");
  if (!work) return;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pad = n => String(n).padStart(2, "0");
  const words = $$(".reel>span"), descs = $$(".desc span"), see = $(".see"), word = $(".word");
  const scroll = $(".work-scroll", work), inner = $(".work-in", work);
  const layers = $$(".work-bg i", work);
  /* everything about a service comes from the hero itself: name, side bearing, photos, line */
  const cut = b => getComputedStyle(b).getPropertyValue("--img").trim();   /* the photo cut this device uses (see .t>b in styles.css) */
  const SV = words.map((w, k) => {
    const t = $(".t", w);
    return { name: t.firstChild.textContent.trim(), lsb: t.style.getPropertyValue("--lsb"),
      imgs: $$(".t>b", w).map(cut), desc: descs[k] ? descs[k].textContent : "" };
  });
  const slug = k => SV[k].name.toLowerCase();
  const hi = img => img.replace(/w=\d+/, "w=2400");       /* full-frame backdrop: a sharper copy, swapped in once loaded */
  const urlOf = img => (img.match(/url\(['"]?([^'")]+)/) || [])[1];

  /* ---------- render ---------- */
  /* the bench: the live prototype in a browser window (or a phone), drawn at its real width (1440 or 390) and
     scaled to fit the space it has, so it reads as the product, not a squeezed copy */
  const benchHTML = (id, d) => `<div class="b-bench" data-bench="${id}">
      <div class="b-stage">
        <div class="b-win">
          <div class="b-chrome"><span aria-hidden="true"><i></i><i></i><i></i></span><em>${d.name.toLowerCase()}<b>/</b></em></div>
          <div class="b-view" style="--poster:url('/work/${id}-0.webp')"><iframe title="${d.name}, live prototype: ${d.pages[0][0]}" src="/prototype/${id}/${d.pages[0][1]}"></iframe>
            <button type="button" class="b-shield"><span>Tap to try the prototype</span></button></div>
        </div>
      </div>
      <div class="b-cap"><p><i class="dot" aria-hidden="true"></i><span>Live prototype · <b data-bpage>${d.pages[0][0]}</b></span></p><button type="button" class="b-done">Done</button>
        <div class="b-dev" role="group" aria-label="Device"><button type="button" data-bdev="desk" aria-pressed="true">Desktop</button><button type="button" data-bdev="phone" aria-pressed="false">Phone</button></div></div>
    </div>`;
  /* one project, as a Monarch study: the prototype stays on the left, the study scrolls on the right */
  const studyHTML = (id, j, k) => {
    const d = S[id], ids = BY[k];
    return `<article class="w-study" id="s-${id}" aria-labelledby="h-${id}">
      <div class="s-info">
        <button class="s-min" type="button" aria-expanded="true" aria-controls="sc-${id}" aria-label="Hide the study, widen the prototype" title="Hide the study"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3.5 10.5 8 6 12.5"/></svg></button>
        <button class="s-tab" type="button" tabindex="-1" aria-hidden="true" data-unmin><span>The study · ${d.name}</span></button>
        <div class="s-rail" aria-hidden="true"><i></i></div>
        <div class="s-scroll" id="sc-${id}" tabindex="0" aria-label="About ${d.name}">
          <div class="s-head"><span class="s-idx">${pad(j + 1)} / ${pad(ids.length)}<i class="dot" aria-hidden="true"></i>${d.status}</span><a class="work-live" href="#" target="_blank" rel="noopener"><canvas aria-hidden="true"></canvas><span>Open live prototype</span><i aria-hidden="true">↗</i></a></div>
          <h3 class="s-name" id="h-${id}" tabindex="-1">${d.name}</h3>
          <p class="s-field">${d.field}</p>
          <p class="s-title">${d.title}</p>
          <p class="s-caps">${d.caps.join(" · ")}</p>
          <section class="s-sec"><h4>Overview</h4><p class="s-lead">${d.overview}</p></section>
          <section class="s-sec"><h4>Challenge, insight, solution</h4><ol class="s-story">${d.story.map((p, n) => `<li><small>${pad(n + 1)}</small><h5>${STORY[n]}</h5><p>${p}</p></li>`).join("")}</ol></section>
          <section class="s-sec"><h4>Approach</h4><ol class="s-steps">${d.steps.map((t, n) => `<li><small>${pad(n + 1)} · ${PHASE[n]}</small><b>${t[0]}</b><p>${t[1]}</p></li>`).join("")}</ol></section>
          <section class="s-sec"><h4>What we built</h4><ul class="s-built">${d.built.map(b => `<li><b>${b[0]}</b><p>${b[1]}</p></li>`).join("")}</ul></section>
          ${footHTML(k, id, "w-foot-in")}
        </div>
        <span class="s-fade s-fade-t" aria-hidden="true"></span><span class="s-fade s-fade-b" aria-hidden="true"></span>
        <p class="s-more" aria-hidden="true">Scroll <i>↓</i></p>
      </div>
      <div class="s-live">
        ${benchHTML(id, d)}
        <ol class="s-four" aria-label="More ${d.name} screens">${FOUR[id].map(n => `<li><button type="button" data-shot="${n}" aria-pressed="false" aria-label="Open ${d.pages[n][0]} in the prototype">${img(id + "-" + n + ".webp", 1200, 750, "")}<span>${d.pages[n][0]}</span></button></li>`).join("")}</ol>
      </div>
    </article>`;
  };
  const footHTML = (k, id, cls) => {
    const ids = BY[k], at = ids.indexOf(id), nxp = id && at < ids.length - 1 ? ids[at + 1] : null, nx = (k + 1) % SV.length;
    return `<footer class="w-foot${cls ? " " + cls : ""}">
        ${nxp ? `<button class="w-next" type="button" data-open="${nxp}"><small>Next project</small><span>${S[nxp].name}</span><i aria-hidden="true">→</i></button>`
          : `<button class="w-next" type="button" data-k="${nx}"><small>Next service</small><span>${SV[nx].name}</span><i aria-hidden="true">→</i></button>`}
        <div class="w-foot-row">
          <p class="w-note">Selected projects. Each one opens as a working prototype.</p>
          <a class="btn dark" href="/contact/">Start a project <i aria-hidden="true">↗</i></a>
        </div>
      </footer>`;
  };
  const live = (url, name) => { const a = $(".work-live", work); if (!a) return; a.href = url; a.setAttribute("aria-label", `Open the ${name} live prototype in a new tab`); };
  let proj = null, reveal = 0;   /* reveal: the timer that unfolds a project's study */
  const titleOf = (k, id) => `${id ? S[id].name + ", " + S[id].field.split(" · ")[1] : SV[k].name} — Monarch`;
  const render = (k, id, dry) => {
    const ids = BY[k], s = SV[k];
    const markup = id ? `${studyHTML(id, ids.indexOf(id), k)}
      ${footHTML(k, id, "w-foot-out")}` : `<div class="w-intro">
        <p class="w-eye"><i class="dot" aria-hidden="true"></i>${pad(k + 1)} / ${pad(SV.length)} &nbsp;·&nbsp; ${pad(ids.length)} ${ids.length > 1 ? "projects" : "project"}</p>
        <h1 class="w-word" id="w-title">${s.name}</h1>
        <p class="w-desc">${s.desc}</p>
      </div>
      <section class="w-grid x-grid" aria-label="${s.name} projects">${ids.map(id => MLCards.card(id, S[id], k)).join("")}</section>
      ${footHTML(k)}`;
    if (dry) return markup;
    proj = id || null;
    document.title = titleOf(k, id);   /* the tab names the open service or project; preload.js puts the view's own name back */
    inner.innerHTML = markup;
    if (id) live(`/prototype/${id}/${S[id].pages[0][1]}`, S[id].name);
    work.classList.toggle("w-proj", !!id);
    menuMark(k); if (isOpen()) tell();
    work.setAttribute("aria-label", s.name + " work");
    /* the service's own colours from the home page: its three lights behind the sheet, its word's mesh in the title */
    (window.MLTint && MLTint[k] || []).forEach((c, n) => root.style.setProperty("--c" + (n + 1), c));
    (window.MLMesh && MLMesh[k] || []).forEach((c, n) => work.style.setProperty("--t" + (n + 1), c));
    scroll.scrollTop = 0;
    size();
    $$("[data-bench]", inner).forEach(b => bench(b, 0, innerWidth < 700 ? "phone" : "desk"));
    $$(".s-info", inner).forEach(infoScroll);
    clearTimeout(reveal);
    if (id && (mini || split.matches)) minimise(true, true);   /* a project opens on its screens only; the study unfolds 3 s later (toProject) */
    watch(); stream($(".work-live", inner));
    MLCards.watch(inner, scroll);   /* the project displays: cards.js */
  };
  /* what is on the page rises in one by one, from the top down, as everywhere else (preload.js): held here, played as the panel
     lifts, or straight away after a switch of service */
  /* Open live prototype: grains of green light ride two crossing waves from the label to the arrow, few and faint under the
     letters, thicker and brighter where they reach the arrow. One still frame with reduced motion; stops with its page */
  const stream = a => {
    if (!a) return;
    const c = $("canvas", a), x = c.getContext("2d"), N = 90;
    const P = Array.from({ length: N }, (_, n) => ({ u: Math.random(), v: .05 + Math.random() * .07, w: n % 2 ? 1 : -1, o: (Math.random() - .5) * 2, r: .5 + Math.random() * .7 }));
    let W = 0, H = 0, t = 0, last = 0, run = 1, hot = false;
    a.addEventListener("pointerenter", () => { hot = true; }); a.addEventListener("pointerleave", () => { hot = false; });
    const draw = now => {
      if (!a.isConnected) return;
      const dt = Math.min(.05, (now - last) / 1000 || 0); last = now;
      if (c.clientWidth !== W || c.clientHeight !== H) { W = c.clientWidth; H = c.clientHeight; const d = Math.min(2, devicePixelRatio || 1); c.width = W * d; c.height = H * d; x.setTransform(d, 0, 0, d, 0, 0); }
      run += ((hot ? 3.4 : 1) - run) * Math.min(1, dt * 5); t += dt * run;
      x.clearRect(0, 0, W, H); x.fillStyle = "#c5ff5f";
      P.forEach(p => {
        p.u += p.v * dt * run; if (p.u > 1) p.u -= 1;
        const e = Math.pow(p.u, .62), close = 1 - e * .8;      /* they gather, and close in on the arrow's line */
        const y = H / 2 + p.w * Math.sin(e * 7 - t * 1.3) * H * .34 * close + p.o * H * .16 * close;
        x.globalAlpha = Math.min(1, p.u * 8) * (.12 + .75 * e * e * e) * (hot ? 1 : .8);
        x.beginPath(); x.arc(e * W, y, p.r, 0, 6.3); x.fill();
      });
      if (!still) requestAnimationFrame(draw);
    };
    requestAnimationFrame(draw);
  };
  const watch = () => { if (window.MLReveal) MLReveal.hold(scroll, $$(".w-intro>*,.w-card,.w-next,.w-foot-row>*,.s-head>*,.s-sec,.s-lead,.s-scroll>*", inner)); };

  /* ---------- backdrop: two layers so a category switch crossfades ---------- */
  let front = 0;
  const setBg = (img, fade) => {
    const L = fade ? layers[1 - front] : layers[front];
    L.style.setProperty("--img", img);
    if (fade) { layers[front].classList.remove("on"); L.classList.add("on"); front = 1 - front; }
    else { L.classList.add("on"); layers[1 - front].classList.remove("on"); }
    const u = urlOf(hi(img));                                /* upgrade to the sharp copy when it arrives */
    if (u) { const im = new Image(); im.onload = () => { if (L.style.getPropertyValue("--img") === img) L.style.setProperty("--img", `url('${u}')`); }; im.src = u; }
    return L;
  };

  /* ---------- settled: while the work view is simply open, nothing under it is drawn ----------
     The hero (its word blown up past the screen), the glass frame and the colour fields stay composited under the
     opaque sheet: tens of millions of pixels the GPU keeps drawing every frame, which shows as flashes while scrolling.
     So once the view has finished opening they are hidden, and the clip masks the opening needed are dropped; closing
     puts both back first, so the zoom out starts from exactly the same picture. */
  let settleT;
  const settleSoon = () => { clearTimeout(settleT); settleT = setTimeout(() => {
    if (!isOpen() || busy) return;
    work.style.clipPath = "none"; work.classList.add("settled"); root.classList.add("work-still");
  }, 1100); };
  const unsettle = () => {
    clearTimeout(settleT);
    if (!work.classList.contains("settled")) return;
    root.classList.remove("work-still"); work.classList.remove("settled");
    work.style.clipPath = full(); void work.offsetWidth;
  };

  /* ---------- open / switch / close ---------- */
  let cur = -1, busy = false;
  const isOpen = () => root.classList.contains("work-open");
  /* the site's bar stays on top: its logo takes the open service's colours (preload.js) */
  const tell = () => document.dispatchEvent(new CustomEvent("ml:work", { detail: { on: isOpen(), k: cur } }));
  const tOf = k => $(".t", words[k]);
  const shownImg = k => { if (window.MLLiving) return MLLiving.picture(k); const b = $(".t>b.on", words[k]); return b ? cut(b) : SV[k].imgs[0]; };
  const full = () => "inset(0px 0px 0px 0px round 0px)";
  const loading = () => { const p = document.getElementById("pre"); return p && !p.classList.contains("done"); };

  /* always drawn under the preloader's panel (see fromPage), or on landing straight on its address: simply there */
  const open = (k, id) => {
    if (busy || isOpen()) return;
    cur = k;
    if (window.MLHero) MLHero.stop();
    render(k, id);
    work.hidden = false;
    const L = setBg(shownImg(k), false);
    L.style.transform = "none"; work.style.clipPath = still ? "" : full();
    root.classList.add("work-open", "zoom"); work.classList.add("full", "ready");
    scroll.focus({ preventScroll: true }); settleSoon(); tell();
  };

  /* the address of what is open. back: the browser's own back or forward brought us here, so it is already right */
  const address = (key, k, back) => { const u = MLRoute.path(key); if (!back && location.pathname !== u) history.pushState(k == null ? null : { work: k }, "", u); };
  const switchTo = (k, back) => {
    if (busy || k === cur) return;
    busy = true; cur = k; address("work-" + slug(k), k, back);
    const L = setBg(shownImg(k), true);
    L.style.transform = "";
    work.classList.add("swap");                               /* the sheet stays; only its content crossfades */
    setTimeout(() => {
      render(k);
      void work.offsetWidth;
      work.classList.remove("swap"); busy = false;
      if (window.MLReveal && !still) MLReveal.play(scroll, 80);
      scroll.focus({ preventScroll: true });
    }, still ? 0 : 380);
  };

  /* ---------- wiring ---------- */
  const openHere = () => { if (!loading()) fromPage(window.MLHero ? MLHero.i : 0, null, see); };
  /* close directly, never with history.back(): the live prototype's own navigation shares the tab's history, so
     "back" would only step the iframe to its previous screen (Courtly does this). goHome() puts the home address back. */
  const leave = byBack => goHome(byBack);
  /* from the home page (home.js): the panel covers, the work view is simply open under it; leaving is the same page
     change back, to the place on the home page it was opened from */
  let fromHome = null;
  const goHome = byBack => {
    const back = fromHome || { focus: () => see && see.focus({ preventScroll: true }) };
    const p = page(() => { fromHome = null; MLWork.shut(); address("home", null, byBack); if (back.focus) back.focus({ preventScroll: true }); });
    if (p) p.then(() => setTimeout(() => { if (window.MLHero && !isOpen()) MLHero.start(); }, 1800));   /* the services turn again once the page has arrived */
  };
  const fromPage = (k, id, opener, back) => {   /* back: arrived with the browser's own back or forward, so the address is already right */
    if (isOpen()) return;
    const p = page(() => {
      fromHome = opener || {};
      if (window.MLView) MLView("home");   /* opened from another view (a service link on Logistics): Home lands on the home page */
      address(id ? "p-" + id : "work-" + slug(k), k, back);
      open(k, id);
      if (id) focusName();
    }, id ? frameLoad : null, true);   /* going in: always under the preloader's panel */
    if (p && id) p.then(() => unfold(id));
  };
  /* for preload.js: going to another view (Studio Lab, Capabilities, Contact) shuts the work view at once, under the
     loader panel, leaving the hero on the service it was showing */
  const kOf = h => SV.findIndex((s, n) => MLRoute.path("work-" + slug(n)) === h);
  /* a key (work-strategy, p-nowhere) → service and project. A project sits in several services: the one it was opened from, else its first */
  const spot = (key, st) => { const id = /^p-/.test(key) ? key.slice(2) : null; return id ? { id, k: st && BY[st.work] && BY[st.work].includes(id) ? st.work : BY.findIndex(b => b.includes(id)) } : { id, k: kOf(MLRoute.path(key)) }; };
  window.MLWork = { open: fromPage, leave,
    busy: () => moving || busy,
    markup: key => { const { id, k } = spot(key); return render(k, id, true); },   /* for build.py: the words a page carries before any script runs */
    keys: () => [...SV.map((s, k) => "work-" + slug(k)), ...Object.keys(S).map(id => "p-" + id)],
    title: key => { const { id, k } = spot(key); return titleOf(k, id); },
    about: key => { const { id, k } = spot(key); return id ? S[id].title : SV[k].desc; },
    at: (key, st) => {                                         /* back or forward to a service or a project (preload.js) */
      const { id, k } = spot(key, st);
      if (k < 0 || loading()) return;
      if (id) { location.href = MLRoute.path(key); return; }
      if (!isOpen()) { if (window.MLHero) MLHero.jump(k); fromPage(k, id, null, true); }
      else if (k === cur && proj === id) return;
      else if (k === cur) toGrid(true);
      else switchTo(k, true);
    },
    project: id => S[id],                                      /* for case/markup.js */
    screens: id => [0, ...FOUR[id]].map(n => ({ src: `/work/${id}-${n}.webp`, name: S[id].pages[n][0] })),
    shut: () => {
    if (!isOpen()) return;
    fromHome = null;
    clearTimeout(reveal); unsettle();
    if (window.MLHero && MLHero.i !== cur) MLHero.jump(cur);
    work.hidden = true;
    work.classList.remove("full", "swap", "ready", "under");
    work.style.clipPath = ""; layers[front].style.transform = "";
    root.classList.remove("work-open", "zoom", "work-still", "hot");
    word.style.transformOrigin = "";
    busy = false; tell();
  } };

  /* a link to a service anywhere on the page (the Logistics page's See all our projects) opens the work view on
     that service, through the same page change; Home then leaves to the home page */
  document.addEventListener("click", e => {
    const a = e.target.closest('a[href^="/services/"]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target) return;
    const k = kOf(a.getAttribute("href"));
    if (k < 0) return;
    e.preventDefault();
    pick(k, null);
  });

  /* the word itself: only the letters of the current service count as the target */
  const onWord = e => { const r = tOf(window.MLHero ? MLHero.i : 0).getBoundingClientRect(); return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom; };
  word.addEventListener("click", e => { if (onWord(e)) openHere(); });
  word.addEventListener("mousemove", e => root.classList.toggle("hot", onWord(e) && !loading()));
  word.addEventListener("mouseleave", () => root.classList.remove("hot"));
  if (see) see.addEventListener("click", openHere);
  /* the button's count follows the service on screen */
  const count = k => { if (see) { $("b", see).textContent = pad(BY[k].length); see.setAttribute("aria-label", `See the ${SV[k].name} work: ${BY[k].length} ${BY[k].length > 1 ? "projects" : "project"}`); } };
  count(0);
  document.addEventListener("ml:service", e => count(e.detail));

  /* the services menu, in the bar on every page: says Services, or shows the open service, and lists the six with their colours and counts; picking one switches to it,
     picking the open one from a project goes back to its page; from any other page it opens the service through the page change */
  const menu = $(".bar .work-menu"), mBtn = $(".work-menu-btn", menu), drop = $(".work-drop", menu);
  drop.innerHTML = `<small>Services</small>` + SV.map((s, k) => {
    const m = (window.MLMesh && MLMesh[k]) || [];
    return `<button type="button" role="menuitem" data-m="${k}" style="--n:${k};--sw:linear-gradient(135deg,${m[1] || "#222"},${m[3] || m[2] || "#555"})"><i aria-hidden="true"></i><span>${s.name}</span><em>${pad(BY[k].length)}</em></button>`;
  }).join("");
  const menuMark = k => { $("b", mBtn).textContent = k < 0 ? "Services" : SV[k].name; mBtn.setAttribute("aria-label", k < 0 ? "Services" : `Services, now ${SV[k].name}`); $$("[data-m]", drop).forEach(b => b.setAttribute("aria-current", +b.dataset.m === k)); };
  document.addEventListener("ml:work", e => menuMark(e.detail.on ? e.detail.k : -1));
  const menuSet = on => { menu.classList.toggle("open", on); mBtn.setAttribute("aria-expanded", on); if (on) setTimeout(() => ($('[aria-current="true"]', drop) || $("[data-m]", drop)).focus({ preventScroll: true }), 60); };
  mBtn.addEventListener("click", () => menuSet(!menu.classList.contains("open")));
  const pick = (k, opener) => {
    if (!isOpen()) { if (loading()) return; if (window.MLHero) MLHero.jump(k); fromPage(k, null, opener); return; }
    if (k !== cur) { switchTo(k); return; }
    if (root.classList.contains("menu-open")) $(".bar .menu").click();
    if (proj) toGrid();
  };
  drop.addEventListener("click", e => {
    const b = e.target.closest("[data-m]"); if (!b) return;
    const k = +b.dataset.m; menuSet(false);
    pick(k, mBtn);
  });
  document.addEventListener("pointerdown", e => { if (menu.classList.contains("open") && !menu.contains(e.target)) menuSet(false); });
  menu.addEventListener("keydown", e => {
    if (e.key === "Escape" && menu.classList.contains("open")) { e.stopPropagation(); menuSet(false); mBtn.focus(); }
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { const all = $$("[data-m]", drop), i = all.indexOf(document.activeElement); if (i < 0 && !menu.classList.contains("open")) return; e.preventDefault(); all[(i + (e.key === "ArrowDown" ? 1 : all.length - 1)) % all.length].focus(); }
  });
  inner.addEventListener("click", e => {
    const op = e.target.closest("[data-open]"), bk = e.target.closest("[data-back]");
    if (op) { if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; e.preventDefault(); toProject(op.dataset.open); return; }
    if (bk) { toGrid(); return; }
    const to = e.target.closest("[data-to]"), nx = e.target.closest(".w-next[data-k]");
    if (to) { const el = document.getElementById(to.dataset.to); if (el) scroll.scrollTo({ top: el.offsetTop - 12, behavior: still ? "auto" : "smooth" }); }
    if (nx) switchTo(+nx.dataset.k);
    const dv = e.target.closest("[data-bdev]"), sh = e.target.closest("[data-shot]");
    if (dv) bench(e.target.closest("[data-bench]"), null, dv.dataset.bdev);
    if (sh) {
      const b = $("[data-bench]", inner), on = sh.getAttribute("aria-pressed") === "true";
      bench(b, on ? 0 : +sh.dataset.shot, null);                 /* picking the open screen again goes back to the first page */
      if (!split.matches) scroll.scrollTo({ top: b.getBoundingClientRect().top - scroll.getBoundingClientRect().top + scroll.scrollTop - 16, behavior: still ? "auto" : "smooth" });
    }
    if (e.target.closest(".b-shield")) e.target.closest("[data-bench]").classList.add("on");
    if (e.target.closest(".b-done")) e.target.closest("[data-bench]").classList.remove("on");
    if (e.target.closest(".s-min, [data-unmin]")) { clearTimeout(reveal); minimise(!mini); }
  });
  /* two columns from 1000px: the article takes the height of the scroll area, the study scrolls inside it */
  const split = matchMedia("(min-width:1000px)");
  const size = () => inner.style.setProperty("--sh", scroll.clientHeight + "px");
  /* the bench: load a page and/or switch device */
  const bench = (box, n, dev) => {
    if (!box) return;
    const d = S[box.dataset.bench], fr = $("iframe", box);
    if (dev) {
      box.classList.toggle("is-phone", dev === "phone");
      $$("[data-bdev]", box).forEach(b => b.setAttribute("aria-pressed", b.dataset.bdev === dev));
    }
    if (n != null && d.pages[n]) {
      const p = d.pages[n], url = `/prototype/${box.dataset.bench}/${p[1]}`;
      if (fr.getAttribute("src") !== url) fr.setAttribute("src", url);
      fr.title = `${d.name}, live prototype: ${p[0]}`;
      $(".b-chrome b", box).textContent = "/" + p[1].replace("index.html", "").replace(/\.html.*$/, "");
      live(url, d.name);
      $("[data-bpage]", box).textContent = p[0];
      $$("[data-shot]", inner).forEach(b => b.setAttribute("aria-pressed", +b.dataset.shot === n));
    }
    fit(box);
  };
  /* scale the page into the room the stage has: by width, and in two columns by height too */
  const fit = (box, force) => {
    const stage = $(".b-stage", box), win = $(".b-win", box), view = $(".b-view", box), fr = $("iframe", box);
    const phone = box.classList.contains("is-phone"), W = phone ? 390 : 1440, H = phone ? 844 : 900, bar = phone ? 0 : 38;
    const cs = getComputedStyle(stage), aw = stage.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const ah = split.matches ? stage.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) : Infinity;
    let w = force != null ? force - (phone ? 18 : 0) : Math.min(aw, phone ? 340 : Infinity, (ah - bar - (phone ? 18 : 0)) * W / H);
    if (!(w > 0)) return;
    const k = w / W;
    win.style.width = w + (phone ? 18 : 0) + "px"; view.style.height = H * k + "px";
    fr.style.width = W + "px"; fr.style.height = H + "px"; fr.style.transform = `scale(${k})`;
  };
  /* the study column's own scroll: a progress rail, soft fades top and bottom, and a hint that goes once it moves */
  const infoScroll = box => {
    const sc = $(".s-scroll", box), rail = $(".s-rail i", box), ft = $(".s-fade-t", box), fb = $(".s-fade-b", box), more = $(".s-more", box);
    let raf = 0, top = null, end = null;
    const upd = () => {
      raf = 0;
      const max = sc.scrollHeight - sc.clientHeight, y = sc.scrollTop, t = max > 0 ? y / max : 1;
      rail.style.transform = `scaleY(${Math.max(.04, t)})`;
      const a = y < 4, z = max - y < 4;                     /* touch the fades only when the state changes */
      if (a !== top) { top = a; ft.style.opacity = a ? 0 : 1; more.style.opacity = a && !z ? 1 : 0; }
      if (z !== end) { end = z; fb.style.opacity = z ? 0 : 1; if (z) more.style.opacity = 0; }
    };
    sc.addEventListener("scroll", () => { if (!raf) raf = requestAnimationFrame(upd); }, { passive: true }); upd();
    /* the wheel over the prototype column (its stage, caption and screens, not the live page itself) reads the study */
    /* it glides to where the wheel points instead of jumping a notch at a time */
    const live = box.nextElementSibling;
    let tgt = null, glideRaf = 0;
    const glide = () => {
      const d = tgt - sc.scrollTop;
      if (Math.abs(d) < .6) { sc.scrollTop = tgt; tgt = null; glideRaf = 0; return; }
      sc.scrollTop += d * .2; glideRaf = requestAnimationFrame(glide);
    };
    sc.addEventListener("wheel", () => { tgt = null; cancelAnimationFrame(glideRaf); glideRaf = 0; }, { passive: true });
    if (live) live.addEventListener("wheel", e => {
      if (!split.matches || mini || e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      e.preventDefault();
      const max = sc.scrollHeight - sc.clientHeight, dy = e.deltaMode === 1 ? e.deltaY * 32 : e.deltaY;
      tgt = Math.max(0, Math.min(max, (tgt == null ? sc.scrollTop : tgt) + dy));
      if (still) { sc.scrollTop = tgt; tgt = null; return; }
      if (!glideRaf) glideRaf = requestAnimationFrame(glide);
    }, { passive: false });
  };
  /* ---------- block ⇄ project ----------
     A project is a page of its own, so moving to it (or back to its service, or on to the next project) is the same
     page change as Studio or Contact: the preloader panel wipes in from the left, the new view is drawn under it while
     the name decodes and the percentage counts the live prototype in, then the panel wipes off left to right
     (MLPre.cover in preload.js). Back lands on the block the project was opened from. */
  let moving = false;
  const focusName = () => { const h = $(".s-name", inner); if (h) h.focus({ preventScroll: true }); };
  /* going in (home to a service, a service to a project) is a real page change under the preloader's panel (cover = true),
     like the nav; the panel's percentage counts a project's live prototype in. Going back (a project to its service, a
     service to home) only fades the content out, swaps it and fades it back in, so browsing stays quick (2026-12-18) */
  const page = (draw, wait, cover) => {
    if (moving || busy) return null;
    if (still || !window.MLPre) { draw(); return Promise.resolve(); }
    moving = true;
    if (cover) return MLPre.cover(draw, wait).then(() => { moving = false; });
    root.classList.add("w-fade");
    return new Promise(res => setTimeout(() => {
      draw();
      requestAnimationFrame(() => requestAnimationFrame(() => {
        root.classList.remove("w-fade");
        if (window.MLReveal && isOpen()) MLReveal.play(scroll, 60);
        setTimeout(() => { moving = false; res(); }, 300);
      }));
    }, 300));
  };
  const frameLoad = () => { const fr = $(".b-view iframe", inner); return fr && new Promise(r => { fr.addEventListener("load", r, { once: true }); setTimeout(r, 4000); }); };
  /* the project shows only its prototype and screens first; once the page is in, the study unfolds after 3 s
     (unless the visitor folded or unfolded it themselves, or left, in the meantime) */
  const unfold = id => { clearTimeout(reveal); if (proj === id && mini && split.matches) reveal = setTimeout(() => { if (proj === id && mini) minimise(false); }, 3000); };
  /* a project is a page of its own (/work/<id>/, written by build.py from case/): the panel covers, the browser goes there, and the
     page lifts the same panel (ml-in). If the page never answers, the panel lifts again here */
  const toProject = id => { const y = scroll.scrollTop; page(() => { try { sessionStorage.setItem("ml-pos", JSON.stringify({ id, y, path: MLRoute.path("work-" + slug(cur)) })); sessionStorage.setItem("ml-in", Date.now()); } catch {} MLPre.carry(); const t = setInterval(MLPre.carry, 60); addEventListener("pagehide", () => clearInterval(t), { once: true }); location.href = MLRoute.path("p-" + id); }, () => new Promise(() => {}), true); };
  const toGrid = back => {
    const was = proj;
    page(() => {
      address("work-" + slug(cur), cur, back);
      render(cur);   /* back on the service page, from its top like any other page; focus still returns to the project's block */
      scroll.scrollTop = 0;
      const c = was && document.getElementById("c-" + was);
      if (c) $("a", c).focus({ preventScroll: true });
    });
  };

  /* hide / show the study: its column folds to a strip and the prototype column widens; the page is re-fitted every
     frame while the columns move, so the prototype grows with them instead of jumping at the end */
  let mini = false, flight = null;
  /* the four screens fly between the row under the prototype and the column beside it: each one is measured where it
     is and where the new layout puts it, then a copy glides (and scales) from one to the other while the study column
     folds; the screen nearest the destination leaves first. The real screens show again when the last copy lands. */
  const land = () => { if (flight) { flight(); flight = null; } };
  const fly = (art, items, F, L, toSide, after) => {
    const A = art.getBoundingClientRect(), layer = document.createElement("div"), n = items.length;
    layer.className = "s-fly"; layer.setAttribute("aria-hidden", "true");
    art.appendChild(layer); art.classList.add("flying");
    const anims = items.map((li, i) => {
      const f = F[i], l = L[i], c = li.firstElementChild.cloneNode(true);
      c.removeAttribute("data-shot"); c.tabIndex = -1;
      c.style.cssText = `left:${l.left - A.left}px;top:${l.top - A.top}px;width:${l.width}px`;
      layer.appendChild(c);
      const order = toSide ? n - 1 - i : i;                    /* folding: the right-most leads; unfolding: the top one */
      return c.animate([
        { transform: `translate(${f.left - l.left}px,${f.top - l.top}px) scale(${f.width / l.width})` },
        { transform: `translate(${(f.left - l.left) * .12}px,${(f.top - l.top) * .12 - 10}px) scale(${1 + (f.width / l.width - 1) * .12})`, offset: .82 },
        { transform: "none" }
      ], { duration: 900, delay: order * 70, easing: "cubic-bezier(.65,0,.25,1)", fill: "backwards" });
    });
    const end = () => { anims.forEach(x => x.cancel()); layer.remove(); art.classList.remove("flying"); after(); };
    flight = end;
    Promise.all(anims.map(x => x.finished)).then(() => { if (flight === end) { end(); flight = null; } }, () => {});
  };
  const minimise = (on, now) => {
    mini = on;
    const art = $(".w-study", inner); if (!art) return;
    land();
    const info = $(".s-info", art), box = $("[data-bench]", art), items = $$(".s-four li", art);
    const animate = !now && !still && split.matches && items.length;
    const F = animate ? items.map(li => li.getBoundingClientRect()) : null, w0 = info.getBoundingClientRect().width;
    const G0 = animate && box ? [$(".b-stage", box).getBoundingClientRect().width, $(".b-stage", box).getBoundingClientRect().height, $(".b-win", box).getBoundingClientRect().width] : null;
    if (now) art.classList.add("snap");                        /* a new project opens already folded: no animation */
    if (animate) art.classList.add("measure");                 /* jump to the new layout for one read... */
    art.classList.toggle("min", on);
    const b = $(".s-min", art);
    b.setAttribute("aria-expanded", !on);
    b.setAttribute("aria-label", on ? "Show the study" : "Hide the study, widen the prototype");
    b.title = on ? "Show the study" : "Hide the study";
    if (!box) return;
    if (!animate) { fit(box); requestAnimationFrame(() => { fit(box); art.classList.remove("snap"); }); return; }
    const stage = $(".b-stage", box), win = $(".b-win", box), g = () => [stage.getBoundingClientRect().width, stage.getBoundingClientRect().height, win.getBoundingClientRect().width];
    fit(box);
    const L = items.map(li => li.getBoundingClientRect()), G1 = g(), i1 = info.getBoundingClientRect().width;   /* ...where it all ends up */
    info.style.flexBasis = w0 + "px"; void art.offsetWidth;     /* then fold the column from where it was */
    art.classList.remove("measure"); void art.offsetWidth;
    info.style.flexBasis = "";
    /* while it moves, the stage and the window are sized from start to end in step with the column, so nothing
       shrinks first or jumps when the screens land */
    const settle = () => { stage.style.width = stage.style.height = ""; fit(box); };
    fly(art, items, F, L, on, settle);
    const lerp = (x, y, p) => x + (y - x) * p;
    const step = () => {
      if (!art.classList.contains("flying")) return;
      const p = Math.min(1, Math.max(0, (w0 - info.getBoundingClientRect().width) / (w0 - i1 || 1)));
      stage.style.width = lerp(G0[0], G1[0], p) + "px"; stage.style.height = lerp(G0[1], G1[1], p) + "px";
      fit(box, lerp(G0[2], G1[2], p));
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };


  const relayout = () => { size(); $$("[data-bench]", inner).forEach(fit); $$(".s-info", inner).forEach(b => $(".s-scroll", b).dispatchEvent(new Event("scroll"))); };
  if ("ResizeObserver" in window) new ResizeObserver(relayout).observe(scroll);
  else addEventListener("resize", relayout);
  work.addEventListener("keydown", e => {
    if (e.key === "Escape") { e.preventDefault(); if (proj) toGrid(); else leave(); return; }
  });
  /* the top bar turns to a darker glass once the studies scroll under it */
  scroll.addEventListener("scroll", () => work.classList.toggle("under", scroll.scrollTop > 4), { passive: true });

  /* a link straight to a service or a project (or a refresh there) lands on the work view already open, with no zoom:
     the loader panel just wipes off it (html.direct, set by preload.js, holds the opening transitions back) */
  const key = MLRoute.now(), to = /^(work|p)-/.test(key) ? spot(key, history.state) : null;
  if (to && to.k >= 0) {
    if (window.MLHero) MLHero.jump(to.k);
    open(to.k, to.id);
    if (to.id) { const t = setInterval(() => { if (!loading()) { clearInterval(t); unfold(to.id); } }, 200); }
  }
})();
