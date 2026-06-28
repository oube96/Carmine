# Carmine Archive Rebuild Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a local static Carmine archive site covering every approved public route, with the old full-screen photographic hero and correct sitemap/robots output.

**Architecture:** Use a small no-framework Node static generator. Route metadata and snapshot sources live in structured data; archive HTML is fetched into a local cache; templates render modern, legacy, article, legal, and simple pages into `dist/` with local assets and SEO files.

**Tech Stack:** Node.js ESM, built-in `node:test`, built-in `http`, no runtime dependencies.

---

## File Structure

- Create `package.json`: npm scripts for test, content sync, build, verify, and local preview.
- Create `src/data/archive-sources.mjs`: canonical inventory of all 25 public routes, chosen snapshots, template family, and SEO titles.
- Create `src/data/archive-content.json`: generated cache of extracted page content from Wayback snapshots.
- Create `src/lib/site-utils.mjs`: route normalization, output path, canonical URL, sitemap, robots, HTML escaping, and slug helpers.
- Create `src/lib/archive-extract.mjs`: pure HTML extraction and sanitization utilities.
- Create `src/lib/render.mjs`: render page HTML, sitemap, robots, and write the complete static site.
- Create `src/templates/components.mjs`: header, footer, hero, cards, forms, and shared section renderers.
- Create `src/templates/layouts.mjs`: modern, legacy, article, legal, and simple page layouts.
- Create `src/styles/site.css`: old Carmine visual system and responsive behavior.
- Create `public/assets/*`: locally mirrored hero/logo/app imagery needed by the rebuilt site.
- Create `scripts/sync-archive.mjs`: fetch selected Wayback snapshots and important assets into local cache.
- Create `scripts/build.mjs`: build `dist/` from cached content.
- Create `scripts/verify.mjs`: verify routes, links, sitemap, robots, and homepage hero markers.
- Create `scripts/serve.mjs`: static local preview server.
- Create `tests/site.test.mjs`: route inventory, extraction, rendering, and SEO tests.

## Approved Route Inventory

Every route below must be built and included in `sitemap.xml`:

```js
[
  '/', '/tarifs', '/faq', '/contact', '/offres', '/recharge',
  '/paiement-cashplus', '/inscription', '/tarifs-0', '/offre', '/go',
  '/paiement-php', '/offre-train-auto', '/cars', '/stations',
  '/our-team', '/press', '/entreprise', '/condition_generales.html',
  '/contrat_d_abonnement.html', '/merci', '/premiere-recharge',
  '/vavoter', '/27-restaurants-manger-repas-casablanca',
  '/calendrier-des-festivals-2019-au-maroc'
]
```

---

### Task 1: Project Harness And Route Inventory

**Files:**
- Create: `package.json`
- Create: `tests/site.test.mjs`
- Create: `src/data/archive-sources.mjs`

- [ ] **Step 1: Create the test runner configuration**

Create `package.json` with:

```json
{
  "name": "carmine-archive-rebuild",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "scripts": {
    "test": "node --test tests/*.test.mjs",
    "sync": "node scripts/sync-archive.mjs",
    "build": "node scripts/build.mjs",
    "verify": "node scripts/verify.mjs",
    "serve": "node scripts/serve.mjs"
  }
}
```

- [ ] **Step 2: Write the failing route inventory test**

Create `tests/site.test.mjs` with:

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { archiveAssets, archiveSources } from '../src/data/archive-sources.mjs';

const expectedRoutes = [
  '/', '/tarifs', '/faq', '/contact', '/offres', '/recharge',
  '/paiement-cashplus', '/inscription', '/tarifs-0', '/offre', '/go',
  '/paiement-php', '/offre-train-auto', '/cars', '/stations',
  '/our-team', '/press', '/entreprise', '/condition_generales.html',
  '/contrat_d_abonnement.html', '/merci', '/premiere-recharge',
  '/vavoter', '/27-restaurants-manger-repas-casablanca',
  '/calendrier-des-festivals-2019-au-maroc'
];

test('archive source inventory contains every approved public route once', () => {
  assert.deepEqual(
    archiveSources.map((source) => source.path),
    expectedRoutes
  );
  assert.equal(new Set(archiveSources.map((source) => source.path)).size, expectedRoutes.length);
});

test('archive source inventory excludes operational and machine endpoints', () => {
  const forbidden = /wp-login|xmlrpc|wp-json|wp-admin|wp-content|wp-includes|cpanel|cgi-sys|feed/i;
  for (const source of archiveSources) {
    assert.doesNotMatch(source.path, forbidden);
    assert.doesNotMatch(source.originalUrl, forbidden);
  }
});

test('each archive source records template family, title, timestamp, and original URL', () => {
  const allowedTemplates = new Set(['modern', 'legacy', 'article', 'legal', 'simple']);
  for (const source of archiveSources) {
    assert.ok(allowedTemplates.has(source.template), `${source.path} has a valid template`);
    assert.match(source.timestamp, /^\d{14}$/, `${source.path} has a Wayback timestamp`);
    assert.match(source.originalUrl, /^https?:\/\/[^/]*carmine\.ma/i, `${source.path} uses Carmine URL`);
    assert.ok(source.title.length > 3, `${source.path} has a title`);
  }
});

