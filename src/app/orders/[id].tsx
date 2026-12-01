import { router, useLocalSearchParams } from 'expo-router';

import { OrderDetailScreen } from '@/features/orders/presentation/screens/order-detail-screen';

export default function OrderDetailRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <OrderDetailScreen orderId={id} onBack={() => router.back()} />;
}
