import { createContext, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Bell } from 'lucide-react';
import toast from 'react-hot-toast';
import * as notificationService from '../services/notificationService';
import { useAuth } from '../hooks/useAuth';

export const NotificationsContext = createContext(null);

const POLL_INTERVAL_MS = 20000;
const PAGE_SIZE = 20;
const ALERTS_STORAGE_KEY = 'nexus-notification-alerts';

/** Reads the user's in-app alert preference (defaults to enabled). */
const readAlertsPref = () => {
  try {
    const stored = localStorage.getItem(ALERTS_STORAGE_KEY);
    return stored === null ? true : stored === 'true';
  } catch {
    return true;
  }
};

/**
 * Central notification store.
 * - Loads the user's notifications once authenticated.
 * - Polls a lightweight unread count and only refetches the full list when the
 *   count changes, keeping network traffic low.
 * - Raises an in-app toast the moment a new notification arrives.
 */
export function NotificationsProvider({ children }) {
  const { isAuthenticated } = useAuth();

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [alertsEnabled, setAlertsEnabledState] = useState(readAlertsPref);

  // Ids already surfaced to the user, so toasts only fire for genuinely new ones.
  const seenIdsRef = useRef(new Set());
  const initializedRef = useRef(false);
  const unreadRef = useRef(0);
  // Mirrors `alertsEnabled` so the stable `applyList` callback can read it.
  const alertsRef = useRef(alertsEnabled);

  const setAlertsEnabled = useCallback((value) => {
    alertsRef.current = value;
    setAlertsEnabledState(value);
    try {
      localStorage.setItem(ALERTS_STORAGE_KEY, String(value));
    } catch {
      /* ignore storage errors */
    }
  }, []);

  const applyList = useCallback((list, nextUnread) => {
    if (initializedRef.current && alertsRef.current) {
      list
        .filter((item) => !item.read && !seenIdsRef.current.has(item._id))
        .forEach((item) => {
          toast(item.title, {
            icon: <Bell className="h-5 w-5 text-brand-600 dark:text-brand-300" />,
            duration: 5000,
          });
        });
    }
    list.forEach((item) => seenIdsRef.current.add(item._id));

    initializedRef.current = true;
    setNotifications(list);
    if (typeof nextUnread === 'number') {
      unreadRef.current = nextUnread;
      setUnreadCount(nextUnread);
    }
  }, []);

  const loadList = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await notificationService.listNotifications({ limit: PAGE_SIZE });
      const { notifications: list, unreadCount: unread } = res.data;
      applyList(list, unread);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [applyList]);

  // Reset everything when the session ends.
  const reset = useCallback(() => {
    seenIdsRef.current = new Set();
    initializedRef.current = false;
    unreadRef.current = 0;
    setNotifications([]);
    setUnreadCount(0);
    setError(null);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (!isAuthenticated) {
      reset();
      return undefined;
    }

    loadList();

    // Poll the unread count; refetch the list only when something changed.
    const interval = setInterval(async () => {
      try {
        const res = await notificationService.getUnreadCount();
        if (res.data.unreadCount !== unreadRef.current) await loadList();
      } catch {
        /* transient network errors are ignored; next tick retries */
      }
    }, POLL_INTERVAL_MS);

    return () => clearInterval(interval);
  }, [isAuthenticated, loadList, reset]);

  const markRead = useCallback(
    async (id) => {
      const target = notifications.find((item) => item._id === id);
      if (!target || target.read) return;
      // Optimistic update for instant feedback.
      setNotifications((prev) => prev.map((item) => (item._id === id ? { ...item, read: true } : item)));
      setUnreadCount((prev) => {
        const next = Math.max(0, prev - 1);
        unreadRef.current = next;
        return next;
      });
      try {
        await notificationService.markAsRead(id);
      } catch (err) {
        toast.error(err.message);
        await loadList();
      }
    },
    [notifications, loadList]
  );

  const markAllRead = useCallback(async () => {
    setNotifications((prev) => prev.map((item) => ({ ...item, read: true })));
    setUnreadCount(0);
    unreadRef.current = 0;
    try {
      await notificationService.markAllAsRead();
    } catch (err) {
      toast.error(err.message);
      await loadList();
    }
  }, [loadList]);

  const remove = useCallback(
    async (id) => {
      const target = notifications.find((item) => item._id === id);
      setNotifications((prev) => prev.filter((item) => item._id !== id));
      if (target && !target.read) {
        setUnreadCount((prev) => {
          const next = Math.max(0, prev - 1);
          unreadRef.current = next;
          return next;
        });
      }
      try {
        await notificationService.deleteNotification(id);
      } catch (err) {
        toast.error(err.message);
        await loadList();
      }
    },
    [notifications, loadList]
  );

  const clearAll = useCallback(async () => {
    setNotifications([]);
    setUnreadCount(0);
    unreadRef.current = 0;
    try {
      await notificationService.clearNotifications();
    } catch (err) {
      toast.error(err.message);
      await loadList();
    }
  }, [loadList]);

  const value = useMemo(
    () => ({
      notifications,
      unreadCount,
      loading,
      error,
      alertsEnabled,
      setAlertsEnabled,
      refresh: loadList,
      markRead,
      markAllRead,
      remove,
      clearAll,
    }),
    [
      notifications,
      unreadCount,
      loading,
      error,
      alertsEnabled,
      setAlertsEnabled,
      loadList,
      markRead,
      markAllRead,
      remove,
      clearAll,
    ]
  );

  return <NotificationsContext.Provider value={value}>{children}</NotificationsContext.Provider>;
}
