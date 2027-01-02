#!/usr/bin/env python3
"""Build the site's HTML pages from the partials in src/.

Edit src/header.html, src/footer.html, src/sprite.html, src/pricing.json or
src/sections/*.html, then run:  python3 build.py
Styles live in css/site.css and scripts in js/site.js; those are used as they are.
"""
import html
import json
import re
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).parent
SRC = ROOT / "src"
DOMAIN = "https://iverflowglobal.co.za"  # replace with your real address after you deploy, then rebuild

def part(name):
    return (SRC / name).read_text()

def section(name):
    return part(f"sections/{name}.html")

def path(file):
    """The address Cloudflare serves a page at: services.html is /services, and /services.html redirects there."""
    return "/" if file == "index.html" else "/" + file.removesuffix(".html")

BUSINESS = {
    "@type": "ProfessionalService", "@id": f"{DOMAIN}/#business", "name": "Iverflow Global", "alternateName": "Iverflow", "url": f"{DOMAIN}/",
    "slogan": "Design. Develop. Grow.",
    "description": "Web design, website hosting, Google visibility and digital marketing for startups, small businesses and established companies in South Africa.",
    "telephone": "+27659676396", "email": "iverny26@gmail.com", "priceRange": "From R2,000",
    "image": f"{DOMAIN}/og-image.jpg", "logo": f"{DOMAIN}/img/brand/iverflow-logo-gradient.png",
    "areaServed": {"@type": "Country", "name": "South Africa"},
    "address": {"@type": "PostalAddress", "addressCountry": "ZA"},
    "knowsAbout": ["Website design", "Website development", "Search engine optimisation", "Google Business Profile",
                   "Google Ads", "Meta Ads", "Website hosting", "Website maintenance", "Marketing automation"],
}

# Tells Google which site name to show above the link in search results.
WEBSITE = {
    "@type": "WebSite", "@id": f"{DOMAIN}/#website", "url": f"{DOMAIN}/", "name": "Iverflow Global",
    "alternateName": ["Iverflow", "iverflowglobal.co.za"], "inLanguage": "en-ZA", "publisher": {"@id": f"{DOMAIN}/#business"},
}

def trail(p):
    """The page's breadcrumb steps, Home first, as (label, file)."""
    if "hero" in p:
        parent = [("Services", "services.html")] if "service" in p else []
        return [("Home", "index.html")] + parent + [(p["hero"][3], p["file"])]
    return [("Home", "index.html")] + p["crumbs"] if "crumbs" in p else []

def breadcrumbs(p):
    *links, (here, _) = trail(p)
    steps = "".join(f'<li><a href="{f}">{n}</a></li>' for n, f in links)
    # Not a <nav>: the site's nav styles belong to the main menu.
    return f'<div class="crumb" role="navigation" aria-label="Breadcrumb"><ol>{steps}<li aria-current="page">{here}</li></ol></div>'

def breadcrumb_schema(p):
    return {"@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": i, "name": n, "item": DOMAIN + path(f)} for i, (n, f) in enumerate(trail(p), 1)]}

def service_schema(p):
    s = p["service"]
    return {"@type": "Service", "@id": f"{DOMAIN}{path(p['file'])}#service", "name": s["name"], "serviceType": s["name"],
            "description": p["desc"], "url": DOMAIN + path(p["file"]), "provider": {"@id": f"{DOMAIN}/#business"},
            "areaServed": {"@type": "Country", "name": "South Africa"},
            "offers": {"@type": "AggregateOffer", "priceCurrency": "ZAR", "lowPrice": s["from"]}}

def faq_schema(name):
    qa = re.findall(r"<details[^>]*><summary>(.*?)</summary><p>(.*?)</p></details>", section(name))
    return {"@type": "FAQPage", "mainEntity": [
        {"@type": "Question", "name": html.unescape(q), "acceptedAnswer": {"@type": "Answer", "text": html.unescape(a)}}
        for q, a in qa]}

def phero(p):
    kick, title, lead, _ = p["hero"]
    acts = ""
    if "service" in p:
        s = p["service"]
        acts = (f'\n    <div class="acts"><a class="btn p" href="contact.html#{s["need"]}">{s["ask"]} <svg><use href="#i-arrow"/></svg></a>'
                '<a class="btn o" href="#prices">See prices</a></div>')
    return f'''<section class="phero band">
  <div class="wrap">
    {breadcrumbs(p)}
    <div class="kick">{kick}</div>
    <h1>{title}</h1>
    <p class="lead">{lead}</p>{acts}
  </div>
</section>
'''

