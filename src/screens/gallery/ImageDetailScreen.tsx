import { useCallback, useState } from 'react';
import { Alert, Image, useWindowDimensions } from 'react-native';
import { CameraRoll } from '@react-native-camera-roll/camera-roll';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RouteProp } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Download } from 'lucide-react-native';
import { Button, useTheme, XStack, YStack } from 'tamagui';

import type { RootStackParamList } from '../../navigation';

export function ImageDetailScreen() {
  const theme = useTheme();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { params } = useRoute<RouteProp<RootStackParamList, 'ImageDetail'>>();
  const { width, height } = useWindowDimensions();
  const [saving, setSaving] = useState(false);

  const saveToGallery = useCallback(async () => {
    setSaving(true);
    try {
      await CameraRoll.saveAsset(params.uri, { type: 'photo' });
      Alert.alert('Saved', 'Photo saved to your camera roll.');
    } catch (e: any) {
      Alert.alert('Error', e.message ?? 'Failed to save photo.');
    } finally {
      setSaving(false);
    }
  }, [params.uri]);

  const scale = useSharedValue(1);
  const savedScale = useSharedValue(1);
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const savedTranslateX = useSharedValue(0);
  const savedTranslateY = useSharedValue(0);

  const pinch = Gesture.Pinch()
    .onUpdate(e => {
      scale.value = savedScale.value * e.scale;
    })
    .onEnd(() => {
      if (scale.value < 1) {
        scale.value = withTiming(1);
        translateX.value = withTiming(0);
        translateY.value = withTiming(0);
        savedScale.value = 1;
        savedTranslateX.value = 0;
        savedTranslateY.value = 0;
      } else {
        savedScale.value = scale.value;
      }
    });

  const pan = Gesture.Pan()
    .onUpdate(e => {
      translateX.value = savedTranslateX.value + e.translationX;
      translateY.value = savedTranslateY.value + e.translationY;
    })
    .onEnd(() => {
      savedTranslateX.value = translateX.value;
      savedTranslateY.value = translateY.value;
    });

  const doubleTap = Gesture.Tap()
    .numberOfTaps(2)
    .onEnd(() => {
      if (scale.value > 1) {
        scale.value = withTiming(1);
        translateX.value = withTiming(0);
        translateY.value = withTiming(0);
        savedScale.value = 1;
        savedTranslateX.value = 0;
        savedTranslateY.value = 0;
      } else {
        scale.value = withTiming(2.5);
        savedScale.value = 2.5;
      }
    });

  const composed = Gesture.Simultaneous(pinch, pan, doubleTap);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { scale: scale.value },
    ],
  }));

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background?.val }}>
      <XStack p="$3" items="center" justify="space-between">
        <Button chromeless icon={<ArrowLeft size={20} />} onPress={() => navigation.goBack()} />
        <Button
          chromeless
          icon={<Download size={20} />}
          disabled={saving}
          onPress={saveToGallery}
        />
      </XStack>
      <YStack flex={1} items="center" justify="center">
        <GestureDetector gesture={composed}>
          <Animated.View style={[{ width, height: height * 0.8 }, animatedStyle]}>
            <Image
              source={{ uri: params.uri }}
              style={{ width: '100%', height: '100%' }}
              resizeMode="contain"
            />
          </Animated.View>
        </GestureDetector>
      </YStack>
    </SafeAreaView>
  );
}
