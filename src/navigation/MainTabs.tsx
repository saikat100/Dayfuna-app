import React from 'react';
import { useAppMode } from '../context/AppModeContext';
import { GuestTabs } from './GuestTabs';
import { HostTabs } from './HostTabs';

/** The `Tabs` route: guest tab set, or the host set when an AGENCY user is in host mode. */
export function MainTabs() {
  const { mode } = useAppMode();
  return mode === 'host' ? <HostTabs /> : <GuestTabs />;
}
