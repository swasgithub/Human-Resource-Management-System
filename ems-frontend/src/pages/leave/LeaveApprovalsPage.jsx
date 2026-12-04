
import { useCallback, useEffect, useState } from 'react';
import { MdCheckCircle, MdCancel, MdHourglassEmpty } from 'react-icons/md';
import { getMyReviewQueue, approveLeave, rejectLeave } from '../../services/leaveService';
import {
  Card,
  SectionHeader,
  SectionLoading,
  EmptyState,
  ErrorBanner,
  StatusBadge,
  PrimaryButton,
  GhostButton,
  formatDate,
  formatDateTime,
  extractError,
} from '../../components/ui/SharedComponents';
import { useAuth } from '../../context/AuthContext';

// Human-readable label for each role's reviewer description
const REVIEWER_LABELS = {
  MANAGER: 'your direct reports',
  HR: 'Managers',
  ADMIN: 'HR members',
};

export default function LeaveApprovalsPage() {
  const { role } = useAuth();
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actingOn, setActingOn] = useState(null); // leaveId currently being acted on

  const fetchQueue = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getMyReviewQueue();
      setLeaves(res.data || []);
    } catch (err) {
      setError(extractError(err, 'Could not load leave requests.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchQueue();
  }, [fetchQueue]);

  const handleAction = async (leaveId, action) => {
    setActingOn(leaveId);
    try {
      if (action === 'approve') {
        await approveLeave(leaveId);
      } else {
        await rejectLeave(leaveId);
      }
      // Refresh the queue after acting
      await fetchQueue();
    } catch (err) {
      alert(extractError(err, `Could not ${action} leave.`));
    } finally {
      setActingOn(null);
    }
  };

  const reviewingLabel = REVIEWER_LABELS[role] ?? 'employees';

  return (
    <div style={{ padding: '2rem', background: '#080d1a', minHeight: '100vh', maxWidth: '960px', margin: '0 auto' }}>
      {/* Page header */}
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ color: 'white', fontSize: '22px', fontWeight: 700, margin: 0 }}>
          Leave Approvals
        </h1>
        <p style={{ color: '#64748b', fontSize: '13px', marginTop: '4px' }}>
          Pending leave requests from {reviewingLabel} waiting for your review
        </p>
      </div>

      {error && <ErrorBanner message={error} onRetry={fetchQueue} style={{ marginBottom: '1rem' }} />}

      <Card>
        <SectionHeader
          title={`Pending Requests (${leaves.length})`}
        />

        {loading ? (
          <SectionLoading label="Loading pending leaves…" />
        ) : leaves.length === 0 ? (
          <EmptyState
            icon={<MdHourglassEmpty />}
            title="No pending leave requests"
            description={`There are currently no pending requests from ${reviewingLabel}.`}
          />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {leaves.map((leave) => (
              <LeaveRequestCard
                key={leave.id}
                leave={leave}
                acting={actingOn === leave.id}
                onApprove={() => handleAction(leave.id, 'approve')}
                onReject={() => handleAction(leave.id, 'reject')}
              />
            ))}
          </div>
        )}
      </Card>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

function LeaveRequestCard({ leave, acting, onApprove, onReject }) {
  const fullName = [leave.employeeFirstName, leave.employeeLastName]
    .filter(Boolean)
    .join(' ') || `Employee #${leave.employeeId}`;

  // Number of days inclusive
  const start = new Date(leave.startDate + 'T00:00:00');
  const end = new Date(leave.endDate + 'T00:00:00');
  const days = Math.round((end - start) / 86400000) + 1;

  return (
    <div
      style={{
        padding: '16px 18px',
        background: 'rgba(30,45,69,0.3)',
        borderRadius: '12px',
        border: '1px solid #1e2d45',
      }}
    >
      {/* Top row: name + status */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '8px', marginBottom: '10px', flexWrap: 'wrap' }}>
        <div>
          {/* Employee name */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            {/* Avatar */}
            <div
              style={{
                width: '32px', height: '32px', borderRadius: '50%',
                background: 'linear-gradient(135deg, #7c3aed, #ec4899)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: 'white', fontSize: '11px', fontWeight: 700, flexShrink: 0,
              }}
            >
              {fullName.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <p style={{ color: 'white', fontWeight: 600, fontSize: '14px', margin: 0 }}>
                {fullName}
              </p>
              <p style={{ color: '#64748b', fontSize: '11px', margin: 0 }}>
                Employee #{leave.employeeId}
              </p>
            </div>
          </div>
        </div>

        {/* Status badge */}
        <StatusBadge status={leave.status} />
      </div>

      {/* Leave details */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '8px', marginBottom: '10px' }}>
        <Detail label="Leave Type" value={leave.leaveType?.replace(/_/g, ' ')} />
        <Detail label="Duration" value={`${formatDate(leave.startDate)} – ${formatDate(leave.endDate)} (${days} day${days !== 1 ? 's' : ''})`} />
        <Detail label="Applied On" value={formatDateTime(leave.appliedAt)} />
      </div>

      {/* Reason */}
      <div
        style={{
          background: 'rgba(15,23,42,0.5)', borderRadius: '8px',
          padding: '10px 12px', marginBottom: '12px',
          border: '1px solid rgba(30,45,69,0.6)',
        }}
      >
        <p style={{ color: '#64748b', fontSize: '11px', fontWeight: 600, margin: '0 0 4px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
          Reason
        </p>
        <p style={{ color: '#94a3b8', fontSize: '13px', margin: 0 }}>
          {leave.reason || '—'}
        </p>
      </div>

      {/* Action buttons */}
      <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
        <GhostButton
          onClick={onReject}
          disabled={acting}
          style={{ color: '#f87171', borderColor: 'rgba(248,113,113,0.3)' }}
        >
          <MdCancel size={15} />
          Reject
        </GhostButton>
        <PrimaryButton
          onClick={onApprove}
          loading={acting}
          disabled={acting}
          style={{ background: acting ? undefined : 'linear-gradient(135deg, #059669, #047857)' }}
        >
          <MdCheckCircle size={15} />
          Approve
        </PrimaryButton>
      </div>
    </div>
  );
}

function Detail({ label, value }) {
  return (
    <div>
      <p style={{ color: '#475569', fontSize: '10px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', margin: '0 0 2px' }}>
        {label}
      </p>
      <p style={{ color: '#cbd5e1', fontSize: '12px', fontWeight: 500, margin: 0 }}>
        {value || '—'}
      </p>
    </div>
  );
}
