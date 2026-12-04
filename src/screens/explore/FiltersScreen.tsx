import React, { useMemo, useState } from 'react';
import { View } from 'react-native';
import { categoryApi, serviceApi } from '../../api';
import { DatePair } from '../../components/booking/DatePair';
import { RangeCalendar } from '../../components/calendar/RangeCalendar';
import { Button, Chip, Input, Screen, StickyFooterBar, Text } from '../../components/ui';
import { useApi } from '../../hooks/useApi';
import { useDebounce } from '../../hooks/useDebounce';
import { AMENITIES } from '../../lib/amenities';
import { cityChips } from '../../lib/destinations';
import { useCityOptions } from '../../hooks/useDestinations';
import { BEDROOM_CHOICES, GUEST_CHOICES, clearFilters, filtersToQuery, normalizeFilters } from '../../lib/explore';
import { PROPERTY_TYPES, PROPERTY_TYPE_LABEL } from '../../lib/stay';
import type { RootStackScreenProps, StayFilters } from '../../navigation/types';
import { useTheme } from '../../theme';
import { fullParams } from './SearchScreen';

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={{ gap: 10 }}>
      <Text variant="subheading" weight="bold" accessibilityRole="header">
        {title}
      </Text>
      {children}
    </View>
  );
}

const Wrap = ({ children }: { children: React.ReactNode }) => <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{children}</View>;

function numberOrUndefined(s: string): number | undefined {
  const n = Number(s.replace(/[^\d]/g, ''));
  return n > 0 ? n : undefined;
}

