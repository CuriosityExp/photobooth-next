import { memo } from 'react';
import { ImageSourcePropType } from 'react-native';
import { ScrollView, Text, XStack, YStack } from 'tamagui';

import { PhotoWithFrame } from './PhotoWithFrame';

type PhotoStripProps = {
  photos: string[];
  frameSource?: ImageSourcePropType | null;
};

function PhotoStripComponent({ photos, frameSource }: PhotoStripProps) {
  if (photos.length === 0) {
    return (
      <YStack bg="$backgroundStrong" rounded="$3" p="$3">
        <Text color="$colorMuted">Captured photos will appear here.</Text>
      </YStack>
    );
  }

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
      <XStack gap="$2" py="$2">
        {photos.map(photo => (
          <PhotoWithFrame key={photo} photoUri={photo} frameSource={frameSource} />
        ))}
      </XStack>
    </ScrollView>
  );
}

export const PhotoStrip = memo(PhotoStripComponent);
