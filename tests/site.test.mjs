import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { readFile, rm, stat, unlink, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { archiveAssets, archiveSources } from '../src/data/archive-sources.mjs';
import { editorialContent, editorialPosts } from '../src/data/editorial-content.mjs';
import { editorialSources, siteSources } from '../src/data/site-sources.mjs';
import { extractArchiveContent, stripTags, waybackIdUrl } from '../src/lib/archive-extract.mjs';
import { buildSite, renderPage, renderSiteToMemory } from '../src/lib/render.mjs';
import {
  canonicalUrl,
  generateRobots,
  generateSitemap,
  routeToOutputFile
} from '../src/lib/site-utils.mjs';
import { verifyBuiltSite } from '../scripts/verify.mjs';
import worker from '../src/worker.mjs';

const expectedRoutes = [
  '/', '/tarifs', '/faq', '/contact', '/offres', '/recharge',
  '/paiement-cashplus', '/inscription', '/tarifs-0', '/offre', '/go',
  '/paiement-php', '/offre-train-auto', '/cars', '/stations',
  '/our-team', '/press', '/entreprise', '/condition_generales.html',
  '/contrat_d_abonnement.html', '/merci', '/premiere-recharge',
  '/vavoter', '/27-restaurants-manger-repas-casablanca',
  '/calendrier-des-festivals-2019-au-maroc'
];

const archiveContent = JSON.parse(
  readFileSync(new URL('../src/data/archive-content.json', import.meta.url), 'utf8')
);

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

test('generated archive content covers routes and excludes Wayback interstitials', () => {
  const interstitialPattern = /One moment, please|request is being verified/i;

  assert.deepEqual(Object.keys(archiveContent), expectedRoutes);
  for (const route of expectedRoutes) {
    const content = archiveContent[route];
    assert.ok(content, `${route} has generated content`);
    assert.doesNotMatch(`${content.title} ${content.text}`, interstitialPattern, `${route} is real content`);
    assert.ok(content.text.length > 51, `${route} has nontrivial text`);
  }
});

test('editorial source inventory adds a blog and five useful guides without duplicate routes', () => {
  assert.equal(editorialPosts.length, 5);
  assert.equal(editorialSources.length, 6);
  assert.ok(editorialSources.some((source) => source.path === '/blog' && source.template === 'blog'));
  assert.equal(new Set(siteSources.map((source) => source.path)).size, siteSources.length);
  for (const post of editorialPosts) {
    assert.ok(post.sections.length >= 5, `${post.path} has substantial sections`);
    assert.ok(post.excerpt.length > 80, `${post.path} has a homepage-ready excerpt`);
  }
});

test('routeToOutputFile maps clean routes and html routes to static files', () => {
  assert.equal(routeToOutputFile('/'), 'index.html');
  assert.equal(routeToOutputFile('/tarifs'), 'tarifs/index.html');
  assert.equal(routeToOutputFile('tarifs'), 'tarifs/index.html');
  assert.equal(routeToOutputFile('/condition_generales.html'), 'condition_generales.html');
  assert.equal(routeToOutputFile('condition_generales.html'), 'condition_generales.html');
});

test('canonicalUrl produces production Carmine URLs', () => {
  assert.equal(canonicalUrl('/'), 'https://carmine.ma/');
  assert.equal(canonicalUrl('/tarifs'), 'https://carmine.ma/tarifs');
  assert.equal(canonicalUrl('tarifs'), 'https://carmine.ma/tarifs');
  assert.equal(canonicalUrl('/condition_generales.html'), 'https://carmine.ma/condition_generales.html');
  assert.equal(canonicalUrl('condition_generales.html'), 'https://carmine.ma/condition_generales.html');
});

test('generateSitemap includes all public routes and excludes internals', () => {
  const xml = generateSitemap(archiveSources);
  assert.match(xml, /<loc>https:\/\/carmine\.ma\/<\/loc>/);
  assert.match(xml, /<loc>https:\/\/carmine\.ma\/tarifs<\/loc>/);
  assert.match(xml, /<loc>https:\/\/carmine\.ma\/calendrier-des-festivals-2019-au-maroc<\/loc>/);
  assert.doesNotMatch(xml, /wp-login|xmlrpc|wp-json|feed/i);
  assert.equal((xml.match(/<url>/g) || []).length, archiveSources.length);
});

test('generateSitemap escapes XML-sensitive URL characters', () => {
  const xml = generateSitemap([{ path: '/foo?x=1&y=2' }]);
  assert.match(xml, /<loc>https:\/\/carmine\.ma\/foo\?x=1&amp;y=2<\/loc>/);
  assert.doesNotMatch(xml, /x=1&y=2/);
});

test('generateRobots allows the public site and references sitemap', () => {
  assert.equal(
    generateRobots(),
    'User-agent: *\nAllow: /\n\nSitemap: https://carmine.ma/sitemap.xml\n'
  );
});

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

test('stripTags decodes common WordPress and French HTML entities', () => {
  assert.equal(
    stripTags('<p>&laquo; l&rsquo;&oelig;uvre &#8230; &#x2026; &amp;#8230; &raquo;</p>'),
    "\" l'oeuvre ... ... ... \""
  );
});

test('extractArchiveContent decodes entity-encoded image source URLs', () => {
  const content = extractArchiveContent(`
    <main>
      <img src="https://example.test/map?x=1&amp;y=2" alt="Map">
    </main>`);

  assert.equal(content.images[0].src, 'https://example.test/map?x=1&y=2');
});

test('renderPage creates homepage with full archived hero image', () => {
  const source = archiveSources.find((item) => item.path === '/');
  const html = renderPage(source, {
    title: source.title,
    headings: ['Carmine'],
    paragraphs: ['Voitures accessibles en libre service.'],
    images: []
  });
  assert.match(html, /class="hero hero--full"/);
  assert.match(html, /\/assets\/hero-home\.jpeg/);
  assert.match(html, /Voitures en libre-service/);
  assert.match(html, /Nos derniers guides/);
  assert.match(html, /Visiter Tanger en 3 jours/);
});

test('static worker resolves clean routes through their directory index', async () => {
  const requestedPaths = [];
  const env = {
    ASSETS: {
      async fetch(request) {
        const pathname = new URL(request.url).pathname;
        requestedPaths.push(pathname);
        return new Response(pathname === '/blog/index.html' ? '<h1>Blog</h1>' : 'Not found', {
          status: pathname === '/blog/index.html' ? 200 : 404
        });
      }
    }
  };

  const response = await worker.fetch(new Request('https://carmine.ma/blog'), env);
  assert.equal(response.status, 200);
  assert.deepEqual(requestedPaths, ['/blog', '/blog/index.html']);
});

test('blog index renders article excerpts and internal guide links', () => {
  const source = editorialSources.find((item) => item.path === '/blog');
  const html = renderPage(source, editorialContent['/blog']);

  assert.match(html, /Guides mobilité et escapades au Maroc/);
  for (const post of editorialPosts) {
    assert.match(html, new RegExp(post.path.replaceAll('/', '\\/')));
    assert.match(html, new RegExp(post.shortTitle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  }
});

test('Tanger guide contains one contextual, qualified Nassoh Car homepage link', () => {
  const source = editorialSources.find((item) => item.path === '/blog/visiter-tanger-en-3-jours');
  const html = renderPage(source, editorialContent[source.path]);

  assert.equal((html.match(/href="https:\/\/nassohcar\.com\/"/g) || []).length, 1);
  assert.match(html, /href="https:\/\/nassohcar\.com\/" rel="nofollow external">location voiture tanger<\/a>/);
  assert.match(html, /application\/ld\+json/);
  assert.match(html, /class="article-toc"/);
});

test('renderPage preserves text-only archive content for sparse legacy routes', () => {
  const cars = archiveSources.find((item) => item.path === '/cars');
  const stations = archiveSources.find((item) => item.path === '/stations');

  const carsHtml = renderPage(cars, archiveContent['/cars']);
  const stationsHtml = renderPage(stations, archiveContent['/stations']);

  assert.match(carsHtml, /Page coming soon/);
  assert.match(stationsHtml, /Enter/);
});

test('renderPage marks hero and non-hero headers for contrast-safe styling', () => {
  const homepage = archiveSources.find((item) => item.path === '/');
  const legalPage = archiveSources.find((item) => item.path === '/condition_generales.html');

  const homepageHtml = renderPage(homepage, {
    title: homepage.title,
    headings: ['Carmine'],
    paragraphs: [homepage.description],
    images: []
  });
  const legalHtml = renderPage(legalPage, {
    title: legalPage.title,
    headings: ['Conditions'],
    paragraphs: [legalPage.description],
    images: []
  });

  assert.match(homepageHtml, /<header class="site-header site-header--overlay">/);
  assert.doesNotMatch(homepageHtml, /site-header--solid/);
  assert.match(legalHtml, /<header class="site-header site-header--solid">/);
  assert.doesNotMatch(legalHtml, /site-header--overlay/);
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

test('renderPage dispatches legal sources to an explicit legal layout', async () => {
  const layouts = await import('../src/templates/layouts.mjs');
  assert.equal(typeof layouts.legalLayout, 'function');

  const source = archiveSources.find((item) => item.template === 'legal');
  const html = renderPage(source, {
    title: source.title,
    headings: ['Conditions'],
    paragraphs: [source.description],
    images: []
  });

  assert.match(html, /class="legal-main"/);
  assert.doesNotMatch(html, /class="legacy-main"/);
});

test('renderPage escapes archive-derived document content', () => {
  const source = {
    path: '/escape-check',
    template: 'modern',
    title: 'Unsafe <script>alert("title")</script> & "Title"',
    description: 'Description <script>alert("description")</script> & "quoted"'
  };
  const html = renderPage(source, {
    title: 'Body <script>alert("body")</script> & "Title"',
    headings: ['Heading <script>alert("heading")</script> & "quoted"'],
    paragraphs: ['Paragraph <script>alert("paragraph")</script> & "quoted"'],
    images: []
  });

  assert.doesNotMatch(html, /<script>alert\("(?:title|description|body|heading|paragraph)"\)<\/script>/);
  assert.match(html, /<title>Unsafe &lt;script&gt;alert\(&quot;title&quot;\)&lt;\/script&gt; &amp; &quot;Title&quot;<\/title>/);
  assert.match(html, /<meta name="description" content="Description &lt;script&gt;alert\(&quot;description&quot;\)&lt;\/script&gt; &amp; &quot;quoted&quot;">/);
  assert.match(html, /Body &lt;script&gt;alert\(&quot;body&quot;\)&lt;\/script&gt; &amp; &quot;Title&quot;/);
  assert.match(html, /Heading &lt;script&gt;alert\(&quot;heading&quot;\)&lt;\/script&gt; &amp; &quot;quoted&quot;/);
  assert.match(html, /Paragraph &lt;script&gt;alert\(&quot;paragraph&quot;\)&lt;\/script&gt; &amp; &quot;quoted&quot;/);
});

test('site stylesheet contains old Carmine palette and full hero rules', async () => {
  const css = await readFile(new URL('../src/styles/site.css', import.meta.url), 'utf8');
  assert.match(css, /#bd293a/i);
  assert.match(css, /#fa8322/i);
  assert.match(css, /#03809e/i);
  assert.match(css, /\.hero--full/);
  assert.match(css, /min-height:\s*100dvh/);
  assert.match(css, /\.site-header--overlay/);
  assert.match(css, /\.site-header--solid/);
});

test('site stylesheet keeps local form controls inside narrow grid columns', async () => {
  const css = await readFile(new URL('../src/styles/site.css', import.meta.url), 'utf8');
  assert.match(css, /\.form-grid label\s*{[\s\S]*?min-width:\s*0;/);
  assert.match(css, /\.form-grid input\s*{[\s\S]*?width:\s*100%;/);
  assert.match(css, /\.form-grid input\s*{[\s\S]*?min-width:\s*0;/);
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
    assert.doesNotMatch(html, /<form\b/i);
    assert.doesNotMatch(html, /type="submit"/i);
    assert.doesNotMatch(html, /\saction=/i);
  }
});

test('non-target routes do not render local-only form panels', () => {
  const paths = ['/', '/cars', '/go', '/condition_generales.html', '/contrat_d_abonnement.html'];
  for (const path of paths) {
    const source = archiveSources.find((item) => item.path === path);
    const html = renderPage(source, {
      title: source.title,
      headings: ['Carmine'],
      paragraphs: [source.description],
      images: []
    });
    assert.doesNotMatch(html, /data-local-form/);
  }
});

test('buildSite writes stylesheet asset and homepage reference', async () => {
  const projectOutDir = `.tmp-build-${Date.now()}`;
  const outputRoot = join(process.cwd(), projectOutDir);

  try {
    await buildSite(projectOutDir);
    const css = await stat(join(outputRoot, 'assets/site.css'));
    const socialImage = await stat(join(outputRoot, 'og.png'));
    const worker = await stat(join(outputRoot, 'server/index.js'));
    const homepage = await readFile(join(outputRoot, 'index.html'), 'utf8');

    assert.ok(css.isFile());
    assert.ok(socialImage.isFile());
    assert.ok(worker.isFile());
    assert.match(homepage, /\/assets\/site\.css/);
    assert.match(homepage, /property="og:image" content="https:\/\/carmine\.ma\/og\.png"/);
  } finally {
    await rm(outputRoot, { force: true, recursive: true });
  }
});

test('verifyBuiltSite reports specific fixture failures', async () => {
  const projectOutDir = `.tmp-verify-${Date.now()}`;
  const outputRoot = join(process.cwd(), projectOutDir);

  try {
    await buildSite(projectOutDir);
    await unlink(join(outputRoot, routeToOutputFile('/tarifs')));

    const sitemapFile = join(outputRoot, 'sitemap.xml');
    const sitemap = await readFile(sitemapFile, 'utf8');
    await writeFile(
      sitemapFile,
      sitemap.replace('</urlset>', '  <url>\n    <loc>https://carmine.ma/wp-json</loc>\n  </url>\n</urlset>')
    );

    const result = await verifyBuiltSite(projectOutDir, { throwOnError: false });

    assert.equal(result.ok, false);
    assert.ok(result.errors.some((error) => error.includes('Missing route file: /tarifs')));
    assert.ok(result.errors.includes('Sitemap contains internal endpoint'));
  } finally {
    await rm(outputRoot, { force: true, recursive: true });
  }
});

test('verifyBuiltSite throws by default when passed empty options', async () => {
  await assert.rejects(
    () => verifyBuiltSite(`.tmp-missing-verify-${Date.now()}`, {}),
    /Missing route file|Robots|Homepage|sitemap/i
  );
});