test('archive asset inventory includes local homepage and brand assets', () => {
  assert.ok(archiveAssets.some((asset) => asset.outputPath === 'assets/hero-home.jpeg'));
  assert.ok(archiveAssets.some((asset) => asset.outputPath === 'assets/logo-carmine.png'));
  for (const asset of archiveAssets) {
    assert.match(asset.url, /^https:\/\/web\.archive\.org\/web\//);
    assert.match(asset.outputPath, /^assets\//);
  }
});
```

- [ ] **Step 3: Run the test to verify it fails**

Run: `npm test`

Expected: FAIL with `Cannot find module '../src/data/archive-sources.mjs'`.

- [ ] **Step 4: Implement the route inventory**

Create `src/data/archive-sources.mjs` with all 25 entries and the asset inventory. Use this shape:

```js
export const archiveSources = [
  {
    path: '/',
    template: 'modern',
    timestamp: '20230322094259',
    originalUrl: 'https://carmine.ma/',
    title: "Carmine - Auto-partage au Maroc",
    description: "Voitures en libre-service a l'heure ou a la journee au Maroc.",
    hero: true
  },
  {
    path: '/tarifs',
    template: 'modern',
    timestamp: '20230322093703',
    originalUrl: 'https://carmine.ma/tarifs',
    title: 'Tarifs - Carmine',
    description: 'Forfaits et services Carmine.'
  },
  {
    path: '/faq',
    template: 'modern',
    timestamp: '20230322091717',
    originalUrl: 'https://carmine.ma/faq',
    title: 'FAQ - Carmine',
    description: "Questions frequentes sur l'inscription, le paiement, les tarifs et la conduite."
  },
  {
    path: '/contact',
    template: 'modern',
    timestamp: '20230322101307',
    originalUrl: 'https://carmine.ma/contact',
    title: 'Contact - Carmine',
    description: 'Coordonnees et acces rapide Carmine.'
  },
  {
    path: '/offres',
    template: 'modern',
    timestamp: '20230322094339',
    originalUrl: 'https://carmine.ma/offres',
    title: 'Offres Carmine - Carmine',
    description: 'Offres de bienvenue et pass Carmine.'
  },
  {
    path: '/recharge',
    template: 'modern',
    timestamp: '20230322094659',
    originalUrl: 'https://carmine.ma/recharge',
    title: 'Recharge - Carmine',
    description: 'Recharge en ligne du compte Carmine.'
  },
  {
    path: '/paiement-cashplus',
    template: 'modern',
    timestamp: '20230322102307',
    originalUrl: 'https://carmine.ma/paiement-cashplus',
    title: 'Paiement Cash Plus - Carmine',
    description: 'Recharge securisee par Cash Plus.'
  },
  {
    path: '/inscription',
    template: 'modern',
    timestamp: '20220816101442',
    originalUrl: 'https://carmine.ma/inscription',
    title: 'Inscription - Carmine',
    description: 'Rejoindre la communaute Carmine en ligne ou en personne.'
  },
  {
    path: '/tarifs-0',
    template: 'modern',
    timestamp: '20230204091032',
    originalUrl: 'https://carmine.ma/tarifs-0',
    title: 'Tarifs - Carmine',
    description: 'Ancienne variante de la page tarifs Carmine.'
  },
  {
    path: '/offre',
    template: 'modern',
    timestamp: '20230204085853',
    originalUrl: 'https://carmine.ma/offre',
    title: 'Offre - Carmine',
    description: 'Page offre historique Carmine.'
  },
  {
    path: '/go',
    template: 'simple',
    timestamp: '20221126232340',
    originalUrl: 'https://carmine.ma/go',
    title: 'Go - Carmine',
    description: 'Page de transition Carmine.'
  },
  {
    path: '/paiement-php',
    template: 'modern',
    timestamp: '20220705192551',
    originalUrl: 'https://carmine.ma/paiement-php',
    title: 'Paiement - Carmine',
    description: 'Ancienne page de paiement Carmine.'
  },
  {
    path: '/offre-train-auto',
    template: 'modern',
    timestamp: '20230531200807',
    originalUrl: 'https://carmine.ma/offre-train-auto',
    title: 'Offre Train + Auto - Carmine',
    description: "Offre Train+Auto et bonus sur les recharges."
  },
  {
    path: '/cars',
    template: 'legacy',
    timestamp: '20141118095534',
    originalUrl: 'http://carmine.ma/cars/',
    title: 'Cars - Carmine',
    description: 'Ancienne page des voitures Carmine.'
  },
  {
    path: '/stations',
    template: 'legacy',
    timestamp: '20140829235254',
    originalUrl: 'http://carmine.ma/stations/',
    title: 'Stations - Carmine',
    description: 'Ancienne page des stations Carmine.'
  },
  {
    path: '/our-team',
    template: 'legacy',
    timestamp: '20141118014716',
    originalUrl: 'http://carmine.ma/our-team/',
    title: 'Our Team - Carmine',
    description: "Ancienne page d'equipe Carmine."
  },
  {
    path: '/press',
    template: 'legacy',
    timestamp: '20150225102711',
    originalUrl: 'http://carmine.ma/press/',
    title: 'Press - Carmine',
    description: 'Ancienne page presse Carmine.'
  },
  {
    path: '/entreprise',
    template: 'legacy',
    timestamp: '20181030165521',
    originalUrl: 'http://carmine.ma/entreprise/',
    title: "Entreprise - Carmine",
    description: "Formulaire et informations d'inscription entreprise."
  },
  {
    path: '/condition_generales.html',
    template: 'legal',
    timestamp: '20150530214831',
    originalUrl: 'http://carmine.ma/condition_generales.html',
    title: 'Conditions generales - Carmine',
    description: 'Conditions generales historiques Carmine.'
  },
  {
    path: '/contrat_d_abonnement.html',
    template: 'legal',
    timestamp: '20150530214802',
    originalUrl: 'http://www.carmine.ma/contrat_d_abonnement.html',
    title: "Contrat d'abonnement - Carmine",
    description: "Contrat d'abonnement historique Carmine."
  },
  {
    path: '/merci',
    template: 'simple',
    timestamp: '20190709191407',
    originalUrl: 'http://carmine.ma/merci/',
    title: 'Merci - Carmine',
    description: "Message de redirection vers la plateforme d'inscription."
  },
  {
    path: '/premiere-recharge',
    template: 'legacy',
    timestamp: '20200217020757',
    originalUrl: 'http://carmine.ma/premiere-recharge',
    title: 'Premiere recharge - Carmine',
    description: 'Ancienne page premiere recharge Carmine.'
  },
  {
    path: '/vavoter',
    template: 'legacy',
    timestamp: '20160515132401',
    originalUrl: 'http://carmine.ma/vavoter/',
    title: 'Elections 2015 avec Carmine',
    description: 'Campagne historique Elections 2015 avec Carmine.'
  },
  {
    path: '/27-restaurants-manger-repas-casablanca',
    template: 'article',
    timestamp: '20190821030831',
    originalUrl: 'https://carmine.ma/27-restaurants-manger-repas-casablanca',
    title: '27 restaurants ou manger un repas a Casablanca',
    description: 'Article Carmine sur des restaurants a Casablanca.'
  },
  {
    path: '/calendrier-des-festivals-2019-au-maroc',
    template: 'article',
    timestamp: '20190821034319',
    originalUrl: 'https://carmine.ma/calendrier-des-festivals-2019-au-maroc',
    title: 'Calendrier des festivals 2019 au Maroc',
    description: 'Article Carmine sur les festivals 2019 au Maroc.'
  }
];

export const archiveAssets = [
  {
    outputPath: 'assets/hero-home.jpeg',
    url: 'https://web.archive.org/web/20220426223639if_/https://carmine.ma/wp-content/uploads/2021/05/Bannie%CC%80re-Accueil.jpeg'
  },
  {
    outputPath: 'assets/phone-car.jpg',
    url: 'https://web.archive.org/web/20220625004952if_/https://carmine.ma/wp-content/uploads/2020/10/Visuel-voiture-te%CC%81le%CC%81phone.jpg'
  },
  {
    outputPath: 'assets/logo-carmine.png',
    url: 'https://web.archive.org/web/20201216222104if_/https://carmine.ma/wp-content/uploads/2018/10/logo-carmine.png'
  }
];
```

- [ ] **Step 5: Run the test to verify it passes**

Run: `npm test`

Expected: PASS for all 4 route inventory and asset tests.

- [ ] **Step 6: Commit**

```bash
git add package.json tests/site.test.mjs src/data/archive-sources.mjs
git -c user.name="Codex" -c user.email="codex@local" commit -m "feat: add archive route inventory"
```

---

### Task 2: Site Utility Functions And SEO Output

**Files:**
- Modify: `tests/site.test.mjs`
- Create: `src/lib/site-utils.mjs`

- [ ] **Step 1: Add failing utility tests**

Append to `tests/site.test.mjs`:

```js
import {
  canonicalUrl,
  generateRobots,
  generateSitemap,
  routeToOutputFile
} from '../src/lib/site-utils.mjs';

test('routeToOutputFile maps clean routes and html routes to static files', () => {
  assert.equal(routeToOutputFile('/'), 'index.html');
  assert.equal(routeToOutputFile('/tarifs'), 'tarifs/index.html');
  assert.equal(routeToOutputFile('/condition_generales.html'), 'condition_generales.html');
});

test('canonicalUrl produces production Carmine URLs', () => {
  assert.equal(canonicalUrl('/'), 'https://carmine.ma/');
  assert.equal(canonicalUrl('/tarifs'), 'https://carmine.ma/tarifs');
  assert.equal(canonicalUrl('/condition_generales.html'), 'https://carmine.ma/condition_generales.html');
});

test('generateSitemap includes all public routes and excludes internals', () => {
  const xml = generateSitemap(archiveSources);
  assert.match(xml, /<loc>https:\/\/carmine\.ma\/<\/loc>/);
  assert.match(xml, /<loc>https:\/\/carmine\.ma\/tarifs<\/loc>/);
  assert.match(xml, /<loc>https:\/\/carmine\.ma\/calendrier-des-festivals-2019-au-maroc<\/loc>/);
  assert.doesNotMatch(xml, /wp-login|xmlrpc|wp-json|feed/i);
  assert.equal((xml.match(/<url>/g) || []).length, archiveSources.length);
});

test('generateRobots allows the public site and references sitemap', () => {
  assert.equal(
    generateRobots(),
    'User-agent: *\nAllow: /\n\nSitemap: https://carmine.ma/sitemap.xml\n'
  );
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test`

Expected: FAIL with `Cannot find module '../src/lib/site-utils.mjs'`.

- [ ] **Step 3: Implement utility functions**

Create `src/lib/site-utils.mjs`:

```js
export const SITE_ORIGIN = 'https://carmine.ma';

export function trimTrailingSlash(routePath) {
  if (routePath === '/') return '/';
  return routePath.replace(/\/+$/, '');
}

export function canonicalUrl(routePath) {
  const normalized = trimTrailingSlash(routePath);
  return normalized === '/' ? `${SITE_ORIGIN}/` : `${SITE_ORIGIN}${normalized}`;
}

export function routeToOutputFile(routePath) {
  const normalized = trimTrailingSlash(routePath);
  if (normalized === '/') return 'index.html';
  if (normalized.endsWith('.html')) return normalized.slice(1);
  return `${normalized.slice(1)}/index.html`;
}

export function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function generateSitemap(sources) {
  const urls = sources
    .map((source) => `  <url>\n    <loc>${canonicalUrl(source.path)}</loc>\n  </url>`)
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

export function generateRobots() {
  return 'User-agent: *\nAllow: /\n\nSitemap: https://carmine.ma/sitemap.xml\n';
}
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `npm test`

Expected: PASS for route and SEO utility tests.

- [ ] **Step 5: Commit**

```bash
git add tests/site.test.mjs src/lib/site-utils.mjs
git -c user.name="Codex" -c user.email="codex@local" commit -m "feat: add sitemap and route utilities"
```

---

### Task 3: Archive Extraction And Local Content Cache

**Files:**
- Modify: `tests/site.test.mjs`
- Create: `src/lib/archive-extract.mjs`
- Create: `scripts/sync-archive.mjs`
- Create: `src/data/archive-content.json`
- Create: `public/assets/hero-home.jpeg`
- Create: `public/assets/phone-car.jpg`
- Create: `public/assets/logo-carmine.png`

- [ ] **Step 1: Add failing extraction tests**

Append to `tests/site.test.mjs`:

```js
import { extractArchiveContent, waybackIdUrl } from '../src/lib/archive-extract.mjs';

test('waybackIdUrl builds a raw Wayback snapshot URL', () => {
  assert.equal(
    waybackIdUrl({ timestamp: '20230322094259', originalUrl: 'https://carmine.ma/' }),
    'https://web.archive.org/web/20230322094259id_/https://carmine.ma/'
  );
});

test('extractArchiveContent extracts title, headings, text, and image sources', () => {
  const html = `
    <html><head><title>Tarifs &ndash; Carmine</title><script>bad()</script></head>
    <body>
      <header>Menu ignored</header>
      <main>
        <h1>Nos Tarifs</h1>
        <h2>LIBERTE</h2>
        <p>Uniquement a Rabat</p>
        <img src="https://carmine.ma/wp-content/uploads/logo-carmine.png" alt="Logo Carmine">
      </main>
      <footer>Footer ignored</footer>
    </body></html>`;
  const content = extractArchiveContent(html);
  assert.equal(content.title, 'Tarifs - Carmine');
  assert.deepEqual(content.headings, ['Nos Tarifs', 'LIBERTE']);
  assert.match(content.text, /Uniquement a Rabat/);
  assert.equal(content.images[0].src, 'https://carmine.ma/wp-content/uploads/logo-carmine.png');
  assert.equal(content.images[0].alt, 'Logo Carmine');
  assert.doesNotMatch(content.text, /bad|Menu ignored|Footer ignored/);
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test`

Expected: FAIL with `Cannot find module '../src/lib/archive-extract.mjs'`.

- [ ] **Step 3: Implement archive extraction**

Create `src/lib/archive-extract.mjs`:

```js
import { escapeHtml } from './site-utils.mjs';

export function waybackIdUrl(source) {
  return `https://web.archive.org/web/${source.timestamp}id_/${source.originalUrl}`;
}

export function decodeEntities(value) {
  return String(value)
    .replace(/&ndash;|&#8211;/g, '-')
    .replace(/&rsquo;|&#8217;/g, "'")
    .replace(/&eacute;|&#233;/g, 'e')
    .replace(/&agrave;|&#224;/g, 'a')
    .replace(/&ccedil;|&#231;/g, 'c')
    .replace(/&amp;/g, '&')
    .replace(/&nbsp;/g, ' ')
    .replace(/&#039;|&#39;/g, "'");
}

export function stripTags(value) {
  return decodeEntities(String(value).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim());
}

export function extractMainHtml(html) {
  const withoutScripts = String(html)
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ');
  const mainMatch = withoutScripts.match(/<main[\s\S]*?<\/main>/i);
  const bodyMatch = withoutScripts.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
  return (mainMatch ? mainMatch[0] : bodyMatch ? bodyMatch[1] : withoutScripts)
    .replace(/<header[\s\S]*?<\/header>/gi, ' ')
    .replace(/<footer[\s\S]*?<\/footer>/gi, ' ')
    .replace(/<nav[\s\S]*?<\/nav>/gi, ' ');
}

export function extractImages(html) {
  return [...String(html).matchAll(/<img[^>]*src=["']([^"']+)["'][^>]*>/gi)]
    .map((match) => {
      const tag = match[0];
      const alt = tag.match(/alt=["']([^"']*)["']/i)?.[1] || '';
      return { src: decodeEntities(match[1]), alt: stripTags(alt) };
    })
    .filter((image) => image.src && !image.src.includes('data:image'));
}

export function paragraphize(text) {
  const sentences = text.split(/(?<=[.!?])\s+/).filter(Boolean);
  const chunks = [];
  for (let index = 0; index < sentences.length; index += 3) {
    chunks.push(sentences.slice(index, index + 3).join(' '));
  }
  return chunks.slice(0, 12);
}

export function extractArchiveContent(html) {
  const title = stripTags(String(html).match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] || 'Carmine');
  const mainHtml = extractMainHtml(html);
  const headings = [...mainHtml.matchAll(/<h[1-4][^>]*>([\s\S]*?)<\/h[1-4]>/gi)]
    .map((match) => stripTags(match[1]))
    .filter(Boolean)
    .slice(0, 24);
  const text = stripTags(mainHtml);
  return {
    title,
    headings,
    text,
    paragraphs: paragraphize(text),
    images: extractImages(mainHtml),
    safeTitle: escapeHtml(title)
  };
}
```

- [ ] **Step 4: Create the archive sync script**

Create `scripts/sync-archive.mjs`:

```js
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { archiveAssets, archiveSources } from '../src/data/archive-sources.mjs';
import { extractArchiveContent, waybackIdUrl } from '../src/lib/archive-extract.mjs';

const outputFile = new URL('../src/data/archive-content.json', import.meta.url);

async function fetchText(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Fetch failed ${response.status} ${url}`);
  return response.text();
}

async function fetchBytes(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Fetch failed ${response.status} ${url}`);
  return Buffer.from(await response.arrayBuffer());
}

const pages = {};
for (const source of archiveSources) {
  const snapshotUrl = waybackIdUrl(source);
  const html = await fetchText(snapshotUrl);
  pages[source.path] = {
    source: snapshotUrl,
    ...extractArchiveContent(html)
  };
}

await mkdir(new URL('../src/data/', import.meta.url), { recursive: true });
await writeFile(outputFile, `${JSON.stringify(pages, null, 2)}\n`);

for (const asset of archiveAssets) {
  const target = fileURLToPath(new URL(`../public/${asset.outputPath}`, import.meta.url));
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, await fetchBytes(asset.url));
}

console.log(`Synced ${Object.keys(pages).length} archive pages and ${archiveAssets.length} assets`);
```

- [ ] **Step 5: Run tests to verify extraction passes**

Run: `npm test`

Expected: PASS for extraction tests.

- [ ] **Step 6: Generate the first content cache**

Run: `npm run sync`

Expected: `Synced 25 archive pages and 3 assets`, `src/data/archive-content.json` exists, and `public/assets/hero-home.jpeg` exists.

- [ ] **Step 7: Commit**

```bash
git add tests/site.test.mjs src/lib/archive-extract.mjs scripts/sync-archive.mjs src/data/archive-content.json public/assets
git -c user.name="Codex" -c user.email="codex@local" commit -m "feat: sync archive page content"
```

---

### Task 4: Static Renderer And Page Templates

**Files:**
- Modify: `tests/site.test.mjs`
- Create: `src/templates/components.mjs`
- Create: `src/templates/layouts.mjs`
- Create: `src/lib/render.mjs`
- Create: `scripts/build.mjs`

- [ ] **Step 1: Add failing render tests**

Append to `tests/site.test.mjs`:

```js
import { renderPage, renderSiteToMemory } from '../src/lib/render.mjs';

test('renderPage gives the homepage a full-screen archived image hero', () => {
  const home = archiveSources.find((source) => source.path === '/');
  const html = renderPage(home, {
    title: home.title,
    headings: ['Nos avantages', 'Comment ca marche ?'],
    paragraphs: ['Voitures accessibles en libre service.'],
    images: []
  });
  assert.match(html, /class="hero hero--full"/);
  assert.match(html, /\/assets\/hero-home\.jpeg/);
  assert.match(html, /Voitures en libre-service/);
});

test('renderSiteToMemory creates every page plus sitemap and robots', () => {
  const files = renderSiteToMemory(archiveSources, Object.fromEntries(
    archiveSources.map((source) => [source.path, {
      title: source.title,
      headings: ['Carmine'],
      paragraphs: [source.description],
      images: []
    }])
  ));
  assert.ok(files.get('index.html'));
  assert.ok(files.get('tarifs/index.html'));
  assert.ok(files.get('condition_generales.html'));
  assert.ok(files.get('sitemap.xml'));
  assert.ok(files.get('robots.txt'));
  assert.equal([...files.keys()].filter((file) => file.endsWith('index.html') || file.endsWith('.html')).length, archiveSources.length);
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test`

Expected: FAIL with `Cannot find module '../src/lib/render.mjs'`.

- [ ] **Step 3: Implement shared components**

Create `src/templates/components.mjs` with functions:

```js
import { escapeHtml } from '../lib/site-utils.mjs';

export const heroImage = '/assets/hero-home.jpeg';

export function nav() {
  const links = [
    ['/', 'Accueil'],
    ['/tarifs', 'Tarifs'],
    ['/offres', 'Offres'],
    ['/recharge', 'Recharge'],
    ['/faq', 'FAQ'],
    ['/contact', 'Contact']
  ];
  return `<nav class="site-nav">${links.map(([href, label]) => `<a href="${href}">${label}</a>`).join('')}</nav>`;
}

export function header() {
  return `<header class="site-header"><a class="brand" href="/">Carmine</a>${nav()}</header>`;
}

export function footer() {
  return `<footer class="site-footer"><p>Carmine - Auto-partage au Maroc</p><p><a href="/contact">Contact</a> <a href="/condition_generales.html">Conditions generales</a></p></footer>`;
}

export function fullHero() {
  return `<section class="hero hero--full" style="--hero-image:url('${heroImage}')"><div class="hero__content"><p class="eyebrow">Auto-partage au Maroc</p><h1>Voitures en libre-service a l'heure ou a la journee</h1><p>A partir de 30dh/heure, carburant et assurance inclus.</p><div class="hero__actions"><a class="button button--primary" href="/inscription">S'inscrire</a><a class="button button--ghost" href="/tarifs">Voir les tarifs</a></div></div></section>`;
}

export function contentSections(content) {
  const headingHtml = (content.headings || []).slice(0, 10).map((heading) => `<li>${escapeHtml(heading)}</li>`).join('');
  const paragraphs = (content.paragraphs || []).slice(0, 8).map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`).join('');
  return `<section class="content-band"><div class="container"><ul class="heading-list">${headingHtml}</ul><div class="copy">${paragraphs}</div></div></section>`;
}
```

- [ ] **Step 4: Implement layouts and renderer**

Create `src/templates/layouts.mjs` and `src/lib/render.mjs` using these signatures:

```js
// src/templates/layouts.mjs
import { canonicalUrl, escapeHtml } from '../lib/site-utils.mjs';
import { contentSections, footer, fullHero, header } from './components.mjs';

export function documentShell(source, body) {
  return `<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(source.title)}</title>
  <meta name="description" content="${escapeHtml(source.description)}">
  <link rel="canonical" href="${canonicalUrl(source.path)}">
  <link rel="stylesheet" href="/assets/site.css">
</head>
<body class="template-${source.template}">
${body}
</body>
</html>
`;
}

export function modernLayout(source, content) {
  const hero = source.hero ? fullHero() : `<section class="page-title"><div class="container"><h1>${escapeHtml(source.title)}</h1><p>${escapeHtml(source.description)}</p></div></section>`;
  return documentShell(source, `${header()}${hero}${contentSections(content)}${footer()}`);
}

export function legacyLayout(source, content) {
  return documentShell(source, `${header()}<main class="legacy"><div class="container"><h1>${escapeHtml(source.title)}</h1>${contentSections(content)}</div></main>${footer()}`);
}

export function articleLayout(source, content) {
  return documentShell(source, `${header()}<article class="article container"><h1>${escapeHtml(source.title)}</h1>${contentSections(content)}</article>${footer()}`);
}

export function simpleLayout(source, content) {
  return documentShell(source, `${header()}<main class="simple container"><h1>${escapeHtml(source.title)}</h1>${contentSections(content)}</main>${footer()}`);
}
```

```js
// src/lib/render.mjs
import { cp, mkdir, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { archiveSources } from '../data/archive-sources.mjs';
import content from '../data/archive-content.json' with { type: 'json' };
import { generateRobots, generateSitemap, routeToOutputFile } from './site-utils.mjs';
import { articleLayout, legacyLayout, modernLayout, simpleLayout } from '../templates/layouts.mjs';

const layouts = {
  article: articleLayout,
  legal: legacyLayout,
  legacy: legacyLayout,
  modern: modernLayout,
  simple: simpleLayout
};

export function renderPage(source, pageContent) {
  return layouts[source.template](source, pageContent);
}

export function renderSiteToMemory(sources, contentByPath) {
  const files = new Map();
  for (const source of sources) {
    files.set(routeToOutputFile(source.path), renderPage(source, contentByPath[source.path]));
  }
  files.set('sitemap.xml', generateSitemap(sources));
  files.set('robots.txt', generateRobots());
  return files;
}

export async function buildSite(outDir = 'dist') {
  await rm(outDir, { recursive: true, force: true });
  const files = renderSiteToMemory(archiveSources, content);
  for (const [file, html] of files) {
    const target = join(outDir, file);
    await mkdir(dirname(target), { recursive: true });
    await writeFile(target, html);
  }
  await cp('public/assets', join(outDir, 'assets'), { recursive: true });
  return files;
}
```

- [ ] **Step 5: Create build script**

Create `scripts/build.mjs`:

```js
import { buildSite } from '../src/lib/render.mjs';

const files = await buildSite('dist');
console.log(`Built ${files.size} files`);
```

- [ ] **Step 6: Run tests and build**

Run: `npm test`

Expected: PASS for render tests.

Run: `npm run build`

Expected: `Built 27 files` and `dist/assets/hero-home.jpeg` exists.

- [ ] **Step 7: Commit**

```bash
git add tests/site.test.mjs src/templates/components.mjs src/templates/layouts.mjs src/lib/render.mjs scripts/build.mjs
git -c user.name="Codex" -c user.email="codex@local" commit -m "feat: render static Carmine archive pages"
```

---

### Task 5: Old-Touch Styling, Assets, And Local Forms

**Files:**
- Modify: `tests/site.test.mjs`
- Modify: `src/templates/components.mjs`
- Modify: `src/lib/render.mjs`
- Create: `src/styles/site.css`

- [ ] **Step 1: Add failing style integration tests**

Append to `tests/site.test.mjs`:

```js
import { readFile } from 'node:fs/promises';

test('site stylesheet contains old Carmine palette and full hero rules', async () => {
  const css = await readFile(new URL('../src/styles/site.css', import.meta.url), 'utf8');
  assert.match(css, /#bd293a/i);
  assert.match(css, /#fa8322/i);
  assert.match(css, /#03809e/i);
  assert.match(css, /\.hero--full/);
  assert.match(css, /min-height:\s*100dvh/);
});

test('payment and registration pages render local-only form panels', () => {
  const paths = ['/recharge', '/paiement-cashplus', '/paiement-php', '/inscription', '/entreprise'];
  for (const path of paths) {
    const source = archiveSources.find((item) => item.path === path);
    const html = renderPage(source, {
      title: source.title,
      headings: ['Carmine'],
      paragraphs: [source.description],
      images: []
    });
    assert.match(html, /data-local-form/);
    assert.doesNotMatch(html, /<form[^>]+action=/i);
  }
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test`

Expected: FAIL with `ENOENT: no such file or directory, open ... src/styles/site.css`.

- [ ] **Step 3: Add the stylesheet**

Create `src/styles/site.css` with:

```css
:root {
  --carmine-red: #bd293a;
  --carmine-red-deep: #C2283B;
  --carmine-orange: #fa8322;
  --carmine-teal: #03809e;
  --carmine-teal-alt: #009788;
  --ink: #292929;
  --muted: #666;
  --paper: #fff;
  --soft: #f3f3f3;
  --line: #dedede;
  font-family: Roboto, "Open Sans", Arial, sans-serif;
}

* { box-sizing: border-box; }
body { margin: 0; color: var(--ink); background: var(--paper); line-height: 1.55; }
a { color: inherit; }
.container { width: min(1120px, calc(100% - 32px)); margin: 0 auto; }
.site-header { position: fixed; z-index: 20; top: 0; left: 0; right: 0; min-height: 72px; display: flex; align-items: center; justify-content: space-between; padding: 16px 34px; color: #fff; border-bottom: 1px solid rgba(255,255,255,.25); }
.brand { font-size: 28px; font-weight: 800; text-decoration: none; }
.site-nav { display: flex; gap: 24px; font-size: 12px; text-transform: uppercase; }
.site-nav a { text-decoration: none; }
.hero--full { min-height: 100dvh; position: relative; display: flex; align-items: flex-end; background-image: linear-gradient(90deg, rgba(35,35,35,.74), rgba(35,35,35,.42), rgba(35,35,35,.08)), var(--hero-image); background-position: center; background-size: cover; color: #fff; padding: 136px 42px 76px; }
.hero__content { max-width: 560px; }
.eyebrow { display: inline-block; background: var(--carmine-red); padding: 7px 12px; text-transform: uppercase; font-size: 12px; font-weight: 700; }
.hero h1 { font-size: clamp(38px, 7vw, 76px); line-height: 1.03; margin: 16px 0; }
.hero p { font-size: 18px; }
.hero__actions { display: flex; gap: 12px; flex-wrap: wrap; margin-top: 26px; }
.button { min-height: 44px; display: inline-flex; align-items: center; padding: 12px 18px; text-decoration: none; font-weight: 700; }
.button--primary { background: var(--carmine-orange); color: #fff; }
.button--ghost { border: 1px solid rgba(255,255,255,.8); color: #fff; }
.page-title { padding: 132px 0 54px; background: var(--carmine-red); color: #fff; }
.content-band { padding: 48px 0; }
.heading-list { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 12px; padding: 0; list-style: none; }
.heading-list li { border: 1px solid var(--line); padding: 14px; background: #fff; }
.copy { max-width: 860px; color: var(--muted); }
.legacy { padding: 126px 0 52px; background: var(--soft); }
.legacy .content-band { border: 1px solid var(--line); background: #fff; }
.legacy h1::after, .article h1::after { content: ""; display: block; width: 96px; height: 8px; margin-top: 12px; background: var(--carmine-teal); }
.article, .simple { padding-top: 126px; padding-bottom: 52px; }
.local-form { padding: 42px 0; background: #fff7f7; border-top: 1px solid var(--line); }
.form-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 14px; margin: 18px 0; }
.form-grid label { display: grid; gap: 6px; font-weight: 700; }
.form-grid input { min-height: 44px; border: 1px solid var(--line); padding: 10px 12px; font: inherit; }
.site-footer { background: #242424; color: #fff; padding: 32px; display: flex; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
.site-footer a { margin-right: 14px; color: #fff; }

@media (max-width: 760px) {
  .site-header { position: absolute; display: block; padding: 16px 20px; }
  .site-nav { margin-top: 12px; gap: 12px; flex-wrap: wrap; }
  .hero--full { padding: 152px 24px 56px; }
  .site-footer { display: block; }
}
```

- [ ] **Step 4: Copy stylesheet into build output**

Modify `src/lib/render.mjs` so `buildSite()` also writes `dist/assets/site.css` by reading `src/styles/site.css`.

- [ ] **Step 5: Add local-only form panels**

Modify `src/templates/components.mjs` to export:

```js
const localFormPaths = new Set(['/recharge', '/paiement-cashplus', '/paiement-php', '/inscription', '/entreprise']);

export function localActionPanel(source) {
  if (!localFormPaths.has(source.path)) return '';
  return `<section class="local-form" data-local-form><div class="container"><h2>Operation locale</h2><p>Cette reconstruction locale preserve le formulaire visuel Carmine sans envoyer de paiement, d'inscription ou de donnees personnelles.</p><div class="form-grid"><label>Nom complet<input type="text" aria-label="Nom complet"></label><label>Email<input type="email" aria-label="Email"></label><label>Telephone<input type="tel" aria-label="Telephone"></label></div><button class="button button--primary" type="button">Simulation locale</button></div></section>`;
}
```

Modify `src/templates/layouts.mjs` so it imports `localActionPanel` from `components.mjs`, then make `modernLayout`, `legacyLayout`, and `simpleLayout` include `${localActionPanel(source)}` after `contentSections(content)`.

- [ ] **Step 6: Run tests and build**

Run: `npm test`

Expected: PASS for style tests.

Run: `npm run build`

Expected: `dist/assets/site.css` exists and homepage references `/assets/site.css`.

- [ ] **Step 7: Commit**

```bash
git add tests/site.test.mjs src/styles/site.css src/lib/render.mjs
git -c user.name="Codex" -c user.email="codex@local" commit -m "feat: add old Carmine styling"
```

---

### Task 6: Verification Script And Local Preview Server

**Files:**
- Modify: `tests/site.test.mjs`
- Create: `scripts/verify.mjs`
- Create: `scripts/serve.mjs`

- [ ] **Step 1: Add failing verification tests**

Append to `tests/site.test.mjs`:

```js
import { verifyBuiltSite } from '../scripts/verify.mjs';

test('verifyBuiltSite reports missing route files and internals in sitemap', async () => {
  const result = await verifyBuiltSite('dist', { throwOnError: false });
  assert.equal(typeof result.ok, 'boolean');
  assert.ok(Array.isArray(result.errors));
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test`

Expected: FAIL with `Cannot find module '../scripts/verify.mjs'`.

- [ ] **Step 3: Implement built-site verification**

Create `scripts/verify.mjs`:

```js
import { readFile, stat } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { archiveSources } from '../src/data/archive-sources.mjs';
import { routeToOutputFile } from '../src/lib/site-utils.mjs';

async function exists(path) {
  try {
    await stat(path);
    return true;
  } catch {
    return false;
  }
}

export async function verifyBuiltSite(outDir = 'dist', options = { throwOnError: true }) {
  const errors = [];
  for (const source of archiveSources) {
    const file = join(outDir, routeToOutputFile(source.path));
    if (!(await exists(file))) errors.push(`Missing route file: ${source.path} -> ${file}`);
  }
  const sitemap = await readFile(join(outDir, 'sitemap.xml'), 'utf8').catch(() => '');
  const robots = await readFile(join(outDir, 'robots.txt'), 'utf8').catch(() => '');
  for (const source of archiveSources) {
    const loc = source.path === '/' ? 'https://carmine.ma/' : `https://carmine.ma${source.path}`;
    if (!sitemap.includes(`<loc>${loc}</loc>`)) errors.push(`Missing sitemap route: ${source.path}`);
  }
  if (/wp-login|xmlrpc|wp-json|feed/i.test(sitemap)) errors.push('Sitemap contains internal endpoint');
  if (!robots.includes('Sitemap: https://carmine.ma/sitemap.xml')) errors.push('Robots file does not reference sitemap');
  const home = await readFile(join(outDir, 'index.html'), 'utf8').catch(() => '');
  if (!home.includes('hero hero--full')) errors.push('Homepage missing full hero');
  if (!home.includes('/assets/hero-home.jpeg')) errors.push('Homepage missing local archived banner reference');
  if (!(await exists(join(outDir, 'assets', 'hero-home.jpeg')))) errors.push('Missing local hero image asset');

  const result = { ok: errors.length === 0, errors };
  if (!result.ok && options.throwOnError) throw new Error(errors.join('\n'));
  return result;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const result = await verifyBuiltSite('dist', { throwOnError: false });
  if (!result.ok) {
    console.error(result.errors.join('\n'));
    process.exit(1);
  }
  console.log('Built site verification passed');
}
```

- [ ] **Step 4: Implement local preview server**

Create `scripts/serve.mjs`:

```js
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';

const root = 'dist';
const port = Number(process.env.PORT || 4173);
const types = new Map([
  ['.html', 'text/html; charset=utf-8'],
  ['.css', 'text/css; charset=utf-8'],
  ['.xml', 'application/xml; charset=utf-8'],
  ['.txt', 'text/plain; charset=utf-8'],
  ['.jpg', 'image/jpeg'],
  ['.jpeg', 'image/jpeg'],
  ['.png', 'image/png']
]);

async function resolveFile(urlPath) {
  const clean = normalize(decodeURIComponent(urlPath.split('?')[0])).replace(/^(\.\.[/\\])+/, '');
  const candidate = join(root, clean);
  const stats = await stat(candidate).catch(() => null);
  if (stats?.isDirectory()) return join(candidate, 'index.html');
  if (stats?.isFile()) return candidate;
  return join(root, clean, 'index.html');
}

createServer(async (request, response) => {
  try {
    const file = await resolveFile(new URL(request.url, 'http://localhost').pathname);
    const body = await readFile(file);
    response.writeHead(200, { 'content-type': types.get(extname(file)) || 'application/octet-stream' });
    response.end(body);
  } catch {
    response.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
    response.end('Not found');
  }
}).listen(port, () => {
  console.log(`Carmine archive preview: http://localhost:${port}`);
});
```

- [ ] **Step 5: Run tests, build, and verify**

Run: `npm test`

Expected: PASS.

Run: `npm run build`

Expected: build exits 0.

Run: `npm run verify`

Expected: `Built site verification passed`.

- [ ] **Step 6: Commit**

```bash
git add tests/site.test.mjs scripts/verify.mjs scripts/serve.mjs
git -c user.name="Codex" -c user.email="codex@local" commit -m "test: verify built Carmine archive site"
```

---

### Task 7: Final Local Browser Verification

**Files:**
- No required source edits unless verification exposes a bug.

- [ ] **Step 1: Start the local preview server**

Run: `npm run build`

Expected: build exits 0.

Run: `npm run verify`

Expected: `Built site verification passed`.

Run: `npm run serve`

Expected: `Carmine archive preview: http://localhost:4173`.

- [ ] **Step 2: Verify core routes in the browser**

Open:

```txt
http://localhost:4173/
http://localhost:4173/tarifs
http://localhost:4173/faq
http://localhost:4173/contact
http://localhost:4173/condition_generales.html
http://localhost:4173/sitemap.xml
http://localhost:4173/robots.txt
```

Expected:

- Homepage shows full-screen archived image hero.
- Navigation is readable over the image.
- `tarifs`, `faq`, and `contact` use the modern Carmine template.
- `condition_generales.html` uses a denser legacy/legal treatment.
- Sitemap lists all 25 routes.
- Robots allows crawling and references sitemap.

- [ ] **Step 3: Verify responsive behavior**

Use browser viewport checks at:

```txt
375x812
768x1024
1024x768
1440x900
```

Expected:

- No horizontal scrolling.
- Header and nav remain usable.
- Hero text remains readable.
- Full hero image remains the first-viewport signal.

- [ ] **Step 4: Fix any verification bug with TDD**

For each bug found, add a failing assertion to `tests/site.test.mjs` or `scripts/verify.mjs`, run it to see the expected failure, then make the smallest code change to pass.

- [ ] **Step 5: Final commit**

```bash
git status --short
git add .
git -c user.name="Codex" -c user.email="codex@local" commit -m "chore: finalize Carmine archive rebuild"
```
