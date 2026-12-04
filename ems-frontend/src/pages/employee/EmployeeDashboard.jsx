
import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MdRefresh, MdCheckCircle, MdAccessTime, MdWork, MdBeachAccess,
  MdMeetingRoom, MdCalendarToday, MdNotifications, MdPerson,
  MdLogin, MdLogout,
} from 'react-icons/md';
import { getDashboard } from '../../services/dashboardService';
import {
  createAttendance,
  updateAttendance,
} from '../../services/AttendanceService';
import {
  Card, SectionHeader, SectionLoading, EmptyState, ErrorBanner,
  StatusBadge, Avatar, PrimaryButton, GhostButton,
  formatDate, formatTime, extractError,
} from '../../components/ui/SharedComponents';

// Helper for working hours display
function hoursLabel(hours) {
  if (hours == null) return '—';
  const h = Math.floor(hours);
  const m = Math.round((hours - h) * 60);
  return `${h}h ${String(m).padStart(2, '0')}m`;
}

export default function EmployeeDashboard() {
  const navigate = useNavigate();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [lastSynced, setLastSynced] = useState(null);

  // Attendance check-in/out state
  const [attLoading, setAttLoading] = useState(false);
  const [attError, setAttError] = useState('');

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getDashboard();
      setData(res.data);
      setLastSynced(new Date());
    } catch (err) {
      setError(extractError(err, 'Could not load dashboard. Is the backend running?'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  // Check In — creates a new attendance record for today
  const handleCheckIn = async () => {
    setAttLoading(true);
    setAttError('');
    try {
      const now = new Date();
      const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:00`;
      const dateStr = now.toISOString().slice(0, 10);
      await createAttendance({
        employeeId: data.employee.id,
        date: dateStr,
        checkIn: timeStr,
        attendanceStatus: 'PRESENT',
      });
      await fetchDashboard();
    } catch (err) {
      setAttError(extractError(err, 'Check-in failed. Please try again.'));
    } finally {
      setAttLoading(false);
    }
  };

  // Check Out — updates existing attendance with checkout time
  const handleCheckOut = async () => {
    if (!data?.todayAttendance?.id) return;
    setAttLoading(true);
    setAttError('');
    try {
      const now = new Date();
      const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:00`;
      await updateAttendance(data.todayAttendance.id, {
        ...data.todayAttendance,
        checkOut: timeStr,
      });
      await fetchDashboard();
    } catch (err) {
      setAttError(extractError(err, 'Check-out failed. Please try again.'));
    } finally {
      setAttLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ padding: '2rem', background: '#080d1a', minHeight: '100vh' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#64748b', fontSize: '14px' }}>
          <span
            style={{
              width: 20, height: 20, borderRadius: '50%',
              border: '2px solid #7c3aed', borderTopColor: 'transparent',
              animation: 'spin 0.8s linear infinite', display: 'inline-block',
            }}
          />
          Loading dashboard…
        </div>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: '2rem', background: '#080d1a', minHeight: '100vh' }}>
        <ErrorBanner message={error} onRetry={fetchDashboard} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  const emp = data?.employee;
  const today = data?.todayAttendance;
  const monthAtt = data?.currentMonthAttendance;
  const projects = data?.assignedProjects ?? [];
  const holidays = data?.upcomingHolidays ?? [];
  const meetings = data?.upcomingMeetings ?? [];

  const fullName = emp ? `${emp.firstName} ${emp.lastName}` : 'Employee';
  const checkedOut = !!today?.checkOut;

  return (
    <div
      style={{
        background: '#080d1a', minHeight: '100vh', padding: '2rem',
        maxWidth: '1400px', margin: '0 auto',
      }}
    >
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ color: 'white', fontSize: '22px', fontWeight: 700, margin: 0 }}>
            Welcome back, {emp?.firstName || 'Employee'} 👋
          </h1>
          <p style={{ color: '#64748b', fontSize: '13px', marginTop: '4px' }}>
            Here's what's happening today
          </p>
          {lastSynced && (
            <p style={{ color: '#334155', fontSize: '11px', marginTop: '2px' }}>
              Last synced: {lastSynced.toLocaleTimeString()}
            </p>
          )}
        </div>
        <button
          onClick={fetchDashboard}
          disabled={loading}
          style={{
            display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 16px',
            borderRadius: '10px', border: '1px solid rgba(124,58,237,0.3)',
            background: 'rgba(124,58,237,0.1)', color: '#a78bfa',
            fontSize: '13px', fontWeight: 500, cursor: 'pointer',
          }}
        >
          <MdRefresh style={{ fontSize: '16px' }} />
          Refresh
        </button>
      </div>

      {/* Quick stats row */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: '1rem',
          marginBottom: '1.5rem',
        }}
      >
        <QuickStatCard
          icon={<MdCheckCircle />}
          label="Pending Leaves"
          value={data?.pendingLeaves ?? 0}
          color="#fbbf24"
          onClick={() => navigate('/my-leaves')}
        />
        <QuickStatCard
          icon={<MdCheckCircle />}
          label="Approved Leaves"
          value={data?.approvedLeaves ?? 0}
          color="#34d399"
          onClick={() => navigate('/my-leaves')}
        />
        <QuickStatCard
          icon={<MdWork />}
          label="Active Projects"
          value={projects.filter(p => p.status === 'IN_PROGRESS').length}
          color="#a78bfa"
          onClick={() => navigate('/my-projects')}
        />
        <QuickStatCard
          icon={<MdNotifications />}
          label="Unread Notifications"
          value={data?.unreadNotifications ?? 0}
          color="#60a5fa"
          onClick={() => navigate('/notifications')}
        />
      </div>

      {/* Main grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(280px, 360px) 1fr',
          gap: '1.5rem',
          alignItems: 'start',
        }}
      >
        {/* LEFT column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

          {/* A. Profile Summary */}
          <Card>
            <SectionHeader title="My Profile" action={
              <GhostButton onClick={() => navigate('/my-profile')}>View</GhostButton>
            } />
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '1rem' }}>
              <Avatar name={fullName} size={52} />
              <div>
                <p style={{ color: 'white', fontWeight: 600, fontSize: '15px', margin: 0 }}>
                  {fullName}
                </p>
                <p style={{ color: '#64748b', fontSize: '12px', margin: '2px 0 0' }}>
                  {emp?.email}
                </p>
              </div>
            </div>
            <ProfileRow label="Employee ID" value={emp?.id} />
            <ProfileRow label="Department" value={emp?.departmentName || '—'} />
          </Card>

          {/* B. Today's Attendance */}
          <Card>
            <SectionHeader title="Today's Attendance" action={
              <GhostButton onClick={() => navigate('/my-attendance')}>History</GhostButton>
            } />
            {attError && (
              <div style={{ marginBottom: '12px' }}>
                <ErrorBanner message={attError} />
              </div>
            )}
            {today ? (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                  <AttItem label="Status" value={<StatusBadge status={today.attendanceStatus || 'PRESENT'} />} />
                  <AttItem label="Check In" value={formatTime(today.checkIn)} />
                  <AttItem label="Check Out" value={formatTime(today.checkOut)} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.2rem' }}>
                  <AttItem label="Working Hours" value={hoursLabel(today.totalWorkingHours)} />
                  {today.remarks && <AttItem label="Remarks" value={today.remarks} />}
                </div>
                {!checkedOut && (
                  <PrimaryButton
                    onClick={handleCheckOut}
                    loading={attLoading}
                    style={{ width: '100%', justifyContent: 'center' }}
                  >
                    <MdLogout size={16} />
                    Check Out
                  </PrimaryButton>
                )}
                {checkedOut && (
                  <p style={{ color: '#34d399', fontSize: '12px', textAlign: 'center' }}>
                    ✓ You have checked out for today.
                  </p>
                )}
              </div>
            ) : (
              <div>
                <EmptyState
                  title="No attendance recorded for today"
                  description="Check in to start tracking your work hours."
                />
                <PrimaryButton
                  onClick={handleCheckIn}
                  loading={attLoading}
                  style={{ width: '100%', justifyContent: 'center' }}
                >
                  <MdLogin size={16} />
                  Check In
                </PrimaryButton>
              </div>
            )}
          </Card>

          {/* C. Attendance Summary */}
          <Card>
            <SectionHeader title="This Month's Summary" />
            {monthAtt && monthAtt.total > 0 ? (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <AttStat label="Present" value={monthAtt.present} color="#34d399" />
                <AttStat label="Absent" value={monthAtt.absent} color="#f87171" />
                <AttStat label="Late" value={monthAtt.late || 0} color="#fbbf24" />
                <AttStat label="Total Days" value={monthAtt.total} color="#60a5fa" />
              </div>
            ) : (
              <EmptyState title="No attendance data available yet." />
            )}
          </Card>

        </div>

        {/* RIGHT column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

          {/* D. My Projects */}
          <Card>
            <SectionHeader title="My Projects" action={
              <GhostButton onClick={() => navigate('/my-projects')}>View all</GhostButton>
            } />
            {projects.length === 0 ? (
              <EmptyState
                icon={<MdWork />}
                title="No projects assigned yet."
                description="Projects assigned to you will appear here."
              />
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {projects.slice(0, 4).map((p) => (
                  <div
                    key={p.id}
                    style={{
                      padding: '12px 14px',
                      background: 'rgba(30,45,69,0.3)',
                      borderRadius: '10px',
                      border: '1px solid #1e2d45',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '8px', marginBottom: '6px' }}>
                      <p style={{ color: 'white', fontWeight: 500, fontSize: '13px', margin: 0 }}>
                        {p.name}
                      </p>
                      <div style={{ display: 'flex', gap: '6px', flexShrink: 0 }}>
                        <StatusBadge status={p.status} />
                        <StatusBadge status={p.priority} />
                      </div>
                    </div>
                    {p.description && (
                      <p style={{ color: '#475569', fontSize: '12px', margin: '0 0 6px' }}>
                        {p.description.slice(0, 80)}{p.description.length > 80 ? '…' : ''}
                      </p>
                    )}
                    <div style={{ display: 'flex', gap: '16px' }}>
                      <span style={{ color: '#334155', fontSize: '11px' }}>
                        Start: {formatDate(p.startDate)}
                      </span>
                      {p.endDate && (
                        <span style={{ color: '#334155', fontSize: '11px' }}>
                          End: {formatDate(p.endDate)}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
                {projects.length > 4 && (
                  <GhostButton onClick={() => navigate('/my-projects')} style={{ alignSelf: 'center' }}>
                    +{projects.length - 4} more projects
                  </GhostButton>
                )}
              </div>
            )}
          </Card>

          {/* E. Upcoming Meetings */}
          <Card>
            <SectionHeader title="Upcoming Meetings" action={
              <GhostButton onClick={() => navigate('/my-meetings')}>View all</GhostButton>
            } />
            {meetings.length === 0 ? (
              <EmptyState
                icon={<MdMeetingRoom />}
                title="No upcoming meetings."
                description="Your scheduled meetings will appear here."
              />
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {meetings.map((m) => (
                  <div
                    key={m.id}
                    style={{
                      padding: '12px 14px', background: 'rgba(30,45,69,0.3)',
                      borderRadius: '10px', border: '1px solid #1e2d45',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
                      <p style={{ color: 'white', fontWeight: 500, fontSize: '13px', margin: 0 }}>
                        {m.title}
                      </p>
                      <StatusBadge status={m.status || 'SCHEDULED'} />
                    </div>
                    <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap' }}>
                      <span style={{ color: '#64748b', fontSize: '11px' }}>
                        📅 {formatDate(m.meetingDate)}
                      </span>
                      <span style={{ color: '#64748b', fontSize: '11px' }}>
                        🕐 {formatTime(m.startTime)} – {formatTime(m.endTime)}
                      </span>
                      {m.location && (
                        <span style={{ color: '#64748b', fontSize: '11px' }}>
                          📍 {m.location}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* F. Upcoming Holidays */}
          <Card>
            <SectionHeader title="Upcoming Holidays" action={
              <GhostButton onClick={() => navigate('/calendar')}>Calendar</GhostButton>
            } />
            {holidays.length === 0 ? (
              <EmptyState
                icon={<MdCalendarToday />}
                title="No holidays found."
                description="Upcoming company holidays will appear here."
              />
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                {holidays.map((h) => (
                  <div
                    key={h.id}
                    style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                      padding: '10px 12px', background: 'rgba(30,45,69,0.3)',
                      borderRadius: '10px', border: '1px solid #1e2d45',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ fontSize: '18px' }}>🏖️</span>
                      <div>
                        <p style={{ color: 'white', fontSize: '13px', fontWeight: 500, margin: 0 }}>
                          {h.name}
                        </p>
                        {h.description && (
                          <p style={{ color: '#475569', fontSize: '11px', margin: '2px 0 0' }}>
                            {h.description}
                          </p>
                        )}
                      </div>
                    </div>
                    <div style={{ textAlign: 'right', flexShrink: 0, marginLeft: '12px' }}>
                      <p style={{ color: '#a78bfa', fontSize: '12px', fontWeight: 500, margin: 0 }}>
                        {formatDate(h.date)}
                      </p>
                      {h.optional && (
                        <p style={{ color: '#64748b', fontSize: '10px', margin: '2px 0 0' }}>Optional</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

        </div>
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

function QuickStatCard({ icon, label, value, color, onClick }) {
  return (
    <div
      onClick={onClick}
      style={{
        background: '#111827', border: '1px solid #1e2d45', borderRadius: '14px',
        padding: '1.25rem', cursor: 'pointer', transition: 'border-color 0.2s',
        display: 'flex', alignItems: 'center', gap: '12px',
      }}
      onMouseEnter={(e) => e.currentTarget.style.borderColor = 'rgba(124,58,237,0.4)'}
      onMouseLeave={(e) => e.currentTarget.style.borderColor = '#1e2d45'}
    >
      <div
        style={{
          width: 40, height: 40, borderRadius: '10px', flexShrink: 0,
          background: `${color}18`, border: `1px solid ${color}30`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '20px', color,
        }}
      >
        {icon}
      </div>
      <div>
        <p style={{ color: 'white', fontSize: '20px', fontWeight: 700, margin: 0, lineHeight: 1 }}>
          {value}
        </p>
        <p style={{ color: '#64748b', fontSize: '11px', margin: '4px 0 0' }}>{label}</p>
      </div>
    </div>
  );
}

function ProfileRow({ label, value }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid #1e2d45' }}>
      <span style={{ color: '#64748b', fontSize: '12px' }}>{label}</span>
      <span style={{ color: '#cbd5e1', fontSize: '12px', fontWeight: 500, textAlign: 'right', maxWidth: '60%' }}>
        {value ?? '—'}
      </span>
    </div>
  );
}

function AttItem({ label, value }) {
  return (
    <div>
      <p style={{ color: '#64748b', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.06em', margin: '0 0 3px' }}>
        {label}
      </p>
      <div style={{ color: 'white', fontSize: '13px', fontWeight: 500 }}>{value}</div>
    </div>
  );
}

function AttStat({ label, value, color }) {
  return (
    <div
      style={{
        padding: '12px', borderRadius: '10px',
        background: `${color}0f`, border: `1px solid ${color}25`,
        textAlign: 'center',
      }}
    >
      <p style={{ color, fontSize: '22px', fontWeight: 700, margin: 0 }}>{value}</p>
      <p style={{ color: '#64748b', fontSize: '11px', margin: '4px 0 0' }}>{label}</p>
    </div>
  );
}
