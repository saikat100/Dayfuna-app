import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, ScrollView, View } from 'react-native';
import { ArrowLeft, ArrowUpDown, SearchX, SlidersHorizontal } from 'lucide-react-native';
import { categoryApi, serviceApi } from '../../api';
import { ServiceCard } from '../../components/service/ServiceCard';
import { BottomSheet, Chip, CountBadge, EmptyState, ErrorState, IconButton, ListRow, SearchBar, Skeleton, Text, CardSkeleton } from '../../components/ui';
import { useApi } from '../../hooks/useApi';
import { useResponsive } from '../../hooks/useBreakpoint';
import { useDebounce } from '../../hooks/useDebounce';
import { usePaginatedList } from '../../hooks/usePaginatedList';
import {
  SORT_OPTIONS,
  applySort,
  clearFilters,
  countActiveFilters,
  filterChips,
  filtersToQuery,
  normalizeFilters,
  removeFilter,
  resultsSummary,
  sortKeyFromFilters,
  type SortKey,
} from '../../lib/explore';
import type { RootStackScreenProps, StayFilters } from '../../navigation/types';
import { Screen } from '../../components/ui';
import { useTheme } from '../../theme';

const PAGE = 12;
const FILTER_KEYS: (keyof StayFilters)[] = [
  'search', 'categoryId', 'city', 'area', 'propertyType', 'minGuests', 'bedrooms', 'amenities',
  'minPrice', 'maxPrice', 'checkIn', 'checkOut', 'sortBy', 'sortOrder',
];

/** Turn filters into a full params object (absent keys explicitly undefined) so setParams/popTo replace, not merge. */
export function fullParams(f: StayFilters): StayFilters {
  const out: Record<string, unknown> = {};
  FILTER_KEYS.forEach(k => {
    out[k] = f[k];
  });
  return out as StayFilters;
}

