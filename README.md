# Iverflow Global website

A one-page website for Iverflow Global, a web design and digital marketing studio for startups, small businesses and established companies.

Files
- index.html          The whole site: HTML, CSS and JavaScript in one file.
- img/devices.jpg     Hero image (laptop and phones).
- img/soft.jpg, img/code.jpg, img/cloud.jpg  Design / Develop / Grow images.
- img/iverflow-logo.svg  Original logo file (the site uses an inline gradient copy of it).
- img/brand/          Logo variants (gradient, black, white, pink, blue, orange) and colour palette.

Brand colours: blue #316AF9, pink #FF25A4, orange #FF954F, near-black #000E17.

To view: open index.html in any browser.
To go live: upload index.html and the img folder to any web host
(Netlify, Vercel, cPanel hosting, GitHub Pages), keeping the same folder layout.
Fonts load from Google Fonts, so the page needs an internet connection to look right.

Contact form: submissions are emailed automatically to iverny26@gmail.com through
FormSubmit (formsubmit.co, free, no account). The very first submission from the live
site triggers an activation email from FormSubmit to that inbox: click the link in it
once, and every request after that arrives automatically. After sending, the visitor
also gets a one-tap "Send on WhatsApp" button (065 967 6396). If FormSubmit can't be
reached, the visitor is offered WhatsApp and email buttons instead.

Automatic WhatsApp alerts (CallMeBot): get your free API key from CallMeBot
(callmebot.com, "Free WhatsApp API"), then in index.html find
const CALLMEBOT_KEY=''; and paste the key between the quotes. Every form
submission will then also arrive on WhatsApp at 065 967 6396. The key is visible
in the page's code, so anyone who finds it could only send messages to your own
WhatsApp; you can get a new key from CallMeBot at any time.

Hero image: check you hold a licence for the full-size version before launch,
and swap in a higher-resolution copy (same filename) for sharper display.

SEO and sharing
- Page title, meta description, Open Graph and Twitter tags, and structured data
  (ProfessionalService and FAQPage) are in the <head> of index.html.
- favicon.svg, favicon-32.png, apple-touch-icon.png, icon-192.png, icon-512.png and
  site.webmanifest give the site its browser tab and home-screen icons.
- og-image.jpg (1200x630) is the preview picture shown when the link is shared.

After you deploy, replace YOUR-DOMAIN with your real address in:
- index.html (canonical, og:url, og:image, twitter:image)
- sitemap.xml
- robots.txt (then uncomment the Sitemap line)
Then submit the sitemap in Google Search Console.
