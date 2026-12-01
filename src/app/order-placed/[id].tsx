import { router, useLocalSearchParams } from 'expo-router';

import { OrderPlacedScreen } from '@/features/orders/presentation/screens/order-placed-screen';

export default function OrderPlacedRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return (
    <OrderPlacedScreen
      orderId={id}
      onViewOrder={() =>
        router.replace({ pathname: '/orders/[id]', params: { id } })
      }
      onHome={() => router.dismissTo('/')}
    />
  );
}
