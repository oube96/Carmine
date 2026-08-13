import { readFile, stat } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { siteSources } from '../src/data/site-sources.mjs';
import { canonicalUrl, routeToOutputFile } from '../src/lib/site-utils.mjs';

async function exists(path) {
  try {
    await stat(path);
    return true;
  } catch {
    return false;
  }
}

function decodeXmlEntities(value) {
  return value
    .replaceAll('&amp;', '&')
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&quot;', '"')
    .replaceAll('&apos;', "'");
}

export async function verifyBuiltSite(outDir = 'dist', options = { throwOnError: true }) {
  const { throwOnError = true } = options ?? {};
  const errors = [];

  for (const source of siteSources) {
    const file = join(outDir, routeToOutputFile(source.path));
    if (!(await exists(file))) errors.push(`Missing route file: ${source.path} -> ${file}`);
  }

  const sitemap = await readFile(join(outDir, 'sitemap.xml'), 'utf8').catch(() => '');
  const robots = await readFile(join(outDir, 'robots.txt'), 'utf8').catch(() => '');

  const sitemapLocations = new Set(
    [...sitemap.matchAll(/<loc>(.*?)<\/loc>/gs)].map((match) => decodeXmlEntities(match[1]))
  );
  for (const source of siteSources) {
    if (!sitemapLocations.has(canonicalUrl(source.path))) {
      errors.push(`Missing sitemap route: ${source.path}`);
    }
  }

  if (/wp-login|xmlrpc|wp-json|feed/i.test(sitemap)) errors.push('Sitemap contains internal endpoint');
  if (!robots.includes('Sitemap: https://carmine.ma/sitemap.xml')) {
    errors.push('Robots file does not reference sitemap');
  }

  const home = await readFile(join(outDir, 'index.html'), 'utf8').catch(() => '');
  if (!home.includes('hero hero--full')) errors.push('Homepage missing full hero');
  if (!home.includes('/assets/hero-home.jpeg')) {
    errors.push('Homepage missing local archived banner reference');
  }
  if (!(await exists(join(outDir, 'assets', 'hero-home.jpeg')))) {
    errors.push('Missing local hero image asset');
  }
  if (!(await exists(join(outDir, 'assets', 'site.css')))) errors.push('Missing stylesheet asset');
  if (!(await exists(join(outDir, 'og.png')))) errors.push('Missing social sharing image');

  const result = { ok: errors.length === 0, errors };
  if (!result.ok && throwOnError) throw new Error(errors.join('\n'));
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
