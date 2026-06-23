# Photobooth App Setup Plan

1. Scaffold React Native CLI app (no Expo).
2. Pin package manager to Yarn 4.x using Corepack.
3. Install and configure latest react-native-vision-camera.
4. Install and configure Tamagui UI stack.
5. Build reusable components for camera viewport, capture button, and photo strip.
6. Add camera permissions for iOS and Android.
7. Validate setup with install checks and lint run.

## Core Commands

```bash
corepack enable
corepack prepare yarn@4.9.2 --activate
YARN_IGNORE_PATH=1 yarn install
YARN_IGNORE_PATH=1 yarn ios
YARN_IGNORE_PATH=1 yarn android
```
