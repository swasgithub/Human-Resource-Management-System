
import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MdAdd, MdClose, MdPeople, MdEvent } from 'react-icons/md';
import { createMeeting, getInvitableEmployees } from '../../services/meetingService';
import {
  Card, SectionHeader, SectionLoading, ErrorBanner,
  PrimaryButton, GhostButton, extractError,
} from '../../components/ui/SharedComponents';
import { useAuth } from '../../context/AuthContext';

const MEETING_TYPES = ['TEAM', 'ONE_ON_ONE', 'ALL_HANDS', 'CLIENT', 'OTHER'];

const today = new Date().toISOString().slice(0, 10);

const emptyForm = {
  title: '',
  description: '',
  meetingDate: today,
  startTime: '09:00',
  endTime: '10:00',
  location: '',
  meetingType: 'TEAM',
};

export default function CreateMeetingPage() {
  const { user, role } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState(emptyForm);
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [employees, setEmployees] = useState([]);
  const [empLoading, setEmpLoading] = useState(true);
  const [empError, setEmpError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // Load the employees this user is allowed to invite
  const loadEmployees = useCallback(async () => {
    setEmpLoading(true);
    setEmpError('');
    try {
      const res = await getInvitableEmployees();
      setEmployees(res.data || []);
    } catch (err) {
      setEmpError(extractError(err, 'Could not load the employee list.'));
    } finally {
      setEmpLoading(false);
    }
  }, []);

  useEffect(() => { loadEmployees(); }, [loadEmployees]);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const toggleEmployee = (id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');

    // Basic time validation
    if (form.startTime >= form.endTime) {
      setSubmitError('Start time must be before end time.');
      return;
    }

    setSubmitting(true);
    try {
      await createMeeting({
        ...form,
        participantIds: Array.from(selectedIds),
      });
      navigate('/my-meetings');
    } catch (err) {
      setSubmitError(extractError(err, 'Failed to create meeting.'));
    } finally {
      setSubmitting(false);
    }
  };

  const filteredEmployees = employees.filter((emp) => {
    const name = `${emp.firstName ?? ''} ${emp.lastName ?? ''}`.toLowerCase();
    return name.includes(searchQuery.toLowerCase()) || emp.email?.toLowerCase().includes(searchQuery.toLowerCase());
  });

  const inviteLabel = role === 'MANAGER'
    ? 'You can only invite your direct reports.'
    : 'You can invite any employee.';

  return (
    <div style={{ padding: '2rem', background: '#080d1a', minHeight: '100vh', maxWidth: '960px', margin: '0 auto' }}>
      {/* Page header */}
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ color: 'white', fontSize: '22px', fontWeight: 700, margin: 0 }}>
          Create Meeting
        </h1>
        <p style={{ color: '#64748b', fontSize: '13px', marginTop: '4px' }}>
          You will be set as the organizer automatically.
        </p>
      </div>

      {submitError && (
        <ErrorBanner message={submitError} style={{ marginBottom: '1rem' }} />
      )}

      <form onSubmit={handleSubmit}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', alignItems: 'start' }}>

          {/* LEFT — Meeting Details */}
          <Card>
            <SectionHeader title="Meeting Details" />

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <Field label="Title *">
                <input
                  name="title"
                  value={form.title}
                  onChange={change}
                  required
                  placeholder="e.g. Weekly Team Sync"
                  style={inputStyle}
                />
              </Field>

              <Field label="Description">
                <textarea
                  name="description"
                  value={form.description}
                  onChange={change}
                  placeholder="Meeting agenda or notes…"
                  rows={3}
                  style={{ ...inputStyle, resize: 'vertical', minHeight: '72px', fontFamily: 'inherit' }}
                />
              </Field>

              <Field label="Meeting Type *">
                <select name="meetingType" value={form.meetingType} onChange={change} style={{ ...inputStyle, appearance: 'none' }}>
                  {MEETING_TYPES.map((t) => (
                    <option key={t} value={t} style={{ background: '#111827' }}>
                      {t.replace(/_/g, ' ')}
                    </option>
                  ))}
                </select>
              </Field>

              <Field label="Date *">
                <input
                  name="meetingDate"
                  type="date"
                  value={form.meetingDate}
                  onChange={change}
                  min={today}
                  required
                  style={inputStyle}
                />
              </Field>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <Field label="Start Time *">
                  <input name="startTime" type="time" value={form.startTime} onChange={change} required style={inputStyle} />
                </Field>
                <Field label="End Time *">
                  <input name="endTime" type="time" value={form.endTime} onChange={change} required style={inputStyle} />
                </Field>
              </div>

              <Field label="Location / Link">
                <input
                  name="location"
                  value={form.location}
                  onChange={change}
                  placeholder="e.g. Conference Room B or https://meet.example.com/…"
                  style={inputStyle}
                />
              </Field>
            </div>
          </Card>

          {/* RIGHT — Participant Picker */}
          <Card>
            <SectionHeader title={`Invite Participants (${selectedIds.size} selected)`} />
            <p style={{ color: '#475569', fontSize: '12px', marginBottom: '0.75rem', marginTop: '-0.5rem' }}>
              {inviteLabel}
            </p>

            {/* Search */}
            <input
              type="search"
              placeholder="Search by name or email…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ ...inputStyle, marginBottom: '0.75rem' }}
            />

            {empLoading ? (
              <SectionLoading label="Loading employees…" />
            ) : empError ? (
              <ErrorBanner message={empError} onRetry={loadEmployees} />
            ) : employees.length === 0 ? (
              <div style={{ color: '#475569', fontSize: '13px', textAlign: 'center', padding: '1rem 0' }}>
                <MdPeople size={28} style={{ opacity: 0.3, display: 'block', margin: '0 auto 8px' }} />
                {role === 'MANAGER'
                  ? 'You have no direct reports to invite.'
                  : 'No employees found.'}
              </div>
            ) : (
              <div style={{ maxHeight: '340px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                {filteredEmployees.length === 0 ? (
                  <p style={{ color: '#475569', fontSize: '13px', padding: '0.5rem 0' }}>No employees match your search.</p>
                ) : filteredEmployees.map((emp) => {
                  const selected = selectedIds.has(emp.id);
                  const fullName = [emp.firstName, emp.lastName].filter(Boolean).join(' ') || `Employee #${emp.id}`;
                  return (
                    <button
                      key={emp.id}
                      type="button"
                      onClick={() => toggleEmployee(emp.id)}
                      style={{
                        display: 'flex', alignItems: 'center', gap: '10px',
                        padding: '8px 10px', borderRadius: '8px', border: 'none',
                        background: selected ? 'rgba(124,58,237,0.18)' : 'rgba(30,45,69,0.3)',
                        cursor: 'pointer', textAlign: 'left', transition: 'background 0.15s',
                        outline: selected ? '1px solid rgba(124,58,237,0.5)' : '1px solid transparent',
                      }}
                    >
                      {/* Avatar */}
                      <div style={{
                        width: '30px', height: '30px', borderRadius: '50%', flexShrink: 0,
                        background: selected
                          ? 'linear-gradient(135deg, #7c3aed, #4f46e5)'
                          : 'linear-gradient(135deg, #1e2d45, #0b1120)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        color: 'white', fontSize: '10px', fontWeight: 700,
                      }}>
                        {fullName.slice(0, 2).toUpperCase()}
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p style={{ color: selected ? '#a78bfa' : '#cbd5e1', fontSize: '13px', fontWeight: 500, margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {fullName}
                        </p>
                        <p style={{ color: '#475569', fontSize: '11px', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {emp.email}
                        </p>
                      </div>
                      {selected && (
                        <span style={{ color: '#a78bfa', fontSize: '16px', flexShrink: 0 }}>✓</span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Selected count summary */}
            {selectedIds.size > 0 && (
              <div style={{ marginTop: '0.75rem', padding: '8px 12px', borderRadius: '8px', background: 'rgba(124,58,237,0.1)', border: '1px solid rgba(124,58,237,0.25)' }}>
                <p style={{ color: '#a78bfa', fontSize: '12px', margin: 0 }}>
                  {selectedIds.size} participant{selectedIds.size !== 1 ? 's' : ''} selected — plus you as organizer.
                </p>
              </div>
            )}
          </Card>
        </div>

        {/* Form actions */}
        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
          <GhostButton type="button" onClick={() => navigate(-1)} disabled={submitting}>
            Cancel
          </GhostButton>
          <PrimaryButton type="submit" loading={submitting}>
            <MdEvent size={16} />
            Create Meeting
          </PrimaryButton>
        </div>
      </form>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

function Field({ label, children }) {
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
  fontFamily: 'inherit', boxSizing: 'border-box',
};
