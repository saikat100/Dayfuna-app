import React from 'react';
import { View } from 'react-native';
import { TriangleAlert } from 'lucide-react-native';
import { useTheme } from '../../theme';
import { Pressable, Text } from '../ui';
import { messageTime, type ThreadMessage } from './threadModel';

export interface MessageBubbleProps {
  message: ThreadMessage;
  mine: boolean;
  startsGroup: boolean;
  endsGroup: boolean;
  /** Show "Read" under the last message the other side has seen. */
  showRead?: boolean;
  onRetry?: () => void;
  /** Long-press (or the screen reader action) on the other person's message opens report options. */
  onReport?: () => void;
}

/** Chat bubble. Grouped bubbles tighten their corners and only the last one shows the time. */
export function MessageBubble({ message, mine, startsGroup, endsGroup, showRead, onRetry, onReport }: MessageBubbleProps) {
  const { colors } = useTheme();
  const failed = message.localState === 'failed';
  const sending = message.localState === 'sending';
  const big = 18;
  const small = 5;
  const bg = mine ? (failed ? colors.dangerSoft : colors.primary) : colors.surface;
  const fg = mine ? (failed ? 'textOnDangerSoft' : 'textOnPrimary') : 'text';
  const when = messageTime(message.createdAt);
  const caption = failed
    ? 'Not sent. Tap to retry'
    : sending
      ? 'Sending...'
      : [endsGroup ? when : null, mine && showRead && message.isRead ? 'Read' : null].filter(Boolean).join(' · ');

  const bubble = (
    <View
      style={{
        maxWidth: '82%',
        paddingHorizontal: 14,
        paddingVertical: 9,
        backgroundColor: bg,
        borderWidth: mine ? 0 : 1,
        borderColor: colors.border,
        opacity: sending ? 0.7 : 1,
        borderTopLeftRadius: mine || startsGroup ? big : small,
        borderBottomLeftRadius: mine || endsGroup ? big : small,
        borderTopRightRadius: !mine || startsGroup ? big : small,
        borderBottomRightRadius: !mine || endsGroup ? big : small,
      }}>
      <Text variant="body" color={fg} selectable={mine}>
        {message.content}
      </Text>
    </View>
  );

  const reportable = !mine && !!onReport;
  return (
    <View
      accessible
      accessibilityLabel={`${mine ? 'You' : message.sender?.name ?? 'Them'}, ${when}: ${message.content}${failed || sending ? `. ${caption}` : ''}`}
      accessibilityHint={reportable ? 'Long press to report this message' : undefined}
      accessibilityActions={reportable ? [{ name: 'report', label: 'Report message' }] : undefined}
      onAccessibilityAction={e => {
        if (e.nativeEvent.actionName === 'report') onReport?.();
      }}
      style={{ alignItems: mine ? 'flex-end' : 'flex-start', marginTop: startsGroup ? 10 : 2, paddingHorizontal: 12 }}>
      {failed && onRetry ? (
        <Pressable accessibilityRole="button" accessibilityLabel="Message not sent. Tap to retry" onPress={onRetry} style={{ alignItems: 'flex-end' }}>
          {bubble}
        </Pressable>
      ) : reportable ? (
        <Pressable accessibilityRole="none" accessible={false} onLongPress={onReport} delayLongPress={350} style={{ maxWidth: '100%' }}>
          {bubble}
        </Pressable>
      ) : (
        bubble
      )}
      {caption ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 3, marginHorizontal: 4 }}>
          {failed ? <TriangleAlert size={12} color={colors.danger} /> : null}
          <Text variant="caption" color={failed ? 'danger' : 'textSubtle'} maxScale={1.2}>
            {caption}
          </Text>
        </View>
      ) : null}
    </View>
  );
}
