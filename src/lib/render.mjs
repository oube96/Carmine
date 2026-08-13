import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { editorialContent } from '../data/editorial-content.mjs';
import { siteSources } from '../data/site-sources.mjs';
import { generateRobots, generateSitemap, routeToOutputFile } from './site-utils.mjs';
import {
  articleLayout,
  blogLayout,
  editorialArticleLayout,
  legacyLayout,
  legalLayout,
  modernLayout,
  simpleLayout
} from '../templates/layouts.mjs';

const layouts = {
  article: articleLayout,
  blog: blogLayout,
  editorialArticle: editorialArticleLayout,
  legal: legalLayout,
  legacy: legacyLayout,
  modern: modernLayout,
  simple: simpleLayout
};

const projectRoot = fileURLToPath(new URL('../..', import.meta.url));

export function renderPage(source, pageContent) {
  const layout = layouts[source.template] || simpleLayout;
  return layout(source, pageContent || {});
}

export function renderSiteToMemory(sources, contentByPath = {}) {
  const files = new Map();
  for (const source of sources) {
    files.set(routeToOutputFile(source.path), renderPage(source, contentByPath[source.path]));
  }
  files.set('sitemap.xml', generateSitemap(sources));
  files.set('robots.txt', generateRobots());
  return files;
}

export async function buildSite(outDir = 'dist') {
  const contentJson = await readFile(join(projectRoot, 'src/data/archive-content.json'), 'utf8');
  const contentByPath = { ...JSON.parse(contentJson), ...editorialContent };
  const files = renderSiteToMemory(siteSources, contentByPath);
  const outputRoot = join(projectRoot, outDir);

  await rm(outputRoot, { force: true, recursive: true });
  for (const [file, html] of files) {
    const outputFile = join(outputRoot, file);
    await mkdir(dirname(outputFile), { recursive: true });
    await writeFile(outputFile, html, 'utf8');
  }
  await cp(join(projectRoot, 'public/assets'), join(outputRoot, 'assets'), { recursive: true });
  await cp(join(projectRoot, 'public/og.png'), join(outputRoot, 'og.png'));
  await mkdir(join(outputRoot, 'server'), { recursive: true });
  await cp(join(projectRoot, 'src/worker.mjs'), join(outputRoot, 'server/index.js'));
  await writeFile(
    join(outputRoot, 'assets/site.css'),
    await readFile(join(projectRoot, 'src/styles/site.css'), 'utf8'),
    'utf8'
  );

  return files;
}
