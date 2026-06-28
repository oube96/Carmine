import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = 'dist';
const port = Number(process.env.PORT || 4173);
const types = new Map([
  ['.html', 'text/html; charset=utf-8'],
  ['.css', 'text/css; charset=utf-8'],
  ['.xml', 'application/xml; charset=utf-8'],
  ['.txt', 'text/plain; charset=utf-8'],
  ['.jpg', 'image/jpeg'],
  ['.jpeg', 'image/jpeg'],
  ['.png', 'image/png']
]);

function isInsideRoot(file) {
  const rootPath = resolve(root);
  const targetPath = resolve(file);
  const pathFromRoot = relative(rootPath, targetPath);
  return pathFromRoot === '' || (!pathFromRoot.startsWith('..') && !pathFromRoot.startsWith(sep));
}

async function resolveFile(urlPath) {
  const clean = normalize(decodeURIComponent(urlPath.split('?')[0])).replace(/^(\.\.[/\\])+/, '');
  const candidate = join(root, clean);
  if (!isInsideRoot(candidate)) throw new Error('Path escapes preview root');

  const stats = await stat(candidate).catch(() => null);
  if (stats?.isDirectory()) return join(candidate, 'index.html');
  if (stats?.isFile()) return candidate;

  const indexFile = join(root, clean, 'index.html');
  if (!isInsideRoot(indexFile)) throw new Error('Path escapes preview root');
  return indexFile;
}

function startServer() {
  return createServer(async (request, response) => {
    try {
      const file = await resolveFile(new URL(request.url, 'http://localhost').pathname);
      const body = await readFile(file);
      response.writeHead(200, { 'content-type': types.get(extname(file)) || 'application/octet-stream' });
      response.end(body);
    } catch {
      response.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
      response.end('Not found');
    }
  }).listen(port, () => {
    console.log(`Carmine archive preview: http://localhost:${port}`);
  });
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  startServer();
}
