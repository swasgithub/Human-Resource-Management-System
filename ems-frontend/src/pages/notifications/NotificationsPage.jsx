

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  MdNotifications,
  MdDone,
  MdDoneAll,
  MdDelete,
  MdDeleteSweep,
  MdFilterList,
  MdBeachAccess,
  MdAccessTime,
  MdWorkspaces,
  MdEvent,
  MdCalendarMonth,
  MdSettings,
  MdManageAccounts,
  MdRefresh,
} from 'react-icons/md';
import {
  Card,
  SectionLoading,
  EmptyState,
  ErrorBanner,
  GhostButton,
  PrimaryButton,
  Skeleton,
  formatDateTime,
  extractError,
} from '../../components/ui/SharedComponents';
import {
  getMyNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  deleteAllNotifications,
} from '../../services/notificationService';

// ─── Type config ────────────────────────────────────────────────────────────

const TYPE_CONFIG = {
  LEAVE:      { icon: MdBeachAccess,     color: '#fbbf24', label: 'Leave'      },
  ATTENDANCE: { icon: MdAccessTime,      color: '#60a5fa', label: 'Attendance' },
  PROJECT:    { icon: MdWorkspaces,      color: '#a78bfa', label: 'Project'    },
  MEETING:    { icon: MdEvent,           color: '#34d399', label: 'Meeting'    },
  HOLIDAY:    { icon: MdCalendarMonth,   color: '#f97316', label: 'Holiday'    },
  SYSTEM:     { icon: MdSettings,        color: '#94a3b8', label: 'System'     },
  ACCOUNT:    { icon: MdManageAccounts,  color: '#ec4899', label: 'Account'    },
};

function typeInfo(type) {
  return TYPE_CONFIG[type] || { icon: MdNotifications, color: '#94a3b8', label: type || 'Info' };
}

// ─── Helpers ────────────────────────────────────────────────────────────────

const PAGE_SIZE = 15;

function timeAgo(dtStr) {
  if (!dtStr) return '';
  const diff = Date.now() - new Date(dtStr).getTime();
  const mins  = Math.floor(diff / 60_000);
  const hours = Math.floor(diff / 3_600_000);
  const days  = Math.floor(diff / 86_400_000);
  if (mins < 1)  return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7)  return `${days}d ago`;
  return formatDateTime(dtStr);
}

// ─── Main component ──────────────────────────────────────────────────────────

