# Gallery Screens

## Purpose
Browse and view captured photos stored in the app's document directory.

## Screens

### GalleryScreen
- Lists all photos from `DocumentDirectoryPath/photos/` as a grid
- Sorted by modification time (newest first)
- Tapping a photo navigates to `ImageDetail` with the file URI

### ImageDetailScreen
- Full-screen photo viewer with pinch-to-zoom, pan, and double-tap gestures
- Save to device camera roll via `@react-native-camera-roll/camera-roll`

## Dependencies
- `@dr.pogodin/react-native-fs` — readDir, exists
- `@react-native-camera-roll/camera-roll` — saveAsset
- `react-native-gesture-handler` + `react-native-reanimated` — pinch/pan/tap gestures
- `tamagui` — UI primitives
- `lucide-react-native` — icons

## Conventions
- Photo loading uses a cancellation signal pattern to avoid stale state updates
- Image URIs use `file://` prefix for RN Image component compatibility
- Gesture transforms use Reanimated shared values with `withTiming` for snap-back
