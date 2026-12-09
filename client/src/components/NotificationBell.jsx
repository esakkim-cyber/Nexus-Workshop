import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Activity,
  Bell,
  BellOff,
  CheckCheck,
  CheckCircle2,
  Trash2,
  UserCheck,
  UserPlus,
  X,
} from 'lucide-react';
import Avatar from './Avatar';
import Spinner from './Spinner';
import { useNotifications } from '../hooks/useNotifications';
import { timeAgo } from '../utils/format';

/** Visual treatment per notification type. */
const TYPE_META = {
  task_assigned: { icon: UserPlus, tone: 'text-brand-600 dark:text-brand-300' },
  task_reassigned: { icon: UserCheck, tone: 'text-violet-600 dark:text-violet-300' },
  task_completed: { icon: CheckCircle2, tone: 'text-emerald-600 dark:text-emerald-300' },
  task_status: { icon: Activity, tone: 'text-amber-600 dark:text-amber-300' },
};

const metaFor = (type) => TYPE_META[type] || { icon: Bell, tone: 'text-slate-500 dark:text-slate-300' };

/**
 * Top-bar notification bell.
 * Shows an unread badge and a glass dropdown listing the latest notifications.
 * Opening the panel marks every visible notification as read.
 */
export default function NotificationBell() {
  const navigate = useNavigate();
  const { notifications, unreadCount, loading, refresh, markRead, markAllRead, remove, clearAll } =
    useNotifications();

  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;

    const onClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) setOpen(false);
    };
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };

    document.addEventListener('mousedown', onClickOutside);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onClickOutside);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const handleOpen = () => {
    const nextOpen = !open;
    setOpen(nextOpen);
    if (nextOpen) refresh();
  };

  const handleSelect = async (notification) => {
    await markRead(notification._id);
    setOpen(false);
    navigate('/tasks');
  };

  const handleMarkAll = async () => {
    await markAllRead();
  };

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={handleOpen}
        className="relative rounded-xl border border-white/60 bg-white/50 p-2 text-slate-500 backdrop-blur-md transition hover:bg-white/80 hover:text-brand-600 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-400 dark:hover:bg-white/[0.12] dark:hover:text-brand-300"
        aria-label={`Notifications${unreadCount ? ` (${unreadCount} unread)` : ''}`}
        aria-haspopup="menu"
        aria-expanded={open}
        title="Notifications"
      >
        <Bell className="h-[18px] w-[18px]" />
        {unreadCount > 0 && (
          <>
            <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-gradient-to-br from-rose-500 to-rose-600 px-1 text-[10px] font-bold leading-none text-white ring-2 ring-white dark:ring-slate-950">
              {unreadCount > 99 ? '99+' : unreadCount}
            </span>
            <span
              className="absolute -right-1 -top-1 h-4 w-4 animate-ping rounded-full bg-rose-500/60"
              aria-hidden="true"
            />
          </>
        )}
      </button>

      {open && (
        <div
          role="menu"
          className="glass-strong absolute right-0 mt-2 w-[22rem] max-w-[calc(100vw-2rem)] animate-fade-in overflow-hidden rounded-2xl"
        >
          <div className="flex items-center justify-between gap-2 border-b border-white/50 px-4 py-3 dark:border-white/10">
            <div className="flex items-center gap-2">
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">Notifications</p>
              {unreadCount > 0 && (
                <span className="rounded-full bg-brand-500/15 px-2 py-0.5 text-[11px] font-semibold text-brand-700 dark:text-brand-300">
                  {unreadCount} new
                </span>
              )}
            </div>
            <div className="flex items-center gap-1">
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={handleMarkAll}
                  className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-brand-700 transition hover:bg-brand-500/10 dark:text-brand-300"
                >
                  <CheckCheck className="h-3.5 w-3.5" />
                  Mark all read
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-lg p-1 text-slate-400 transition hover:bg-white/70 hover:text-slate-600 dark:hover:bg-white/[0.1]"
                aria-label="Close notifications"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="max-h-[24rem] overflow-y-auto">
            {loading && notifications.length === 0 ? (
              <div className="flex items-center justify-center gap-2 px-4 py-10 text-sm text-slate-500 dark:text-slate-400">
                <Spinner /> Loading notifications…
              </div>
            ) : notifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-2 px-6 py-12 text-center">
                <span className="tile h-11 w-11 text-slate-400">
                  <BellOff className="h-5 w-5" />
                </span>
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                  You are all caught up
                </p>
                <p className="max-w-[15rem] text-xs text-slate-500 dark:text-slate-400">
                  Task assignments and completion updates will appear here.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-white/40 dark:divide-white/10">
                {notifications.map((notification) => {
                  const { icon: Icon, tone } = metaFor(notification.type);
                  return (
                    <li key={notification._id} className="group relative">
                      <button
                        type="button"
                        onClick={() => handleSelect(notification)}
                        className={`flex w-full items-start gap-3 px-4 py-3 text-left transition hover:bg-white/50 dark:hover:bg-white/[0.06] ${
                          notification.read ? '' : 'bg-brand-500/[0.06] dark:bg-brand-500/[0.08]'
                        }`}
                      >
                        <span className={`tile h-9 w-9 flex-none rounded-xl ${tone}`}>
                          <Icon className="h-[18px] w-[18px]" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center gap-2">
                            <span className="truncate text-sm font-semibold text-slate-800 dark:text-slate-100">
                              {notification.title}
                            </span>
                            {!notification.read && (
                              <span className="h-2 w-2 flex-none rounded-full bg-brand-500" aria-hidden="true" />
                            )}
                          </span>
                          <span className="mt-0.5 block truncate text-xs text-slate-500 dark:text-slate-400">
                            {notification.message}
                          </span>
                          <span className="mt-1 flex items-center gap-2">
                            {notification.actor && (
                              <span className="flex items-center gap-1.5">
                                <Avatar
                                  name={notification.actor.fullName}
                                  size="sm"
                                  src={notification.actor.avatarUrl}
                                  className="!h-5 !w-5 !text-[9px]"
                                />
                                <span className="text-[11px] text-slate-400 dark:text-slate-500">
                                  {notification.actor.fullName}
                                </span>
                              </span>
                            )}
                            <span className="text-[11px] text-slate-400 dark:text-slate-500">
                              {timeAgo(notification.createdAt)}
                            </span>
                          </span>
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={(event) => {
                          event.stopPropagation();
                          remove(notification._id);
                        }}
                        className="absolute right-2 top-2 rounded-lg p-1.5 text-slate-300 opacity-0 transition hover:bg-rose-100/70 hover:text-rose-600 group-hover:opacity-100 dark:text-slate-600 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
                        aria-label={`Delete notification: ${notification.title}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {notifications.length > 0 && (
            <div className="border-t border-white/50 p-1.5 dark:border-white/10">
              <button
                type="button"
                onClick={clearAll}
                className="flex w-full items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-500 transition hover:bg-white/70 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-white/[0.08] dark:hover:text-rose-400"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear all
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
