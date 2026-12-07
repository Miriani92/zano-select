import { Ionicons } from '@expo/vector-icons';
import { useRef, useState } from 'react';
import {
  FlatList,
  RefreshControl,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { NO_FILTERS } from '@/features/catalog/domain/entities/catalog-query';
import type { Product } from '@/features/catalog/domain/entities/product';
import { CategoryPills } from '@/features/catalog/presentation/components/category-pills';
import { LoadError } from '@/features/catalog/presentation/components/load-error';
import { ProductSearchRow } from '@/features/catalog/presentation/components/product-search-row';
import { GridSkeleton } from '@/features/catalog/presentation/components/skeleton';
import { useCatalogFilterOptions } from '@/features/catalog/presentation/hooks/use-catalog-filter-options';
import { useCatalogProducts } from '@/features/catalog/presentation/hooks/use-catalog-products';
import { useGenderPreference } from '@/features/catalog/presentation/hooks/use-gender-preference';
import { useTranslation } from '@/shared/i18n';
import { useLocalized } from '@/shared/i18n/use-localized';
import {
  borderWidth,
  radius,
  spacing,
  touchTarget,
  useColors,
} from '@/shared/theme';
import { IconButton, Input, ThemedText } from '@/shared/ui';

/** The scroll-to-top button appears after scrolling this far. */
const SCROLL_TOP_THRESHOLD = 400;
const SKELETON_IMAGE_HEIGHT = 160;

export interface ProductSearchScreenProps {
  onBack: () => void;
  onProduct: (id: string) => void;
}

// Search by brand or name, narrowed by category, over the current gender.
export function ProductSearchScreen({
  onBack,
  onProduct,
}: ProductSearchScreenProps) {
  const colors = useColors();
  const { t } = useTranslation();
  const localized = useLocalized();
  const { gender } = useGenderPreference();
  const options = useCatalogFilterOptions(gender);
  const products = useCatalogProducts(gender, 'newest', NO_FILTERS);
  const listRef = useRef<FlatList<Product>>(null);

  const [query, setQuery] = useState('');
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [scrollY, setScrollY] = useState(0);

  const needle = query.trim().toLowerCase();
  const results = (products.data ?? [])
    .filter((product) => !categoryId || product.categoryId === categoryId)
    .filter((product) =>
      `${product.brand} ${localized(product.name)}`
        .toLowerCase()
        .includes(needle),
    )
    .sort((a, b) => b.discountPct - a.discountPct);

  function handleScroll(event: NativeSyntheticEvent<NativeScrollEvent>) {
    setScrollY(event.nativeEvent.contentOffset.y);
  }

  function clearSearch() {
    setQuery('');
    setCategoryId(null);
  }

  return (
    <SafeAreaView
      edges={['top']}
      style={{ flex: 1, backgroundColor: colors.background }}
    >
      <View
        style={{
          paddingTop: spacing.sm,
          paddingBottom: spacing.ms,
          gap: spacing.ms,
          borderBottomWidth: borderWidth.thin,
          borderBottomColor: colors.border,
        }}
      >
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: spacing.sm,
            paddingLeft: spacing.md,
            paddingRight: spacing.lg,
          }}
        >
          <IconButton
            accessibilityLabel={t('common.back')}
            onPress={onBack}
            style={{ width: touchTarget, height: touchTarget }}
          >
            <Ionicons name="chevron-back" size={22} color={colors.text} />
          </IconButton>
          <Input
            value={query}
            onChangeText={setQuery}
            placeholder={t('catalog.search.placeholder')}
            accessibilityLabel={t('catalog.search.placeholder')}
            autoFocus
            autoCorrect={false}
            returnKeyType="search"
            containerStyle={{ flex: 1 }}
            rightAccessory={
              query.length > 0 && (
                <IconButton
                  size="sm"
                  accessibilityLabel={t('catalog.search.clear')}
                  onPress={() => setQuery('')}
                >
                  <Ionicons
                    name="close-circle"
                    size={18}
                    color={colors.textSecondary}
                  />
                </IconButton>
              )
            }
          />
        </View>
        {options.data && (
          <CategoryPills
            categories={options.data.categories}
            selectedIds={categoryId ? [categoryId] : []}
            onSelect={(id) => setCategoryId(id)}
          />
        )}
      </View>

      {products.status === 'loading' && (
        <GridSkeleton imageHeight={SKELETON_IMAGE_HEIGHT} />
      )}
      {products.status === 'error' && <LoadError onRetry={products.retry} />}
      {products.data && (
        <FlatList
          ref={listRef}
          data={results}
          keyExtractor={(_, index) => String(index)}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          onScroll={handleScroll}
          scrollEventThrottle={16}
          contentContainerStyle={{
            paddingTop: spacing.md,
            paddingHorizontal: spacing.lg,
            paddingBottom: spacing.xxl,
          }}
          refreshControl={
            <RefreshControl
              refreshing={products.isRefreshing}
              onRefresh={products.refresh}
              tintColor={colors.textSecondary}
            />
          }
          renderItem={({ item }) => (
            <ProductSearchRow
              product={item}
              moreFromBrand={
                results.filter((other) => other.brand === item.brand).length - 1
              }
              onPress={() => onProduct(item.id)}
              style={{ marginBottom: spacing.ms }}
            />
          )}
          ListEmptyComponent={
            <View style={{ alignItems: 'center', gap: spacing.md }}>
              <ThemedText variant="headline">
                {t('catalog.noResults.title')}
              </ThemedText>
              <IconButton
                accessibilityLabel={t('catalog.noResults.clear')}
                onPress={clearSearch}
                variant="filled"
              >
                <Ionicons name="refresh" size={20} color={colors.text} />
              </IconButton>
            </View>
          }
        />
      )}

      {scrollY > SCROLL_TOP_THRESHOLD && (
        <IconButton
          size="lg"
          variant="filled"
          accessibilityLabel={t('catalog.search.scrollTop')}
          onPress={() =>
            listRef.current?.scrollToOffset({ offset: 0, animated: true })
          }
          style={{
            position: 'absolute',
            right: spacing.lg,
            bottom: spacing.xl,
            borderRadius: radius.full,
            borderWidth: borderWidth.thin,
            borderColor: colors.border,
          }}
        >
          <Ionicons name="arrow-up" size={22} color={colors.text} />
        </IconButton>
      )}
    </SafeAreaView>
  );
}
