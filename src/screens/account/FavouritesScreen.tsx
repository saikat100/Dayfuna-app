import type { Edge } from 'react-native-safe-area-context';
import React from 'react';
import { FlatList, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Heart } from 'lucide-react-native';
import { ServiceCard } from '../../components/service/ServiceCard';
import { EmptyState, Screen } from '../../components/ui';
import { useResponsive } from '../../hooks/useBreakpoint';
import { useFavourites } from '../../hooks/useFavourites';
import type { RootStackParamList } from '../../navigation/types';

/** Stays saved on this device (no account needed). */
const PUSHED_EDGES: Edge[] = ['left', 'right', 'bottom'];

export function FavouritesScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { items } = useFavourites();
  const { columns, gutter } = useResponsive();
  return (
    <Screen edges={PUSHED_EDGES} padded={false}>
      <FlatList
        key={columns}
        data={items}
        numColumns={columns}
        keyExtractor={s => String(s.id)}
        contentContainerStyle={{ paddingHorizontal: gutter, paddingTop: 8, paddingBottom: 24, gap: 14, flexGrow: 1 }}
        columnWrapperStyle={columns > 1 ? { gap: 14 } : undefined}
        renderItem={({ item }) => (
          <View style={{ flex: 1 }}>
            <ServiceCard service={item} variant={columns > 1 ? 'grid' : 'list'} />
          </View>
        )}
        ListEmptyComponent={
          <EmptyState
            icon={Heart}
            title="No favourites yet"
            message="Tap the heart on a stay to save it here. Favourites stay on this device."
            actionLabel="Find a stay"
            onAction={() => navigation.navigate('Tabs', { screen: 'Explore' })}
          />
        }
      />
    </Screen>
  );
}
