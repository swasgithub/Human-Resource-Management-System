

/** Loading spinner */
export function Spinner({ size = 20, color = '#a78bfa' }) {
  return (
    <>
      <span
        style={{
          display: 'inline-block',
          width: size,
          height: size,
          borderRadius: '50%',
          border: `2px solid rgba(167,139,250,0.2)`,
          borderTopColor: color,
          animation: 'spin 0.8s linear infinite',
        }}
      />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </>
  );
}

/** Section loading state */
export function SectionLoading({ label }) {
  return (
    <div
      style={{
        display: 'flex', alignItems: 'center', gap: '10px',
        color: '#64748b', fontSize: '13px', padding: '1.5rem 0',
      }}
    >
      <Spinner size={16} />
      {label || 'Loading…'}
    </div>
  );
}


export function Skeleton({ width = '100%', height = 16, radius = 6, style: extra }) {
  return (
    <div
      className="skeleton-shimmer"
      style={{ width, height, borderRadius: radius, flexShrink: 0, ...extra }}
    />
  );
}


export function SkeletonCard({ rows = 3 }) {
  return (
    <div
      style={{
        padding: '14px 16px',
        background: 'rgba(30,45,69,0.3)',
        borderRadius: '12px',
        border: '1px solid #1e2d45',
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
      }}
    >
      {/* Header row: title + badge placeholder */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
        <Skeleton width="45%" height={14} />
        <Skeleton width={60} height={22} radius={20} />
      </div>
      {/* Content rows */}
      {Array.from({ length: rows }).map((_, i) => (
        <Skeleton key={i} width={i === rows - 1 ? '60%' : '90%'} height={12} />
      ))}
    </div>
  );
}

/** Empty state — no data */
export function EmptyState({ icon, title, description }) {
  return (
    <div
      style={{
        textAlign: 'center', padding: '2.5rem 1rem',
        color: '#475569',
      }}
    >
      {icon && (
        <div style={{ fontSize: '36px', marginBottom: '12px', opacity: 0.5 }}>{icon}</div>
      )}
      <p style={{ color: '#64748b', fontWeight: 500, fontSize: '14px', marginBottom: '6px' }}>
        {title}
      </p>
      {description && (
        <p style={{ color: '#334155', fontSize: '12px' }}>{description}</p>
      )}
    </div>
  );
}

/** Error banner */
export function ErrorBanner({ message, onRetry }) {
  return (
    <div
      style={{
        background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)',
        borderRadius: '10px', padding: '12px 14px', color: '#f87171',
        fontSize: '13px', display: 'flex', alignItems: 'center', gap: '8px',
      }}
    >
      <span>⚠</span>
      <span style={{ flex: 1 }}>{message}</span>
      {onRetry && (
        <button
          onClick={onRetry}
          style={{
            background: 'none', border: 'none', color: '#f87171', cursor: 'pointer',
            fontSize: '12px', textDecoration: 'underline', padding: 0,
          }}
        >
          Retry
        </button>
      )}
    </div>
  );
}

/** Card wrapper matching the app's dark theme */
export function Card({ children, style }) {
  return (
    <div
      style={{
        background: '#111827',
        border: '1px solid #1e2d45',
        borderRadius: '16px',
        padding: '1.5rem',
        ...style,
      }}
    >
      {children}
    </div>
  );
}

/** Section header */
export function SectionHeader({ title, action }) {
  return (
    <div
      style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        marginBottom: '1.25rem',
      }}
    >
      <h2
        style={{
          color: 'white', fontSize: '15px', fontWeight: 600, margin: 0,
        }}
      >
        {title}
      </h2>
      {action}
    </div>
  );
}

