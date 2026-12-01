import { router } from 'expo-router';

import { OrdersScreen } from '@/features/orders/presentation/screens/orders-screen';

export default function OrdersRoute() {
  return (
    <OrdersScreen
      onBack={() => router.back()}
      onOrder={(id) =>
        router.push({ pathname: '/orders/[id]', params: { id } })
      }
    />
  );
}
