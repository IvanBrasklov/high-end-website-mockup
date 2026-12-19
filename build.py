#!/usr/bin/env python3
"""Build the site's HTML pages from the partials in src/.

Edit src/header.html, src/footer.html, src/sprite.html or src/sections/*.html,
then run:  python3 build.py
Styles live in css/site.css and scripts in js/site.js; those are used as they are.
"""
import html
import json
import re
from pathlib import Path

ROOT = Path(__file__).parent
SRC = ROOT / "src"
DOMAIN = "https://YOUR-DOMAIN"  # replace with your real address after you deploy, then rebuild

def part(name):
    return (SRC / name).read_text()

def section(name):
    return part(f"sections/{name}.html")

BUSINESS = {
    "@context": "https://schema.org", "@type": "ProfessionalService", "name": "Iverflow Global",
    "slogan": "Design. Develop. Grow.",
    "description": "Professional websites, Google visibility and digital marketing for startups, small businesses and established companies in South Africa.",
    "telephone": "+27659676396", "email": "iverny26@gmail.com", "priceRange": "From R2,000",
    "image": f"{DOMAIN}/og-image.jpg", "logo": f"{DOMAIN}/img/brand/iverflow-logo-gradient.png",
    "areaServed": {"@type": "Country", "name": "South Africa"},
    "address": {"@type": "PostalAddress", "addressCountry": "ZA"},
    "knowsAbout": ["Website design", "Website development", "Search engine optimisation", "Google Business Profile",
                   "Google Ads", "Meta Ads", "Website maintenance", "Marketing automation"],
}

def faq_schema():
    qa = re.findall(r"<details[^>]*><summary>(.*?)</summary><p>(.*?)</p></details>", section("faq"))
    return {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
        {"@type": "Question", "name": html.unescape(q), "acceptedAnswer": {"@type": "Answer", "text": html.unescape(a)}}
        for q, a in qa]}

def phero(kick, title, lead, crumb):
    return f'''<section class="phero band">
  <div class="wrap">
    <div class="crumb"><a href="index.html">Home</a><span aria-hidden="true">/</span><span aria-current="page">{crumb}</span></div>
    <div class="kick">{kick}</div>
    <h1>{title}</h1>
    <p class="lead">{lead}</p>
  </div>
</section>
'''

