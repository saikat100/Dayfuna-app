import React from 'react';
import { ActivityIndicator, FlatList, RefreshControl, View } from 'react-native';
import { BookOpen } from 'lucide-react-native';
import { blogApi } from '../../api';
import { BlogCard } from '../../components/explore/BlogCard';
import { EmptyState, ErrorState, Screen, Skeleton } from '../../components/ui';
import { useResponsive } from '../../hooks/useBreakpoint';
import { usePaginatedList } from '../../hooks/usePaginatedList';
import type { RootStackScreenProps } from '../../navigation/types';
import { useTheme } from '../../theme';

/** Travel stories from the Dayfuna team. Infinite list, two columns on tablets. */
export function BlogListScreen({ navigation }: RootStackScreenProps<'BlogList'>) {
  const { colors, radius } = useTheme();
  const { columns, gutter } = useResponsive();
  const list = usePaginatedList(p => blogApi.getBlogs({ page: p, limit: 10 }), []);

  return (
    <Screen padded={false} edges={['left', 'right']} constrain={false}>
      {list.loading ? (
        <View style={{ padding: gutter, gap: 16 }} accessible accessibilityLabel="Loading stories">
          {[0, 1, 2].map(i => (
            <Skeleton key={i} height={260} radius={radius.xl} />
          ))}
        </View>
      ) : list.error && list.items.length === 0 ? (
        <ErrorState error={list.error} onRetry={list.reload} />
      ) : (
        <FlatList
          key={columns}
          data={list.items}
          numColumns={columns}
          keyExtractor={b => String(b.id)}
          contentContainerStyle={{ padding: gutter, gap: 16, flexGrow: 1 }}
          columnWrapperStyle={columns > 1 ? { gap: 16 } : undefined}
          renderItem={({ item }) => (
            <BlogCard blog={item} style={{ flex: 1 }} onPress={() => navigation.navigate('BlogDetail', { slug: item.slug })} />
          )}
          onEndReached={list.loadMore}
          onEndReachedThreshold={0.4}
          refreshControl={<RefreshControl refreshing={list.refreshing} onRefresh={list.refresh} tintColor={colors.primary} colors={[colors.primary]} />}
          ListEmptyComponent={<EmptyState icon={BookOpen} title="No stories yet" message="Check back soon for travel guides and tips." />}
          ListFooterComponent={
            list.loadingMore ? (
              <ActivityIndicator color={colors.primary} style={{ padding: 16 }} accessibilityLabel="Loading more stories" />
            ) : list.error ? (
              <ErrorState error={list.error} onRetry={list.loadMore} style={{ paddingVertical: 16 }} />
            ) : (
              <View />
            )
          }
        />
      )}
    </Screen>
  );
}
