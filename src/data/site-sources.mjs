import { archiveSources } from './archive-sources.mjs';
import { editorialPosts } from './editorial-content.mjs';

export const editorialSources = [
  {
    path: '/blog',
    template: 'blog',
    title: 'Guides mobilité et escapades au Maroc | Carmine',
    description: 'Itinéraires à Tanger, conseils de location et idées de road trip dans le nord du Maroc.'
  },
  ...editorialPosts.map((post) => ({
    path: post.path,
    template: 'editorialArticle',
    title: `${post.shortTitle} | Carmine`,
    description: post.description,
    published: post.published,
    category: post.category
  }))
];

export const siteSources = [...archiveSources, ...editorialSources];
