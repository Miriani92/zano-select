import { ActivityIndicator, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { LoadError } from '@/features/catalog/presentation/components/load-error';
import { Detail } from '@/features/orders/presentation/components/detail';
import { TransferDetails } from '@/features/orders/presentation/components/transfer-details';
import { useOrder } from '@/features/orders/presentation/hooks/use-orders';
import { SUPPORT } from '@/shared/config/store';
import { useTranslation } from '@/shared/i18n';
import { spacing, useColors } from '@/shared/theme';
import { AccentRule, Button, Card, ThemedText } from '@/shared/ui';
import { formatPrice } from '@/shared/utils/money';

export interface OrderPlacedScreenProps {
  orderId: string;
  onViewOrder: () => void;
  onHome: () => void;
}

// Confirmation after checkout: what happens next and how to pay.
export function OrderPlacedScreen({
  orderId,
  onViewOrder,
  onHome,
}: OrderPlacedScreenProps) {
  const colors = useColors();
  const { t } = useTranslation();
  const { data: order, status, retry } = useOrder(orderId);

  return (
    <SafeAreaView
      edges={['top', 'bottom']}
      style={{ flex: 1, backgroundColor: colors.background }}
    >
      <ScrollView
        contentContainerStyle={{
          padding: spacing.lg,
          paddingTop: spacing.xl,
          gap: spacing.md,
        }}
      >
        <ThemedText variant="title" accessibilityRole="header">
          {t('orders.placed.title')}
        </ThemedText>
        <AccentRule />
        {/* The order exists even if its details fail to load here. */}
        <ThemedText variant="bodyLong" color="textSecondary">
          {t('orders.placed.call')}
        </ThemedText>
        {status === 'loading' && (
          <ActivityIndicator color={colors.textSecondary} />
        )}
        {status === 'error' && <LoadError onRetry={retry} />}
        {order && (
          <>
            <ThemedText variant="sectionTitle">
              {t('orders.number', { number: order.number })}
            </ThemedText>
            {order.method === 'courier' ? (
              <>
                <TransferDetails
                  orderNumber={order.number}
                  amount={order.total}
                />
                <ThemedText variant="bodyLong">
                  {t('orders.placed.transferNote')}
                </ThemedText>
              </>
            ) : (
              <Card>
                <Detail
                  label={t('orders.placed.address')}
                  value={t('store.pickupAddress')}
                />
                <ThemedText variant="footnote">{t('store.hours')}</ThemedText>
                <Detail
                  label={t(`orders.payment.${order.payment}`)}
                  value={formatPrice(order.total)}
                />
              </Card>
            )}
          </>
        )}
        <ThemedText variant="footnote" selectable>
          {t('orders.placed.questions')} {SUPPORT.phone} · {SUPPORT.email} ·{' '}
          {t('store.hours')}
        </ThemedText>
      </ScrollView>
      <View style={{ paddingHorizontal: spacing.lg, gap: spacing.sm }}>
        <Button
          size="lg"
          title={t('orders.placed.viewOrder')}
          onPress={onViewOrder}
        />
        <Button
          size="lg"
          variant="outline"
          title={t('orders.placed.home')}
          onPress={onHome}
        />
      </View>
    </SafeAreaView>
  );
}
