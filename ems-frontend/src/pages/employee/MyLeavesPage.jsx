
import { useEffect, useState, useCallback } from 'react';
import { MdAdd, MdClose, MdBeachAccess } from 'react-icons/md';
import { getEmployeeLeaves } from '../../services/EmployeeService';
import { applyLeave, cancelLeave } from '../../services/leaveService';
import {
  Card, SectionHeader, SectionLoading, EmptyState, ErrorBanner,
  StatusBadge, PrimaryButton, GhostButton, ConfirmModal, SkeletonCard,
  formatDate, formatDateTime, extractError,
} from '../../components/ui/SharedComponents';
import { useAuth } from '../../context/AuthContext';

const LEAVE_TYPES = ['SICK', 'CASUAL', 'EARNED', 'MATERNITY', 'PATERNITY', 'UNPAID'];

// Annual paid-leave policy. Pending requests reserve days so employees do not
// accidentally request more leave than their remaining entitlement.
const ANNUAL_LEAVE_ENTITLEMENTS = {
  CASUAL: 10,
  SICK: 10,
  EARNED: 15,
};

const BALANCE_STATUSES = new Set(['PENDING', 'APPROVED']);

function getDaysInLeaveYear(leave, year) {
  if (!leave.startDate || !leave.endDate) return 0;

  const leaveStart = new Date(`${leave.startDate}T00:00:00`);
  const leaveEnd = new Date(`${leave.endDate}T00:00:00`);
  const yearStart = new Date(year, 0, 1);
  const yearEnd = new Date(year, 11, 31);
  const start = leaveStart > yearStart ? leaveStart : yearStart;
  const end = leaveEnd < yearEnd ? leaveEnd : yearEnd;

  if (start > end) return 0;
  return Math.floor((end - start) / 86_400_000) + 1;
}

function getLeaveBalances(leaves, year = new Date().getFullYear()) {
  return Object.entries(ANNUAL_LEAVE_ENTITLEMENTS).map(([leaveType, entitlement]) => {
    const used = leaves.reduce((total, leave) => (
      leave.leaveType === leaveType && BALANCE_STATUSES.has(leave.status)
        ? total + getDaysInLeaveYear(leave, year)
        : total
    ), 0);

    return { leaveType, entitlement, used, remaining: Math.max(0, entitlement - used) };
  });
}