export default function NotificationsPage() {
  const [items, setItems]           = useState([]);
  const [loading, setLoading]       = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError]           = useState('');
  const [page, setPage]             = useState(0);
  const [hasMore, setHasMore]       = useState(false);
  const [totalElements, setTotalElements] = useState(0);
  const [filter, setFilter]         = useState('ALL'); // 'ALL' | 'UNREAD'
  const [acting, setActing]         = useState(null);  // id of item being acted on
  const [bulkActing, setBulkActing] = useState('');    // 'read-all' | 'delete-all'
  const [confirmClear, setConfirmClear] = useState(false);
  const isMounted = useRef(true);

  // React Strict Mode runs an effect setup/cleanup cycle once extra in development.
  // Reset the guard during setup so the real mount can apply its API response.
  useEffect(() => {
    isMounted.current = true;
    return () => { isMounted.current = false; };
  }, []);

  // ── Load first page ──────────────────────────────────────────────────────
  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    setPage(0);
    try {
      const { data } = await getMyNotifications(0, PAGE_SIZE);
      if (!isMounted.current) return;
      setItems(data.content ?? []);
      setHasMore(!data.last);
      setTotalElements(data.totalElements ?? 0);
    } catch (err) {
      if (isMounted.current) setError(extractError(err, 'Could not load notifications.'));
    } finally {
      if (isMounted.current) setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  // ── Load next page ───────────────────────────────────────────────────────
  const loadMore = async () => {
    setLoadingMore(true);
    const nextPage = page + 1;
    try {
      const { data } = await getMyNotifications(nextPage, PAGE_SIZE);
      if (!isMounted.current) return;
      setItems(prev => [...prev, ...(data.content ?? [])]);
      setPage(nextPage);
      setHasMore(!data.last);
    } catch (err) {
      if (isMounted.current) setError(extractError(err, 'Could not load more notifications.'));
    } finally {
      if (isMounted.current) setLoadingMore(false);
    }
  };

  // Notify sidebar to refresh its unread badge
  const pingSidebar = () => window.dispatchEvent(new Event('notifications-updated'));

  // ── Mark single as read ──────────────────────────────────────────────────
  const handleMarkRead = async (id) => {
    setActing(id);
    try {
      const { data } = await markAsRead(id);
      setItems(prev => prev.map(n => n.id === id ? { ...n, ...data } : n));
      pingSidebar();
    } catch {
      /* silently ignore — not critical */
    } finally {
      setActing(null);
    }
  };

  // ── Delete single ────────────────────────────────────────────────────────
  const handleDelete = async (id) => {
    setActing(id);
    try {
      await deleteNotification(id);
      setItems(prev => {
        const removed = prev.find(n => n.id === id);
        if (removed && !removed.isRead) pingSidebar();
        return prev.filter(n => n.id !== id);
      });
      setTotalElements(prev => Math.max(0, prev - 1));
    } catch (err) {
      setError(extractError(err, 'Could not delete notification.'));
    } finally {
      setActing(null);
    }
  };

  // ── Mark all as read ─────────────────────────────────────────────────────
  const handleMarkAllRead = async () => {
    setBulkActing('read-all');
    try {
      await markAllAsRead();
      setItems(prev => prev.map(n => ({ ...n, isRead: true })));
      pingSidebar();
    } catch (err) {
      setError(extractError(err, 'Could not mark all as read.'));
    } finally {
      setBulkActing('');
    }
  };

  // ── Delete all ───────────────────────────────────────────────────────────
  const handleDeleteAll = async () => {
    setConfirmClear(false);
    setBulkActing('delete-all');
    try {
      await deleteAllNotifications();
      setItems([]);
      setTotalElements(0);
      setHasMore(false);
      pingSidebar();
    } catch (err) {
      setError(extractError(err, 'Could not clear notifications.'));
    } finally {
      setBulkActing('');
    }
  };

  // ── Derived state ────────────────────────────────────────────────────────
  const unreadCount = items.filter(n => !n.isRead).length;
  const displayed   = filter === 'UNREAD' ? items.filter(n => !n.isRead) : items;

  // ────────────────────────────────────────────────────────────────────────
  return (
    <main style={styles.page}>
      {/* Page header */}
      <div style={styles.header}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <h1 style={styles.heading}>Notifications</h1>
            {unreadCount > 0 && (
              <span style={styles.unreadBadge}>{unreadCount} unread</span>
            )}
          </div>
          <p style={styles.subheading}>
            {totalElements === 0 ? 'No notifications yet' : `${totalElements} total notification${totalElements !== 1 ? 's' : ''}`}
          </p>
        </div>

        {/* Header action buttons */}
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <GhostButton onClick={load} disabled={loading} style={{ gap: '6px' }}>
            <MdRefresh size={15} /> Refresh
          </GhostButton>
          {unreadCount > 0 && (
            <GhostButton
              onClick={handleMarkAllRead}
              disabled={bulkActing === 'read-all'}
              style={{ gap: '6px' }}
            >
              <MdDoneAll size={15} />
              {bulkActing === 'read-all' ? 'Marking…' : 'Mark all as read'}
            </GhostButton>
          )}
          {items.length > 0 && (
            <GhostButton
              onClick={() => setConfirmClear(true)}
              disabled={!!bulkActing}
              style={{ gap: '6px', color: '#f87171', borderColor: 'rgba(248,113,113,0.3)' }}
            >
              <MdDeleteSweep size={15} />
              {bulkActing === 'delete-all' ? 'Clearing…' : 'Clear all'}
            </GhostButton>
          )}
        </div>
      </div>

      {/* Error */}
      {error && (
        <ErrorBanner message={error} onRetry={load} />
      )}

      {/* Filter tabs */}
      <div style={styles.tabs}>
        {['ALL', 'UNREAD'].map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            style={{
              ...styles.tab,
              ...(filter === f ? styles.tabActive : {}),
            }}
          >
            {f === 'ALL' ? 'All' : `Unread${unreadCount > 0 ? ` (${unreadCount})` : ''}`}
          </button>
        ))}
      </div>

      {/* Confirm clear all */}
      {confirmClear && (
        <ConfirmBanner
          message="Delete all notifications? This cannot be undone."
          onConfirm={handleDeleteAll}
          onCancel={() => setConfirmClear(false)}
        />
      )}

      {/* List */}
      <Card style={{ padding: 0, overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: '1rem 1.25rem', display: 'flex', flexDirection: 'column', gap: '0' }}>
            {[1, 2, 3, 4, 5].map((n) => (
              <div
                key={n}
                style={{
                  display: 'flex', alignItems: 'flex-start', gap: '14px',
                  padding: '16px 20px',
                  borderBottom: n < 5 ? '1px solid #1e2d45' : 'none',
                }}
              >
                {/* Icon circle placeholder */}
                <Skeleton width={40} height={40} radius={10} style={{ flexShrink: 0 }} />
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <Skeleton width="55%" height={13} />
                  <Skeleton width="80%" height={11} />
                  <Skeleton width="30%" height={10} />
                </div>
              </div>
            ))}
          </div>
        ) : displayed.length === 0 ? (
          <EmptyState
            icon={<MdNotifications />}
            title={filter === 'UNREAD' ? 'No unread notifications' : 'No notifications yet'}
            description={
              filter === 'UNREAD'
                ? 'Switch to "All" to see your full history.'
                : 'You\'re all caught up! Notifications will appear here.'
            }
          />
        ) : (
          <ul style={styles.list}>
            {displayed.map((notif, idx) => (
              <NotifItem
                key={notif.id}
                notif={notif}
                isLast={idx === displayed.length - 1}
                acting={acting === notif.id}
                onMarkRead={() => handleMarkRead(notif.id)}
                onDelete={() => handleDelete(notif.id)}
              />
            ))}
          </ul>
        )}
      </Card>

      {/* Load more */}
      {hasMore && filter === 'ALL' && !loading && (
        <div style={{ display: 'flex', justifyContent: 'center', marginTop: '1rem' }}>
          <GhostButton onClick={loadMore} disabled={loadingMore} style={{ padding: '10px 24px' }}>
            {loadingMore ? 'Loading…' : 'Load more'}
          </GhostButton>
        </div>
      )}

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </main>
  );
}