/** Filter sheet (modal): category, place, type, dates, guests, bedrooms, price, amenities. Applies to Search on "Show results". */
export function FiltersScreen({ navigation, route }: RootStackScreenProps<'Filters'>) {
  const { colors, radius } = useTheme();
  const [draft, setDraft] = useState<StayFilters>(() => normalizeFilters(route.params.filters as Record<string, unknown>));
  const [showDates, setShowDates] = useState(!!draft.checkIn);
  const categories = useApi(() => categoryApi.getCategories(), []);
  const cities = useCityOptions();
  const [minText, setMinText] = useState(draft.minPrice ? String(draft.minPrice) : '');
  const [maxText, setMaxText] = useState(draft.maxPrice ? String(draft.maxPrice) : '');

  const set = (patch: Partial<StayFilters>) => setDraft(d => ({ ...d, ...patch }));
  const toggle = <K extends 'city' | 'propertyType' | 'categoryId' | 'minGuests' | 'bedrooms'>(key: K, value: StayFilters[K]) =>
    setDraft(d => ({ ...d, [key]: d[key] === value ? undefined : value }));

  // Live "Show N places" count for the draft.
  const draftKey = useDebounce(JSON.stringify(draft), 400);
  const count = useApi(() => serviceApi.getServices(filtersToQuery(JSON.parse(draftKey) as StayFilters, 1, 1)).then(r => r.meta.total), [draftKey]);

  const priceError = useMemo(() => (draft.minPrice && draft.maxPrice && draft.minPrice > draft.maxPrice ? 'Minimum price is higher than maximum.' : undefined), [draft.minPrice, draft.maxPrice]);

  const apply = () => {
    const next = normalizeFilters(draft as Record<string, unknown>);
    const hasSearch = navigation.getState().routes.some(r => r.name === 'Search');
    if (hasSearch) navigation.popTo('Search', fullParams(next));
    else navigation.replace('Search', fullParams(next));
  };

  const label = priceError ? 'Fix price range' : count.data != null ? `Show ${count.data} ${count.data === 1 ? 'place' : 'places'}` : 'Show results';
  const keepsChip = (text: string, selected: boolean, onPress: () => void) => <Chip key={text} label={text} selected={selected} onPress={onPress} />;

  return (
    <Screen
      scroll
      topPadding={8}
      edges={['left', 'right']}
      footer={
        <StickyFooterBar>
          <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
            <Button
              title="Clear all"
              variant="ghost"
              onPress={() => {
                setDraft(clearFilters({ search: draft.search, sortBy: draft.sortBy, sortOrder: draft.sortOrder }));
                setMinText('');
                setMaxText('');
                setShowDates(false);
              }}
            />
            <Button title={label} size="lg" disabled={!!priceError} onPress={apply} style={{ flex: 1 }} haptic="light" />
          </View>
        </StickyFooterBar>
      }>
      <View style={{ gap: 28, paddingBottom: 8 }}>
        <Group title="Category">
          <Wrap>{(categories.data ?? []).map(c => keepsChip(c.name, draft.categoryId === c.id, () => toggle('categoryId', c.id)))}</Wrap>
        </Group>

        <Group title="Type of place">
          <Wrap>{PROPERTY_TYPES.map(t => keepsChip(PROPERTY_TYPE_LABEL[t], draft.propertyType === t, () => toggle('propertyType', t)))}</Wrap>
        </Group>

        <Group title="City">
          <Wrap>{cityChips(cities.data ?? [], draft.city).map(c => keepsChip(c, draft.city === c, () => toggle('city', c)))}</Wrap>
          <Input label="Area" value={draft.area ?? ''} onChangeText={t => set({ area: t.trim() ? t : undefined })} placeholder="Gulshan, Kolatoli, Zindabazar" autoCapitalize="words" autoCorrect={false} />
        </Group>

        <Group title="Dates">
          <DatePair checkIn={draft.checkIn} checkOut={draft.checkOut} onPress={() => setShowDates(s => !s)} />
          {showDates ? (
            <View style={{ backgroundColor: colors.surface, borderRadius: radius.xl, borderWidth: 1, borderColor: colors.border, padding: 12, gap: 8 }}>
              <RangeCalendar
                checkIn={draft.checkIn ?? null}
                checkOut={draft.checkOut ?? null}
                onChange={n => set({ checkIn: n.checkIn ?? undefined, checkOut: n.checkOut ?? undefined })}
              />
              {draft.checkIn ? <Button title="Clear dates" variant="ghost" size="sm" onPress={() => set({ checkIn: undefined, checkOut: undefined })} /> : null}
            </View>
          ) : null}
          {draft.checkIn && !draft.checkOut ? <Text variant="caption" color="textMuted">Pick a check-out day to use these dates.</Text> : null}
        </Group>

        <Group title="Guests">
          <Wrap>
            {keepsChip('Any', !draft.minGuests, () => set({ minGuests: undefined }))}
            {GUEST_CHOICES.map(n => keepsChip(`${n}+`, draft.minGuests === n, () => toggle('minGuests', n)))}
          </Wrap>
        </Group>

        <Group title="Bedrooms">
          <Wrap>
            {keepsChip('Any', !draft.bedrooms, () => set({ bedrooms: undefined }))}
            {BEDROOM_CHOICES.map(n => keepsChip(`${n}+`, draft.bedrooms === n, () => toggle('bedrooms', n)))}
          </Wrap>
        </Group>

        <Group title="Price per night or person (BDT)">
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <Input
              label="Minimum"
              value={minText}
              onChangeText={t => {
                setMinText(t);
                set({ minPrice: numberOrUndefined(t) });
              }}
              keyboardType="number-pad"
              placeholder="0"
              containerStyle={{ flex: 1 }}
            />
            <Input
              label="Maximum"
              value={maxText}
              onChangeText={t => {
                setMaxText(t);
                set({ maxPrice: numberOrUndefined(t) });
              }}
              keyboardType="number-pad"
              placeholder="Any"
              error={priceError}
              containerStyle={{ flex: 1 }}
            />
          </View>
        </Group>

        <Group title="Amenities">
          <Wrap>
            {AMENITIES.map(a => {
              const on = draft.amenities?.includes(a.key) ?? false;
              return (
                <Chip
                  key={a.key}
                  label={a.label}
                  icon={a.Icon}
                  selected={on}
                  onPress={() => {
                    const cur = draft.amenities ?? [];
                    const next = on ? cur.filter(k => k !== a.key) : [...cur, a.key];
                    set({ amenities: next.length ? next : undefined });
                  }}
                />
              );
            })}
          </Wrap>
        </Group>
      </View>
    </Screen>
  );
}