def head(p):
    url = f"{DOMAIN}/{'' if p['file'] == 'index.html' else p['file']}"
    robots = "noindex, follow" if p.get("noindex") else "index, follow"
    ld = [BUSINESS] + ([faq_schema()] if "faq" in p["sections"] else [])
    lds = "\n".join(f'<script type="application/ld+json">{json.dumps(x, ensure_ascii=False)}</script>' for x in ld)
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
<link rel="canonical" href="{url}">
<meta property="og:type" content="website">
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
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link rel="icon" href="favicon-32.png" type="image/png" sizes="32x32">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<link rel="manifest" href="site.webmanifest">
{lds}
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
     "title": "Iverflow Global | Websites, SEO & Digital Marketing",
     "desc": "Iverflow Global builds professional websites, improves Google visibility and runs practical digital marketing for startups, small businesses and established companies in South Africa. Websites from R2,000.",
     "search": "Homepage of " + SEARCH + " Visitors browse services, a live website preview, client work and why to choose Iverflow.",
     "sections": ["hero", "marquee", "seen", "services", "trio", "flow", "websites", "work", "why", "cta"]},
    {"file": "services.html", "nav": "services.html",
     "title": "Services | Websites, Google, Ads & Care | Iverflow Global",
     "desc": "Professional websites, Google visibility, online advertising, website care, enquiry automation and branding for every kind of business in South Africa.",
     "search": "Services page of " + SEARCH,
     "hero": ("Services", "Everything your business needs to be found and chosen.",
              "Websites, Google visibility, advertising, website care and enquiry tools, explained in plain language and built to work together.", "Services"),
     "sections": ["services", "trio", "flow", "who", "cta"], "strip": ["services"]},
    {"file": "pricing.html", "nav": "pricing.html",
     "title": "Pricing | Websites from R2,000 | Iverflow Global",
     "desc": "Clear starting prices for websites from R2,000, website care from R650 a month, Google visibility, advertising and automation. Written quotes, no surprises.",
     "search": "Pricing page of " + SEARCH + " Visitors switch between pricing tabs and read FAQs.",
     "hero": ("Packages and pricing", "Clear prices. No surprises.",
              "Starting ranges so you can plan with confidence. We confirm a written, fixed quote once we understand the job.", "Pricing"),
     "sections": ["pricing", "faq", "cta"], "strip": ["pricing"]},
    {"file": "about.html", "nav": "about.html",
     "title": "About Iverflow Global | Our Work & Approach",
     "desc": "Iverflow Global helps businesses make better use of the internet with plain-language advice, transparent pricing and dependable support.",
     "search": "About page of " + SEARCH + " Shows the studio's approach and a jargon-free glossary.",
     "hero": ("About us", "Helping businesses make better use of the internet.",
              "We bring website development, online visibility and digital marketing together, so your business looks professional and is easy to find.", "About"),
     "sections": ["about", "why", "cta"]},
    {"file": "work.html", "nav": "work.html",
     "title": "Our Work | Websites We've Built | Iverflow Global",
     "desc": "See businesses Iverflow Global has worked with, from schools and education platforms to advisory firms and growing brands.",
     "search": "Our work page of " + SEARCH + " Lists client websites that open in a new tab.",
     "hero": ("Our work", "Businesses we've worked with.",
              "From schools and education platforms to advisory firms and growing brands. Tap any project to visit the live site in a new tab.", "Our work"),
     "sections": ["work", "why", "cta"], "strip": ["work"]},
    {"file": "contact.html", "nav": "contact.html",
     "title": "Contact Iverflow Global | Free Website Check",
     "desc": "Request a free business website check. Tell us about your business and we'll come back with honest observations and a practical next step. WhatsApp 065 967 6396.",
     "search": "Contact page of " + SEARCH + " Visitors fill in a form for a free website check, or message on WhatsApp or email.",
     "sections": ["contact", "faq"], "hot": True},
    {"file": "thank-you.html", "nav": None, "noindex": True,
     "title": "Thank you | Iverflow Global",
     "desc": "Thanks for your request. Iverflow Global will be in touch soon with a practical next step for your business.",
     "search": "Thank-you page of " + SEARCH + " An animated tick, next steps and a WhatsApp button after sending the contact form.",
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

def build(p):
    header = part("header.html")
    if p["nav"]:
        header = header.replace(f'<a href="{p["nav"]}">', f'<a href="{p["nav"]}" aria-current="page">', 1)
    strip = lambda h: re.sub(r'<div class="head">.*?</p>\s*</div>\s*', "", h, count=1, flags=re.S)
    body = "".join(strip(section(s)) if s in p.get("strip", []) else section(s) for s in p["sections"])
    if p["file"] == "contact.html":
        body = body.replace("<h2>Tell us a little about your business.</h2>", "<h1>Tell us a little about your business.</h1>", 1)
    if "hero" in p:
        body = phero(*p["hero"]) + body
    out = head(p) + "\n" + part("sprite.html") + "\n" + header + '\n<main id="top">\n' + body + "</main>\n\n" + part("footer.html")
    out += '\n<script src="js/site.js"></script>\n'
    if p.get("hot"):
        out += part("hot.html")
    out += "</body>\n</html>\n"
    (ROOT / p["file"]).write_text(out)

def sitemap():
    urls = [p for p in PAGES if not p.get("noindex")]
    rows = "\n".join(f"  <url><loc>{DOMAIN}/{'' if p['file'] == 'index.html' else p['file']}</loc></url>" for p in urls)
    (ROOT / "sitemap.xml").write_text(
        '<?xml version="1.0" encoding="UTF-8"?>\n<!-- Replace YOUR-DOMAIN in build.py with your real address, then run python3 build.py. -->\n'
        f'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n{rows}\n</urlset>\n')

if __name__ == "__main__":
    for p in PAGES:
        build(p)
    sitemap()
    print("Built", ", ".join(p["file"] for p in PAGES))