def packages(g, more=True):
    """The price cards and small print for one category in src/pricing.json."""
    esc = lambda t: html.escape(t, quote=False)
    cards = "\n".join(
        f'        <div class="pc{" hl" if k.get("popular") else ""}"><h3 class="pn">{esc(k["name"])}{"<em>Popular choice</em>" if k.get("popular") else ""}</h3>'
        f'<div class="amt">{esc(k["price"])}</div>' + (f'<div class="per">{esc(k["per"])}</div>' if k["per"] else "") +
        f'<p class="d">{esc(k["text"])}</p></div>' for k in g["packages"])
    link = f' <a href="{g["page"][0]}">{esc(g["page"][1])}</a>' if more and "page" in g else ""
    return f'''      <div class="pg">
{cards}
      </div>
      <div class="pnote"><svg><use href="#i-info"/></svg><span>{esc(g["note"])}{link}</span></div>
'''

def prices(tab):
    """One category's packages, for that service's own page."""
    return packages(next(g for g in json.loads(part("pricing.json")) if g["tab"] == tab), more=False)

def pricing():
    """Every package as real HTML. Only the open tab is visible, but search engines can read them all."""
    esc = lambda t: html.escape(t, quote=False)
    tabs, panels = [], []
    for i, g in enumerate(json.loads(part("pricing.json"))):
        on = i == 0
        tabs.append(f'<button type="button" role="tab" id="tab-{i}" aria-controls="panel-{i}" aria-selected="{str(on).lower()}" '
                    f'tabindex="{0 if on else -1}">{esc(g["tab"])}</button>')
        panels.append(f'''    <div id="panel-{i}" role="tabpanel" aria-labelledby="tab-{i}"{"" if on else " hidden"}>
{packages(g)}    </div>''')
    return ('    <div class="tabs" role="tablist" id="tabs" aria-label="Service categories">' + "".join(tabs) + "</div>\n"
            + "\n".join(panels) + "\n")

def head(p):
    url = DOMAIN + path(p["file"])
    robots = "noindex, follow" if p.get("noindex") else "index, follow, max-image-preview:large"
    # A page that is kept out of search has no preferred address to declare.
    canonical = "" if p.get("noindex") else f'<link rel="canonical" href="{url}">\n'
    graph = [BUSINESS] + ([WEBSITE] if p["file"] == "index.html" else []) + ([breadcrumb_schema(p)] if trail(p) and not p.get("noindex") else [])
    if "service" in p:
        graph.append(service_schema(p))
    if p.get("faq_schema"):  # the section holding the questions. Google wants a repeated FAQ marked up on one page only
        graph.append(faq_schema(p["faq_schema"]))
    lds = f'<script type="application/ld+json">{json.dumps({"@context": "https://schema.org", "@graph": graph}, ensure_ascii=False)}</script>'
    t, d = html.escape(p["title"]), html.escape(p["desc"])
    return f'''<!DOCTYPE html>
<html lang="en-ZA">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{t}</title>
<meta name="claude:search" content="{html.escape(p['search'])}">
<meta name="description" content="{d}">
<meta name="robots" content="{robots}">
<meta name="theme-color" content="#000E17">
<meta name="author" content="Iverflow Global">
{canonical}<meta property="og:type" content="website">
<meta property="og:site_name" content="Iverflow Global">
<meta property="og:locale" content="en_ZA">
<meta property="og:url" content="{url}">
<meta property="og:title" content="{t}">
<meta property="og:description" content="{d}">
<meta property="og:image" content="{DOMAIN}/og-image.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Iverflow Global: Get seen. Look professional. Grow your business.">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{t}">
<meta name="twitter:description" content="{d}">
<meta name="twitter:image" content="{DOMAIN}/og-image.jpg">
<link rel="icon" href="favicon.ico" sizes="48x48">
<link rel="icon" href="favicon-96.png" type="image/png" sizes="96x96">
<link rel="apple-touch-icon" href="apple-touch-icon.png" sizes="180x180">
<link rel="manifest" href="site.webmanifest">
{lds}
<!-- pages fade into each other; in the page itself because the browser needs it before site.css arrives -->
<style>@media(prefers-reduced-motion:no-preference){{@view-transition{{navigation:auto}}}}</style>
<!-- "anim" lets css/site.css hold the headings back until js/site.js animates them. Left off for visitors who ask for less motion -->
<script>if(!matchMedia("(prefers-reduced-motion:reduce)").matches&&"IntersectionObserver"in window)document.documentElement.classList.add("anim")</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..900&display=swap" rel="stylesheet">
<link rel="stylesheet" href="css/site.css">
</head>
<body>
'''

