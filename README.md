# Ashab Ud Dawla Khan — Portfolio ([ashab.me](https://ashab.me))

A liquid-glass portfolio built with plain HTML, CSS and JavaScript. No build step, no dependencies.

## Structure
- `/` (`index.html`), `/work/`, `/packages/`, `/contact/`, `404.html`
- `assets/` — CSS, JS, and images
- `sites/` — embedded live client/demo websites
- `robots.txt` & `sitemap.xml` — search engine configuration
- `CNAME` — custom domain (`ashab.me`)

## Edit contact & social details
Open `assets/js/config.js`. Fill in your `email` (or `formspree` endpoint), `whatsapp`, and `social.linkedin`. Anything left as `""` hides itself automatically.

## Edit prices and package contents
Prices live in `packages/index.html`: Starter $299 (+$20/month hosting), Business $749 (+$30/month), Premium $949 (+$50/month). Edit the `$` amounts, the `data-host` values and the "+$/month" labels.

## Add or remove websites
Copy a finished site into `sites/<name>/` and add an entry in `assets/js/sites.js`.
