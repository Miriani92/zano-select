import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  cartSummary,
  type CartSummary,
} from '@/features/cart/domain/entities/cart-summary';
import { useCart } from '@/features/cart/presentation/components/cart-provider';
import { LoadError } from '@/features/catalog/presentation/components/load-error';
import {
  deliveryFee,
  paymentFor,
  type CheckoutDraft,
  type CheckoutField,
  type SavedDetails,
} from '@/features/checkout/domain/entities/checkout';
import { Choice } from '@/features/checkout/presentation/components/choice';
import {
  usePlaceOrder,
  useSavedDetails,
} from '@/features/checkout/presentation/hooks/use-checkout';
import type { FulfilmentMethod } from '@/features/orders/domain/entities/order';
import { FREE_DELIVERY_FROM } from '@/shared/config/store';
import { useTranslation } from '@/shared/i18n';
import { borderWidth, spacing, useColors } from '@/shared/theme';
import {
  Button,
  Card,
  Checkbox,
  Input,
  ScreenHeader,
  ThemedText,
} from '@/shared/ui';
import { formatPrice } from '@/shared/utils/money';

const METHODS: readonly FulfilmentMethod[] = ['courier', 'pickup'];
const STORE_PAYMENTS = ['cash_in_store', 'card_in_store'] as const;

export interface CheckoutScreenProps {
  onBack: () => void;
  onPlaced: (orderId: string) => void;
}

// Delivery method, contact details, payment and summary of the cart.
export function CheckoutScreen({ onBack, onPlaced }: CheckoutScreenProps) {
  const colors = useColors();
  const { t } = useTranslation();
  const cart = useCart();
  const saved = useSavedDetails();

  return (
    <SafeAreaView
      edges={['top', 'bottom']}
      style={{ flex: 1, backgroundColor: colors.background }}
    >
      <ScreenHeader title={t('checkout.title')} onBack={onBack} />
      {cart.status === 'error' ? (
        <LoadError onRetry={cart.retry} />
      ) : cart.status === 'loading' || !saved ? (
        <ActivityIndicator
          color={colors.textSecondary}
          style={{ marginTop: spacing.xxl }}
        />
      ) : (
        <CheckoutForm
          saved={saved}
          summary={cartSummary(cart.lines)}
          onCartOutdated={cart.reload}
          onPlaced={onPlaced}
        />
      )}
    </SafeAreaView>
  );
}

interface CheckoutFormProps {
  saved: SavedDetails;
  summary: CartSummary;
  onCartOutdated: () => void;
  onPlaced: (orderId: string) => void;
}