SEARCH = ("Iverflow Global, a South African web design and digital marketing studio for startups, small businesses and "
          "established companies. Dark navy pages with a blue, pink and orange gradient, animated floating shapes and bold type.")

PAGES = [
    {"file": "index.html", "nav": None,
     "title": "Iverflow Global | Web Design & Digital Marketing, South Africa",
     "desc": "Iverflow Global builds professional websites from R2,000, with managed hosting, Google visibility and digital marketing for South African businesses.",
     "search": "Homepage of " + SEARCH + " Visitors browse services, a live website preview, client work and why to choose Iverflow.",
     "sections": ["hero", "marquee", "seen", "services", "trio", "flow", "websites", "work", "why", "cta"]},
    {"file": "services.html", "nav": "services.html",
     "title": "Web Design, SEO, Hosting & Google Ads | Iverflow Global",
     "desc": "Web design, managed hosting, Google visibility, online advertising, enquiry automation and branding for every kind of business in South Africa.",
     "search": "Services page of " + SEARCH,
     "hero": ("Web design and digital marketing services", "Everything your business needs to be found and chosen.",
              "Websites, managed hosting, Google visibility, advertising and enquiry tools, explained in plain language and built to work together.", "Services"),
     "sections": ["services", "related", "hosting", "trio", "flow", "who", "cta"], "strip": ["services"]},
    {"file": "hosting.html", "nav": "hosting.html",
     "title": "Website Hosting South Africa, from R200 a Month | Iverflow",
     "desc": "Managed website hosting from R200 a month for South African businesses. Setup, SSL certificate, uptime checks, a safe copy of your site and real support.",
     "search": "Website hosting page of " + SEARCH + " Visitors see what managed hosting includes, plans and prices, how to move a website, and hosting FAQs.",
     "hero": ("Managed website hosting", "Website hosting for South African businesses.",
              "We put your website online, keep it secure and check that it stays up. Plans start from R200 a month, with support on WhatsApp and email.", "Website hosting"),
     "service": {"name": "Website hosting", "from": 200, "need": "n-care", "ask": "Ask about hosting"},
     "sections": ["page-hosting", "related", "cta"], "faq_schema": "page-hosting"},
    {"file": "web-design.html", "nav": "services.html",
     "title": "Small Business Web Design South Africa | Iverflow Global",
     "desc": "Modern, mobile-friendly websites for South African businesses, from R2,000 once-off. Clear scope, written quotes and hosting if you need it.",
     "search": "Web design page of " + SEARCH + " Visitors see what a website includes, prices, client work and web design FAQs.",
     "hero": ("Web design", "Web design for South African businesses.",
              "A clear, modern website that explains what you do, shows your work and makes it easy for customers to contact you.", "Web design"),
     "service": {"name": "Web design", "from": 2000, "need": "n-web", "ask": "Ask about a website"},
     "sections": ["page-web-design", "work", "faq-web-design", "related", "cta"], "faq_schema": "faq-web-design"},
    {"file": "seo.html", "nav": "services.html",
     "title": "SEO & Google Business Profile South Africa | Iverflow",
     "desc": "Help nearby customers find you on Google. Google Business Profile setup from R800, monthly local SEO and SEO audits for South African businesses.",
     "search": "SEO page of " + SEARCH + " Visitors see Google Business Profile and SEO packages, prices and FAQs.",
     "hero": ("SEO and Google Business Profile", "Get your business found on Google.",
              "Help nearby customers discover you when they search for the services you provide, with honest advice and plain reporting.", "SEO"),
     "service": {"name": "Search engine optimisation (SEO)", "from": 800, "need": "n-goog", "ask": "Ask about SEO"},
     "sections": ["page-seo", "related", "cta"], "faq_schema": "page-seo"},
    {"file": "online-advertising.html", "nav": "services.html",
     "title": "Google Ads & Facebook Ads Management | Iverflow Global",
     "desc": "Google Ads setup from R1,000, plus monthly Google, Facebook and Instagram ad management for South African businesses. Clear budgets and reporting.",
     "search": "Online advertising page of " + SEARCH + " Visitors see Google Ads and Meta Ads packages, prices and FAQs.",
     "hero": ("Google, Facebook and Instagram ads", "Online advertising that you can follow.",
              "We set up and manage your campaigns, keep the budget clear and show you what happened, in plain language.", "Online advertising"),
     "service": {"name": "Online advertising", "from": 1000, "need": "n-ads", "ask": "Ask about advertising"},
     "sections": ["page-advertising", "related", "cta"], "faq_schema": "page-advertising"},
    {"file": "pricing.html", "nav": "pricing.html",
     "title": "Website Prices South Africa, from R2,000 | Iverflow Global",
     "desc": "Website prices from R2,000, managed hosting from R200 a month and Google Business Profile setup from R800. Clear starting prices and written quotes.",
     "search": "Pricing page of " + SEARCH + " Visitors switch between pricing tabs and read FAQs.",
     "hero": ("Website packages and pricing", "Clear prices. No surprises.",
              "Starting ranges so you can plan with confidence. We confirm a written, fixed quote once we understand the job.", "Pricing"),
     "sections": ["pricing", "faq", "cta"], "strip": ["pricing"], "faq_schema": "faq"},
    {"file": "about.html", "nav": "about.html",
     "title": "About Iverflow Global | Web Design Studio, South Africa",
     "desc": "Iverflow Global helps South African businesses make better use of the internet with plain-language advice, transparent pricing and dependable support.",
     "search": "About page of " + SEARCH + " Shows the studio's approach and a jargon-free glossary.",
     "hero": ("About us", "Helping businesses make better use of the internet.",
              "We bring website development, online visibility and digital marketing together, so your business looks professional and is easy to find.", "About"),
     "sections": ["office", "about", "why", "cta"]},
    {"file": "work.html", "nav": "work.html",
     "title": "Our Work | Websites We've Built | Iverflow Global",
     "desc": "See businesses Iverflow Global has worked with, from schools and training centres to transport, advisory firms and growing brands.",
     "search": "Our work page of " + SEARCH + " Lists client websites that open in a new tab.",
     "hero": ("Our work", "Businesses we've worked with.",
              "From schools and training centres to transport, advisory firms and growing brands. Tap any project to visit the live site in a new tab.", "Our work"),
     "sections": ["work", "why", "cta"], "strip": ["work"]},
    {"file": "contact.html", "nav": "contact.html",
     "title": "Contact Iverflow Global | Free Website Check",
     "desc": "Request a free website check. Tell us about your business and get honest observations and a practical next step. WhatsApp 065 967 6396.",
     "search": "Contact page of " + SEARCH + " Visitors fill in a form for a free website check, or message on WhatsApp or email.",
     "crumbs": [("Contact", "contact.html")],
     "sections": ["contact", "faq"], "hot": True},
    {"file": "thank-you.html", "nav": None, "noindex": True,
     "title": "Thank you | Iverflow Global",
     "desc": "Thanks for your request. Iverflow Global will be in touch soon with a practical next step for your business.",
     "search": "Thank-you page of " + SEARCH + " An animated tick, next steps and a WhatsApp button after sending the contact form.",
     "crumbs": [("Contact", "contact.html"), ("Thank you", "thank-you.html")],
     "sections": ["thanks"]},
    {"file": "privacy.html", "nav": None,
     "title": "Privacy Notice (POPIA) | Iverflow Global",
     "desc": "How Iverflow Global collects, uses and protects personal information under the Protection of Personal Information Act (POPIA).",
     "search": "Privacy notice page of " + SEARCH,
     "hero": ("Privacy", "Privacy notice", "How we collect, use and protect your personal information under POPIA.", "Privacy"),
     "sections": ["privacy"]},
    {"file": "404.html", "nav": None, "noindex": True,
     "title": "Page not found | Iverflow Global",
     "desc": "This page couldn't be found. Head back to the Iverflow Global homepage.",
     "search": "Not-found page of " + SEARCH,
     "sections": ["notfound"]},
]

