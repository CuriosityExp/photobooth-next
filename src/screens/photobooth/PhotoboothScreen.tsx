import { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, Image, KeyboardAvoidingView, Linking, Modal, Platform, StyleSheet, TextInput, View } from 'react-native';
import { DocumentDirectoryPath, mkdir, moveFile, readFile, writeFile } from '@dr.pogodin/react-native-fs';
import { Skia, ImageFormat, TileMode, FilterMode, MipmapMode } from '@shopify/react-native-skia';
import {
  CameraPosition,
  FlashMode,
  useCameraDevice,
  useCameraPermission,
  useOrientation,
  usePhotoOutput,
} from 'react-native-vision-camera';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Flashlight, FlashlightOff, Images, Maximize, Palette, RefreshCcw, Settings } from 'lucide-react-native';
import { Button, Paragraph, YStack, useTheme, XStack, H2 } from 'tamagui';

import { CATEGORIES, DEFAULT_BACKGROUND_ID } from '../../assets/categories';
import { AssetCarousel } from '../../components/AssetCarousel';
import { CameraViewport } from '../../components/CameraViewport';
import { ChromaKeyControls } from '../../components/ChromaKeyControls';
import { CaptureButton } from '../../components/CaptureButton';
import type { RootStackParamList } from '../../navigation';
import { getDownloadUrl, testServerConnection, uploadCapturedPhoto } from '../../utils/serverUpload';

const captureChromaKeyEffect = Skia.RuntimeEffect.Make(`
uniform shader src;
uniform float threshold;
uniform float smoothing;
half4 main(float2 xy) {
  half4 color = src.eval(xy);
  float greenDiff = color.g - max(color.r, color.b);
  float alpha = 1.0 - smoothstep(threshold, smoothing, greenDiff);
  return half4(color.rgb * alpha, alpha);
}
`);
const captureChromaPaint = Skia.Paint();
const DEFAULT_CHROMA_THRESHOLD = 0.15;
const DEFAULT_CHROMA_SMOOTHING = 0.35;
const MIN_CHROMA_GAP = 0.02;
const DEFAULT_SERVER_URL = 'http://192.168.0.175:3000';
const SETTINGS_PATH = `${DocumentDirectoryPath}/settings.json`;

type UploadPreview = {
  code: string;
  photoUri: string;
};

type AppSettings = {
  serverUrl?: string;
};

type ConnectionStatus = {
  ok: boolean;
  message: string;
};

function createCoverSrcRect(srcWidth: number, srcHeight: number, dstWidth: number, dstHeight: number) {
  const srcAspect = srcWidth / srcHeight;
  const dstAspect = dstWidth / dstHeight;

  if (srcAspect > dstAspect) {
    const width = srcHeight * dstAspect;
    return {
      x: (srcWidth - width) / 2,
      y: 0,
      width,
      height: srcHeight,
    };
  }

  const height = srcWidth / dstAspect;
  return {
    x: 0,
    y: (srcHeight - height) / 2,
    width: srcWidth,
    height,
  };
}

