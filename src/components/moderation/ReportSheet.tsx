import React, { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import { Check } from 'lucide-react-native';
import * as reportApi from '../../api/report.api';
import { haptic } from '../../lib/haptics';
import { buildReport, MAX_REPORT_DETAILS, REPORT_REASONS, REPORT_THANKS, reportErrorOutcome, reportTitle } from '../../lib/moderation';
import { useTheme } from '../../theme';
import type { ReportReason, ReportTargetType } from '../../types';
import { BottomSheet, Button, Pressable, Text, TextArea, useToast } from '../ui';

export interface ReportTarget {
  type: ReportTargetType;
  id: number;
  /** Spoken in the intro, for example `"Great stay!"` or `Farhana Rahman`. */
  label?: string;
}

export interface ReportSheetProps {
  /** Null keeps the sheet closed. */
  target: ReportTarget | null;
  onClose: () => void;
  /** Called after the report is on file (including "already reported"). */
  onReported?: (target: ReportTarget) => void;
}

/**
 * Reason picker plus optional details for `POST /reports` (App Store guideline 1.2).
 * Reusable for messages, reviews, users and listings. Success and "already
 * reported" close the sheet with a toast; other failures stay inline so the
 * text is not lost.
 */
export function ReportSheet({ target, onClose, onReported }: ReportSheetProps) {
  const { colors, radius } = useTheme();
  const toast = useToast();
  const [reason, setReason] = useState<ReportReason | null>(null);
  const [details, setDetails] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const last = useRef<ReportTarget | null>(null);
  if (target) last.current = target;
  const shown = target ?? last.current;

  useEffect(() => {
    if (target) {
      setReason(null);
      setDetails('');
      setError(null);
      setSending(false);
    }
  }, [target?.type, target?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const submit = async () => {
    if (!target || !reason || sending) return;
    setSending(true);
    setError(null);
    try {
      await reportApi.createReport(buildReport(target.type, target.id, reason, details));
      haptic('success');
      toast.success(REPORT_THANKS);
      onReported?.(target);
      onClose();
    } catch (e) {
      const outcome = reportErrorOutcome(e, target.type);
      if (outcome.done) {
        toast.info(outcome.message);
        onReported?.(target);
        onClose();
      } else {
        haptic('error');
        setError(outcome.message);
      }
    } finally {
      setSending(false);
    }
  };

  return (
    <BottomSheet
      visible={!!target}
      onClose={() => (sending ? undefined : onClose())}
      title={shown ? reportTitle(shown.type) : 'Report'}
      footer={
        <View style={{ gap: 8 }}>
          {error ? (
            <Text variant="bodySmall" color="danger" accessibilityRole="alert" accessibilityLiveRegion="polite">
              {error}
            </Text>
          ) : null}
          <Button title="Send report" variant="destructive" size="lg" fullWidth loading={sending} disabled={!reason} onPress={submit} />
          <Button title="Cancel" variant="ghost" fullWidth disabled={sending} onPress={onClose} />
        </View>
      }>
      <View style={{ gap: 14 }}>
        <Text variant="bodySmall" color="textMuted">
          {shown?.label ? `Tell us what is wrong with ${shown.label}. ` : 'Tell us what is wrong. '}
          Reports go to the Dayfuna team, who review them and can remove content or accounts that break the community rules.
        </Text>
        <View accessibilityRole="radiogroup" accessibilityLabel="Reason" style={{ gap: 4 }}>
          {REPORT_REASONS.map(r => {
            const selected = reason === r.value;
            return (
              <Pressable
                key={r.value}
                accessibilityRole="radio"
                accessibilityLabel={`${r.label}. ${r.hint}`}
                accessibilityState={{ selected }}
                onPress={() => setReason(r.value)}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 12,
                  minHeight: 56,
                  paddingHorizontal: 12,
                  paddingVertical: 8,
                  borderRadius: radius.lg,
                  borderWidth: 1.5,
                  borderColor: selected ? colors.primary : colors.border,
                  backgroundColor: selected ? colors.primarySoft : colors.surface,
                }}>
                <View
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: 11,
                    borderWidth: 2,
                    borderColor: selected ? colors.primary : colors.borderStrong,
                    backgroundColor: selected ? colors.primary : 'transparent',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}>
                  {selected ? <Check size={14} color={colors.textOnPrimary} strokeWidth={3} /> : null}
                </View>
                <View style={{ flex: 1 }}>
                  <Text variant="label" weight="semibold" color={selected ? 'textOnPrimarySoft' : 'text'}>
                    {r.label}
                  </Text>
                  <Text variant="caption" color={selected ? 'textOnPrimarySoft' : 'textMuted'}>
                    {r.hint}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </View>
        <TextArea
          label="More details (optional)"
          value={details}
          onChangeText={t => setDetails(t.slice(0, MAX_REPORT_DETAILS))}
          maxLength={MAX_REPORT_DETAILS}
          minHeight={88}
          hint={`${details.length}/${MAX_REPORT_DETAILS}`}
          placeholder="What happened?"
        />
      </View>
    </BottomSheet>
  );
}
