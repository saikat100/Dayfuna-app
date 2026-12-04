import React, { useLayoutEffect } from 'react';
import { Share, View } from 'react-native';
import { Share2 } from 'lucide-react-native';
import { blogApi } from '../../api';
import { ServiceImage } from '../../components/service/ServiceImage';
import { Avatar, ErrorState, IconButton, Screen, Skeleton, Text } from '../../components/ui';
import { WEB_BASE_URL } from '../../config/env';
import { useApi } from '../../hooks/useApi';
import { formatDay } from '../../lib/dates';
import type { RootStackScreenProps } from '../../navigation/types';

/** A short line with no full stop is a section heading in the plain-text post body. */
export function isHeadingLine(p: string): boolean {
  return p.length <= 60 && !/[.!?:,;]$/.test(p);
}

export function BlogDetailScreen({ navigation, route }: RootStackScreenProps<'BlogDetail'>) {
  const { slug } = route.params;
  const { data: blog, loading, error, refetch } = useApi(() => blogApi.getBlogBySlug(slug), [slug]);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: blog
        ? () => (
            <IconButton
              icon={Share2}
              accessibilityLabel="Share this story"
              onPress={() =>
                Share.share({ title: blog.title, message: `${blog.title}\n${WEB_BASE_URL}/blog/${blog.slug}`, url: `${WEB_BASE_URL}/blog/${blog.slug}` }).catch(() => undefined)
              }
            />
          )
        : undefined,
    });
  }, [navigation, blog]);

  if (loading) {
    return (
      <Screen scroll topPadding={8}>
        <View style={{ gap: 14 }} accessible accessibilityLabel="Loading story">
          <Skeleton height={200} radius={16} />
          <Skeleton height={30} width="85%" />
          <Skeleton height={16} width="50%" />
          <Skeleton height={16} />
          <Skeleton height={16} width="90%" />
        </View>
      </Screen>
    );
  }
  if (error || !blog) {
    return (
      <Screen>
        <ErrorState error={error} onRetry={refetch} />
      </Screen>
    );
  }

  const paragraphs = (blog.content ?? '')
    .split(/\n{2,}/)
    .map(p => p.trim())
    .filter(Boolean);

  return (
    <Screen scroll padded={false} edges={['left', 'right', 'bottom']}>
      <ServiceImage uri={blog.thumbnail} style={{ width: '100%', aspectRatio: 16 / 9 }} />
      <View style={{ padding: 16, gap: 14 }}>
        <Text variant="title" accessibilityRole="header">
          {blog.title}
        </Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }} accessible accessibilityLabel={`By ${blog.author?.name ?? 'the Dayfuna team'}, ${formatDay(blog.publishedAt ?? blog.createdAt)}`}>
          <Avatar name={blog.author?.name ?? 'Dayfuna'} uri={blog.author?.avatar} size={32} />
          <Text variant="label" color="textMuted">
            {blog.author?.name ?? 'Dayfuna Team'} · {formatDay(blog.publishedAt ?? blog.createdAt)}
          </Text>
        </View>
        {paragraphs.map((p, i) =>
          isHeadingLine(p) ? (
            <Text key={i} variant="heading" accessibilityRole="header" style={{ marginTop: 8 }}>
              {p}
            </Text>
          ) : (
            <Text key={i} variant="body" style={{ lineHeight: 26 }}>
              {p}
            </Text>
          ),
        )}
      </View>
    </Screen>
  );
}
