# integrativ-med.at – Dr. Mina Roschanzamir

Static website of the *Praxis für integrative Medizin* (Kumberg). Plain HTML/CSS/JS, served by GitHub Pages from `main` / root. No framework, no build step.

**Status: TEST version** – served at https://kvcstms11.github.io/integrativ-med/ (no custom domain yet), every page `noindex, nofollow`.

Because the test URL lives under the sub-path `/integrativ-med/`, `tools/sync-layout.py` prefixes every internal link with `SITE_BASE`. Write new links root-relative (`/kosten`) and run the script.

<!--
GO-LIVE CHECKLIST (do all, in this order)
1. Remove the noindex: delete `<meta name="robots" content="noindex, nofollow">` (and its TEST comment)
   in tools/partials/head.html, then run `python3 tools/sync-layout.py`. Check: grep -L noindex *.html (404.html may keep its own noindex).
2. robots.txt: remove the line "# TEST – noindex via meta".
3. Domain: create a file CNAME with content integrativ-med.at (DNS: apex A/AAAA records to GitHub Pages; enable "Enforce HTTPS").
   In tools/sync-layout.py set SITE_BASE = "/" and run `python3 tools/sync-layout.py` (removes the /integrativ-med/ prefix from all links).
4. main.js: set GA4_ID = "G-XXXXXXXXXX" (practice Google account) and IS_TEST = false; bump ?v= in tools/partials/head.html and sync.
5. Resolve every TODO (grep -rn "TODO" --include=*.html .) and every FREIGABE comment (client approval).
6. Google Search Console: verify domain property (DNS TXT, keep the record), submit https://integrativ-med.at/sitemap.xml.
7. Re-test live at 375 / 768 / 1280 px, cookie banner, no Google request before consent.
-->

## Structure

| Path | File |
|---|---|
| `/` | `index.html` |
| `/ueber-mich` | `ueber-mich.html` |
| `/behandlungen` | `behandlungen.html` |
| `/neuraltherapie` | `neuraltherapie.html` |
| `/schmerztherapie` | `schmerztherapie.html` |
| `/narbenbehandlung` | `narbenbehandlung.html` |
| `/infusionen` | `infusionen.html` |
| `/kosten` | `kosten.html` |
| `/kontakt` (`#anfahrt`) | `kontakt.html` |
| `/impressum` | `impressum.html` |
| `/datenschutz` | `datenschutz.html` |
| – | `404.html` |

- Clean URLs: GitHub Pages serves `kosten.html` at `/kosten`. All internal links are root-relative without `.html` (during the test phase prefixed with `/integrativ-med/`, see above). A snippet at the top of `<head>` removes `.html` from the address bar if an old link is used.
- Shared files: `style.css`, `main.js` (cache-busting `?v=YYYYMMDD`; the preload href equals the stylesheet href), self-hosted fonts in `/fonts` (Lora 500, Nunito 400/700, latin subset, SIL OFL).
- Page text is plain HTML inside `<main>` of each page. No visible text in CSS or JS.

## Shared layout (header, menu, footer, cookie banner, `<head>` basics)

The shared blocks are kept in `tools/partials/` and copied into every page between the markers `<!-- LAYOUT:head|header|footer -->`. After editing a partial run:

```
python3 tools/sync-layout.py
```

The logo placeholder (text wordmark) exists only in `tools/partials/header.html`.

## Adding a page later (e.g. `/faq`, `/termin`)

1. Copy an existing subpage (e.g. `kosten.html`) to `faq.html`, change `<title>`, description, canonical/OG URLs, JSON-LD and the content in `<main>`.
2. Un-comment the prepared `RESERVED` menu item in `tools/partials/header.html` (desktop + mobile) and run `python3 tools/sync-layout.py`.
3. Add the URL to `sitemap.xml` **and** `llms.txt` (both must contain the identical URL set).

## Conventions

- `[Angabe folgt]` (pale yellow) = information still missing; the exact note is in an adjacent `<!-- TODO: … -->` comment.
- `<!-- FREIGABE: … -->` = medical text, approval by the doctor pending.
- Medical advertising rules (ÄrzteG § 53, ÖÄK „Arzt und Öffentlichkeit“): no promises of results, no superlatives, no comparisons, no reviews or ratings.
- Consent: own banner, Google Consent Mode v2 (defaults denied). GA4 loads only after consent and only if `GA4_ID` is set and `IS_TEST` is false. Google Maps on `/kontakt` loads only after a click.