/** Status badge */
export function StatusBadge({ status }) {
  const styles = {
    PENDING:   { color: '#fbbf24', bg: 'rgba(251,191,36,0.1)',  border: 'rgba(251,191,36,0.25)' },
    APPROVED:  { color: '#34d399', bg: 'rgba(52,211,153,0.1)',  border: 'rgba(52,211,153,0.25)' },
    REJECTED:  { color: '#f87171', bg: 'rgba(248,113,113,0.1)', border: 'rgba(248,113,113,0.25)' },
    CANCELLED: { color: '#94a3b8', bg: 'rgba(148,163,184,0.1)', border: 'rgba(148,163,184,0.25)' },
    PRESENT:   { color: '#34d399', bg: 'rgba(52,211,153,0.1)',  border: 'rgba(52,211,153,0.25)' },
    ABSENT:    { color: '#f87171', bg: 'rgba(248,113,113,0.1)', border: 'rgba(248,113,113,0.25)' },
    SCHEDULED: { color: '#60a5fa', bg: 'rgba(96,165,250,0.1)',  border: 'rgba(96,165,250,0.25)' },
    COMPLETED: { color: '#34d399', bg: 'rgba(52,211,153,0.1)',  border: 'rgba(52,211,153,0.25)' },
    CANCELLED_MTG: { color: '#94a3b8', bg: 'rgba(148,163,184,0.1)', border: 'rgba(148,163,184,0.25)' },
    IN_PROGRESS: { color: '#a78bfa', bg: 'rgba(167,139,250,0.1)', border: 'rgba(167,139,250,0.25)' },
    PLANNING:  { color: '#60a5fa', bg: 'rgba(96,165,250,0.1)',  border: 'rgba(96,165,250,0.25)' },
    COMPLETED_PROJ: { color: '#34d399', bg: 'rgba(52,211,153,0.1)', border: 'rgba(52,211,153,0.25)' },
    ON_HOLD:   { color: '#fbbf24', bg: 'rgba(251,191,36,0.1)',  border: 'rgba(251,191,36,0.25)' },
    HIGH:      { color: '#f87171', bg: 'rgba(248,113,113,0.1)', border: 'rgba(248,113,113,0.25)' },
    MEDIUM:    { color: '#fbbf24', bg: 'rgba(251,191,36,0.1)',  border: 'rgba(251,191,36,0.25)' },
    LOW:       { color: '#34d399', bg: 'rgba(52,211,153,0.1)',  border: 'rgba(52,211,153,0.25)' },
    CRITICAL:  { color: '#ef4444', bg: 'rgba(239,68,68,0.1)',   border: 'rgba(239,68,68,0.25)' },
  };
  const s = styles[status] || { color: '#94a3b8', bg: 'rgba(148,163,184,0.1)', border: 'rgba(148,163,184,0.25)' };
  return (
    <span
      role="status"
      aria-label={`Status: ${status.replace(/_/g, ' ')}`}
      style={{
        display: 'inline-flex', alignItems: 'center', gap: '5px',
        padding: '3px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: 600,
        color: s.color, background: s.bg, border: `1px solid ${s.border}`,
        textTransform: 'uppercase', letterSpacing: '0.04em', whiteSpace: 'nowrap',
      }}
    >
      <span
        style={{
          width: 5, height: 5, borderRadius: '50%', background: s.color, flexShrink: 0,
        }}
      />
      {status.replace(/_/g, ' ')}
    </span>
  );
}

/** Avatar circle */
export function Avatar({ name, size = 36, style: extraStyle }) {
  const initials = (name || '?')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('');
  return (
    <div
      style={{
        width: size, height: size, borderRadius: '50%',
        background: 'linear-gradient(135deg, #7c3aed, #ec4899)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        color: 'white', fontSize: Math.floor(size * 0.38) + 'px', fontWeight: 700,
        flexShrink: 0, ...extraStyle,
      }}
    >
      {initials}
    </div>
  );
}

