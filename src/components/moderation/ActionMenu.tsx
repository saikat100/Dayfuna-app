import React from 'react';
import { View } from 'react-native';
import type { LucideIcon } from 'lucide-react-native';
import { BottomSheet, ListRow } from '../ui';

export interface MenuAction {
  key: string;
  label: string;
  icon: LucideIcon;
  destructive?: boolean;
  hint?: string;
  onPress: () => void;
}

export interface ActionMenuProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  actions: MenuAction[];
}

/** Small overflow menu in a bottom sheet (report, block, view). Runs the action after the sheet has closed so dialogs and sheets never overlap. */
export function ActionMenu({ visible, onClose, title, actions }: ActionMenuProps) {
  return (
    <BottomSheet visible={visible} onClose={onClose} title={title} scroll={false}>
      <View>
        {actions.map(a => (
          <ListRow
            key={a.key}
            title={a.label}
            icon={a.icon}
            destructive={a.destructive}
            noChevron
            accessibilityHint={a.hint}
            onPress={() => {
              onClose();
              setTimeout(a.onPress, 350);
            }}
          />
        ))}
      </View>
    </BottomSheet>
  );
}
