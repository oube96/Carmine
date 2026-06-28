import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { archiveAssets, archiveSources } from '../src/data/archive-sources.mjs';
import { extractArchiveContent, waybackIdUrl } from '../src/lib/archive-extract.mjs';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(scriptDir, '..');
const publicDir = path.join(projectRoot, 'public');
const archiveContentPath = path.join(projectRoot, 'src', 'data', 'archive-content.json');
const interstitialPattern = /One moment, please|request is being verified/i;
const minimumTextLength = 51;

async function fetchOk(url) {
  const response = await fetch(url, {
    headers: {
      'User-Agent': 'Codex archive cache sync for carmine.ma'
    }
  });
  if (!response.ok) {
    throw new Error(`${response.status} ${response.statusText}`);
  }
  return response;
}

function validateArchiveContent(source, content) {
  if (interstitialPattern.test(`${content.title} ${content.text}`)) {
    throw new Error('snapshot is a Wayback verification interstitial');
  }
  if (content.text.length <= minimumTextLength) {
    throw new Error(`snapshot has only ${content.text.length} chars of extracted text`);
  }
}

async function syncContent() {
  const contentByPath = {};
  const failures = [];

  for (const source of archiveSources) {
    const url = waybackIdUrl(source);
    try {
      const html = await (await fetchOk(url)).text();
      const content = extractArchiveContent(html);
      validateArchiveContent(source, content);
      contentByPath[source.path] = content;
      console.log(`cached ${source.path}`);
    } catch (error) {
      failures.push(`${source.path} from ${url}: ${error.message}`);
      console.error(`failed ${source.path}: ${error.message}`);
    }
  }

  if (failures.length > 0) {
    throw new Error(`Archive content sync failed:\n${failures.join('\n')}`);
  }

  await mkdir(path.dirname(archiveContentPath), { recursive: true });
  await writeFile(archiveContentPath, `${JSON.stringify(contentByPath, null, 2)}\n`);
}

async function syncAssets() {
  const failures = [];

  for (const asset of archiveAssets) {
    const outputPath = path.join(publicDir, asset.outputPath);
    try {
      const response = await fetchOk(asset.url);
      const bytes = new Uint8Array(await response.arrayBuffer());
      await mkdir(path.dirname(outputPath), { recursive: true });
      await writeFile(outputPath, bytes);
      console.log(`downloaded ${asset.outputPath}`);
    } catch (error) {
      failures.push(`${asset.outputPath} from ${asset.url}: ${error.message}`);
      console.error(`failed ${asset.outputPath}: ${error.message}`);
    }
  }

  if (failures.length > 0) {
    throw new Error(`Archive asset sync failed:\n${failures.join('\n')}`);
  }
}

await syncContent();
await syncAssets();
