import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AppState } from 'react-native';
import * as chatApi from '../api/chat.api';
import * as notificationApi from '../api/notification.api';
import { useAuth } from './AuthContext';

interface BadgeContextType {
  unreadNotifications: number;
  unreadMessages: number;
  /** Re-poll now (after reading a thread or marking notifications read). */
  refreshBadges: () => Promise<void>;
}

const BadgeContext = createContext<BadgeContextType>({
  unreadNotifications: 0,
  unreadMessages: 0,
  refreshBadges: async () => {},
});

const POLL_MS = 60000;

/** Tab badges: unread notifications and unread chats, polled while the app is in the foreground. */
export function BadgeProvider({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, role } = useAuth();
  const [unreadNotifications, setNotifications] = useState(0);
  const [unreadMessages, setMessages] = useState(0);
  const inFlight = useRef(false);

  const refreshBadges = useCallback(async () => {
    if (!isAuthenticated || inFlight.current) return;
    inFlight.current = true;
    try {
      const mine = role === 'AGENCY' ? 'AGENCY' : 'USER';
      const [count, chats] = await Promise.all([
        notificationApi.getUnreadCount().catch(() => 0),
        (mine === 'AGENCY' ? chatApi.getAgencyChats() : chatApi.getMyChats()).catch(() => []),
      ]);
      setNotifications(count);
      setMessages(chats.filter(c => c.lastMessage && !c.lastMessage.isRead && c.lastMessage.senderType !== mine).length);
    } finally {
      inFlight.current = false;
    }
  }, [isAuthenticated, role]);

  useEffect(() => {
    if (!isAuthenticated) {
      setNotifications(0);
      setMessages(0);
      return;
    }
    refreshBadges();
    const timer = setInterval(refreshBadges, POLL_MS);
    const sub = AppState.addEventListener('change', s => {
      if (s === 'active') refreshBadges();
    });
    return () => {
      clearInterval(timer);
      sub.remove();
    };
  }, [isAuthenticated, refreshBadges]);

  const value = useMemo(
    () => ({ unreadNotifications, unreadMessages, refreshBadges }),
    [unreadNotifications, unreadMessages, refreshBadges],
  );
  return <BadgeContext.Provider value={value}>{children}</BadgeContext.Provider>;
}

export function useBadges(): BadgeContextType {
  return useContext(BadgeContext);
}
