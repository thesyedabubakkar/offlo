import React, { useState, useEffect, useMemo } from 'react';
import {
  Bell,
  X,
  Check,
  CheckCheck,
  Clock,
  UserPlus,
  Calendar,
  ArrowRight,
  MessageSquare,
  CheckCircle2,
  Mail,
  Trash2,
  Sparkles,
  Inbox,
  ArrowLeft
} from 'lucide-react';
import { EmailNotification, Member } from '../types';
import { useModalBackNavigation } from '../hooks/useModalBackNavigation';

interface NotificationCenterModalProps {
  isOpen: boolean;
  onClose: () => void;
  notifications: EmailNotification[];
  currentUser: Member;
  onMarkAsRead: (notificationId: string) => void;
  onMarkAllAsRead: () => void;
  onClearNotifications: () => void;
  onDeleteNotification?: (notificationId: string) => void;
  onSelectNotification?: (notification: EmailNotification) => void;
}

export const NotificationCenterModal: React.FC<NotificationCenterModalProps> = ({
  isOpen,
  onClose,
  notifications,
  currentUser,
  onMarkAsRead,
  onMarkAllAsRead,
  onClearNotifications,
  onDeleteNotification,
  onSelectNotification,
}) => {
  useModalBackNavigation(isOpen, onClose);

  // Swipe-down to dismiss on mobile devices
  const [touchStartY, setTouchStartY] = useState<number | null>(null);
  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStartY(e.touches[0].clientY);
  };
  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartY !== null) {
      const diffY = e.changedTouches[0].clientY - touchStartY;
      if (diffY > 75) {
        onClose();
      }
    }
    setTouchStartY(null);
  };

  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  // Prevent background scroll while open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  // Strict user isolation: strictly filter notifications for this user
  const userNotifications = useMemo(() => {
    if (!currentUser) return [];
    const myEmail = (currentUser.email || '').toLowerCase().trim();
    const myName = (currentUser.name || '').toLowerCase().trim();

    return notifications.filter((n) => {
      const targetEmail = (n.toEmail || '').toLowerCase().trim();
      const targetName = (n.toName || '').toLowerCase().trim();

      // Matches if targeted directly to my email or name, or if unassigned general notification
      if (myEmail && targetEmail === myEmail) return true;
      if (myName && targetName === myName) return true;
      return false;
    });
  }, [notifications, currentUser]);

  const unreadCount = useMemo(() => {
    return userNotifications.filter((n) => !n.read).length;
  }, [userNotifications]);

  const displayedNotifications = useMemo(() => {
    if (filter === 'unread') {
      return userNotifications.filter((n) => !n.read);
    }
    return userNotifications;
  }, [userNotifications, filter]);

  if (!isOpen) return null;

  // Format relative timestamp
  const formatTimeAgo = (isoDateStr: string) => {
    try {
      const date = new Date(isoDateStr);
      const now = new Date();
      const diffMs = now.getTime() - date.getTime();
      const diffMins = Math.floor(diffMs / (1000 * 60));
      const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
      const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

      if (diffMins < 1) return 'Just now';
      if (diffMins < 60) return `${diffMins}m ago`;
      if (diffHours < 24) return `${diffHours}h ago`;
      if (diffDays === 1) return 'Yesterday';
      if (diffDays < 7) return `${diffDays}d ago`;
      return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    } catch {
      return 'Recently';
    }
  };

  const getTriggerIcon = (triggerType: string) => {
    switch (triggerType) {
      case 'card_assigned':
        return <UserPlus className="w-4 h-4 text-blue-500" />;
      case 'due_date_set':
        return <Calendar className="w-4 h-4 text-amber-500" />;
      case 'card_moved':
        return <ArrowRight className="w-4 h-4 text-purple-500" />;
      case 'comment_added':
        return <MessageSquare className="w-4 h-4 text-sky-500" />;
      case 'card_completed':
        return <CheckCircle2 className="w-4 h-4 text-emerald-500" />;
      case 'member_invited':
      case 'workspace_invited':
        return <Mail className="w-4 h-4 text-indigo-500" />;
      default:
        return <Bell className="w-4 h-4 text-stone-500" />;
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 overscroll-contain animate-in fade-in duration-150"
      onWheel={(e) => e.stopPropagation()}
      onTouchMove={(e) => e.stopPropagation()}
      onClick={onClose}
    >
      <div
        className="bg-[#FAF8F5] border border-stone-200/90 rounded-t-3xl sm:rounded-2xl w-full max-w-lg shadow-2xl text-stone-800 flex flex-col max-h-[94vh] sm:max-h-[85vh] overflow-hidden overscroll-contain animate-in slide-in-from-bottom-8 sm:zoom-in-95"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile Swipe Grab Handle */}
        <div
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="sm:hidden w-full pt-3 pb-1 flex justify-center cursor-grab active:cursor-grabbing bg-[#F5F1EB]"
        >
          <div className="w-12 h-1.5 bg-stone-300 rounded-full" />
        </div>

        {/* Header */}
        <div
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="p-3 sm:p-5 border-b border-stone-200/80 flex items-center justify-between bg-[#F5F1EB]"
        >
          <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0">
            {/* Dedicated In-App Back Button */}
            <button
              onClick={onClose}
              className="flex items-center gap-1 px-2.5 py-1 text-xs font-bold text-stone-700 bg-white hover:bg-stone-100 active:scale-95 rounded-lg transition-all cursor-pointer border border-stone-200 shadow-xs shrink-0"
              title="Back (Esc / Swipe down)"
            >
              <ArrowLeft className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Back</span>
            </button>

            <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-600 flex items-center justify-center shadow-xs shrink-0">
              <Bell className="w-4 h-4" />
            </div>
            <div className="truncate">
              <div className="flex items-center gap-2 truncate">
                <h3 className="text-base font-bold text-stone-900 tracking-tight truncate">Notifications</h3>
                {unreadCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-amber-500 text-slate-950 shadow-xs shrink-0">
                    {unreadCount} new
                  </span>
                )}
              </div>
              <p className="text-xs text-stone-500 truncate max-w-[220px] sm:max-w-xs">
                For {currentUser.name} ({currentUser.email || 'Workspace User'})
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-200/50 transition cursor-pointer shrink-0"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filter Controls Bar */}
        <div className="px-4 py-2.5 border-b border-stone-100 bg-white flex items-center justify-between text-xs">
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setFilter('all')}
              className={`px-3 py-1 rounded-lg font-semibold transition cursor-pointer ${
                filter === 'all'
                  ? 'bg-stone-900 text-white shadow-xs'
                  : 'text-stone-600 hover:bg-stone-100'
              }`}
            >
              All ({userNotifications.length})
            </button>
            <button
              onClick={() => setFilter('unread')}
              className={`px-3 py-1 rounded-lg font-semibold transition cursor-pointer ${
                filter === 'unread'
                  ? 'bg-stone-900 text-white shadow-xs'
                  : 'text-stone-600 hover:bg-stone-100'
              }`}
            >
              Unread ({unreadCount})
            </button>
          </div>

          <div className="flex items-center gap-2">
            {unreadCount > 0 && (
              <button
                onClick={onMarkAllAsRead}
                className="text-stone-600 hover:text-stone-900 font-semibold flex items-center gap-1 hover:underline cursor-pointer transition"
                title="Mark all as read"
              >
                <CheckCheck className="w-3.5 h-3.5 text-stone-500" />
                <span>Mark read</span>
              </button>
            )}

            {userNotifications.length > 0 && (
              <button
                onClick={onClearNotifications}
                className="text-stone-400 hover:text-rose-600 font-medium flex items-center gap-1 transition cursor-pointer"
                title="Clear all notifications"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Clear</span>
              </button>
            )}
          </div>
        </div>

        {/* Notifications List */}
        <div className="flex-1 overflow-y-auto custom-card-scroll divide-y divide-stone-100 overscroll-contain">
          {displayedNotifications.length === 0 ? (
            <div className="p-12 text-center flex flex-col items-center justify-center space-y-3 text-stone-400">
              <div className="w-14 h-14 rounded-2xl bg-stone-100 flex items-center justify-center text-stone-400">
                <Inbox className="w-7 h-7" />
              </div>
              <p className="text-sm font-semibold text-stone-700">
                {filter === 'unread' ? "You're all caught up!" : 'No notifications yet'}
              </p>
              <p className="text-xs text-stone-400 max-w-xs">
                {filter === 'unread'
                  ? 'There are no unread notifications waiting for you.'
                  : 'When team members assign tasks, update due dates, or leave notes, they will appear here.'}
              </p>
            </div>
          ) : (
            displayedNotifications.map((notif) => (
              <div
                key={notif.id}
                onClick={() => {
                  if (!notif.read) onMarkAsRead(notif.id);
                  if (onSelectNotification) {
                    onSelectNotification(notif);
                    onClose();
                  }
                }}
                className={`p-4 flex items-start gap-3 transition-colors cursor-pointer group hover:bg-stone-50 ${
                  !notif.read ? 'bg-amber-50/40' : 'bg-white'
                }`}
              >
                {/* Unread indicator / Icon */}
                <div className="relative shrink-0 mt-0.5">
                  <div className="w-8 h-8 rounded-xl bg-stone-100 border border-stone-200/70 flex items-center justify-center shadow-xs">
                    {getTriggerIcon(notif.triggerType)}
                  </div>
                  {!notif.read && (
                    <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-amber-500 ring-2 ring-white" />
                  )}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 mb-0.5">
                    <span className="text-xs font-bold text-stone-900 truncate">
                      {notif.cardTitle ? notif.cardTitle : notif.boardTitle}
                    </span>
                    <span className="text-[11px] text-stone-400 shrink-0 font-medium">
                      {formatTimeAgo(notif.sentAt)}
                    </span>
                  </div>

                  <p className="text-xs text-stone-600 line-clamp-2 leading-relaxed">
                    {notif.previewSnippet || notif.subject}
                  </p>

                  <div className="flex items-center gap-2 mt-1.5 text-[11px] text-stone-400">
                    <span className="bg-stone-100 px-1.5 py-0.5 rounded font-medium text-stone-600">
                      {notif.boardTitle}
                    </span>
                    {notif.read && (
                      <span className="flex items-center gap-0.5 text-stone-400">
                        <Check className="w-3 h-3 text-stone-400" />
                        <span>Read</span>
                      </span>
                    )}
                  </div>
                </div>

                {/* Individual Action */}
                <div className="shrink-0 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition">
                  {onDeleteNotification && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteNotification(notif.id);
                      }}
                      className="p-1 text-stone-400 hover:text-rose-600 rounded hover:bg-stone-200/50 transition cursor-pointer"
                      title="Dismiss notification"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="p-3 px-4 border-t border-stone-100 bg-[#FAF8F5] flex items-center justify-between text-xs text-stone-500">
          <span>Real-time in-app activity</span>
          <button
            onClick={onClose}
            className="px-3 py-1 bg-stone-900 hover:bg-stone-800 text-white rounded-lg font-semibold cursor-pointer transition shadow-xs"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
