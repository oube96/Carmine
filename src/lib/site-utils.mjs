export const SITE_ORIGIN = 'https://carmine.ma';

export function trimTrailingSlash(routePath) {
  const path = String(routePath);
  if (path === '/') return '/';
  return path.replace(/\/+$/, '');
}

export function normalizeRoutePath(routePath) {
  const trimmed = trimTrailingSlash(routePath);
  if (trimmed === '/') return '/';
  return trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
}

export function canonicalUrl(routePath) {
  const normalized = normalizeRoutePath(routePath);
  return normalized === '/' ? `${SITE_ORIGIN}/` : `${SITE_ORIGIN}${normalized}`;
}

export function routeToOutputFile(routePath) {
  const normalized = normalizeRoutePath(routePath);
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
    .map((source) => `  <url>\n    <loc>${escapeHtml(canonicalUrl(source.path))}</loc>\n  </url>`)
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

export function generateRobots() {
  return `User-agent: *\nAllow: /\n\nSitemap: ${SITE_ORIGIN}/sitemap.xml\n`;
}