# Pages where the promotion popup would get in the way. The contact page only needs the script, to fill in the offer.
NO_PROMO = {"contact.html", "thank-you.html", "privacy.html", "404.html"}

def promo_until():
    """When the promotion ends (data-until in src/promo.html), or None once it has ended or been deleted."""
    if not (SRC / "promo.html").exists():
        return None
    until = re.search(r'data-until="([^"]+)"', part("promo.html"))[1]
    return until if datetime.now(timezone.utc) < datetime.fromisoformat(until) else None

def promo(p):
    """The promotion popups, and the script that shows them and ends the promotion on time."""
    if not promo_until() or (p["file"] in NO_PROMO and p["file"] != "contact.html"):
        return ""
    script = '<script src="js/promo.js"></script>\n'
    return script if p["file"] == "contact.html" else part("promo.html") + script

def promo_hero(out):
    """The homepage's January hero. Both heroes are in the page; this script shows the January one until the end date, before anything is drawn."""
    if not promo_until():
        return out
    load = "".join(f'<link rel="preload" as="image" fetchpriority="high" media="({m}-width:{w}px)" href="img/{f}.webp">'
                   for m, w, f in (("min", 641, "january"), ("max", 640, "january-phone")))
    script = (f'<script>if(Date.now()<Date.parse("{promo_until()}")){{document.documentElement.classList.add("jan");'
              f"document.head.insertAdjacentHTML('beforeend','{load}')}}</script>\n")
    out = out.replace("</head>", script + "</head>", 1)
    # lazy: the normal hero's picture isn't downloaded while that hero is hidden
    return out.replace('fetchpriority="high">\n  <span class="orb', 'loading="lazy">\n  <span class="orb', 1)

