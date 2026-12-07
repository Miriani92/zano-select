import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { memo } from 'react';
import { Pressable, View, type StyleProp, type ViewStyle } from 'react-native';

import {
  isOnSale,
  type Product,
} from '@/features/catalog/domain/entities/product';
import { useTranslation } from '@/shared/i18n';
import { useLocalized } from '@/shared/i18n/use-localized';
import { borderWidth, radius, spacing, useColors } from '@/shared/theme';
import { ThemedText } from '@/shared/ui';
import { formatPrice } from '@/shared/utils/money';

const THUMBNAIL_SIZE = 72;
const ICON_SIZE = 24;

export interface ProductSearchRowProps {
  product: Product;
  /** How many other results share this brand. */
  moreFromBrand: number;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
}

// One search result: thumbnail, brand, name and price.
export const ProductSearchRow = memo(function ProductSearchRow({
  product,
  moreFromBrand,
  onPress,
  style,
}: ProductSearchRowProps) {
  const colors = useColors();
  const { t } = useTranslation();
  const localized = useLocalized();
  const photo = product.imageUrls[0];

  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={`${product.brand}, ${localized(product.name)}, ${formatPrice(product.price)}`}
      onPress={onPress}
      style={({ pressed }) => [
        {
          flexDirection: 'row',
          alignItems: 'center',
          gap: spacing.ms,
          opacity: pressed ? 0.8 : 1,
        },
        style,
      ]}
    >
      <View
        style={{
          width: THUMBNAIL_SIZE,
          height: THUMBNAIL_SIZE,
          borderRadius: radius.md,
          overflow: 'hidden',
          borderWidth: borderWidth.thin,
          borderColor: colors.border,
          backgroundColor: colors.surface,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {photo ? (
          <Image
            source={{ uri: photo }}
            contentFit="cover"
            cachePolicy="none"
            transition={200}
            recyclingKey={product.id}
            style={{ width: '100%', height: '100%' }}
          />
        ) : (
          <Ionicons
            name="shirt-outline"
            size={ICON_SIZE}
            color={colors.border}
          />
        )}
      </View>
      <View style={{ flex: 1, gap: spacing.xxs }}>
        <ThemedText variant="overline" numberOfLines={1}>
          {product.brand.toUpperCase()}
        </ThemedText>
        <ThemedText variant="subhead" color="text" numberOfLines={1}>
          {localized(product.name)}
        </ThemedText>
        <View style={{ flexDirection: 'row', gap: spacing.sm }}>
          <ThemedText variant="price">{formatPrice(product.price)}</ThemedText>
          {isOnSale(product) && (
            <ThemedText variant="price" color="sale">
              −{product.discountPct}%
            </ThemedText>
          )}
        </View>
        {moreFromBrand > 0 && (
          <ThemedText variant="caption">
            {t('catalog.search.moreFromBrand', { count: moreFromBrand })}
          </ThemedText>
        )}
      </View>
    </Pressable>
  );
});
