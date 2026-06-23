import { useCallback, useEffect, useState } from 'react';
import { Image, Pressable } from 'react-native';
import { DocumentDirectoryPath, exists, readDir } from '@dr.pogodin/react-native-fs';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft } from 'lucide-react-native';
import { Button, H2, ScrollView, Text, useTheme, XStack, YStack } from 'tamagui';

import type { RootStackParamList } from '../../navigation';

export function GalleryScreen() {
  const theme = useTheme();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [photos, setPhotos] = useState<string[]>([]);

  const loadPhotos = useCallback(async (signal: { cancelled: boolean }) => {
    try {
      const dir = `${DocumentDirectoryPath}/photos`;
      if (!(await exists(dir))) return;
      if (signal.cancelled) return;
      const files = await readDir(dir);
      if (signal.cancelled) return;
      const uris = files
        .filter(f => !f.isDirectory() && /\.(jpg|jpeg|png)$/i.test(f.name))
        .sort((a, b) => (b.mtime ?? 0) - (a.mtime ?? 0))
        .map(f => `file://${f.path}`);
      console.log('Loaded photos:', uris);
      setPhotos(uris);
    } catch (error) {
      console.log('Failed to load photos:', error);
    }
  }, []);

  useEffect(() => {
    const signal = { cancelled: false };
    loadPhotos(signal);
    return () => { signal.cancelled = true; };
  }, [loadPhotos]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background?.val }}>
      <YStack flex={1} p="$4" gap="$3">
        <XStack items="center" gap="$2">
          <Button chromeless icon={<ArrowLeft size={20} />} onPress={() => navigation.goBack()} />
          <H2 color="$color">Gallery</H2>
        </XStack>

        {photos.length === 0 ? (
          <YStack flex={1} items="center" justify="center">
            <Text color="$colorMuted">No photos yet.</Text>
          </YStack>
        ) : (
          <ScrollView flex={1} showsVerticalScrollIndicator={false}>
            <XStack flexWrap="wrap" gap="$2">
              {photos.map(uri => (
                <Pressable key={uri} style={{ width: '47%', aspectRatio: 3 / 4 }} onPress={() => navigation.navigate('ImageDetail', { uri })}>
                  <YStack flex={1} rounded="$3" overflow="hidden">
                    <Image source={{ uri }} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
                  </YStack>
                </Pressable>
              ))}
            </XStack>
          </ScrollView>
        )}
      </YStack>
    </SafeAreaView>
  );
}