// ─── Notification item ───────────────────────────────────────────────────────

function NotifItem({ notif, isLast, acting, onMarkRead, onDelete }) {
  const { icon: Icon, color, label } = typeInfo(notif.notificationType);
  const isUnread = !notif.isRead;

  return (
    <li
      style={{
        ...styles.item,
        background: isUnread ? 'rgba(124,58,237,0.06)' : 'transparent',
        borderBottom: isLast ? 'none' : '1px solid #1e2d45',
        opacity: acting ? 0.6 : 1,
        transition: 'opacity 0.2s, background 0.2s',
      }}
    >
      {/* Unread dot */}
      <div style={{ position: 'relative', flexShrink: 0 }}>
        {/* Type icon circle */}
        <div
          style={{
            width: 40, height: 40, borderRadius: '50%',
            background: `${color}18`,
            border: `1px solid ${color}40`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <Icon style={{ color, fontSize: '18px' }} />
        </div>
        {isUnread && (
          <span
            style={{
              position: 'absolute', top: 0, right: 0,
              width: 9, height: 9, borderRadius: '50%',
              background: '#7c3aed', border: '2px solid #111827',
            }}
          />
        )}
      </div>

      {/* Content */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '8px' }}>
          <div style={{ minWidth: 0 }}>
            {/* Type tag + title */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap', marginBottom: '3px' }}>
              <span style={{ ...styles.typeTag, color, borderColor: `${color}40`, background: `${color}12` }}>
                {label}
              </span>
              <span style={{ color: isUnread ? '#e2e8f0' : '#94a3b8', fontWeight: isUnread ? 600 : 500, fontSize: '13px' }}>
                {notif.title}
              </span>
            </div>
            {/* Message */}
            <p style={{ color: '#64748b', fontSize: '12px', margin: '0 0 6px', lineHeight: 1.5 }}>
              {notif.message}
            </p>
            {/* Timestamp */}
            <span style={{ color: '#334155', fontSize: '11px' }}>
              {timeAgo(notif.createdAt)}
            </span>
          </div>

          {/* Actions */}
          <div style={{ display: 'flex', gap: '6px', flexShrink: 0, marginTop: '2px' }}>
            {isUnread && (
              <ActionBtn
                title="Mark as read"
                onClick={onMarkRead}
                disabled={acting}
              >
                <MdDone size={15} />
              </ActionBtn>
            )}
            <ActionBtn
              title="Delete"
              onClick={onDelete}
              disabled={acting}
              danger
            >
              <MdDelete size={15} />
            </ActionBtn>
          </div>
        </div>
      </div>
    </li>
  );
}

// ─── Small helpers ────────────────────────────────────────────────────────────

function ActionBtn({ children, onClick, title, disabled, danger }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      title={title}
      style={{
        width: 28, height: 28, borderRadius: '8px',
        border: `1px solid ${danger ? 'rgba(248,113,113,0.25)' : '#1e2d45'}`,
        background: danger ? 'rgba(248,113,113,0.08)' : 'rgba(30,45,69,0.4)',
        color: danger ? '#f87171' : '#64748b',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        cursor: disabled ? 'not-allowed' : 'pointer',
        transition: 'background 0.15s, color 0.15s',
        flexShrink: 0,
      }}
    >
      {children}
    </button>
  );
}

function ConfirmBanner({ message, onConfirm, onCancel }) {
  return (
    <div
      style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        gap: '1rem', flexWrap: 'wrap',
        background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.25)',
        borderRadius: '12px', padding: '12px 16px', marginBottom: '1rem',
        color: '#fca5a5', fontSize: '13px',
      }}
    >
      <span>⚠ {message}</span>
      <div style={{ display: 'flex', gap: '8px' }}>
        <GhostButton onClick={onCancel}>Cancel</GhostButton>
        <PrimaryButton
          onClick={onConfirm}
          style={{ background: 'linear-gradient(135deg,#dc2626,#b91c1c)', gap: '5px' }}
        >
          <MdDeleteSweep size={14} /> Yes, delete all
        </PrimaryButton>
      </div>
    </div>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = {
  page: {
    padding: '2rem',
    background: '#080d1a',
    minHeight: '100vh',
    maxWidth: '860px',
    margin: '0 auto',
    display: 'flex',
    flexDirection: 'column',
    gap: '1.25rem',
  },
  header: {
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: '1rem',
  },
  heading: {
    color: 'white',
    fontSize: '22px',
    fontWeight: 700,
    margin: 0,
  },
  subheading: {
    color: '#64748b',
    fontSize: '13px',
    margin: '4px 0 0',
  },
  unreadBadge: {
    padding: '2px 10px',
    borderRadius: '20px',
    background: 'rgba(124,58,237,0.2)',
    border: '1px solid rgba(124,58,237,0.4)',
    color: '#a78bfa',
    fontSize: '11px',
    fontWeight: 700,
    letterSpacing: '0.03em',
  },
  tabs: {
    display: 'flex',
    gap: '4px',
    background: 'rgba(15,23,42,0.6)',
    border: '1px solid #1e2d45',
    borderRadius: '12px',
    padding: '4px',
    width: 'fit-content',
  },
  tab: {
    padding: '7px 20px',
    borderRadius: '9px',
    border: 'none',
    background: 'transparent',
    color: '#64748b',
    fontSize: '13px',
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'background 0.2s, color 0.2s',
  },
  tabActive: {
    background: 'rgba(124,58,237,0.2)',
    color: '#a78bfa',
    fontWeight: 600,
  },
  list: {
    listStyle: 'none',
    margin: 0,
    padding: 0,
  },
  item: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '14px',
    padding: '16px 20px',
  },
  typeTag: {
    display: 'inline-block',
    padding: '1px 8px',
    borderRadius: '20px',
    border: '1px solid',
    fontSize: '10px',
    fontWeight: 700,
    letterSpacing: '0.05em',
    textTransform: 'uppercase',
    whiteSpace: 'nowrap',
  },
};
