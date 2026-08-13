import { escapeHtml } from '../lib/site-utils.mjs';
import { editorialPosts } from '../data/editorial-content.mjs';

export const heroImage = '/assets/hero-home.jpeg';

export function nav() {
  const links = [
    ['/', 'Accueil'],
    ['/blog', 'Guides'],
    ['/tarifs', 'Tarifs'],
    ['/offres', 'Offres'],
    ['/faq', 'FAQ'],
    ['/contact', 'Contact']
  ];
  return `<nav class="site-nav" aria-label="Navigation principale">${links.map(([href, label]) => `<a href="${href}">${label}</a>`).join('')}</nav>`;
}

export function header({ overlay = false } = {}) {
  const className = overlay ? 'site-header site-header--overlay' : 'site-header site-header--solid';
  return `<header class="${className}"><a class="brand" href="/">Carmine</a>${nav()}</header>`;
}

export function footer() {
  return `<footer class="site-footer"><div><a class="site-footer__brand" href="/">Carmine</a><p>Archives de l’auto-partage et guides de mobilité au Maroc.</p></div><div class="site-footer__links"><a href="/blog">Guides</a><a href="/contact">Contact</a><a href="/condition_generales.html">Conditions générales</a></div></footer>`;
}

export function fullHero() {
  return `<section class="hero hero--full" style="--hero-image:url('${heroImage}')"><div class="hero__content"><p class="eyebrow">Mobilité au Maroc</p><h1>Voitures en libre-service à l’heure ou à la journée</h1><p>Les archives Carmine rencontrent de nouveaux guides pour voyager plus librement et mieux préparer chaque trajet.</p><div class="hero__actions"><a class="button button--primary" href="/blog">Explorer les guides</a><a class="button button--ghost" href="/tarifs">Voir les archives</a></div></div></section>`;
}

export function postCard(post, index = 0) {
  const accent = (index % 3) + 1;
  return `<article class="post-card post-card--accent-${accent}">
    <div class="post-card__meta"><span>${escapeHtml(post.category)}</span><time datetime="${escapeHtml(post.published)}">${escapeHtml(post.publishedLabel)}</time></div>
    <h3><a href="${escapeHtml(post.path)}">${escapeHtml(post.shortTitle)}</a></h3>
    <p>${escapeHtml(post.excerpt)}</p>
    <a class="text-link" href="${escapeHtml(post.path)}" aria-label="Lire : ${escapeHtml(post.shortTitle)}">Lire le guide <span aria-hidden="true">→</span></a>
  </article>`;
}

export function homepageEditorial() {
  const featured = editorialPosts.filter((post) => post.featured).slice(0, 3);
  return `<section class="home-intro">
    <div class="container home-intro__grid">
      <div><p class="section-kicker">Le nouveau journal Carmine</p><h2>Préparer la route, profiter du voyage</h2></div>
      <div><p>Carmine conserve la mémoire de l’auto-partage au Maroc et ouvre désormais un espace éditorial consacré aux déplacements, aux itinéraires et aux escapades dans le nord du pays.</p><p>Chaque guide répond à une question concrète, cite des sources identifiables et privilégie des conseils que le lecteur peut réellement utiliser.</p></div>
    </div>
  </section>
  <section class="guide-pillars" aria-labelledby="guide-pillars-title">
    <div class="container">
      <p class="section-kicker">Notre approche</p>
      <h2 id="guide-pillars-title">Des informations utiles avant, pendant et après le trajet</h2>
      <div class="pillar-grid">
        <article><span aria-hidden="true">01</span><h3>Préparer</h3><p>Durées réalistes, documents à vérifier et programme adapté au rythme du séjour.</p></article>
        <article><span aria-hidden="true">02</span><h3>Choisir</h3><p>Comparer la marche, les taxis, la location ou le transfert selon les étapes prévues.</p></article>
        <article><span aria-hidden="true">03</span><h3>Voyager</h3><p>Conduire avec marge, respecter les lieux visités et laisser une place à l’imprévu.</p></article>
      </div>
    </div>
  </section>
  <section class="latest-guides" aria-labelledby="latest-guides-title">
    <div class="container">
      <div class="section-heading"><div><p class="section-kicker">À lire maintenant</p><h2 id="latest-guides-title">Nos derniers guides</h2></div><a class="text-link" href="/blog">Tous les articles <span aria-hidden="true">→</span></a></div>
      <div class="post-grid">${featured.map((post, index) => postCard(post, index)).join('')}</div>
    </div>
  </section>
  <section class="editorial-promise">
    <div class="container editorial-promise__inner"><div><p class="section-kicker">Clarté éditoriale</p><h2>Pas de liens ajoutés au hasard</h2></div><p>Les ressources externes apparaissent uniquement lorsqu’elles complètent le sujet. Les sources institutionnelles sont identifiées, les recommandations restent contextualisées et les articles sont reliés entre eux selon le parcours du lecteur.</p></div>
  </section>`;
}

