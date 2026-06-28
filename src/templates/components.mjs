import { escapeHtml } from '../lib/site-utils.mjs';

export const heroImage = '/assets/hero-home.jpeg';

export function nav() {
  const links = [
    ['/', 'Accueil'],
    ['/tarifs', 'Tarifs'],
    ['/offres', 'Offres'],
    ['/recharge', 'Recharge'],
    ['/faq', 'FAQ'],
    ['/contact', 'Contact']
  ];
  return `<nav class="site-nav">${links.map(([href, label]) => `<a href="${href}">${label}</a>`).join('')}</nav>`;
}

export function header({ overlay = false } = {}) {
  const className = overlay ? 'site-header site-header--overlay' : 'site-header site-header--solid';
  return `<header class="${className}"><a class="brand" href="/">Carmine</a>${nav()}</header>`;
}

export function footer() {
  return `<footer class="site-footer"><p>Carmine - Auto-partage au Maroc</p><p><a href="/contact">Contact</a> <a href="/condition_generales.html">Conditions generales</a></p></footer>`;
}

export function fullHero() {
  return `<section class="hero hero--full" style="--hero-image:url('${heroImage}')"><div class="hero__content"><p class="eyebrow">Auto-partage au Maroc</p><h1>Voitures en libre-service a l'heure ou a la journee</h1><p>A partir de 30dh/heure, carburant et assurance inclus.</p><div class="hero__actions"><a class="button button--primary" href="/inscription">S'inscrire</a><a class="button button--ghost" href="/tarifs">Voir les tarifs</a></div></div></section>`;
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