function CheckoutForm({
  saved,
  summary,
  onCartOutdated,
  onPlaced,
}: CheckoutFormProps) {
  const colors = useColors();
  const { t } = useTranslation();
  const order = usePlaceOrder();
  const [draft, setDraft] = useState<CheckoutDraft>({
    ...saved,
    method: 'courier',
    payment: 'bank_transfer',
    note: '',
  });
  const [remember, setRemember] = useState(true);

  const fee = deliveryFee(draft.method, summary.total);
  // Rounded so float noise can't differ from the total the server works out.
  const total = Math.round((summary.total + fee) * 100) / 100;

  function field(name: CheckoutField) {
    return {
      value: draft[name],
      onChangeText: (value: string) => {
        setDraft((current) => ({ ...current, [name]: value }));
        order.clearInvalid(name);
      },
      error: order.invalid.includes(name)
        ? t(name === 'phone' ? 'checkout.invalidPhone' : 'checkout.required')
        : undefined,
    };
  }

  async function submit() {
    const orderId = await order.place(draft, total, remember);
    // Reloading shows what was ordered, or why the order was refused.
    onCartOutdated();
    if (orderId) onPlaced(orderId);
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ padding: spacing.lg, gap: spacing.md }}
      >
        <Heading title={t('checkout.method')} />
        <View accessibilityRole="radiogroup" style={{ gap: spacing.sm }}>
          {METHODS.map((method) => (
            <Choice
              key={method}
              label={t(`orders.method.${method}`)}
              selected={draft.method === method}
              onSelect={() =>
                setDraft((current) => ({
                  ...current,
                  method,
                  payment: paymentFor(method, current.payment),
                }))
              }
            />
          ))}
        </View>

        <Heading title={t('checkout.contact')} />
        <Input
          label={t('checkout.name')}
          textContentType="name"
          maxLength={100}
          {...field('name')}
        />
        <Input
          type="phone"
          label={t('profile.editForm.phone')}
          placeholder={t('profile.editForm.phonePlaceholder')}
          maxLength={20}
          {...field('phone')}
        />
        {draft.method === 'courier' ? (
          <>
            <Input
              label={t('checkout.city')}
              textContentType="addressCity"
              maxLength={80}
              {...field('city')}
            />
            <Input
              label={t('checkout.street')}
              textContentType="streetAddressLine1"
              maxLength={200}
              {...field('street')}
            />
            <ThemedText variant="footnote">
              {t('checkout.courierTime')}
            </ThemedText>
          </>
        ) : (
          <Card>
            <ThemedText variant="price">{t('store.pickupAddress')}</ThemedText>
            <ThemedText variant="footnote">{t('store.hours')}</ThemedText>
          </Card>
        )}
        <Input
          label={t('checkout.note')}
          multiline
          maxLength={500}
          value={draft.note}
          onChangeText={(note) => setDraft((current) => ({ ...current, note }))}
        />
        <Checkbox checked={remember} onChange={setRemember}>
          <ThemedText variant="subhead" color="text">
            {t('checkout.remember')}
          </ThemedText>
        </Checkbox>

        <Heading title={t('checkout.payment')} />
        {draft.method === 'courier' ? (
          <Card>
            <ThemedText variant="price">
              {t('orders.payment.bank_transfer')}
            </ThemedText>
            <ThemedText variant="footnote">
              {t('checkout.transferHint')}
            </ThemedText>
          </Card>
        ) : (
          <View accessibilityRole="radiogroup" style={{ gap: spacing.sm }}>
            {STORE_PAYMENTS.map((payment) => (
              <Choice
                key={payment}
                label={t(`orders.payment.${payment}`)}
                selected={draft.payment === payment}
                onSelect={() =>
                  setDraft((current) => ({ ...current, payment }))
                }
              />
            ))}
          </View>
        )}

        <Card>
          <Line label={t('orders.goods')} value={formatPrice(summary.total)} />
          <Line
            label={t('cart.summary.delivery')}
            value={fee ? formatPrice(fee) : t('orders.free')}
          />
          {fee > 0 && (
            <ThemedText variant="caption">
              {t('checkout.freeHint', {
                amount: formatPrice(
                  Math.round((FREE_DELIVERY_FROM - summary.total) * 100) / 100,
                ),
              })}
            </ThemedText>
          )}
          <Line label={t('cart.summary.total')} value={formatPrice(total)} />
        </Card>
      </ScrollView>

      <View
        style={{
          gap: spacing.sm,
          paddingHorizontal: spacing.lg,
          paddingVertical: spacing.ms,
          backgroundColor: colors.surface,
          borderTopWidth: borderWidth.thin,
          borderTopColor: colors.border,
        }}
      >
        {order.invalid.length > 0 && (
          <ThemedText variant="error" accessibilityRole="alert">
            {t('checkout.fixFields')}
          </ThemedText>
        )}
        {order.error && (
          <ThemedText variant="error" accessibilityRole="alert">
            {t(`checkout.errors.${order.error}`)}
          </ThemedText>
        )}
        <Button
          size="lg"
          title={t('checkout.place', { total: formatPrice(total) })}
          onPress={() => void submit()}
          loading={order.isPlacing}
          disabled={summary.availableCount === 0}
        />
      </View>
    </KeyboardAvoidingView>
  );
}

function Heading({ title }: { title: string }) {
  return (
    <ThemedText variant="sectionTitle" accessibilityRole="header">
      {title}
    </ThemedText>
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
