# Shared Components

## Purpose
Reusable UI components used across the photobooth app screens.

## Components

### CaptureButton
- Circular shutter button with press animation (`scale: 0.95`)
- Accepts `onPress` and `disabled` props

### CameraViewport
- Wraps `react-native-vision-camera-skia` SkiaCamera with optional background/frame overlays
- Supports live chroma key via Skia runtime effect shader (green screen removal)
- When `chromaKeyEnabled` is true, green pixels become transparent revealing the background image beneath

### AssetCarousel
- Horizontal category tabs (backgrounds, frames) with expandable item grids
- Manages expanded/collapsed state internally; selection state is lifted to parent via `onSelect`

### PhotoStrip
- Horizontal scroll of captured photo thumbnails using `PhotoWithFrame`

### PhotoWithFrame
- Renders a photo URI with an optional frame overlay stretched on top

## Dependencies
- `tamagui` — layout primitives (`YStack`, `XStack`, `ScrollView`, `Button`, `Text`)
- `lucide-react-native` — icons
- `react-native-vision-camera` — camera types (CameraViewport only)
- `react-native-vision-camera-skia` — SkiaCamera with per-frame Skia rendering (CameraViewport only)
- `@shopify/react-native-skia` — runtime effect shader for chroma key (CameraViewport only)

## Conventions
- All components are wrapped with `memo` and exported as named constants
- Props types use `Readonly<T>` or the `readonly` modifier
- Inline style objects that are static are extracted to `const` outside the component
- No business logic — components are presentational; state and side effects live in screens
