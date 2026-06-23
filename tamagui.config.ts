import { defaultConfig } from '@tamagui/config/v4';
import { createTamagui } from 'tamagui';

const appConfig = createTamagui(defaultConfig);

export type AppTamaguiConfig = typeof appConfig;

declare module 'tamagui' {
  interface TamaguiCustomConfig extends AppTamaguiConfig {}
}

export default appConfig;
