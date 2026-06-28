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
