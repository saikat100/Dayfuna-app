import React, { useState } from 'react';
import { View } from 'react-native';
import { Search } from 'lucide-react-native';
import {
  Avatar,
  Badge,
  BottomSheet,
  Button,
  Card,
  Chip,
  CountBadge,
  Divider,
  EmptyState,
  Input,
  ListRow,
  PaintedFrame,
  PriceText,
  RatingStars,
  Screen,
  SectionHeader,
  SegmentedControl,
  Skeleton,
  StatusPill,
  Text,
  TextArea,
  useToast,
} from '../../components/ui';
import { palette, useTheme, type TextVariant } from '../../theme';
import type { BookingStatus } from '../../types';

const VARIANTS: TextVariant[] = ['display', 'title', 'heading', 'subheading', 'body', 'bodySmall', 'label', 'caption', 'overline'];
const STATUSES: BookingStatus[] = ['PENDING', 'CONFIRMED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED', 'REFUNDED', 'REJECTED'];

/** Dev-only (`__DEV__`) showcase of the theme and shared UI kit. Reached from Account. */
export function DesignGalleryScreen() {
  const { colors, scheme } = useTheme();
  const toast = useToast();
  const [seg, setSeg] = useState<'a' | 'b'>('a');
  const [chip, setChip] = useState(true);
  const [sheet, setSheet] = useState(false);
  const [rating, setRating] = useState(4);

  return (
    <Screen scroll topPadding={8}>
      <View style={{ gap: 24 }}>
        <Text variant="overline" color="textSubtle">
          {scheme} mode
        </Text>
        {VARIANTS.map(v => (
          <Text key={v} variant={v}>
            {v}: Stays in Dhaka ৳4,750
          </Text>
        ))}

        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {Object.entries(palette.scales.teal)
            .slice(2, 9)
            .map(([k, hex]) => (
              <View key={k} style={{ width: 36, height: 36, borderRadius: 8, backgroundColor: hex }} />
            ))}
          <View style={{ width: 36, height: 36, borderRadius: 8, backgroundColor: colors.action }} />
          <View style={{ width: 36, height: 36, borderRadius: 8, backgroundColor: colors.accent }} />
          <View style={{ width: 36, height: 36, borderRadius: 8, backgroundColor: colors.success }} />
          <View style={{ width: 36, height: 36, borderRadius: 8, backgroundColor: colors.danger }} />
        </View>

        <View style={{ gap: 12 }}>
          <Button title="Request to book" fullWidth />
          <Button title="Secondary" variant="secondary" fullWidth />
          <Button title="Ghost" variant="ghost" fullWidth />
          <Button title="Cancel booking" variant="destructive" fullWidth />
          <Button title="Loading" loading fullWidth />
          <Button title="Disabled" disabled fullWidth />
        </View>

        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {STATUSES.map(s => (
            <StatusPill key={s} status={s} />
          ))}
          <Badge label="Verified" tone="success" size="sm" />
          <CountBadge count={7} />
        </View>

        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Chip label="Apartment" selected={chip} onPress={() => setChip(c => !c)} />
          <Chip label="House" icon={Search} />
        </View>
        <SegmentedControl
          accessibilityLabel="Demo"
          options={[
            { value: 'a', label: 'Upcoming' },
            { value: 'b', label: 'Past' },
          ]}
          value={seg}
          onChange={setSeg}
        />

        <Input label="Email" placeholder="you@example.com" keyboardType="email-address" />
        <Input label="Password" password defaultValue="Secret123" />
        <Input label="Phone" error="Enter a valid phone number" defaultValue="017" />
        <TextArea label="Notes for the host" hint="Optional" />

        <SectionHeader title="Featured stays" subtitle="Hand-picked by Dayfuna" actionLabel="See all" onAction={() => {}} />
        <Card>
          <Text variant="subheading">2-Bedroom Cozy Apartment</Text>
          <Text variant="bodySmall" color="textMuted">
            Mohammadpur, Dhaka
          </Text>
          <PriceText amount="4750" unit="per night" />
          <RatingStars value={4.6} count={12} />
        </Card>
        <PaintedFrame paint="marigold">
          <Text variant="heading">Painted plate</Text>
          <Text variant="bodySmall" color="textMuted">
            Used sparingly for featured moments.
          </Text>
        </PaintedFrame>
        <Card padding={0} variant="outlined">
          <ListRow title="Notifications" subtitle="2 unread" onPress={() => {}} />
          <Divider inset={16} />
          <ListRow leading={<Avatar name="Tariq Biswas" size={40} />} title="Tariq Biswas" subtitle="Guest" onPress={() => {}} />
        </Card>
        <RatingStars value={rating} onChange={setRating} size={28} />
        <View style={{ gap: 8 }}>
          <Skeleton height={20} width="60%" />
          <Skeleton height={14} />
        </View>
        <EmptyState title="No trips yet" message="When you book a stay it shows up here." actionLabel="Search stays" onAction={() => {}} />
        <View style={{ gap: 12 }}>
          <Button title="Show success toast" variant="secondary" fullWidth onPress={() => toast.success('Booking request sent')} />
          <Button title="Show error toast" variant="ghost" fullWidth onPress={() => toast.error('These dates are no longer available')} />
          <Button title="Open bottom sheet" variant="ghost" fullWidth onPress={() => setSheet(true)} />
        </View>
      </View>
      <BottomSheet visible={sheet} onClose={() => setSheet(false)} title="Guests">
        <Text variant="body">Sheet content. Drag the handle down to dismiss.</Text>
        <Input label="Guests" keyboardType="number-pad" containerStyle={{ marginTop: 16 }} />
      </BottomSheet>
    </Screen>
  );
}
