import { View } from 'react-native';

import type { OrderStatus } from '@/features/orders/domain/entities/order';
import { useTranslation } from '@/shared/i18n';
import { borderWidth, radius, spacing, useColors } from '@/shared/theme';
import { ThemedText } from '@/shared/ui';

// Filled while the order is in progress, outlined once it is finished.
export function StatusBadge({ status }: { status: OrderStatus }) {
  const colors = useColors();
  const { t } = useTranslation();
  const done = status === 'delivered' || status === 'cancelled';

  return (
    <View
      style={{
        paddingHorizontal: spacing.sm,
        paddingVertical: spacing.xxs,
        borderRadius: radius.full,
        borderWidth: borderWidth.thin,
        borderColor: done ? colors.border : colors.primary,
        backgroundColor: done ? 'transparent' : colors.primary,
      }}
    >
      <ThemedText
        variant="caption"
        color={done ? 'textSecondary' : 'onPrimary'}
      >
        {t(`orders.status.${status}`)}
      </ThemedText>
    </View>
  );
}
