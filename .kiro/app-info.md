# Project Steering

## Overview
PhotoboothNext — a React Native photobooth app targeting iOS and Android.

## Tech Stack
- React Native 0.86 (bare workflow, no Expo)
- TypeScript 5.8+
- Tamagui v2 (UI framework, using `@tamagui/config/v4` defaults)
- React Native Vision Camera + Vision Camera Skia + Vision Camera Worklets (camera + Skia rendering)
- React Native Skia (`@shopify/react-native-skia`) for GPU-accelerated 2D graphics
- React Native ExecuTorch + bare-resource-fetcher (on-device ML, e.g. segmentation)
- React Native Reanimated + Gesture Handler (animations/gestures)
- React Native Nitro Modules (native module bridge)
- React Navigation (native-stack) for screen navigation
- React Native Camera Roll (saving photos)
- React Native Worklets (JS worklet threading)
- Lucide React Native (icons)
- Metro bundler

## Package Manager
- Yarn 4 (Berry) — use `yarn` commands, not `npm`
- Node >= 22.11.0

## Project Structure
```
App.tsx              # Root component (TamaguiProvider, SafeAreaProvider)
src/
  screens/           # Screen-level components
  components/        # Reusable UI components
  assets/
    backgrounds/     # Background images for photobooth
    frames/          # Frame/overlay images for photobooth
  utils/
    assets.ts        # Asset path constants (ASSETS_PATH, BACKGROUNDS_PATH, FRAMES_PATH)
__tests__/           # Jest tests
ios/                 # Native iOS project
android/             # Native Android project
```

## Conventions
- UI components use Tamagui primitives (YStack, XStack, Text, Button, etc.)
- Icons from `lucide-react-native`
- Functional components with TypeScript
- Tests with Jest (`yarn test`)
- Lint with ESLint (`yarn lint`)
- Prettier for formatting (trailing commas, single quotes per .prettierrc.js)

## Commands
- `yarn start` — Start Metro dev server
- `yarn ios` — Build and run on iOS
- `yarn android` — Build and run on Android
- `yarn test` — Run Jest tests
- `yarn lint` — Run ESLint
- `bundle exec pod install` — Install iOS CocoaPods deps

## Guidelines
- Keep components small and focused
- Colocate types with their component files
- Use Tamagui tokens/themes for styling — avoid inline StyleSheet when possible
- Camera logic lives with Vision Camera APIs (frames, worklets)
- Native modules use Nitro Modules pattern