export default function MyLeavesPage() {
  const { user } = useAuth();
  const employeeId = user?.employeeId;

  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [confirmCancelId, setConfirmCancelId] = useState(null);
  const [cancelError, setCancelError] = useState('');
  const leaveBalances = getLeaveBalances(leaves);

  const fetchLeaves = useCallback(async () => {
    if (!employeeId) return;
    setLoading(true);
    setError('');
    try {
      const res = await getEmployeeLeaves(employeeId);
      setLeaves(res.data || []);
    } catch (err) {
      setError(extractError(err, 'Could not load leave data.'));
    } finally {
      setLoading(false);
    }
  }, [employeeId]);

  useEffect(() => { fetchLeaves(); }, [fetchLeaves]);

  const handleApply = async (formData) => {
    await applyLeave({ ...formData, employeeId });
    setShowForm(false);
    await fetchLeaves();
  };

  const handleCancel = async (leaveId) => {
    setConfirmCancelId(leaveId);
  };

  const confirmCancel = async () => {
    const leaveId = confirmCancelId;
    setConfirmCancelId(null);
    setCancelError('');
    try {
      await cancelLeave(leaveId, employeeId);
      await fetchLeaves();
    } catch (err) {
      setCancelError(extractError(err, 'Could not cancel leave.'));
    }
  };

  return (
    <div style={{ padding: '2rem', background: '#080d1a', minHeight: '100vh', maxWidth: '900px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ color: 'white', fontSize: '22px', fontWeight: 700, margin: 0 }}>My Leaves</h1>
          <p style={{ color: '#64748b', fontSize: '13px', marginTop: '4px' }}>
            Manage your leave requests
          </p>
        </div>
        <PrimaryButton onClick={() => setShowForm(true)}>
          <MdAdd size={16} />
          Apply Leave
        </PrimaryButton>
      </div>

      {/* Apply Leave Modal */}
      {showForm && (
        <ApplyLeaveForm
          onSubmit={handleApply}
          onClose={() => setShowForm(false)}
        />
      )}

      {/* Confirm cancel modal */}
      <ConfirmModal
        isOpen={confirmCancelId !== null}
        title="Cancel Leave Request?"
        message="This action cannot be undone. Are you sure you want to cancel this leave request?"
        confirmLabel="Yes, Cancel Leave"
        confirmDanger
        onConfirm={confirmCancel}
        onCancel={() => setConfirmCancelId(null)}
      />

      {error && <ErrorBanner message={error} onRetry={fetchLeaves} style={{ marginBottom: '1rem' }} />}
      {cancelError && <ErrorBanner message={cancelError} style={{ marginBottom: '1rem' }} />}

      {/* Annual balance counts approved leave and reserves pending requests. */}
      {!loading && (
        <section aria-label="Annual leave balances" style={{ marginBottom: '1.5rem' }}>
          <p style={{ color: '#94a3b8', fontSize: '12px', margin: '0 0 8px' }}>
            Annual leave balance · pending requests are included
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '0.75rem' }}>
            {leaveBalances.map(({ leaveType, entitlement, used, remaining }) => (
              <Card key={leaveType} style={{ padding: '16px' }}>
                <p style={{ color: '#94a3b8', fontSize: '12px', margin: '0 0 8px' }}>
                  {leaveType[0] + leaveType.slice(1).toLowerCase()} Leave
                </p>
                <p style={{ color: 'white', fontSize: '22px', fontWeight: 700, margin: 0 }}>
                  {remaining} {remaining === 1 ? 'day' : 'days'} remaining
                </p>
                <p style={{ color: '#64748b', fontSize: '11px', margin: '6px 0 0' }}>
                  {used} of {entitlement} days used or requested
                </p>
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* Leaves list */}
      <Card>
        <SectionHeader title={`Leave Requests (${leaves.length})`} />
        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {[1, 2, 3].map((n) => <SkeletonCard key={n} rows={2} />)}
          </div>
        ) : leaves.length === 0 ? (
          <EmptyState
            icon={<MdBeachAccess />}
            title="No leave requests yet."
            description='Click "Apply Leave" to submit your first leave request.'
          />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {leaves.map((leave) => (
              <div
                key={leave.id}
                style={{
                  padding: '14px 16px', background: 'rgba(30,45,69,0.3)',
                  borderRadius: '12px', border: '1px solid #1e2d45',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '8px', marginBottom: '8px' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                      <span style={{ color: 'white', fontWeight: 600, fontSize: '13px' }}>
                        {leave.leaveType?.replace(/_/g, ' ')} Leave
                      </span>
                      <StatusBadge status={leave.status} />
                    </div>
                    <p style={{ color: '#64748b', fontSize: '12px', margin: 0 }}>
                      {formatDate(leave.startDate)} – {formatDate(leave.endDate)}
                    </p>
                  </div>
                  {leave.status === 'PENDING' && (
                    <GhostButton
                      onClick={() => handleCancel(leave.id)}
                      style={{ color: '#f87171', borderColor: 'rgba(248,113,113,0.3)', flexShrink: 0 }}
                    >
                      Cancel
                    </GhostButton>
                  )}
                </div>
                <p style={{ color: '#94a3b8', fontSize: '12px', margin: '0 0 6px' }}>
                  {leave.reason}
                </p>
                <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                  <span style={{ color: '#334155', fontSize: '11px' }}>
                    Applied: {formatDateTime(leave.appliedAt)}
                  </span>
                  {leave.reviewedAt && (
                    <span style={{ color: '#334155', fontSize: '11px' }}>
                      Reviewed: {formatDateTime(leave.reviewedAt)}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

function ApplyLeaveForm({ onSubmit, onClose }) {
  const today = new Date().toISOString().slice(0, 10);
  const [form, setForm] = useState({
    leaveType: 'CASUAL',
    startDate: today,
    endDate: today,
    reason: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (!form.reason.trim()) {
      setError('Reason is required.');
      return;
    }
    if (form.startDate > form.endDate) {
      setError('Start date cannot be after end date.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await onSubmit(form);
    } catch (err) {
      setError(extractError(err, 'Failed to apply for leave.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        zIndex: 1000, padding: '1rem',
      }}
    >
      <div
        style={{
          background: '#111827', border: '1px solid #1e2d45', borderRadius: '20px',
          padding: '2rem', width: '100%', maxWidth: '480px',
          maxHeight: '90vh', overflowY: 'auto',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
          <h2 style={{ color: 'white', fontSize: '18px', fontWeight: 600, margin: 0 }}>Apply for Leave</h2>
          <button onClick={onClose} type="button" aria-label="Close" style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', padding: 0 }}>
            <MdClose size={22} />
          </button>
        </div>

        {error && <ErrorBanner message={error} />}

        <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: error ? '1rem' : 0 }}>
          <FormField label="Leave Type">
            <select name="leaveType" value={form.leaveType} onChange={change} style={selectStyle}>
              {LEAVE_TYPES.map((t) => (
                <option key={t} value={t} style={{ background: '#111827' }}>{t.replace(/_/g, ' ')}</option>
              ))}
            </select>
          </FormField>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <FormField label="Start Date">
              <input name="startDate" type="date" value={form.startDate} onChange={change} required style={inputStyle} />
            </FormField>
            <FormField label="End Date">
              <input name="endDate" type="date" value={form.endDate} min={form.startDate} onChange={change} required style={inputStyle} />
            </FormField>
          </div>

          <FormField label="Reason">
            <textarea
              name="reason"
              value={form.reason}
              onChange={change}
              placeholder="Enter reason for leave…"
              required
              rows={3}
              style={{ ...inputStyle, resize: 'vertical', minHeight: '80px', fontFamily: 'inherit' }}
            />
          </FormField>

          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
            <GhostButton type="button" onClick={onClose}>Cancel</GhostButton>
            <PrimaryButton type="submit" loading={loading}>Submit Application</PrimaryButton>
          </div>
        </form>
      </div>
    </div>
  );
}

function FormField({ label, children }) {
  return (
    <div>
      <label style={{ color: '#94a3b8', fontSize: '12px', fontWeight: 500, display: 'block', marginBottom: '6px' }}>
        {label}
      </label>
      {children}
    </div>
  );
}

const inputStyle = {
  width: '100%', padding: '10px 12px',
  background: 'rgba(30,45,69,0.4)', border: '1px solid #1e2d45',
  borderRadius: '10px', color: 'white', fontSize: '13px', outline: 'none',
  fontFamily: 'inherit',
};

const selectStyle = {
  ...inputStyle,
  appearance: 'none',
};
