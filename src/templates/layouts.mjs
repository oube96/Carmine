import { canonicalUrl, escapeHtml } from '../lib/site-utils.mjs';
import {
  articleBody,
  articleSources,
  articleToc,
  blogIndex,
  contentSections,
  footer,
  fullHero,
  header,
  homepageEditorial,
  localActionPanel,
  relatedArticles
} from './components.mjs';

export function documentShell(source, body, { structuredData } = {}) {
  const title = escapeHtml(source.title);
  const description = escapeHtml(source.description || source.title);
  const canonical = escapeHtml(canonicalUrl(source.path));
  const socialImage = escapeHtml(`${canonicalUrl('/')}og.png`);
  const type = source.template === 'editorialArticle' ? 'article' : 'website';
  const publishedMeta = source.published
    ? `\n  <meta property="article:published_time" content="${escapeHtml(source.published)}">`
    : '';
  const schema = structuredData
    ? `\n  <script type="application/ld+json">${JSON.stringify(structuredData).replaceAll('<', '\\u003c')}</script>`
    : '';

  return `<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title}</title>
  <meta name="description" content="${description}">
  <link rel="canonical" href="${canonical}">
  <meta property="og:locale" content="fr_FR">
  <meta property="og:type" content="${type}">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${description}">
  <meta property="og:url" content="${canonical}">
  <meta property="og:site_name" content="Carmine">${publishedMeta}
  <meta property="og:image" content="${socialImage}">
  <meta property="og:image:width" content="1731">
  <meta property="og:image:height" content="909">
  <meta property="og:image:alt" content="Carmine — Guides mobilité et escapades au Maroc">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${title}">
  <meta name="twitter:description" content="${description}">${schema}
  <meta name="twitter:image" content="${socialImage}">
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
  const mainContent = source.path === '/' ? homepageEditorial() : contentSections(content);
  return documentShell(source, `${header({ overlay: Boolean(source.hero) })}<main>${hero}${mainContent}${localActionPanel(source)}</main>${footer()}`);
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

export function blogLayout(source, content) {
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    name: content.title,
    description: content.description,
    url: canonicalUrl(source.path),
    publisher: { '@type': 'Organization', name: 'Carmine' }
  };
  return documentShell(
    source,
    `${header()}<main>${blogIndex(content)}</main>${footer()}`,
    { structuredData }
  );
}

export function editorialArticleLayout(source, post) {
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: post.description,
    datePublished: post.published,
    dateModified: post.published,
    mainEntityOfPage: canonicalUrl(source.path),
    author: { '@type': 'Organization', name: 'Carmine' },
    publisher: { '@type': 'Organization', name: 'Carmine' }
  };
  const body = `${header()}
  <main class="editorial-article">
    <header class="article-hero"><div class="container article-hero__inner">
      <nav class="breadcrumbs" aria-label="Fil d’Ariane"><a href="/">Accueil</a><span aria-hidden="true">/</span><a href="/blog">Guides</a><span aria-hidden="true">/</span><span>${escapeHtml(post.category)}</span></nav>
      <p class="section-kicker">${escapeHtml(post.category)}</p>
      <h1>${escapeHtml(post.title)}</h1>
      <p class="article-hero__lede">${escapeHtml(post.description)}</p>
      <div class="article-meta"><time datetime="${escapeHtml(post.published)}">Publié le ${escapeHtml(post.publishedLabel)}</time><span>${escapeHtml(post.readingTime)}</span></div>
    </div></header>
    <div class="container article-layout">
      <article class="article-body">${articleBody(post)}${articleSources(post)}</article>
      ${articleToc(post)}
    </div>
    ${relatedArticles(post)}
  </main>
  ${footer()}`;
  return documentShell(source, body, { structuredData });
}

export function simpleLayout(source, content) {
  return documentShell(
    source,
    `${header()}<main class="simple-main"><section class="container"><h1>${escapeHtml(content.title || source.title)}</h1><p>${escapeHtml(source.description || '')}</p></section>${contentSections(content)}${localActionPanel(source)}</main>${footer()}`
  );
}
