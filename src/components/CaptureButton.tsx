import { memo } from 'react';
import { Circle } from 'lucide-react-native';
import { Button, useTheme } from 'tamagui';

type CaptureButtonProps = {
  readonly onPress: () => void;
  readonly disabled?: boolean;
};

function CaptureButtonComponent({ onPress, disabled }: Readonly<CaptureButtonProps>) {
  const theme = useTheme();

  return (
    <Button
      size="$10"
      circular
      background="$blue10"
      pressStyle={capturePressStyle}
      icon={<Circle size={22} color={theme.background.val} fill={theme.background.val} />}
      onPress={onPress}
      disabled={disabled}
      borderWidth={4}
      borderColor={theme.color.val}
      shadowColor="$blue10"
      shadowOpacity={0.35}
      shadowRadius={10}
    />
  );
}

const capturePressStyle = {
  scale: 0.95,
  background: '$blue9',
} as const;

export const CaptureButton = memo(CaptureButtonComponent);
