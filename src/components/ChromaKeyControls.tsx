import { Pipette, RotateCcw } from 'lucide-react-native';
import { Button, Paragraph, Slider, XStack, YStack } from 'tamagui';

type ChromaKeyControlsProps = {
  enabled: boolean;
  threshold: number;
  smoothing: number;
  onToggle: () => void;
  onThresholdChange: (value: number) => void;
  onSmoothingChange: (value: number) => void;
  onReset: () => void;
  iconColor?: string;
  activeColor?: string;
};

const MIN_VALUE = 0;
const MAX_VALUE = 1;
const STEP = 0.01;

export function ChromaKeyControls({
  enabled,
  threshold,
  smoothing,
  onToggle,
  onThresholdChange,
  onSmoothingChange,
  onReset,
  iconColor,
  activeColor,
}: Readonly<ChromaKeyControlsProps>) {
  return (
    <YStack bg="$backgroundStrong" rounded="$4" p="$3" gap="$3">
      <XStack gap="$2" items="center" justify="center" flexWrap="wrap">
        <Button
          size="$4"
          icon={<Pipette size={16} color={enabled ? activeColor : iconColor} />}
          background={enabled ? '$green4' : '$gray4'}
          onPress={onToggle}
        >
          Chroma Key
        </Button>
        <Button
          size="$4"
          icon={<RotateCcw size={14} color={iconColor} />}
          background="$gray4"
          onPress={onReset}
        >
          Reset
        </Button>
      </XStack>

      {enabled ? (
        <YStack gap="$3">
          <YStack gap="$1.5">
            <XStack justify="between" items="center">
              <Paragraph size="$2" color="$colorMuted">
                Threshold
              </Paragraph>
              <Paragraph size="$2" color="$color">
                {threshold.toFixed(2)}
              </Paragraph>
            </XStack>
            <Slider
              value={[threshold]}
              min={MIN_VALUE}
              max={MAX_VALUE}
              step={STEP}
              onValueChange={value => onThresholdChange(value[0] ?? threshold)}
            >
              <Slider.Track>
                <Slider.TrackActive />
              </Slider.Track>
              <Slider.Thumb circular index={0} />
            </Slider>
          </YStack>

          <YStack gap="$1.5">
            <XStack justify="between" items="center">
              <Paragraph size="$2" color="$colorMuted">
                Smoothing
              </Paragraph>
              <Paragraph size="$2" color="$color">
                {smoothing.toFixed(2)}
              </Paragraph>
            </XStack>
            <Slider
              value={[smoothing]}
              min={MIN_VALUE}
              max={MAX_VALUE}
              step={STEP}
              onValueChange={value => onSmoothingChange(value[0] ?? smoothing)}
            >
              <Slider.Track>
                <Slider.TrackActive />
              </Slider.Track>
              <Slider.Thumb circular index={0} />
            </Slider>
          </YStack>
        </YStack>
      ) : null}
    </YStack>
  );
}