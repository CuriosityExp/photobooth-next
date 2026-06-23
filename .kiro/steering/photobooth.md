# Photobooth Screen

## Purpose
Main camera screen where users capture photos with optional backgrounds and frames.

## Key Behaviors
- Uses Vision Camera (via SkiaCamera) for live preview and photo capture
- Supports front/back camera toggle, flash, and HD resolution modes
- Live chroma key mode removes green pixels from camera feed, replacing with selected background
- Settings panel (bottom sheet style) toggles chroma key, HD, and flash
- Composites selected frame overlay onto captured photo using Skia offscreen surfaces
- Saves captured photos as JPEG to `DocumentDirectoryPath/photos/`
- Asset picker and settings panels are mutually exclusive (opening one closes the other)
- Landscape orientation support: tracks device orientation via `useOrientation('device')`, sets `photoOutput.outputOrientation`, and rotates pixel data during Skia compositing so landscape captures produce correctly-oriented images

## Dependencies
- `react-native-vision-camera` — camera device, permissions, photo output
- `@shopify/react-native-skia` — frame compositing (offscreen surface, drawImageRect)
- `@dr.pogodin/react-native-fs` — file I/O (mkdir, moveFile, readFile, writeFile)
- `tamagui` — UI primitives
- `lucide-react-native` — icons

## Conventions
- Camera state (position, flash, HD) managed via local `useState`
- Asset selection stored as `Record<categoryId, itemId>`
- Frame compositing happens in `takePicture` — decode photo → draw on Skia surface → overlay frame → encode to base64 → write file
- Falls back to plain `moveFile` if Skia surface/image creation fails
