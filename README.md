# Iverflow Global website

A website for Iverflow Global, a web design and digital marketing studio for startups, small businesses and established companies.

Pages
- index.html        Home
- services.html     Services, how we work, who we help
- hosting.html      Website hosting: what is included, prices, moving a website, FAQ
- web-design.html, seo.html, online-advertising.html   One page for each main service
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
- src/pricing.json           Every package and price on the pricing and service pages. The headings, text and FAQs
                             in src/sections/ and the titles in build.py also mention starting prices: update those too.
- build.py                   Rebuilds every page, sitemap.xml and _redirects from src/.
- img/                       Images, logo and brand files.
- wrangler.jsonc             Cloudflare settings: main goes live, other branches get a test link.
- .assetsignore              Files Cloudflare must not publish. Keep .git in it.
- _redirects                 Sends old .html addresses to the clean ones (written by build.py).
- _headers                   Keeps the *.workers.dev copies of the site out of Google.

January 2027 promotion (homepage hero, popup, exit popup)
- It all ends by itself at midnight at the end of 31 January 2027, South African time, and the normal homepage hero
  comes back. Nobody has to do anything.
- The end date is in one place: data-until in src/promo.html. To stop early, move it to an earlier time, run
  python3 build.py and publish.
- src/sections/january.html is the hero. src/promo.html holds both popups. js/promo.js decides when they show.
- The popup opens 7 seconds into a visit. Once shown or closed it stays away for 3 hours.
- The exit popup shows on computers when the mouse leaves through the top of the window, at most once every 3 hours.
- Neither shows on the contact, thank-you, privacy and 404 pages, or to someone who has already clicked an offer button.
- To change the timing, edit DELAY and HOURS at the top of js/promo.js.
- To tidy up afterwards, run python3 build.py and publish. Then delete src/promo.html, src/sections/january.html,
  js/promo.js and img/january*.webp.

Moving text: headings and intro text animate as they scroll into view (the "split text" part of js/site.js and
css/site.css). New h1, h2 and .lead text in <main> gets it automatically. Visitors whose device asks for less motion
see everything still.

Editing: change a file in src/ (for example src/sections/pricing.html), then run
  python3 build.py
to regenerate all pages. The generated .html files are what you upload.

About page picture: img/iverflow-office.webp is an illustration, not a photo of real premises. Keep its caption.

Addresses: Cloudflare serves services.html at /services, so links, canonical tags and the
sitemap all use the short form. In src/ keep writing links as services.html; build.py converts them.

Brand colours: blue #316AF9, pink #FF25A4, orange #FF954F, near-black #000E17.

To view: open index.html in any browser (the form only sends from the live site).
To go live: push to main and Cloudflare publishes it. On any other host, first check that
it serves services.html at /services (cPanel hosting needs a rewrite rule for this).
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

Hero image: the site shows img/devices.webp, a smaller-to-download copy of img/devices.jpg.
Check you hold a licence for the full-size version. If you replace the picture, export it as WebP too.

SEO and sharing
- Page title, meta description, Open Graph and Twitter tags, and structured data
  (ProfessionalService, Service and FAQPage) are in the <head> of every page.
- favicon.ico and favicon-96.png are the browser tab and Google search icon. Keep these file names:
  Google asks for a stable icon address. favicon.svg is the master artwork and is not linked,
  because SVG is not on Google's list of search icon formats.
  apple-touch-icon.png is the webclip (iPhone home screen). icon-192.png, icon-512.png and
  icon-maskable-512.png are for Android. Open each one after replacing it, to check it shows the logo.
- og-image.jpg (1200x630) is the preview picture shown when the link is shared.

The site address (https://iverflowglobal.co.za) is set in build.py (DOMAIN) and used in
every page, sitemap.xml and robots.txt. If it ever changes, edit DOMAIN and run python3 build.py.
Then submit the sitemap in Google Search Console.
