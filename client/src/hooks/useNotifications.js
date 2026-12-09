import { useContext } from 'react';
import { NotificationsContext } from '../context/NotificationsContext';

/** Access the notification store (list, unread count and actions). */
export const useNotifications = () => {
  const context = useContext(NotificationsContext);
  if (!context) throw new Error('useNotifications must be used within a NotificationsProvider');
  return context;
};
