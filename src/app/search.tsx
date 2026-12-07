import { router } from 'expo-router';

import { ProductSearchScreen } from '@/features/catalog/presentation/screens/product-search-screen';

export default function SearchRoute() {
  return (
    <ProductSearchScreen
      onBack={() => router.back()}
      onProduct={(id) =>
        router.push({ pathname: '/product/[id]', params: { id } })
      }
    />
  );
}
