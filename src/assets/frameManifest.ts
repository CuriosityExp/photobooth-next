import type { AssetFileEntry } from './registry';

export const frameManifest: AssetFileEntry[] = [
  { fileName: '1.png', source: require('./frames/1.png') },
  { fileName: '2.png', source: require('./frames/2.png') },
  { fileName: '3.png', source: require('./frames/3.png') },
  { fileName: '4.png', source: require('./frames/4.png') },
  { fileName: '5.png', source: require('./frames/5.png') },
  { fileName: '6.png', source: require('./frames/6.png') },
  { fileName: 'twibbon-1.png', source: require('./frames/twibbon-1.png') },
];
