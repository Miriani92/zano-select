import { Image } from 'expo-image';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { LoadError } from '@/features/catalog/presentation/components/load-error';
import type { Order } from '@/features/orders/domain/entities/order';
import { StatusBadge } from '@/features/orders/presentation/components/status-badge';
import { TransferDetails } from '@/features/orders/presentation/components/transfer-details';
import { useOrder } from '@/features/orders/presentation/hooks/use-orders';
import { SUPPORT } from '@/shared/config/store';
import { useTranslation } from '@/shared/i18n';
import { useLocalized } from '@/shared/i18n/use-localized';
import { radius, spacing, useColors } from '@/shared/theme';
import { Card, ScreenHeader, ThemedText } from '@/shared/ui';
import { formatDate } from '@/shared/utils/date';
import { formatPrice } from '@/shared/utils/money';

const PHOTO = { width: 64, height: 80 };

export interface OrderDetailScreenProps {
  orderId: string;
  onBack: () => void;
}

export function OrderDetailScreen({ orderId, onBack }: OrderDetailScreenProps) {
  const colors = useColors();
  const { t } = useTranslation();
  const order = useOrder(orderId);

  return (
    <SafeAreaView
      edges={['top', 'bottom']}
      style={{ flex: 1, backgroundColor: colors.background }}
    >
      <ScreenHeader
        title={
          order.data
            ? t('orders.number', { number: order.data.number })
            : t('orders.title')
        }
        onBack={onBack}
      />
      {order.status === 'loading' && (
        <ActivityIndicator
          color={colors.textSecondary}
          style={{ marginTop: spacing.xxl }}
        />
      )}
      {order.status === 'error' && <LoadError onRetry={order.retry} />}
      {order.status === 'ready' && !order.data && (
        <ThemedText
          variant="subhead"
          style={{ textAlign: 'center', marginTop: spacing.xl }}
        >
          {t('orders.notFound')}
        </ThemedText>
      )}
      {order.data && (
        <ScrollView
          contentContainerStyle={{ padding: spacing.lg, gap: spacing.ms }}
          refreshControl={
            <RefreshControl
              refreshing={order.isRefreshing}
              onRefresh={() => void order.refresh()}
              tintColor={colors.textSecondary}
            />
          }
        >
          <OrderContent order={order.data} />
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

function OrderContent({ order }: { order: Order }) {
  const colors = useColors();
  const { t } = useTranslation();
  const localized = useLocalized();
  const awaitsTransfer =
    order.payment === 'bank_transfer' && order.status === 'new';

  return (
    <>
      <Card style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <ThemedText variant="footnote">
          {formatDate(order.createdAt)}
        </ThemedText>
        <StatusBadge status={order.status} />
      </Card>

      <Card style={{ gap: spacing.ms }}>
        {order.items.map((item) => (
          <View key={item.id} style={{ flexDirection: 'row', gap: spacing.ms }}>
            <Image
              source={item.imageUrl}
              contentFit="cover"
              style={{
                ...PHOTO,
                borderRadius: radius.sm,
                backgroundColor: colors.background,
              }}
            />
            <View style={{ flex: 1 }}>
              <ThemedText variant="overline">
                {item.brand.toUpperCase()}
              </ThemedText>
              <ThemedText variant="subhead" color="text">
                {localized(item.name)}
              </ThemedText>
              <ThemedText variant="footnote">
                {item.size ? `${t('cart.size', { size: item.size })} · ` : ''}
                {t('orders.quantity', { quantity: item.quantity })}
              </ThemedText>
              <ThemedText variant="price">
                {formatPrice(item.unitPrice * item.quantity)}
              </ThemedText>
            </View>
          </View>
        ))}
      </Card>

      <Card>
        <ThemedText variant="price">
          {t(`orders.method.${order.method}`)}
        </ThemedText>
        <ThemedText variant="subhead">
          {order.method === 'courier'
            ? `${order.city}, ${order.street}`
            : t('store.pickupAddress')}
        </ThemedText>
        <ThemedText variant="subhead">
          {order.name} · {order.phone}
        </ThemedText>
        {order.note && <ThemedText variant="subhead">{order.note}</ThemedText>}
      </Card>

      <Card>
        <ThemedText variant="price">
          {t(`orders.payment.${order.payment}`)}
        </ThemedText>
      </Card>
      {awaitsTransfer && (
        <TransferDetails orderNumber={order.number} amount={order.total} />
      )}

      <Card>
        <Line label={t('orders.goods')} value={formatPrice(order.goodsTotal)} />
        <Line
          label={t('cart.summary.delivery')}
          value={
            order.deliveryFee
              ? formatPrice(order.deliveryFee)
              : t('orders.free')
          }
        />
        <Line
          label={t('cart.summary.total')}
          value={formatPrice(order.total)}
        />
      </Card>

      <ThemedText variant="footnote">
        {t('orders.help', {
          phone: SUPPORT.phone,
          hours: t('store.hours'),
        })}
      </ThemedText>
    </>
  );
}

function Line({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
      <ThemedText variant="subhead">{label}</ThemedText>
      <ThemedText variant="price">{value}</ThemedText>
    </View>
  );
}
