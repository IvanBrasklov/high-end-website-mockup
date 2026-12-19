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

Contact form: when a visitor submits, the page builds their request and offers
"Send on WhatsApp" (065 967 6396) and "Send by email" (iverny26@gmail.com).
To receive submissions automatically instead, connect the form to a service
such as Formspree, Netlify Forms or Webflow forms.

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
