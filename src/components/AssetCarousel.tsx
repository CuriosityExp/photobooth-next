import { memo, useMemo, useState } from 'react';
import { ActivityIndicator, Image, ImageSourcePropType, StyleSheet } from 'react-native';
import { Image as LucideImage, Frame } from 'lucide-react-native';
import { ScrollView, Text, useTheme, XStack, YStack } from 'tamagui';

export type AssetItem = {
  id: string;
  label: string;
  source: ImageSourcePropType;
  thumbnailSource?: ImageSourcePropType;
};

export type AssetCategory = {
  id: string;
  label: string;
  icon: 'background' | 'frame';
  items: AssetItem[];
};

type AssetCarouselProps = Readonly<{
  categories: AssetCategory[];
  onSelect: (categoryId: string, itemId: string) => void;
  selectedItems: Record<string, string>;
}>;

function AssetCarouselComponent({ categories, onSelect, selectedItems }: AssetCarouselProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const theme = useTheme();
  const expandedCategory = useMemo(
    () => categories.find(category => category.id === expandedId),
    [categories, expandedId],
  );

  const toggleCategory = (id: string) => {
    setExpandedId(current => (current === id ? null : id));
  };

  return (
    <YStack gap="$2">
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <XStack gap="$2" px="$1">
          {categories.map(category => {
            const IconComponent = category.icon === 'background' ? LucideImage : Frame;
            const isExpanded = expandedId === category.id;
            const hasSelection = !!selectedItems[category.id];

            return (
              <YStack
                key={category.id}
                px="$3"
                py="$2"
                rounded="$3"
                bg={isExpanded ? '$blue4' : '$backgroundStrong'}
                borderWidth={hasSelection ? 2 : 1}
                borderColor={hasSelection ? '$blue8' : '$borderColor'}
                pressStyle={{ scale: 0.96, opacity: 0.8 }}
                onPress={() => toggleCategory(category.id)}
                minW={90}
                items="center"
              >
                <IconComponent size={20} color={isExpanded ? theme.blue10?.val : theme.color?.val} />
                <Text fontSize="$1" color={isExpanded ? '$blue10' : '$color'} mt="$1">
                  {category.label}
                </Text>
              </YStack>
            );
          })}
        </XStack>
      </ScrollView>

      {expandedCategory ? (
        <ItemList
          category={expandedCategory}
          selectedItemId={selectedItems[expandedCategory.id]}
          onSelect={onSelect}
        />
      ) : null}
    </YStack>
  );
}

type ItemListProps = Readonly<{
  category: AssetCategory;
  selectedItemId?: string;
  onSelect: (categoryId: string, itemId: string) => void;
}>;

function ItemList({ category, selectedItemId, onSelect }: ItemListProps) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
      <XStack gap="$2" px="$1" py="$1">
        {category.items.map(item => {
          const isSelected = selectedItemId === item.id;

          return (
            <YStack
              key={item.id}
              width={72}
              height={72}
              rounded="$3"
              overflow="hidden"
              borderWidth={2}
              borderColor={isSelected ? '$blue8' : 'transparent'}
              pressStyle={{ scale: 0.94 }}
              onPress={() => onSelect(category.id, item.id)}
            >
              <AssetThumbnail source={item.thumbnailSource ?? item.source} />
            </YStack>
          );
        })}
      </XStack>
    </ScrollView>
  );
}

type AssetThumbnailProps = {
  source: ImageSourcePropType;
};

const thumbnailStyle = StyleSheet.create({
  fill: {
    width: '100%',
    height: '100%',
  },
  placeholder: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

const AssetThumbnail = memo(function AssetThumbnail({ source }: AssetThumbnailProps) {
  const theme = useTheme();
  const [isLoading, setIsLoading] = useState(true);

  return (
    <YStack flex={1} bg="$backgroundStrong">
      <Image
        source={source}
        style={thumbnailStyle.fill}
        resizeMode="cover"
        resizeMethod="resize"
        fadeDuration={0}
        onLoadEnd={() => setIsLoading(false)}
        onError={() => setIsLoading(false)}
      />
      {isLoading ? (
        <YStack style={thumbnailStyle.placeholder} bg="$backgroundStrong">
          <ActivityIndicator color={theme.colorMuted?.val} size="small" />
        </YStack>
      ) : null}
    </YStack>
  );
});

export const AssetCarousel = memo(AssetCarouselComponent);
