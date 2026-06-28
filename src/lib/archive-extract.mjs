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
      return { src: match[1], alt: stripTags(alt) };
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
