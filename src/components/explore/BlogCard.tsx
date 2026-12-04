import React from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { formatDay } from '../../lib/dates';
import { useTheme } from '../../theme';
import type { Blog } from '../../types';
import { Pressable, Text } from '../ui';
import { ServiceImage } from '../service/ServiceImage';

export const BLOG_CARD_COMPACT_WIDTH = 260;

/** Travel-story card: photo, title, excerpt, date. `compact` is the fixed-width rail card on Home. */
export function BlogCard({ blog, onPress, compact, style }: { blog: Blog; onPress: () => void; compact?: boolean; style?: StyleProp<ViewStyle> }) {
  const { colors, radius, shadows } = useTheme();
  const date = formatDay(blog.publishedAt ?? blog.createdAt);
  return (
    <Pressable
      onPress={onPress}
      accessibilityLabel={`${blog.title}. ${date}${blog.author?.name ? `, by ${blog.author.name}` : ''}`}
      accessibilityHint="Opens the story"
      style={[
        {
          backgroundColor: colors.surface,
          borderRadius: radius.xl,
          borderWidth: 1,
          borderColor: colors.border,
          overflow: 'hidden',
          width: compact ? BLOG_CARD_COMPACT_WIDTH : undefined,
          ...shadows.card,
        },
        style,
      ]}>
      <ServiceImage uri={blog.thumbnail} style={{ width: '100%', aspectRatio: 16 / 9 }} />
      <View style={{ padding: compact ? 12 : 16, gap: 6 }}>
        <Text variant={compact ? 'label' : 'subheading'} weight="bold" numberOfLines={compact ? 2 : 3}>
          {blog.title}
        </Text>
        {blog.excerpt && !compact ? (
          <Text variant="bodySmall" color="textMuted" numberOfLines={3}>
            {blog.excerpt}
          </Text>
        ) : null}
        <Text variant="caption" color="textMuted">
          {date}
        </Text>
      </View>
    </Pressable>
  );
}
