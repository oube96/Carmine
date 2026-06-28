import { canonicalUrl, escapeHtml } from '../lib/site-utils.mjs';
import { contentSections, footer, fullHero, header, localActionPanel } from './components.mjs';

export function documentShell(source, body) {
  const title = escapeHtml(source.title);
  const description = escapeHtml(source.description || source.title);
  const canonical = escapeHtml(canonicalUrl(source.path));

  return `<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title}</title>
  <meta name="description" content="${description}">
  <link rel="canonical" href="${canonical}">
  <link rel="stylesheet" href="/assets/site.css">
</head>
<body>
${body}
</body>
</html>
`;
}

export function modernLayout(source, content) {
  const hero = source.hero
    ? fullHero()
    : `<section class="page-hero"><div class="container"><p class="eyebrow">Carmine</p><h1>${escapeHtml(content.title || source.title)}</h1><p>${escapeHtml(source.description || '')}</p></div></section>`;
  return documentShell(source, `${header({ overlay: Boolean(source.hero) })}<main>${hero}${contentSections(content)}${localActionPanel(source)}</main>${footer()}`);
}

export function legacyLayout(source, content) {
  return documentShell(
    source,
    `${header()}<main class="legacy-main"><div class="container"><h1>${escapeHtml(content.title || source.title)}</h1><p class="lede">${escapeHtml(source.description || '')}</p></div>${contentSections(content)}${localActionPanel(source)}</main>${footer()}`
  );
}

export function legalLayout(source, content) {
  return documentShell(
    source,
    `${header()}<main class="legal-main"><div class="container"><h1>${escapeHtml(content.title || source.title)}</h1><p class="lede">${escapeHtml(source.description || '')}</p></div>${contentSections(content)}</main>${footer()}`
  );
}

export function articleLayout(source, content) {
  return documentShell(
    source,
    `${header()}<main class="article-main"><article class="article container"><h1>${escapeHtml(content.title || source.title)}</h1><p class="lede">${escapeHtml(source.description || '')}</p>${contentSections(content)}</article></main>${footer()}`
  );
}

export function simpleLayout(source, content) {
  return documentShell(
    source,
    `${header()}<main class="simple-main"><section class="container"><h1>${escapeHtml(content.title || source.title)}</h1><p>${escapeHtml(source.description || '')}</p></section>${contentSections(content)}${localActionPanel(source)}</main>${footer()}`
  );
}