def build(p):
    header = part("header.html")
    if p["nav"]:
        here = "page" if p["nav"] == p["file"] else "true"  # "true": a page inside that section
        header = header.replace(f'<a href="{p["nav"]}">', f'<a href="{p["nav"]}" aria-current="{here}">', 1)
    strip = lambda h: re.sub(r'<div class="head">.*?</p>\s*</div>\s*', "", h, count=1, flags=re.S)
    body = "".join(strip(section(s)) if s in p.get("strip", []) else section(s) for s in p["sections"])
    if p["file"] == "index.html" and promo_until():
        body = body.replace(section("hero"), section("hero") + section("january"), 1)
    if p["file"] == "contact.html":
        body = body.replace("<h2>Tell us a little about your business.</h2>", "<h1>Tell us a little about your business.</h1>", 1)
    body = body.replace("    <!-- packages: src/pricing.json -->\n", pricing())
    body = re.sub(r" *<!-- prices: (.+?) -->\n", lambda m: prices(m[1]), body)
    if "service" in p:  # the closing button opens the form with this service ticked
        body = body.replace('<a class="btn p" href="contact.html">', f'<a class="btn p" href="contact.html#{p["service"]["need"]}">')
    # A page doesn't need a card that links to itself.
    body = re.sub(rf' *<a href="{re.escape(p["file"])}"><b>.*?</a>\n', "", body)
    if "hero" in p:
        body = phero(p) + body
    if "crumbs" in p:
        body = body.replace("<!-- breadcrumbs -->", breadcrumbs(p))
    out = head(p) + "\n" + part("sprite.html") + "\n" + header + '\n<main id="top">\n' + body + "</main>\n\n" + part("footer.html")
    out += '\n<script src="js/site.js"></script>\n' + promo(p)
    if p.get("hot"):
        out += part("hot.html")
    out += "</body>\n</html>\n"
    # Link straight to the final address, so visitors and Google skip the .html redirect.
    out = re.sub(r'href="([a-z0-9-]+\.html)(#[^"]*)?"', lambda m: f'href="{path(m[1])}{m[2] or ""}"', out)
    if p["file"] == "index.html":
        out = promo_hero(out)
    if p["file"] == "404.html":  # shown at any address, such as /shop/old-page, so its files need full paths
        out = re.sub(r'(href|src)="(?![a-z]+:|[/#])', r'\1="/', out)
    (ROOT / p["file"]).write_text(out)

def sitemap():
    urls = [p for p in PAGES if not p.get("noindex")]
    rows = "\n".join(f"  <url><loc>{DOMAIN}{path(p['file'])}</loc></url>" for p in urls)
    (ROOT / "sitemap.xml").write_text(
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        f'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n{rows}\n</urlset>\n')

def redirects():
    """Permanent redirects for the old .html addresses (Cloudflare's own ones are temporary)."""
    rows = "\n".join(f"/{p['file']} {path(p['file'])} 301" for p in PAGES if p["file"] != "404.html")
    (ROOT / "_redirects").write_text("# Written by build.py\n" + rows + "\n")

if __name__ == "__main__":
    for p in PAGES:
        build(p)
    sitemap()
    redirects()
    print("Built", ", ".join(p["file"] for p in PAGES))
