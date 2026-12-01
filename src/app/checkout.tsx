import { router } from 'expo-router';

import { CheckoutScreen } from '@/features/checkout/presentation/screens/checkout-screen';

// /checkout — full screen over the tabs, signed-in users only.
export default function CheckoutRoute() {
  return (
    <CheckoutScreen
      onBack={() => router.back()}
      onPlaced={(id) =>
        // Replaced, so going back never returns to a finished checkout.
        router.replace({ pathname: '/order-placed/[id]', params: { id } })
      }
    />
  );
}
