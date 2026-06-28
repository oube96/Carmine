import test from 'node:test';
import assert from 'node:assert/strict';
import { archiveAssets, archiveSources } from '../src/data/archive-sources.mjs';
import {
  canonicalUrl,
  generateRobots,
  generateSitemap,
  routeToOutputFile
} from '../src/lib/site-utils.mjs';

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
