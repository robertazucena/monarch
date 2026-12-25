#!/usr/bin/env python3
"""Monarch: writes a real page for every view and service from index.html and work.js, and for every project from case/.

  python3 build.py           write the pages, their share pictures, sitemap.xml and robots.txt
  python3 build.py --check   change nothing; say whether the pages are out of date (exit 1)

Run it after ANY change to index.html, to case/, or to the projects in work.js / cards.js. Never edit the written pages by hand.
Each page is index.html with its own title, description, address and share picture. It carries its own words only: the
other views wait in <template class="later"> until a visitor does something (MLMount in index.html), so search engines
do not see 26 copies of one page. Needs Playwright and Pillow."""
import functools, html, http.server, io, os, re, sys, threading
from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.abspath(__file__)); SITE = "https://www.mnrch-studio.com"
CHECK = "--check" in sys.argv
VIEWS = {  # key: address, title, description (titles are the ones in preload.js, TITLES)
    "studio": ("/studio/", "Studio Lab — Monarch", "Monarch is an independent agency for AI, creative and digital growth in Manila and Singapore: strategists, creatives, engineers and AI specialists."),
    "capabilities": ("/capabilities/", "Capabilities — Monarch", "What Monarch does: AI solutions, semantic SEO, and web and mobile, with the results and what clients say."),
    "systems": ("/design-system/", "Design System — Monarch", "The Monarch design system in 24 seconds: colour, type, space, surface, motion and sound."),
    "logistics": ("/logistics/", "Websites for Singapore logistics — Monarch", "Websites for Singapore freight forwarders, 3PLs and movers that take a quote request in a minute. See a free sample of your own homepage first."),
    "contact": ("/contact/", "Contact — Monarch", "Start a brief with Monarch, or ask on WhatsApp. We reply within 24 hours, from Manila and Singapore."),
}
stale = []

def put(path, data):
    full = os.path.join(ROOT, path); data = data.encode() if isinstance(data, str) else data
    if os.path.exists(full) and open(full, "rb").read() == data: return
    stale.append(path)
    if not CHECK:
        os.makedirs(os.path.dirname(full), exist_ok=True); open(full, "wb").write(data)

def once(pattern, new, s):
    s, n = re.subn(pattern, lambda m: new, s, flags=re.S)
    assert n == 1, f"expected one match, got {n}: {pattern}"
    return s

def head(src, path, title, about, picture=None, alt=None):
    t, d, u = html.escape(title), html.escape(about), SITE + path
    s = once(r"<title>.*?</title>", f"<title>{t}</title>", src)
    s = once(r'<meta name="description" content="[^"]*">', f'<meta name="description" content="{d}">', s)
    s = once(r'<link rel="canonical" href="[^"]*">', f'<link rel="canonical" href="{u}">', s)
    for p, v in (("url", u), ("title", t), ("description", d)):
        s = once(rf'<meta property="og:{p}" content="[^"]*">', f'<meta property="og:{p}" content="{v}">', s)
    if picture:
        s = once(r'<meta property="og:image" content="[^"]*">', f'<meta property="og:image" content="{SITE}{picture}">', s)
        s = once(r'<meta property="og:image:alt" content="[^"]*">', f'<meta property="og:image:alt" content="{html.escape(alt)}">', s)
    return s

DOC = "<!doctype html>"
def page(src, key, path, title, about, body=""):
    s = head(src, path, title, about)
    s, n = re.subn(r'<main class="studio" data-v="(\w+)".*?</main>', lambda m: m[0] if m[1] == key else f'<template class="later">{m[0]}</template>', s, flags=re.S)
    assert n == 4, n
    if body: s = once(r'<div class="work-in"></div>', f'<div class="work-in">{body}</div>', s)
    return s.replace(DOC, DOC + "\n<!-- written by build.py from index.html: edit that, not this -->", 1)

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass

def main():
    src = open(os.path.join(ROOT, "index.html")).read()
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=ROOT))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    with sync_playwright() as p:
        b = p.chromium.launch(); g = b.new_page()
        g.goto(f"http://127.0.0.1:{srv.server_port}/"); g.wait_for_function("window.MLWork && MLWork.keys")
        work = g.evaluate("MLWork.keys().map(k => ({ k, path: MLRoute.path(k), title: MLWork.title(k), about: MLWork.about(k), body: k.startsWith('p-') ? '' : MLWork.markup(k) }))")
        for f in ("projects", "shared", "flow", "ui", "markup"): g.add_script_tag(url=f"/case/{f}.js")
        own = open(os.path.join(ROOT, "case/halyard.html")).read()
        case = {w["k"]: g.evaluate("([id, own]) => CaseMarkup(id, own)", [w["k"][2:], own if w["k"] == "p-halyard" else ""]) for w in work if w["k"].startswith("p-")}
        shell = once(r'<meta name="robots" content="noindex">\n', "", open(os.path.join(ROOT, "case/page.html")).read())   # the empty page itself stays out of Google
        b.close()
    srv.shutdown()
    urls = ["/"]
    for key, (path, title, about) in VIEWS.items():
        put(path[1:] + "index.html", page(src, key, path, title, about)); urls.append(path)
    for w in work:
        about = html.unescape(re.sub(r"<[^>]+>", "", w["about"]))
        if w["k"].startswith("p-"):
            pid = w["k"][2:]; pic = f"/img/share/{pid}.jpg"; alt = f"The {w['title'].split(',')[0]} website"
            if not os.path.exists(os.path.join(ROOT, pic[1:])) or os.path.getmtime(os.path.join(ROOT, f"work/{pid}-0.webp")) > os.path.getmtime(os.path.join(ROOT, pic[1:])):
                im = Image.open(os.path.join(ROOT, f"work/{pid}-0.webp")).convert("RGB"); out = io.BytesIO()
                im.resize((1200, round(im.height * 1200 / im.width))).crop((0, 0, 1200, 630)).save(out, "JPEG", quality=84, optimize=True)
                put(pic[1:], out.getvalue())
            doc = once(r'(?<=tabindex="-1">)(?=</main>)', case[w["k"]], head(shell, w["path"], w["title"], about, pic, alt))
            doc = doc.replace(DOC, DOC + "\n<!-- written by build.py from case/: edit that, not this -->", 1)
        else: doc = page(src, w["k"], w["path"], w["title"], about, w["body"])
        put(w["path"][1:] + "index.html", doc); urls.append(w["path"])
    put("sitemap.xml", '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "".join(f"  <url><loc>{SITE}{u}</loc></url>\n" for u in urls) + "</urlset>\n")
    put("robots.txt", f"User-agent: *\nAllow: /\n\nSitemap: {SITE}/sitemap.xml\n")
    print(f"{len(urls)} addresses; " + (f"{len(stale)} files " + ("out of date" if CHECK else "written") if stale else "everything up to date"))
    sys.exit(1 if CHECK and stale else 0)

main()
