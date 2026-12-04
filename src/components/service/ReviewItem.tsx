import React from 'react';
import { View } from 'react-native';
import { formatDay } from '../../lib/dates';
import { useTheme } from '../../theme';
import type { Review } from '../../types';
import { Avatar, RatingStars, Text } from '../ui';

/** One guest review, with the host's reply when there is one. */
export function ReviewItem({ review }: { review: Review }) {
  const { colors } = useTheme();
  const name = review.user?.name ?? 'Guest';
  return (
    <View
      accessible
      accessibilityLabel={`${name}, ${review.rating} out of 5 stars, ${formatDay(review.createdAt)}. ${review.comment ?? ''}${review.reply ? ` Host reply: ${review.reply}` : ''}`}
      style={{ flexDirection: 'row', gap: 12 }}>
      <Avatar name={name} uri={review.user?.avatar} size={40} />
      <View style={{ flex: 1, gap: 4 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          <Text variant="label" weight="bold" numberOfLines={1} style={{ flex: 1 }}>
            {name}
          </Text>
          <Text variant="caption" color="textMuted">
            {formatDay(review.createdAt)}
          </Text>
        </View>
        <RatingStars value={review.rating} size={14} />
        {review.comment ? <Text variant="bodySmall">{review.comment}</Text> : null}
        {review.reply ? (
          <View style={{ borderLeftWidth: 2, borderLeftColor: colors.borderStrong, paddingLeft: 10, marginTop: 4 }}>
            <Text variant="caption" color="textMuted">
              <Text variant="caption" weight="bold" color="textMuted">
                Host reply:{' '}
              </Text>
              {review.reply}
            </Text>
          </View>
        ) : null}
      </View>
    </View>
  );
}
