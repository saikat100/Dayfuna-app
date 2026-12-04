import React, { useState } from 'react';
import { View } from 'react-native';
import { BottomSheet, Button, Chip, Text, TextArea } from '../ui';
import { refundNote } from '../../lib/stay';
import type { CancellationPolicy } from '../../types';

const REASONS = ['Change of plans', 'Found another place', 'Dates no longer work', 'Booked by mistake'];

export interface CancelSheetProps {
  visible: boolean;
  onClose: () => void;
  /** Called with the chosen or typed reason (may be empty). */
  onContinue: (reason: string) => void;
  /** The listing's policy, so the refund note says what applies to this booking. */
  policy?: CancellationPolicy | null;
}

/** Asks why before the final confirm dialog. The reason is optional and sent to the host. */
export function CancelSheet({ visible, onClose, onContinue, policy }: CancelSheetProps) {
  const note = refundNote(policy);
  const [picked, setPicked] = useState<string | null>(null);
  const [text, setText] = useState('');
  const reason = (text.trim() || picked || '').slice(0, 300);
  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      title="Cancel this booking?"
      footer={
        <View style={{ gap: 8 }}>
          <Button title="Continue to cancel" variant="destructive" size="lg" fullWidth onPress={() => onContinue(reason)} />
          <Button title="Keep booking" variant="ghost" fullWidth onPress={onClose} />
        </View>
      }>
      <View style={{ gap: 14 }}>
        <Text variant="bodySmall" color="textMuted">
          <Text variant="bodySmall" weight="bold" color="textMuted">
            {note.title}.{' '}
          </Text>
          {note.body}
        </Text>
        <Text variant="label">Why are you cancelling? (optional)</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {REASONS.map(r => (
            <Chip key={r} label={r} selected={picked === r} onPress={() => setPicked(picked === r ? null : r)} />
          ))}
        </View>
        <TextArea label="Add a note for the host" value={text} onChangeText={setText} maxLength={300} minHeight={88} placeholder="Optional" />
      </View>
    </BottomSheet>
  );
}
