import type { AssetCategory } from '../components/AssetCarousel';

import { backgroundManifest } from './backgroundManifest';
import { backgroundThumbnailManifest } from './backgroundThumbnailManifest';
import { frameManifest } from './frameManifest';
import { createAssetItems } from './registry';

export const BACKGROUND_ITEMS = createAssetItems(backgroundManifest, backgroundThumbnailManifest);
export const FRAME_ITEMS = createAssetItems(frameManifest);

export const CATEGORIES: AssetCategory[] = [
  {
    id: 'backgrounds',
    label: 'Backgrounds',
    icon: 'background',
    items: BACKGROUND_ITEMS,
  },
  {
    id: 'frames',
    label: 'Frames',
    icon: 'frame',
    items: FRAME_ITEMS,
  },
];

export const DEFAULT_BACKGROUND_ID =
  BACKGROUND_ITEMS.find(item => item.id === 'bg-1')?.id ?? BACKGROUND_ITEMS[0]?.id ?? '';