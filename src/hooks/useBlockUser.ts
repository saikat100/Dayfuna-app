import { useCallback } from 'react';
import { useConfirm, useToast } from '../components/ui';
import * as userApi from '../api/user.api';
import { errorMessage } from '../api/errors';

/**
 * Block flow shared by every entry point: confirm (naming the action), call
 * the API, toast. Resolves true when the user is now blocked.
 */
export function useBlockUser() {
  const confirm = useConfirm();
  const toast = useToast();
  return useCallback(
    async (userId: number, name?: string | null): Promise<boolean> => {
      const who = name?.trim() || 'this user';
      const ok = await confirm({
        title: `Block ${who}?`,
        message: `${who} will not be able to message you, and you will not see their messages. Bookings are not affected. You can unblock them any time in Settings.`,
        confirmLabel: 'Block',
        cancelLabel: 'Cancel',
        destructive: true,
      });
      if (!ok) return false;
      try {
        await userApi.blockUser(userId);
        toast.success(`Blocked ${who}.`);
        return true;
      } catch (e) {
        toast.error(errorMessage(e));
        return false;
      }
    },
    [confirm, toast],
  );
}
