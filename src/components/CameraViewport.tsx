import { memo, useCallback, useEffect } from 'react';
import { Image, StyleSheet } from 'react-native';
import { CameraDevice, CameraOutput, Frame } from 'react-native-vision-camera';
import { SkiaCamera } from 'react-native-vision-camera-skia';
import {
  Skia,
  TileMode,
  FilterMode,
  MipmapMode,
} from '@shopify/react-native-skia';
import { createSynchronizable } from 'react-native-worklets';
import { Text, YStack } from 'tamagui';

type CameraViewportProps = {
  device: CameraDevice | undefined;
  isActive: boolean;
  outputs: CameraOutput[];
  backgroundSource?: number | null;
  frameSource?: number | null;
  isHD?: boolean;
  isFrontCamera?: boolean;
  chromaKeyEnabled?: boolean;
  chromaThreshold?: number;
  chromaSmoothing?: number;
};

// Directly use the smoothstep for soft edges instead of a hard true/false cut.
// 1.0 means fully opaque (keep), 0.0 means fully transparent (remove).
const chromaKeyEffect = Skia.RuntimeEffect.Make(`
uniform shader src;
uniform float threshold; // e.g., 0.15
uniform float smoothing; // e.g., 0.35
half4 main(float2 xy) {
  half4 color = src.eval(xy);
  float greenDiff = color.g - max(color.r, color.b);
  float alpha = 1.0 - smoothstep(threshold, smoothing, greenDiff);
  return half4(color.rgb * alpha, alpha);
}
`)!;

const chromaPaint = Skia.Paint();

const chromaEnabledSync = createSynchronizable(false);
const chromaThresholdSync = createSynchronizable(0.15);
const chromaSmoothingSync = createSynchronizable(0.35);

function CameraViewportComponent({
  device,
  isActive,
  outputs,
  backgroundSource,
  frameSource,
  chromaKeyEnabled = false,
  chromaThreshold = 0.15,
  chromaSmoothing = 0.35,
}: CameraViewportProps) {
  useEffect(() => {
    chromaEnabledSync.setBlocking(chromaKeyEnabled);
  }, [chromaKeyEnabled]);

  useEffect(() => {
    chromaThresholdSync.setBlocking(chromaThreshold);
  }, [chromaThreshold]);

  useEffect(() => {
    chromaSmoothingSync.setBlocking(chromaSmoothing);
  }, [chromaSmoothing]);

  const onFrame = useCallback((frame: Frame, render: (onDraw: any) => void) => {
    'worklet';
    render(({ canvas, frameTexture }: any) => {
      canvas.clear(Skia.Color('transparent'));
      const isChroma = chromaEnabledSync.getDirty();
      if (!isChroma) {
        canvas.drawImage(frameTexture, 0, 0);
      } else {
        // Draw camera frame with green keyed out
        const imageShader = frameTexture.makeShaderOptions(
          TileMode.Clamp,
          TileMode.Clamp,
          FilterMode.Linear,
          MipmapMode.None,
        );
        const uniforms = [
          chromaThresholdSync.getDirty(),
          chromaSmoothingSync.getDirty(),
        ];
        const shader = chromaKeyEffect.makeShaderWithChildren(uniforms, [
          imageShader,
        ]);
        chromaPaint.setShader(shader);
        canvas.drawRect(
          Skia.XYWHRect(0, 0, frameTexture.width(), frameTexture.height()),
          chromaPaint,
        );
      }
    });
    frame.dispose();
  }, []);

  if (!device) {
    return (
      <YStack
        flex={1}
        items="center"
        justify="center"
        rounded="$4"
        bg="$backgroundStrong"
      >
        <Text color="$colorMuted">No camera device found.</Text>
      </YStack>
    );
  }

  return (
    <YStack flex={1} overflow="hidden" rounded="$4">
      {chromaKeyEnabled && backgroundSource ? (
        <Image
          source={backgroundSource}
          style={styles.rotatedBackground}
          resizeMethod="resize"
          resizeMode="contain"
        />
      ) : null}
      <SkiaCamera
        style={[StyleSheet.absoluteFill, { backgroundColor: 'transparent' }]}
        device={device}
        isActive={isActive}
        outputs={outputs}
        onFrame={onFrame}
        pixelFormat="rgb"
      />
      {frameSource && (
        <Image
          source={frameSource}
          style={{
            width: '100%',
            height: '110%',
            // position: 'absolute',
            top: '-5%',
            // left: '-14%',
          }}
          resizeMode="cover"
        />
      )}
    </YStack>
  );
}

const styles = StyleSheet.create({
  rotatedBackground: {
    position: 'absolute',
    top: '-50%',
    left: '-50%',
    width: '200%',
    height: '200%',
    transform: [{ rotate: '0deg' }],
  },
});

export const CameraViewport = memo(CameraViewportComponent);
