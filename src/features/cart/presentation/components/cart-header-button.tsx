import { Ionicons } from '@expo/vector-icons';
import { Link } from 'expo-router';
import { useEffect, useState } from 'react';
import { Animated, Pressable } from 'react-native';

import { useCart } from '@/features/cart/presentation/components/cart-provider';
import { useTranslation } from '@/shared/i18n';
import { fonts, radius, spacing, touchTarget, useColors } from '@/shared/theme';
import { ThemedText } from '@/shared/ui';

const BADGE_SIZE = 18;

// Bag icon for a screen header; the badge bumps when the count changes.
export function CartHeaderButton() {
  const colors = useColors();
  const { t } = useTranslation();
  const { itemCount } = useCart();
  const [scale] = useState(() => new Animated.Value(1));

  useEffect(() => {
    Animated.sequence([
      Animated.timing(scale, {
        toValue: 1.3,
        duration: 150,
        useNativeDriver: false,
      }),
      Animated.spring(scale, { toValue: 1, useNativeDriver: false }),
    ]).start();
  }, [itemCount, scale]);

  return (
    <Link href="/cart" asChild>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${t('tabs.cart')}: ${itemCount}`}
        style={{
          width: touchTarget,
          height: touchTarget,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Ionicons name="bag-handle-outline" size={24} color={colors.text} />
        {itemCount > 0 && (
          <Animated.View
            style={{
              position: 'absolute',
              top: spacing.xxs,
              right: spacing.xxs,
              minWidth: BADGE_SIZE,
              height: BADGE_SIZE,
              paddingHorizontal: spacing.xs,
              borderRadius: radius.full,
              backgroundColor: colors.sale,
              alignItems: 'center',
              justifyContent: 'center',
              transform: [{ scale }],
            }}
          >
            <ThemedText
              variant="overline"
              style={{ fontFamily: fonts.bold, color: colors.onSale }}
            >
              {itemCount}
            </ThemedText>
          </Animated.View>
        )}
      </Pressable>
    </Link>
  );
}
