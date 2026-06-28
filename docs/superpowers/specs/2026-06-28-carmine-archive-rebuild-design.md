# Carmine Archive Rebuild Design

Date: 2026-06-28

## Goal

Rebuild the public Carmine website locally from Wayback Machine snapshots, starting from the March 22, 2023 capture and including every public user-facing route discovered across the archive history. The rebuild should be clean and maintainable under the hood, while preserving the old Carmine touch visually.

Primary source: https://web.archive.org/web/20230322094259/https://carmine.ma/

## Approved Visual Direction

The homepage opens with an old-style full-screen photographic hero. The hero uses archived Carmine imagery as the dominant first-viewport signal, with a dark readability overlay, compact Carmine navigation, white headline text, and red/orange CTAs layered over the image.

The rest of the site keeps the archived brand feel:

- Carmine red as the primary brand color: `#bd293a` / `#C2283B`.
- Orange CTA accent from the 2023 theme: `#fa8322`.
- Teal secondary accents on legacy pages: `#03809e` / `#009788`.
- Original archived logo, app-store badges, car/app imagery, and service visuals where available.
- Compact French navigation and section rhythm.
- Mostly square or small-radius surfaces, avoiding a glossy modern redesign.
- Legacy pages keep denser, boxier layouts instead of being forced into a new template.

## Public Route Scope

Build these public routes and include them in `sitemap.xml`:

- `/`
- `/tarifs`
- `/faq`
- `/contact`
- `/offres`
- `/recharge`
- `/paiement-cashplus`
- `/inscription`
- `/tarifs-0`
- `/offre`
- `/go`
- `/paiement-php`
- `/offre-train-auto`
- `/cars`
- `/stations`
- `/our-team`
- `/press`
- `/entreprise`
- `/condition_generales.html`
- `/contrat_d_abonnement.html`
- `/merci`
- `/premiere-recharge`
- `/vavoter`
- `/27-restaurants-manger-repas-casablanca`
- `/calendrier-des-festivals-2019-au-maroc`

Exclude operational or machine endpoints from the user-facing rebuild and sitemap:

- WordPress/admin/system endpoints such as `wp-login.php`, `xmlrpc.php`, `wp-json`, `wp-admin`, `wp-content`, `wp-includes`, `cpanel`, and `cgi-sys`.
- Feeds and comment feeds.
- Raw theme/plugin scripts, except when mirrored as assets required by rebuilt pages.

## Architecture

Use a static-site architecture generated locally from structured page data and shared templates.

Core pieces:

- `src/data/routes.*`: route inventory, titles, source snapshots, template family, SEO metadata, and page content sections.
- `src/templates/*`: shared HTML templates for modern Carmine pages, legacy pages, legal pages, articles, and simple redirect/thank-you pages.
- `public/assets/*`: mirrored Wayback assets needed by the rebuilt pages.
- `scripts/fetch-archive-assets.*`: repeatable asset download helper using the selected Wayback snapshot URLs.
- `scripts/build.*`: static generation into `dist/`.
- `sitemap.xml` and `robots.txt`: generated or validated against the route inventory.

The site should work locally from a dev server and as a static build. Internal links use clean local paths, not Wayback URLs.

## Template Families

Modern Carmine template:

- Used for the 2020-2023 WordPress-era pages.
- Shared header/nav/footer.
- Homepage has the full-screen archived image hero.
- Pricing, offers, FAQ, recharge, Cash Plus, contact, and inscription pages use archived French content and imagery with the same visual system.

Legacy service template:

- Used for older pages such as `/cars`, `/stations`, `/our-team`, `/press`, `/entreprise`, `/condition_generales.html`, `/contrat_d_abonnement.html`, `/premiere-recharge`, `/merci`, and `/vavoter`.
- Denser layout, boxier panels, stronger red and teal accents.
- Content is sourced from the latest usable non-captcha/non-Cloudflare archived capture.

Article template:

- Used for the 2019 article pages.
- Keeps the article content readable and local, with archived metadata and a Carmine header/footer.

## SEO And Robots

`sitemap.xml` must list every built public page with canonical local URLs on `https://carmine.ma/` as the production domain assumption.

`robots.txt` should allow public crawling and point to the sitemap:

```txt
User-agent: *
Allow: /

Sitemap: https://carmine.ma/sitemap.xml
```

Pages should include:

- Correct `<title>` from archived source where available.
- Description metadata derived from page content.
- Canonical URL matching the rebuilt route.
- Useful heading hierarchy.

## Forms And External Actions

Archived forms and payment flows should be rebuilt visually but not wired to real external payment or registration side effects. Submit buttons should either:

- Show a clear local-only success/error state, or
- Link to the closest archived/static informational route when that matches the original behavior.

No real payment, upload, or account creation action should be performed by the local rebuild.

## Verification

Implementation should verify:

- All scoped routes return HTTP 200 locally.
- Internal navigation has no broken local links.
- `sitemap.xml` contains every built public route and excludes internals.
- `robots.txt` is valid and points to the sitemap.
- The homepage hero renders with a full-screen archived image on desktop and mobile.
- Responsive checks cover at least 375px, 768px, 1024px, and 1440px widths.
- Basic accessibility checks: readable contrast over hero image, keyboard-visible focus states, useful alt text for meaningful images, and no horizontal scrolling on mobile.

## Snapshot Selection Notes

During implementation, prefer the latest usable capture at or before March 22, 2023 for routes that existed then. For routes whose only meaningful public capture is older or newer, use the best non-captcha/non-system archived capture and record that source in route data.
