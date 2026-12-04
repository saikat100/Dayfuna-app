import React from 'react';
import { View } from 'react-native';
import { Building2, Compass, Hotel, House, type LucideIcon } from 'lucide-react-native';
import { plural } from '../../lib/format';
import { propertyTypeForCategory } from '../../lib/stay';
import { useTheme, type ColorToken } from '../../theme';
import type { ServiceCategory } from '../../types';
import { Pressable, Text } from '../ui';

const STYLE: Record<string, { Icon: LucideIcon; bg: ColorToken; fg: ColorToken }> = {
  APARTMENT: { Icon: Building2, bg: 'actionSoft', fg: 'textOnActionSoft' },
  HOUSE: { Icon: House, bg: 'accentSoft', fg: 'textOnAccentSoft' },
  HOTEL_ROOM: { Icon: Hotel, bg: 'successSoft', fg: 'textOnSuccessSoft' },
  TRAVEL_PACKAGE: { Icon: Compass, bg: 'primarySoft', fg: 'textOnPrimarySoft' },
};
const FALLBACK = STYLE.TRAVEL_PACKAGE;

/** One of the four real categories (apartments, houses, hotels, travel packages). */
export function CategoryTile({ category, onPress }: { category: ServiceCategory; onPress: () => void }) {
  const { colors, radius, shadows } = useTheme();
  const t = STYLE[propertyTypeForCategory(category.name) ?? ''] ?? FALLBACK;
  const count = category._count?.services;
  return (
    <Pressable
      onPress={onPress}
      accessibilityLabel={`${category.name}${count != null ? `, ${plural(count, 'listing')}` : ''}`}
      accessibilityHint="Shows these listings"
      style={{
        flex: 1,
        minHeight: 112,
        padding: 14,
        borderRadius: radius.xl,
        backgroundColor: colors[t.bg],
        justifyContent: 'space-between',
        ...shadows.card,
      }}>
      <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' }}>
        <t.Icon size={24} color={colors[t.fg]} />
      </View>
      <View>
        <Text variant="subheading" weight="bold" color={t.fg} numberOfLines={2}>
          {category.name}
        </Text>
        {count != null ? (
          <Text variant="caption" color={t.fg}>
            {plural(count, 'listing')}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
}
