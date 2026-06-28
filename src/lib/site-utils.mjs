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
