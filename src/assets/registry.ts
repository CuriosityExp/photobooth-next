import type { ImageSourcePropType } from 'react-native';

import type { AssetItem } from '../components/AssetCarousel';

export type AssetFileEntry = {
  fileName: string;
  source: ImageSourcePropType;
};

const extensionPattern = /\.[^.]+$/;
const separatorPattern = /[_-]+/g;
const extraWhitespacePattern = /\s+/g;
const unsafeIdPattern = /[^a-z0-9]+/g;
const edgeDashPattern = /^-+|-+$/g;

function stripExtension(fileName: string) {
  return fileName.replace(extensionPattern, '');
}

function normalizeFileStem(fileName: string) {
  return stripExtension(fileName)
    .replace(separatorPattern, ' ')
    .replace(extraWhitespacePattern, ' ')
    .trim();
}

export function createAssetId(fileName: string) {
  return normalizeFileStem(fileName)
    .toLowerCase()
    .replace(unsafeIdPattern, '-')
    .replace(edgeDashPattern, '');
}

export function createAssetLabel(fileName: string) {
  return normalizeFileStem(fileName);
}

export function createAssetItems(
  entries: AssetFileEntry[],
  thumbnailEntries: AssetFileEntry[] = [],
): AssetItem[] {
  const thumbnailSourceByFileName = new Map(
    thumbnailEntries.map(entry => [entry.fileName, entry.source]),
  );

  return entries.map(entry => ({
    id: createAssetId(entry.fileName),
    label: createAssetLabel(entry.fileName),
    source: entry.source,
    thumbnailSource: thumbnailSourceByFileName.get(entry.fileName),
  }));
}