import type { Edge } from 'react-native-safe-area-context';
import React, { useState } from 'react';
import { View } from 'react-native';
import * as reviewApi from '../../api/review.api';
import { errorMessage } from '../../api/errors';
import { Button, RatingStars, Screen, StickyFooterBar, Text, TextArea, useToast } from '../../components/ui';
import { haptic } from '../../lib/haptics';
import type { RootStackScreenProps } from '../../navigation/types';

const LABELS = ['', 'Poor', 'Fair', 'Good', 'Very good', 'Excellent'];

/** Star rating and comment for a COMPLETED booking. One review per booking. */
const PUSHED_EDGES: Edge[] = ['left', 'right', 'bottom'];

export function ReviewScreen({ navigation, route }: RootStackScreenProps<'Review'>) {
  const { bookingId, serviceTitle } = route.params;
  const toast = useToast();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const submit = async () => {
    if (rating < 1) {
      setError('Choose a star rating first.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await reviewApi.createReview(bookingId, { rating, comment: comment.trim() || undefined });
      haptic('success');
      toast.success('Thanks for your review');
      navigation.goBack();
    } catch (e) {
      haptic('error');
      setError(errorMessage(e));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen edges={PUSHED_EDGES}
      scroll
      topPadding={16}
      footer={
        <StickyFooterBar>
          <Button title="Post review" size="lg" fullWidth loading={saving} onPress={submit} />
        </StickyFooterBar>
      }>
      <View style={{ gap: 20 }}>
        <View style={{ gap: 4 }}>
          <Text variant="heading" accessibilityRole="header">
            How was your stay?
          </Text>
          {serviceTitle ? (
            <Text variant="body" color="textMuted">
              {serviceTitle}
            </Text>
          ) : null}
        </View>
        <View style={{ alignItems: 'center', gap: 8, paddingVertical: 8 }}>
          <RatingStars value={rating} size={40} onChange={v => { setRating(v); setError(null); }} />
          <Text variant="subheading" color={rating ? 'text' : 'textMuted'} accessibilityLiveRegion="polite">
            {rating ? LABELS[rating] : 'Tap a star'}
          </Text>
        </View>
        <TextArea
          label="Your review (optional)"
          value={comment}
          onChangeText={setComment}
          maxLength={1000}
          minHeight={140}
          placeholder="What did you like? Anything the next guest should know?"
          hint="Your name and review are public on the listing."
        />
        {error ? (
          <Text variant="bodySmall" color="danger" accessibilityRole="alert">
            {error}
          </Text>
        ) : null}
      </View>
    </Screen>
  );
}
