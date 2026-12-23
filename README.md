# Iverflow Global website

A website for Iverflow Global, a web design and digital marketing studio for startups, small businesses and established companies.

Pages
- index.html        Home
- services.html     Services, how we work, who we help
- pricing.html      Packages and pricing, FAQ
- about.html        About us, why Iverflow
- work.html         Our work (client sites open in a new tab)
- contact.html      Free website check form and contact details
- thank-you.html    Shown after the form is sent
- privacy.html      Privacy policy
- 404.html          "Page not found" (set it as the 404 page on your host)

Other files
- css/site.css, js/site.js   Shared styles and scripts used by every page.
- src/                       The building blocks the pages are made from.
- build.py                   Rebuilds every page and sitemap.xml from src/.
- img/                       Images, logo and brand files.
- wrangler.jsonc             Cloudflare settings: main goes live, other branches get a test link.
- .assetsignore              Files Cloudflare must not publish. Keep .git in it.

Editing: change a file in src/ (for example src/sections/pricing.html), then run
  python3 build.py
to regenerate all pages. The generated .html files are what you upload.

Brand colours: blue #316AF9, pink #FF25A4, orange #FF954F, near-black #000E17.

To view: open index.html in any browser (the form only sends from the live site).
To go live: upload everything except src/ and build.py to any web host
(Netlify, Vercel, cPanel hosting, GitHub Pages), keeping the same folder layout.
Fonts load from Google Fonts, so the page needs an internet connection to look right.

Contact form: submissions are emailed automatically to iverny26@gmail.com through
FormSubmit (formsubmit.co, free, no account). The very first submission from the live
site triggers an activation email from FormSubmit to that inbox: click the link in it
once, and every request after that arrives automatically. After sending, the visitor
also gets a one-tap "Send on WhatsApp" button (065 967 6396). If FormSubmit can't be
reached, the visitor is offered WhatsApp and email buttons instead.

Automatic WhatsApp alerts (CallMeBot): get your free API key from CallMeBot
(callmebot.com, "Free WhatsApp API"), then in js/site.js find
const CALLMEBOT_KEY=''; and paste the key between the quotes. Every form
submission will then also arrive on WhatsApp at 065 967 6396. The key is visible
in the page's code, so anyone who finds it could only send messages to your own
WhatsApp; you can get a new key from CallMeBot at any time.

Hero image: check you hold a licence for the full-size version before launch,
and swap in a higher-resolution copy (same filename) for sharper display.

SEO and sharing
- Page title, meta description, Open Graph and Twitter tags, and structured data
  (ProfessionalService and FAQPage) are in the <head> of every page.
- favicon.svg, favicon-32.png, apple-touch-icon.png, icon-192.png, icon-512.png and
  site.webmanifest give the site its browser tab and home-screen icons.
- og-image.jpg (1200x630) is the preview picture shown when the link is shared.

The site address (https://iverflowglobal.co.za) is set in build.py (DOMAIN) and used in
every page, sitemap.xml and robots.txt. If it ever changes, edit DOMAIN and run python3 build.py.
Then submit the sitemap in Google Search Console.