/** Primary action button */
export function PrimaryButton({ children, onClick, disabled, loading: isLoading, type = 'button', style: extra }) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || isLoading}
      style={{
        display: 'inline-flex', alignItems: 'center', gap: '6px',
        padding: '8px 16px', borderRadius: '10px', border: 'none',
        background: (disabled || isLoading) ? 'rgba(124,58,237,0.3)' : 'linear-gradient(135deg, #7c3aed, #4f46e5)',
        color: 'white', fontSize: '13px', fontWeight: 600,
        cursor: (disabled || isLoading) ? 'not-allowed' : 'pointer',
        transition: 'opacity 0.2s',
        ...extra,
      }}
    >
      {isLoading && <Spinner size={13} color="white" />}
      {children}
    </button>
  );
}

/** Ghost button */
export function GhostButton({ children, onClick, disabled, type = 'button', style: extra }) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      style={{
        display: 'inline-flex', alignItems: 'center', gap: '6px',
        padding: '7px 14px', borderRadius: '10px',
        border: '1px solid #1e2d45',
        background: 'rgba(30,45,69,0.4)',
        color: '#94a3b8', fontSize: '12px', fontWeight: 500,
        cursor: disabled ? 'not-allowed' : 'pointer',
        transition: 'border-color 0.2s, color 0.2s',
        ...extra,
      }}
    >
      {children}
    </button>
  );
}

/** Format a date string nicely */
export function formatDate(dateStr) {
  if (!dateStr) return '—';
  return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric',
  });
}

/** Format a datetime string */
export function formatDateTime(dtStr) {
  if (!dtStr) return '—';
  return new Date(dtStr).toLocaleString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

/** Format a time string like "09:30:00" → "09:30 AM" */
export function formatTime(timeStr) {
  if (!timeStr) return '—';
  const [h, m] = timeStr.split(':').map(Number);
  const period = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 || 12;
  return `${String(hour12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${period}`;
}


export function ConfirmModal({
  isOpen,
  title = 'Are you sure?',
  message,
  confirmLabel = 'Confirm',
  confirmDanger = false,
  onConfirm,
  onCancel,
}) {
  if (!isOpen) return null;
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
      style={{
        position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        zIndex: 1100, padding: '1rem',
      }}
      onClick={(e) => { if (e.target === e.currentTarget) onCancel?.(); }}
    >
      <div
        style={{
          background: '#111827', border: '1px solid #1e2d45', borderRadius: '16px',
          padding: '1.75rem', width: '100%', maxWidth: '400px',
        }}
      >
        <h3
          id="confirm-modal-title"
          style={{ color: 'white', fontSize: '16px', fontWeight: 600, margin: '0 0 0.5rem' }}
        >
          {title}
        </h3>
        {message && (
          <p style={{ color: '#94a3b8', fontSize: '13px', margin: '0 0 1.5rem', lineHeight: 1.6 }}>
            {message}
          </p>
        )}
        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
          <button
            type="button"
            onClick={onCancel}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: '6px',
              padding: '7px 16px', borderRadius: '10px',
              border: '1px solid #1e2d45', background: 'rgba(30,45,69,0.4)',
              color: '#94a3b8', fontSize: '13px', fontWeight: 500, cursor: 'pointer',
            }}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: '6px',
              padding: '8px 16px', borderRadius: '10px', border: 'none',
              background: confirmDanger
                ? 'linear-gradient(135deg, #dc2626, #b91c1c)'
                : 'linear-gradient(135deg, #7c3aed, #4f46e5)',
              color: 'white', fontSize: '13px', fontWeight: 600, cursor: 'pointer',
            }}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

/** Extract error message from Axios error */
export function extractError(err, fallback = 'An error occurred. Please try again.') {
  const data = err?.response?.data;
  if (!data) return err?.message || fallback;
  if (typeof data === 'string') return data;
  if (data.message) return data.message;
  if (data.error) return data.error;
  // Validation errors might be an object
  const vals = Object.values(data);
  if (vals.length) return vals.join(' ');
  return fallback;
}
