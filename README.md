# Ashab Ud Dawla Khan — Portfolio

A liquid-glass portfolio built with plain HTML, CSS and JavaScript. No build step, no dependencies.

## Put it online with GitHub Pages
1. Create a new repository on GitHub and upload everything in this folder (keep the structure).
2. Open **Settings → Pages**, set **Source** to *Deploy from a branch*, choose `main` and `/ (root)`, then Save.
3. After a minute your site is live at the address GitHub shows.

## Edit your details
Open `assets/js/config.js`. Fill in your email (or a Formspree link) and WhatsApp. Calendly, Instagram and Facebook are already set.
Anything left as `""` hides itself automatically. The Calendly link is already set.

## Edit prices and package contents
Prices live in `packages.html`: Starter $299 (+$20/month hosting), Business $749 (+$30/month), Premium $949 (+$50/month). Edit the `$` amounts, the `data-host` values and the "+$/month" labels.

## Add or remove websites
Copy a finished site into `sites/<name>/` and add an entry in `assets/js/sites.js`.

## Structure
- `index.html`, `work.html`, `packages.html`, `contact.html`, `404.html`
- `assets/` — css, js, images
- `sites/` — the embedded client websites
