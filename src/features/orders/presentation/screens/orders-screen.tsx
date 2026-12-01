import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { LoadError } from '@/features/catalog/presentation/components/load-error';
import { orderItemCount } from '@/features/orders/domain/entities/order';
import { StatusBadge } from '@/features/orders/presentation/components/status-badge';
import { useOrders } from '@/features/orders/presentation/hooks/use-orders';
import { useTranslation } from '@/shared/i18n';
import { spacing, useColors } from '@/shared/theme';
import { Card, ScreenHeader, ThemedText } from '@/shared/ui';
import { formatDate } from '@/shared/utils/date';
import { formatPrice } from '@/shared/utils/money';

export interface OrdersScreenProps {
  onBack: () => void;
  onOrder: (id: string) => void;
}

const row = {
  flexDirection: 'row',
  justifyContent: 'space-between',
  alignItems: 'center',
} as const;

export function OrdersScreen({ onBack, onOrder }: OrdersScreenProps) {
  const colors = useColors();
  const { t } = useTranslation();
  const orders = useOrders();

  return (
    <SafeAreaView
      edges={['top', 'bottom']}
      style={{ flex: 1, backgroundColor: colors.background }}
    >
      <ScreenHeader title={t('orders.title')} onBack={onBack} />
      {orders.status === 'loading' && (
        <ActivityIndicator
          color={colors.textSecondary}
          style={{ marginTop: spacing.xxl }}
        />
      )}
      {orders.status === 'error' && <LoadError onRetry={orders.retry} />}
      {orders.data && (
        <FlatList
          data={orders.data}
          keyExtractor={(order) => order.id}
          contentContainerStyle={{ padding: spacing.lg, gap: spacing.ms }}
          refreshControl={
            <RefreshControl
              refreshing={orders.isRefreshing}
              onRefresh={() => void orders.refresh()}
              tintColor={colors.textSecondary}
            />
          }
          ListEmptyComponent={
            <ThemedText variant="subhead" style={{ textAlign: 'center' }}>
              {t('orders.empty')}
            </ThemedText>
          }
          renderItem={({ item: order }) => (
            <Pressable
              accessibilityRole="button"
              onPress={() => onOrder(order.id)}
            >
              <Card>
                <View style={row}>
                  <ThemedText variant="price">
                    {t('orders.number', { number: order.number })}
                  </ThemedText>
                  <StatusBadge status={order.status} />
                </View>
                <View style={row}>
                  <ThemedText variant="footnote">
                    {formatDate(order.createdAt)} ·{' '}
                    {t('cart.itemCount', { count: orderItemCount(order) })}
                  </ThemedText>
                  <ThemedText variant="price">
                    {formatPrice(order.total)}
                  </ThemedText>
                </View>
              </Card>
            </Pressable>
          )}
        />
      )}
    </SafeAreaView>
  );
}
