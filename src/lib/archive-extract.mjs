import { escapeHtml } from './site-utils.mjs';

export function waybackIdUrl(source) {
  return `https://web.archive.org/web/${source.timestamp}id_/${source.originalUrl}`;
}

const namedEntities = {
  amp: '&',
  apos: "'",
  agrave: 'a',
  aacute: 'a',
  acirc: 'a',
  auml: 'a',
  ccedil: 'c',
  copy: '(c)',
  egrave: 'e',
  eacute: 'e',
  ecirc: 'e',
  euml: 'e',
  euro: 'EUR',
  hellip: '...',
  icirc: 'i',
  iuml: 'i',
  laquo: '"',
  ldquo: '"',
  lsquo: "'",
  mdash: '-',
  nbsp: ' ',
  ndash: '-',
  oelig: 'oe',
  ocirc: 'o',
  ouml: 'o',
  quot: '"',
  raquo: '"',
  rdquo: '"',
  reg: '(R)',
  rsquo: "'",
  shy: '',
  ugrave: 'u',
  uacute: 'u',
  ucirc: 'u',
  uuml: 'u'
};

function asciiFold(value) {
  return String(value)
    .replace(/[\u2018\u2019\u201a\u201b]/g, "'")
    .replace(/[\u201c\u201d\u201e\u201f\u00ab\u00bb]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u2026/g, '...')
    .replace(/\u0153/g, 'oe')
    .replace(/\u0152/g, 'OE')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function decodeEntity(entity) {
  const lowerEntity = entity.toLowerCase();
  if (lowerEntity.startsWith('#x')) {
    const codePoint = Number.parseInt(lowerEntity.slice(2), 16);
    return Number.isFinite(codePoint) && codePoint >= 0 && codePoint <= 0x10ffff
      ? asciiFold(String.fromCodePoint(codePoint))
      : `&${entity};`;
  }
  if (lowerEntity.startsWith('#')) {
    const codePoint = Number.parseInt(lowerEntity.slice(1), 10);
    return Number.isFinite(codePoint) && codePoint >= 0 && codePoint <= 0x10ffff
      ? asciiFold(String.fromCodePoint(codePoint))
      : `&${entity};`;
  }
  return namedEntities[lowerEntity] ?? `&${entity};`;
}

export function decodeEntities(value) {
  let decoded = String(value);
  for (let pass = 0; pass < 3; pass += 1) {
    const next = decoded.replace(/&(#x[0-9a-f]+|#[0-9]+|[a-z][a-z0-9]+);/gi, (_, entity) => decodeEntity(entity));
    if (next === decoded) break;
    decoded = next;
  }
  return decoded;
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
    .filter((image) => image.src && !image.src.startsWith('data:'));
}

export function extractArchiveContent(html) {
  const title = stripTags(String(html).match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] || 'Carmine');
  const mainHtml = extractMainHtml(html);
  const headings = [...mainHtml.matchAll(/<h[1-3][^>]*>([\s\S]*?)<\/h[1-3]>/gi)]
    .map((match) => stripTags(match[1]))
    .filter(Boolean);
  const paragraphs = [...mainHtml.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)]
    .map((match) => stripTags(match[1]))
    .filter((text) => text.length > 1)
    .slice(0, 18);
  const text = stripTags(mainHtml);
  return {
    title,
    headings,
    paragraphs,
    text,
    images: extractImages(mainHtml).slice(0, 12),
    htmlPreview: escapeHtml(text).slice(0, 500)
  };
}
