import { memo } from 'react';
import { Image, ImageSourcePropType, StyleSheet } from 'react-native';
import { YStack } from 'tamagui';

type PhotoWithFrameProps = {
  photoUri: string;
  frameSource?: ImageSourcePropType | null;
  width?: number;
  height?: number;
};

function PhotoWithFrameComponent({ photoUri, frameSource, width = 84, height = 112 }: PhotoWithFrameProps) {
  return (
    <YStack width={width} height={height} overflow="hidden" rounded="$3">
      <Image source={{ uri: photoUri }} style={StyleSheet.absoluteFill} resizeMode="cover" />
      {frameSource && (
        <Image source={frameSource} style={StyleSheet.absoluteFill} resizeMode="stretch" />
      )}
    </YStack>
  );
}

export const PhotoWithFrame = memo(PhotoWithFrameComponent);