/** Search + results: debounced keyword, applied-filter chips, sort, infinite list (grid on tablets). */
export function SearchScreen({ navigation, route }: RootStackScreenProps<'Search'>) {
  const { colors } = useTheme();
  const { columns, gutter } = useResponsive();
  const filters = useMemo(() => normalizeFilters(route.params as Record<string, unknown> | undefined), [route.params]);
  const [text, setText] = useState(filters.search ?? '');
  const debounced = useDebounce(text, 350);
  const [sortOpen, setSortOpen] = useState(false);
  const autoFocus = useRef(Object.keys(filters).length === 0).current;
  const categories = useApi(() => categoryApi.getCategories(), []);

  const setFilters = useCallback(
    (next: StayFilters) => navigation.setParams(fullParams(next)),
    [navigation],
  );

  // Push the typed words into the route params once typing pauses.
  useEffect(() => {
    const trimmed = debounced.trim();
    if (trimmed !== (filters.search ?? '')) setFilters({ ...filters, search: trimmed || undefined });
    // `filters` intentionally omitted: only a settled keyword should write back.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced]);

  // A filter change from outside (Filters sheet, deep link) updates the box.
  useEffect(() => {
    if ((filters.search ?? '') !== text.trim() && (filters.search ?? '') !== debounced.trim()) setText(filters.search ?? '');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.search]);

  const key = JSON.stringify(filters);
  const list = usePaginatedList(p => serviceApi.getServices(filtersToQuery(filters, p, PAGE)), [key]);

  const categoryName = useCallback((id: number) => categories.data?.find(c => c.id === id)?.name, [categories.data]);
  const chips = filterChips(filters, categoryName);
  const active = countActiveFilters(filters);
  const sortKey = sortKeyFromFilters(filters);
  const sortLabel = SORT_OPTIONS.find(o => o.key === sortKey)?.label ?? 'Recommended';

  const header = (
    <View style={{ gap: 12, paddingBottom: 12 }}>
      {chips.length > 0 ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingRight: 8 }} accessibilityLabel="Applied filters">
          {chips.map(c => (
            <Chip key={c.key} label={c.label} selected accessibilityLabel={`${c.label}, remove filter`} onPress={() => setFilters(removeFilter(filters, c.key))} />
          ))}
          <Chip label="Clear all" onPress={() => setFilters(clearFilters(filters))} />
        </ScrollView>
      ) : null}
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        <Text variant="label" color="textMuted" accessibilityLiveRegion="polite" style={{ flex: 1 }}>
          {list.loading ? 'Searching...' : list.error && list.items.length === 0 ? '' : resultsSummary(list.total, filters)}
        </Text>
        <Chip label={sortLabel} icon={ArrowUpDown} accessibilityLabel={`Sort: ${sortLabel}. Change sort order`} onPress={() => setSortOpen(true)} />
      </View>
    </View>
  );

  return (
    <Screen padded={false} constrain={false} keyboard={false}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 8 }}>
        <IconButton icon={ArrowLeft} accessibilityLabel="Go back" onPress={() => navigation.goBack()} />
        <View style={{ flex: 1 }}>
          <SearchBar value={text} onChangeText={setText} placeholder="Search a city, area or place" autoFocus={autoFocus} onSubmit={() => setFilters({ ...filters, search: text.trim() || undefined })} />
        </View>
        <View>
          <IconButton
            icon={SlidersHorizontal}
            variant={active > 0 ? 'solid' : 'soft'}
            accessibilityLabel={active > 0 ? `Filters, ${active} applied` : 'Filters'}
            onPress={() => navigation.navigate('Filters', { filters })}
          />
          {active > 0 ? <CountBadge count={active} style={{ position: 'absolute', top: -2, right: -2 }} /> : null}
        </View>
      </View>

      {list.loading ? (
        <View style={{ paddingHorizontal: gutter, gap: 16 }} accessible accessibilityLabel="Loading results">
          <Skeleton height={40} />
          <CardSkeleton />
          <CardSkeleton />
        </View>
      ) : list.error && list.items.length === 0 ? (
        <ErrorState error={list.error} onRetry={list.reload} />
      ) : (
        <FlatList
          key={columns}
          data={list.items}
          numColumns={columns}
          keyExtractor={s => String(s.id)}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          contentContainerStyle={{ paddingHorizontal: gutter, paddingBottom: 32, gap: 16, flexGrow: 1 }}
          columnWrapperStyle={columns > 1 ? { gap: 16 } : undefined}
          ListHeaderComponent={header}
          renderItem={({ item }) => <ServiceCard service={item} variant={columns > 1 ? 'grid' : 'list'} style={{ flex: 1 }} />}
          onEndReached={list.loadMore}
          onEndReachedThreshold={0.5}
          refreshControl={<RefreshControl refreshing={list.refreshing} onRefresh={list.refresh} tintColor={colors.primary} colors={[colors.primary]} />}
          ListEmptyComponent={
            <EmptyState
              icon={SearchX}
              title="No places found"
              message={active > 0 || filters.search ? 'Try removing a filter or searching for something broader.' : 'There are no listings to show right now.'}
              actionLabel={active > 0 || filters.search ? 'Clear filters' : undefined}
              onAction={() => {
                setText('');
                setFilters({});
              }}
            />
          }
          ListFooterComponent={
            list.loadingMore ? (
              <ActivityIndicator color={colors.primary} style={{ padding: 16 }} accessibilityLabel="Loading more results" />
            ) : list.error ? (
              <ErrorState error={list.error} onRetry={list.loadMore} style={{ paddingVertical: 16 }} />
            ) : (
              <View />
            )
          }
        />
      )}

      <BottomSheet visible={sortOpen} onClose={() => setSortOpen(false)} title="Sort by">
        {SORT_OPTIONS.map(o => (
          <ListRow
            key={o.key}
            title={o.label}
            noChevron
            accessibilityLabel={`${o.label}${o.key === sortKey ? ', selected' : ''}`}
            trailing={o.key === sortKey ? <Text variant="label" color="primary" weight="bold">Selected</Text> : undefined}
            onPress={() => {
              setFilters(applySort(filters, o.key as SortKey));
              setSortOpen(false);
            }}
          />
        ))}
      </BottomSheet>
    </Screen>
  );
}