export function blogIndex(content) {
  const posts = content.posts || editorialPosts;
  return `<section class="blog-hero"><div class="container"><p class="eyebrow">Le journal Carmine</p><h1>${escapeHtml(content.title)}</h1><p>${escapeHtml(content.description)}</p></div></section>
  <section class="blog-index"><div class="container"><div class="post-grid post-grid--wide">${posts.map((post, index) => postCard(post, index)).join('')}</div></div></section>`;
}

function renderInline(parts) {
  if (!Array.isArray(parts)) return escapeHtml(parts);
  return parts.map((part) => {
    if (typeof part === 'string') return escapeHtml(part);
    const rel = part.rel || (part.external ? 'noopener external' : '');
    const relAttribute = rel ? ` rel="${escapeHtml(rel)}"` : '';
    return `<a href="${escapeHtml(part.href)}"${relAttribute}>${escapeHtml(part.label)}</a>`;
  }).join('');
}

export function articleBody(post) {
  return post.sections.map((section) => {
    const paragraphs = (section.paragraphs || []).map((paragraph) => `<p>${renderInline(paragraph)}</p>`).join('');
    const bullets = (section.bullets || []).length
      ? `<ul>${section.bullets.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>`
      : '';
    return `<section id="${escapeHtml(section.id)}"><h2>${escapeHtml(section.title)}</h2>${paragraphs}${bullets}</section>`;
  }).join('');
}

export function articleToc(post) {
  return `<aside class="article-toc" aria-label="Sommaire"><p>Dans ce guide</p><ol>${post.sections.map((section) => `<li><a href="#${escapeHtml(section.id)}">${escapeHtml(section.title)}</a></li>`).join('')}</ol></aside>`;
}

export function articleSources(post) {
  if (!post.sources?.length) return '';
  return `<section class="article-sources"><h2>Sources utiles</h2><ul>${post.sources.map((source) => `<li><a href="${escapeHtml(source.href)}" rel="noopener external">${escapeHtml(source.label)}</a></li>`).join('')}</ul></section>`;
}

export function relatedArticles(post) {
  const related = (post.related || [])
    .map((path) => editorialPosts.find((item) => item.path === path))
    .filter(Boolean);
  if (!related.length) return '';
  return `<section class="related-guides" aria-labelledby="related-guides-title"><div class="container"><p class="section-kicker">Continuer à préparer</p><h2 id="related-guides-title">Guides associés</h2><div class="post-grid">${related.map((item, index) => postCard(item, index + 1)).join('')}</div></div></section>`;
}

export function contentSections(content) {
  const headingHtml = (content.headings || []).slice(0, 10).map((heading) => `<li>${escapeHtml(heading)}</li>`).join('');
  const sourceParagraphs = (content.paragraphs || []).length > 0
    ? content.paragraphs
    : [content.text || ''].filter((text) => text.trim().length > 0);
  const paragraphs = sourceParagraphs.slice(0, 8).map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`).join('');
  if (!headingHtml && !paragraphs) return '';
  return `<section class="content-band"><div class="container"><ul class="heading-list">${headingHtml}</ul><div class="copy">${paragraphs}</div></div></section>`;
}

const localFormPaths = new Set(['/recharge', '/paiement-cashplus', '/paiement-php', '/inscription', '/entreprise']);

export function localActionPanel(source) {
  if (!localFormPaths.has(source.path)) return '';
  return `<section class="local-form" data-local-form><div class="container"><h2>Operation locale</h2><p>Cette reconstruction locale preserve le formulaire visuel Carmine sans envoyer de paiement, d'inscription ou de donnees personnelles.</p><div class="form-grid"><label>Nom complet<input type="text" aria-label="Nom complet"></label><label>Email<input type="email" aria-label="Email"></label><label>Telephone<input type="tel" aria-label="Telephone"></label></div><button class="button button--primary" type="button">Simulation locale</button></div></section>`;
}
