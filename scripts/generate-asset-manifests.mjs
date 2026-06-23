import { promises as fs } from 'node:fs';
import path from 'node:path';
import process from 'node:process';

const projectRoot = process.cwd();
const imageExtensions = new Set(['.png', '.jpg', '.jpeg', '.webp']);

async function readAssetFiles(relativeDir, { optional = false } = {}) {
  const absoluteDir = path.join(projectRoot, relativeDir);
  let entries;

  try {
    entries = await fs.readdir(absoluteDir, { withFileTypes: true });
  } catch (error) {
    if (optional && error?.code === 'ENOENT') {
      return [];
    }

    throw error;
  }

  return entries
    .filter(entry => entry.isFile() && imageExtensions.has(path.extname(entry.name).toLowerCase()))
    .map(entry => entry.name)
    .sort((left, right) => left.localeCompare(right, undefined, { numeric: true }));
}

function buildManifest({ constName, assetDir, fileNames }) {
  const lines = [
    "import type { AssetFileEntry } from './registry';",
    '',
    `export const ${constName}: AssetFileEntry[] = [`,
    ...fileNames.map(fileName => `  { fileName: '${fileName}', source: require('./${assetDir}/${fileName}') },`),
    '];',
    '',
  ];

  return `${lines.join('\n')}`;
}

async function writeManifest(relativePath, content) {
  const absolutePath = path.join(projectRoot, relativePath);
  await fs.writeFile(absolutePath, `${content}`, 'utf8');
}

async function main() {
  const [backgroundFiles, backgroundThumbnailFiles, frameFiles] = await Promise.all([
    readAssetFiles('src/assets/backgrounds'),
    readAssetFiles('src/assets/backgrounds/thumbs', { optional: true }),
    readAssetFiles('src/assets/frames'),
  ]);

  await Promise.all([
    writeManifest(
      'src/assets/backgroundManifest.ts',
      buildManifest({
        constName: 'backgroundManifest',
        assetDir: 'backgrounds',
        fileNames: backgroundFiles,
      }),
    ),
    writeManifest(
      'src/assets/backgroundThumbnailManifest.ts',
      buildManifest({
        constName: 'backgroundThumbnailManifest',
        assetDir: 'backgrounds/thumbs',
        fileNames: backgroundThumbnailFiles,
      }),
    ),
    writeManifest(
      'src/assets/frameManifest.ts',
      buildManifest({
        constName: 'frameManifest',
        assetDir: 'frames',
        fileNames: frameFiles,
      }),
    ),
  ]);

  console.log(
    `Generated ${backgroundFiles.length} backgrounds, ${backgroundThumbnailFiles.length} background thumbnails, and ${frameFiles.length} frames.`,
  );
}

try {
  await main();
} catch (error) {
  console.error(error);
  process.exitCode = 1;
}