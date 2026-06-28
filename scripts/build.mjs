import { buildSite } from '../src/lib/render.mjs';

const files = await buildSite('dist');
console.log(`Built ${files.size} files`);
