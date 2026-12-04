import type { Edge } from 'react-native-safe-area-context';
import React, { useState } from 'react';
import { Linking, View } from 'react-native';
import { Camera, FileText, FolderOpen, Image as ImageIcon, Trash2, Upload } from 'lucide-react-native';
import { errorMessage } from '../../api/errors';
import * as bookingApi from '../../api/booking.api';
import * as documentApi from '../../api/document.api';
import { DOCUMENT_HINT, documentTypeLabel, formatBytes, validateDocument } from '../../components/trips/documentRules';
import { pickFromCamera, pickFromFiles, pickFromLibrary, type PickResult } from '../../components/trips/pickFile';
import {
  Badge,
  BottomSheet,
  Button,
  Card,
  EmptyState,
  ErrorState,
  IconButton,
  ListRow,
  Screen,
  Skeleton,
  StickyFooterBar,
  Text,
  useConfirm,
  useToast,
} from '../../components/ui';
import { useApi } from '../../hooks/useApi';
import { formatDateTime } from '../../lib/dates';
import { guestBookingActions } from '../../lib/status';
import type { RootStackScreenProps } from '../../navigation/types';
import { useTheme } from '../../theme';

const PUSHED_EDGES: Edge[] = ['left', 'right', 'bottom'];

export function DocumentsScreen({ route }: RootStackScreenProps<'Documents'>) {
  const { bookingId } = route.params;
  const { colors } = useTheme();
  const toast = useToast();
  const confirm = useConfirm();
  const booking = useApi(() => bookingApi.getBookingById(bookingId), [bookingId]);
  const docs = useApi(() => documentApi.getDocumentsByBooking(bookingId), [bookingId]);
  const [sheet, setSheet] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState<number | null>(null);

  const canUpload = booking.data ? guestBookingActions(booking.data.status).canUpload : true;

  const upload = async (result: PickResult) => {
    if (result.status === 'cancelled') return;
    if (result.status === 'error') {
      if (result.permission) {
        const open = await confirm({ title: 'Permission needed', message: result.message, confirmLabel: 'Open Settings', cancelLabel: 'Not now' });
        if (open) Linking.openSettings();
      } else {
        toast.error(result.message);
      }
      return;
    }
    const problem = validateDocument(result.file);
    if (problem) {
      toast.error(problem);
      return;
    }
    setUploading(true);
    try {
      await documentApi.uploadBookingDocument(bookingId, result.file);
      toast.success('Document uploaded');
      await docs.refresh();
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setUploading(false);
    }
  };

  // The sheet must be gone before a native picker opens (two modals at once misbehave on iOS).
  const choose = (picker: () => Promise<PickResult>) => async () => {
    setSheet(false);
    await new Promise<void>(r => setTimeout(r, 350));
    upload(await picker());
  };

  const remove = async (id: number, name: string) => {
    const ok = await confirm({ title: 'Delete this document?', message: `${name} will be removed from this booking.`, confirmLabel: 'Delete', cancelLabel: 'Keep', destructive: true });
    if (!ok) return;
    setDeleting(id);
    try {
      await documentApi.deleteDocument(id);
      toast.success('Document deleted');
      await docs.refresh();
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setDeleting(null);
    }
  };

  let body: React.ReactElement;
  if (docs.loading) {
    body = (
      <View style={{ gap: 10 }}>
        <Skeleton height={72} radius={16} />
        <Skeleton height={72} radius={16} />
      </View>
    );
  } else if (docs.error) {
    body = <ErrorState error={docs.error} onRetry={docs.refetch} />;
  } else if ((docs.data ?? []).length === 0) {
    body = (
      <EmptyState
        icon={FileText}
        title="No documents yet"
        message={canUpload ? `Add an ID or any papers your host asked for. ${DOCUMENT_HINT}.` : 'Nothing was uploaded for this booking.'}
      />
    );
  } else {
    body = (
      <Card padding={0}>
        {(docs.data ?? []).map((d, i) => (
          <ListRow
            key={d.id}
            icon={FileText}
            title={d.name}
            subtitle={[documentTypeLabel(d.fileType), formatBytes(d.fileSize), formatDateTime(d.uploadedAt)].filter(Boolean).join(' · ')}
            onPress={() => Linking.openURL(d.fileUrl).catch(() => toast.error('Could not open this file'))}
            noChevron
            style={i > 0 ? { borderTopWidth: 1, borderTopColor: colors.border } : undefined}
            trailing={
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                {d.isRequired ? <Badge label="Required" tone="info" size="sm" /> : null}
                {canUpload ? (
                  <IconButton icon={Trash2} iconColor="danger" size={20} accessibilityLabel={`Delete ${d.name}`} disabled={deleting === d.id} onPress={() => remove(d.id, d.name)} />
                ) : null}
              </View>
            }
          />
        ))}
      </Card>
    );
  }

  return (
    <Screen edges={PUSHED_EDGES}
      scroll
      topPadding={16}
      onRefresh={docs.refresh}
      refreshing={docs.refreshing}
      footer={
        canUpload ? (
          <StickyFooterBar>
            <Button title="Add a document" icon={Upload} size="lg" fullWidth loading={uploading} onPress={() => setSheet(true)} />
          </StickyFooterBar>
        ) : undefined
      }>
      <View style={{ gap: 12 }}>
        <Text variant="bodySmall" color="textMuted">
          Hosts may ask for an ID or other papers before you arrive. Only you and your host can see them.
        </Text>
        {body}
      </View>
      <BottomSheet visible={sheet} onClose={() => setSheet(false)} title="Add a document">
        <View>
          <ListRow icon={FolderOpen} title="Choose a file" subtitle="PDF, Word or image from Files" onPress={choose(pickFromFiles)} />
          <ListRow icon={ImageIcon} title="Photo library" subtitle="Pick a photo of your ID" onPress={choose(pickFromLibrary)} />
          <ListRow icon={Camera} title="Take a photo" subtitle="Use the camera" onPress={choose(pickFromCamera)} />
          <Text variant="caption" color="textSubtle" style={{ padding: 16 }}>
            {DOCUMENT_HINT}.
          </Text>
        </View>
      </BottomSheet>
    </Screen>
  );
}