export function PhotoboothScreen() {
  const theme = useTheme();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [cameraPosition, setCameraPosition] = useState<CameraPosition>('back');
  const [isCapturing, setIsCapturing] = useState(false);
  const [flash, setFlash] = useState<FlashMode>('off');
  const [selectedAssets, setSelectedAssets] = useState<Record<string, string>>({});
  const [isHD, setIsHD] = useState(false);
  const [chromaKeyEnabled, setChromaKeyEnabled] = useState(false);
  const [chromaThreshold, setChromaThreshold] = useState(DEFAULT_CHROMA_THRESHOLD);
  const [chromaSmoothing, setChromaSmoothing] = useState(DEFAULT_CHROMA_SMOOTHING);

  const [showAssetPicker, setShowAssetPicker] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [uploadPreview, setUploadPreview] = useState<UploadPreview | null>(null);
  const [serverUrl, setServerUrl] = useState(DEFAULT_SERVER_URL);
  const [isServerUrlHydrated, setIsServerUrlHydrated] = useState(false);
  const [isTestingConnection, setIsTestingConnection] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus | null>(null);

  const { hasPermission, requestPermission } = useCameraPermission();
  const device = useCameraDevice(cameraPosition);
  const photoOutput = usePhotoOutput({ containerFormat: 'jpeg' });
  const deviceOrientation = useOrientation('device');

  useEffect(() => {
    if (deviceOrientation) {
      photoOutput.outputOrientation = deviceOrientation;
    }
  }, [deviceOrientation, photoOutput]);

  useEffect(() => {
    let isMounted = true;

    const loadServerUrl = async () => {
      try {
        const savedSettings = await readFile(SETTINGS_PATH, 'utf8');
        const parsed = JSON.parse(savedSettings) as AppSettings;
        if (isMounted && typeof parsed.serverUrl === 'string' && parsed.serverUrl.trim()) {
          setServerUrl(parsed.serverUrl);
        }
      } catch {
        // Ignore missing settings file or malformed JSON and use defaults.
      } finally {
        if (isMounted) {
          setIsServerUrlHydrated(true);
        }
      }
    };

    loadServerUrl();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!isServerUrlHydrated) return;

    const saveTimeout = setTimeout(() => {
      const payload: AppSettings = { serverUrl };
      writeFile(SETTINGS_PATH, JSON.stringify(payload), 'utf8').catch(() => {
        // Ignore persistence write errors and keep in-memory value.
      });
    }, 250);

    return () => {
      clearTimeout(saveTimeout);
    };
  }, [isServerUrlHydrated, serverUrl]);

  const toggleCameraPosition = useCallback(() => {
    setCameraPosition(current => (current === 'back' ? 'front' : 'back'));
  }, []);

  const toggleFlash = useCallback(() => {
    setFlash(current => (current === 'off' ? 'on' : 'off'));
  }, []);

  const toggleResolution = useCallback(() => {
    setIsHD(current => !current);
  }, []);

  const handleChromaThresholdChange = useCallback((value: number) => {
    const clamped = Math.max(0, Math.min(value, 1 - MIN_CHROMA_GAP));
    setChromaThreshold(clamped);
    setChromaSmoothing(current => Math.max(current, clamped + MIN_CHROMA_GAP));
  }, []);

  const handleChromaSmoothingChange = useCallback((value: number) => {
    const minValue = chromaThreshold + MIN_CHROMA_GAP;
    const clamped = Math.max(minValue, Math.min(value, 1));
    setChromaSmoothing(clamped);
  }, [chromaThreshold]);

  const resetChromaTuning = useCallback(() => {
    setChromaThreshold(DEFAULT_CHROMA_THRESHOLD);
    setChromaSmoothing(DEFAULT_CHROMA_SMOOTHING);
  }, []);

  const handleAssetSelect = useCallback((categoryId: string, itemId: string) => {
    setSelectedAssets(current => ({
      ...current,
      [categoryId]: current[categoryId] === itemId ? '' : itemId,
    }));
  }, []);

  const selectedBackground = useMemo(() => {
    const id = selectedAssets.backgrounds;
    if (!id) return null;
    return (CATEGORIES[0].items.find(i => i.id === id)?.source as number) ?? null;
  }, [selectedAssets]);

  const selectedFrame = useMemo(() => {
    const id = selectedAssets.frames;
    if (!id) return null;
    return (CATEGORIES[1].items.find(i => i.id === id)?.source as number) ?? null;
  }, [selectedAssets]);

  const uploadPhoto = useCallback(async (filePath: string) => {
    try {
      const code = await uploadCapturedPhoto(filePath, serverUrl);
      const photoUri = filePath.startsWith('file://') ? filePath : `file://${filePath}`;
      setUploadPreview({ code, photoUri });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Saved locally, but upload failed.';
      Alert.alert('Upload failed', message);
      console.log('Upload failed:', error);
    }
  }, [serverUrl]);

  const closeUploadPreview = useCallback(() => {
    setUploadPreview(null);
  }, []);

  const openDownloadLink = useCallback(async () => {
    if (!uploadPreview) return;

    const downloadUrl = getDownloadUrl(uploadPreview.code, serverUrl);
    try {
      const canOpen = await Linking.canOpenURL(downloadUrl);
      if (!canOpen) {
        Alert.alert('Cannot open link', downloadUrl);
        return;
      }
      await Linking.openURL(downloadUrl);
    } catch (error) {
      console.log('Open download link failed:', error);
      Alert.alert('Cannot open link', downloadUrl);
    }
  }, [serverUrl, uploadPreview]);

  const handleTestConnection = useCallback(async () => {
    if (!serverUrl.trim()) {
      setConnectionStatus({ ok: false, message: 'Please enter a server URL first.' });
      return;
    }

    setIsTestingConnection(true);
    setConnectionStatus(null);
    try {
      const statusCode = await testServerConnection(serverUrl);
      setConnectionStatus({ ok: true, message: `Connected (HTTP ${statusCode})` });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Connection failed.';
      setConnectionStatus({ ok: false, message });
    } finally {
      setIsTestingConnection(false);
    }
  }, [serverUrl]);

  const takePicture = useCallback(async () => {
    console.log('TAKE PICTURE START');
    
    if (isCapturing) return;
    setIsCapturing(true);
    try {
      const photo = await photoOutput.capturePhotoToFile({ flashMode: flash }, {});
      const dir = `${DocumentDirectoryPath}/photos`;
      await mkdir(dir);
      const filename = `photo_${Date.now()}.jpg`;
      const destPath = `${dir}/${filename}`;
      const shouldApplyChroma = chromaKeyEnabled;
      const shouldComposite = shouldApplyChroma || !!selectedFrame;
      let finalPhotoPath = destPath;

      if (shouldComposite) {
        // Composite chroma-key/background and optional frame onto photo using Skia.
        console.log('Photo path:', photo.filePath);
        const photoBase64 = await readFile(photo.filePath, 'base64');
        console.log('Photo base64 length:', photoBase64.length);
        const photoData = Skia.Data.fromBase64(photoBase64);
        const photoImage = Skia.Image.MakeImageFromEncoded(photoData);
        console.log('Photo image:', photoImage ? `${photoImage.width()}x${photoImage.height()}` : 'null');
        if (photoImage) {
          const rawW = photoImage.width();
          const rawH = photoImage.height();
          // Determine if we need to rotate (landscape orientation = pixel data needs 90° rotation)
          const isLandscape = deviceOrientation === 'right' || deviceOrientation === 'left';
          const w = isLandscape ? rawH : rawW;
          const h = isLandscape ? rawW : rawH;
          const surface = Skia.Surface.MakeOffscreen(w, h) ?? Skia.Surface.Make(w, h);
          if (surface) {
            const canvas = surface.getCanvas();
            canvas.clear(Skia.Color('transparent'));

            if (shouldApplyChroma) {
              if (selectedBackground) {
                const bgUri = Image.resolveAssetSource(selectedBackground).uri;
                console.log('Background URI:', bgUri);
                const bgData = await Skia.Data.fromURI(bgUri);
                const bgImg = Skia.Image.MakeImageFromEncoded(bgData);
                console.log('Background loaded:', !!bgImg);

                if (bgImg) {
                  const bgSrc = createCoverSrcRect(bgImg.width(), bgImg.height(), w, h);
                  const dst = { x: 0, y: 0, width: w, height: h };
                  canvas.drawImageRect(bgImg, bgSrc, dst, Skia.Paint());
                } else {
                  canvas.drawColor(Skia.Color('white'));
                }
              } else {
                canvas.drawColor(Skia.Color('white'));
              }

              if (captureChromaKeyEffect) {
                const photoShader = photoImage.makeShaderOptions(
                  TileMode.Clamp,
                  TileMode.Clamp,
                  FilterMode.Linear,
                  MipmapMode.None,
                );
                const keyedShader = captureChromaKeyEffect.makeShaderWithChildren(
                  [chromaThreshold, chromaSmoothing],
                  [photoShader],
                );
                captureChromaPaint.setShader(keyedShader);
                canvas.save();
                if (deviceOrientation === 'right') {
                  canvas.rotate(90, w / 2, h / 2);
                  canvas.translate((w - rawW) / 2, (h - rawH) / 2);
                } else if (deviceOrientation === 'left') {
                  canvas.rotate(-90, w / 2, h / 2);
                  canvas.translate((w - rawW) / 2, (h - rawH) / 2);
                }
                canvas.drawRect(Skia.XYWHRect(0, 0, rawW, rawH), captureChromaPaint);
                canvas.restore();
              } else {
                canvas.save();
                if (deviceOrientation === 'right') {
                  canvas.rotate(90, w / 2, h / 2);
                  canvas.translate((w - rawW) / 2, (h - rawH) / 2);
                } else if (deviceOrientation === 'left') {
                  canvas.rotate(-90, w / 2, h / 2);
                  canvas.translate((w - rawW) / 2, (h - rawH) / 2);
                }
                canvas.drawImage(photoImage, 0, 0);
                canvas.restore();
              }
            } else {
              canvas.save();
              if (deviceOrientation === 'right') {
                canvas.rotate(90, w / 2, h / 2);
                canvas.translate((w - rawW) / 2, (h - rawH) / 2);
              } else if (deviceOrientation === 'left') {
                canvas.rotate(-90, w / 2, h / 2);
                canvas.translate((w - rawW) / 2, (h - rawH) / 2);
              }
              canvas.drawImage(photoImage, 0, 0);
              canvas.restore();
            }

            if (selectedFrame) {
              const frameUri = Image.resolveAssetSource(selectedFrame).uri;
              console.log('Frame URI:', frameUri);
              const frameData = await Skia.Data.fromURI(frameUri);
              const frameImg = Skia.Image.MakeImageFromEncoded(frameData);
              console.log('Frame loaded:', !!frameImg);
              if (frameImg) {
                const src = createCoverSrcRect(frameImg.width(), frameImg.height(), w, h);
                const dst = { x: 0, y: 0, width: w, height: h };
                canvas.drawImageRect(frameImg, src, dst, Skia.Paint());
              }
            }

            const result = surface.makeImageSnapshot();
            const base64 = result.encodeToBase64(ImageFormat.JPEG, 90);
            console.log('Composited image base64 length:', base64.length);
            await writeFile(destPath, base64, 'base64');
            surface.dispose();
          } else {
            console.log('Surface creation failed');
            await moveFile(photo.filePath, destPath);
          }
        } else {
          console.log('Photo image decode failed');
          await moveFile(photo.filePath, destPath);
        }
      } else {
        await moveFile(photo.filePath, destPath);
      }

      await uploadPhoto(finalPhotoPath);
    } catch (e) {
      console.log('Capture failed:', e);
    } finally {
      setIsCapturing(false);
      console.log('TAKE PICTURE END');
    }
  }, [chromaKeyEnabled, chromaSmoothing, chromaThreshold, deviceOrientation, flash, isCapturing, photoOutput, selectedBackground, selectedFrame, uploadPhoto]);

  if (!hasPermission) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: theme.background?.val }}>
        <YStack flex={1} p="$5" items="center" justify="center" gap="$4">
          <H2 color="$color">Photobooth</H2>
          <Paragraph color="$colorMuted" text="center">
            Camera access is needed to capture your photos.
          </Paragraph>
          <Button background="$blue10" color="$white" onPress={requestPermission}>
            Grant camera permission
          </Button>
        </YStack>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background?.val }}>
      <KeyboardAvoidingView
        style={styles.keyboardAwareContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 12 : 0}
      >
        <YStack flex={1} p="$4" gap="$3" bg="$background">
          <YStack flex={1}>
            <CameraViewport
              device={device}
              isActive
              outputs={[photoOutput]}
              backgroundSource={selectedBackground}
              frameSource={selectedFrame}
              isHD={isHD}
              isFrontCamera={cameraPosition === 'front'}
              chromaKeyEnabled={chromaKeyEnabled}
              chromaThreshold={chromaThreshold}
              chromaSmoothing={chromaSmoothing}
            />
          </YStack>

          <XStack items="center" justify="center" position="relative" py="$2">
            <XStack position="absolute" left={0} items="center">
              <Button
                chromeless
                icon={<Images size={18} color={theme.colorMuted?.val} />}
                color="$colorMuted"
                onPress={() => navigation.navigate('Gallery')}
              >
                Gallery
              </Button>
            </XStack>

            <CaptureButton onPress={takePicture} disabled={isCapturing || !device} />

            <XStack position="absolute" right={0} items="center" gap="$2">
              <Button
                circular
                size="$4"
                background="$gray4"
                icon={<RefreshCcw size={16} color={theme.color?.val} />}
                onPress={toggleCameraPosition}
              />
            </XStack>
          </XStack>

          <XStack items="center" justify="center" gap="$2">
            <Button
              size="$3"
              icon={<Palette color={showAssetPicker ? theme.blue10?.val : 'white'} size={16} />}
              onPress={() => { setShowAssetPicker(c => !c); setShowSettings(false); }}
              background={showAssetPicker ? '$blue4' : '$gray4'}
              color={showAssetPicker ? '$blue10' : '$color'}
            >
               Backgrounds & Frames
            </Button>
            <Button
              size="$3"
              icon={<Settings color={showSettings ? theme.blue10?.val : 'white'} size={16} />}
              onPress={() => { setShowSettings(c => !c); setShowAssetPicker(false); }}
              background={showSettings ? '$blue4' : '$gray4'}
              color={showSettings ? '$blue10' : '$color'}
            >
               Settings
            </Button>
          </XStack>

          {showSettings && (
            <YStack bg="$backgroundStrong" rounded="$4" p="$3" gap="$3">
              <YStack gap="$2">
                <Paragraph color="$colorMuted">Server URL</Paragraph>
                <TextInput
                  value={serverUrl}
                  onChangeText={setServerUrl}
                  autoCapitalize="none"
                  autoCorrect={false}
                  keyboardType="url"
                  placeholder="http://192.168.0.175:3000"
                  placeholderTextColor="#9ca3af"
                  style={styles.serverUrlInput}
                />
                <XStack items="center" gap="$2">
                  <Button
                    size="$3"
                    background="$blue10"
                    color="$white"
                    disabled={isTestingConnection}
                    onPress={handleTestConnection}
                  >
                    {isTestingConnection ? 'Testing...' : 'Test Connection'}
                  </Button>
                  {connectionStatus ? (
                    <Paragraph color={connectionStatus.ok ? '$green10' : '$red10'}>
                      {connectionStatus.message}
                    </Paragraph>
                  ) : null}
                </XStack>
              </YStack>

              <ChromaKeyControls
                enabled={chromaKeyEnabled}
                threshold={chromaThreshold}
                smoothing={chromaSmoothing}
                iconColor={theme.color?.val}
                activeColor={theme.green10?.val}
                onToggle={() => {
                  setChromaKeyEnabled(current => {
                    const nextEnabled = !current;
                    if (nextEnabled && !selectedAssets.backgrounds && DEFAULT_BACKGROUND_ID) {
                      setSelectedAssets(existing => ({
                        ...existing,
                        backgrounds: DEFAULT_BACKGROUND_ID,
                      }));
                    }
                    return nextEnabled;
                  });
                }}
                onThresholdChange={handleChromaThresholdChange}
                onSmoothingChange={handleChromaSmoothingChange}
                onReset={resetChromaTuning}
              />

              <XStack gap="$3" justify="center" items="center" flexWrap="wrap">
                <Button
                  size="$4"
                  icon={<Maximize size={16} color={isHD ? theme.blue10?.val : theme.color?.val} />}
                  background={isHD ? '$blue4' : '$gray4'}
                  onPress={toggleResolution}
                >
                  HD
                </Button>
                <Button
                  size="$4"
                  icon={flash === 'on' ? <Flashlight size={16} color={theme.color?.val} /> : <FlashlightOff size={16} color={theme.color?.val} />}
                  background={flash === 'on' ? '$yellow4' : '$gray4'}
                  onPress={toggleFlash}
                >
                  Flash
                </Button>
              </XStack>
            </YStack>
          )}

          {showAssetPicker && (
            <YStack height={140} flexShrink={0}>
              <AssetCarousel
                categories={CATEGORIES}
                onSelect={handleAssetSelect}
                selectedItems={selectedAssets}
              />
            </YStack>
          )}
        </YStack>
      </KeyboardAvoidingView>

      <Modal
        transparent
        animationType="fade"
        visible={uploadPreview !== null}
        onRequestClose={closeUploadPreview}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <H2 color="$color" mb="$2">Upload Complete</H2>
            <Paragraph color="$colorMuted" mb="$3">
              Your photo is uploaded and available with this code:
            </Paragraph>
            <Paragraph color="$blue10" fontWeight="700" mb="$3">
              {uploadPreview?.code}
            </Paragraph>

            {uploadPreview?.photoUri ? (
              <Image source={{ uri: uploadPreview.photoUri }} style={styles.previewImage} resizeMode="cover" />
            ) : null}

            <XStack gap="$2" mt="$3">
              <Button flex={1} background="$gray4" onPress={closeUploadPreview}>
                Close
              </Button>
              <Button flex={1} background="$blue10" color="$white" onPress={openDownloadLink}>
                Open Download Link
              </Button>
            </XStack>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  keyboardAwareContainer: {
    flex: 1,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalCard: {
    width: '100%',
    maxWidth: 380,
    borderRadius: 16,
    padding: 16,
    backgroundColor: '#111827',
  },
  previewImage: {
    width: '100%',
    height: 220,
    borderRadius: 12,
    backgroundColor: '#1f2937',
  },
  serverUrlInput: {
    borderWidth: 1,
    borderColor: '#374151',
    borderRadius: 10,
    color: '#f9fafb',
    backgroundColor: '#111827',
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
});
