
import { useEffect, useState, useCallback } from 'react';
import { MdAccessTime, MdLogin, MdLogout } from 'react-icons/md';
import { createAttendance, getAttendanceByEmployee, updateAttendance } from '../../services/AttendanceService';
import {
  Card, SectionHeader, SectionLoading, EmptyState, ErrorBanner,
  StatusBadge, extractError, formatDate, formatTime,
} from '../../components/ui/SharedComponents';
import { useAuth } from '../../context/AuthContext';

function hoursLabel(hours) {
  if (hours == null) return '—';
  const h = Math.floor(hours);
  const m = Math.round((hours - h) * 60);
  return `${h}h ${String(m).padStart(2, '0')}m`;
}

export default function MyAttendancePage() {
  const { user } = useAuth();
  const employeeId = user?.employeeId;

  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [attendanceActionLoading, setAttendanceActionLoading] = useState(false);
  const [attendanceActionError, setAttendanceActionError] = useState('');

  const fetch = useCallback(async () => {
    if (!employeeId) return;
    setLoading(true);
    setError('');
    try {
      const res = await getAttendanceByEmployee(employeeId);
      // Sort by date descending
      const sorted = (res.data || []).sort((a, b) => {
        const da = a.date || a.Date;
        const db = b.date || b.Date;
        return db?.localeCompare(da);
      });
      setRecords(sorted);
    } catch (err) {
      setError(extractError(err, 'Could not load attendance data.'));
    } finally {
      setLoading(false);
    }
  }, [employeeId]);

  useEffect(() => { fetch(); }, [fetch]);

  const localDate = () => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  };
  const localTime = () => {
    const now = new Date();
    return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:00`;
  };
  const todayRecord = records.find((record) => (record.date || record.Date) === localDate());

  const handleCheckIn = async () => {
    if (!employeeId) return;
    setAttendanceActionLoading(true); setAttendanceActionError('');
    try {
      await createAttendance({ employeeId, date: localDate(), checkIn: localTime(), attendanceStatus: 'PRESENT' });
      await fetch();
    } catch (err) { setAttendanceActionError(extractError(err, 'Check-in failed. Please try again.')); }
    finally { setAttendanceActionLoading(false); }
  };
  const handleCheckOut = async () => {
    if (!todayRecord?.id) return;
    setAttendanceActionLoading(true); setAttendanceActionError('');
    try {
      await updateAttendance(todayRecord.id, { ...todayRecord, checkOut: localTime() });
      await fetch();
    } catch (err) { setAttendanceActionError(extractError(err, 'Check-out failed. Please try again.')); }
    finally { setAttendanceActionLoading(false); }
  };

  // Summary counts
  const present = records.filter(r => r.attendanceStatus === 'PRESENT').length;
  const absent = records.filter(r => r.attendanceStatus === 'ABSENT').length;
  const onLeave = records.filter(r => r.attendanceStatus === 'ON_LEAVE').length;

  return (
    <div style={{ padding: '2rem', background: '#080d1a', minHeight: '100vh', maxWidth: '900px', margin: '0 auto' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ color: 'white', fontSize: '22px', fontWeight: 700, margin: 0 }}>My Attendance</h1>
        <p style={{ color: '#64748b', fontSize: '13px', marginTop: '4px' }}>Your complete attendance history</p>
      </div>

      <Card style={{ marginBottom: '1.5rem' }}>
        <SectionHeader title="Today's Attendance" />
        {attendanceActionError && <ErrorBanner message={attendanceActionError} />}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px', flexWrap: 'wrap' }}>
          <div>
            <p style={{ color: 'white', fontSize: '14px', fontWeight: 600, margin: 0 }}>
              {todayRecord ? (todayRecord.checkOut ? 'Your workday is complete' : 'You are checked in') : 'You have not checked in today'}
            </p>
            <p style={{ color: '#64748b', fontSize: '12px', margin: '4px 0 0' }}>
              {todayRecord ? `Check in: ${formatTime(todayRecord.checkIn)}${todayRecord.checkOut ? ` · Check out: ${formatTime(todayRecord.checkOut)}` : ''}` : 'Start tracking your work hours from here.'}
            </p>
          </div>
          {!todayRecord ? <AttendanceButton icon={<MdLogin size={16} />} label="Check In" onClick={handleCheckIn} loading={attendanceActionLoading} /> : !todayRecord.checkOut ? <AttendanceButton icon={<MdLogout size={16} />} label="Check Out" onClick={handleCheckOut} loading={attendanceActionLoading} /> : <span style={{ color: '#86efac', fontSize: '13px', fontWeight: 600 }}>✓ Checked out</span>}
        </div>
      </Card>

      {/* Summary row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
        <SumCard label="Total Records" value={records.length} color="#a78bfa" />
        <SumCard label="Present" value={present} color="#34d399" />
        <SumCard label="Absent" value={absent} color="#f87171" />
        <SumCard label="On Leave" value={onLeave} color="#60a5fa" />
      </div>

      {error && <ErrorBanner message={error} onRetry={fetch} />}

      <Card>
        <SectionHeader title="Attendance Records" />
        {loading ? (
          <SectionLoading label="Loading attendance…" />
        ) : records.length === 0 ? (
          <EmptyState
            icon={<MdAccessTime />}
            title="No attendance data available."
            description="Your attendance records will appear here after your first check-in."
          />
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
              <thead>
                <tr>
                  {['Date', 'Check In', 'Check Out', 'Working Hrs', 'Status', 'Remarks'].map((h) => (
                    <th
                      key={h}
                      style={{
                        textAlign: 'left', padding: '8px 12px',
                        color: '#475569', fontWeight: 500, fontSize: '11px',
                        textTransform: 'uppercase', letterSpacing: '0.06em',
                        borderBottom: '1px solid #1e2d45',
                      }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {records.map((r) => (
                  <tr
                    key={r.id}
                    style={{ borderBottom: '1px solid rgba(30,45,69,0.5)' }}
                    onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(30,45,69,0.3)'}
                    onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                  >
                    <td style={td}>{formatDate(r.date || r.Date)}</td>
                    <td style={td}>{formatTime(r.checkIn)}</td>
                    <td style={td}>{formatTime(r.checkOut)}</td>
                    <td style={td}>{hoursLabel(r.totalWorkingHours)}</td>
                    <td style={td}><StatusBadge status={r.attendanceStatus} /></td>
                    <td style={{ ...td, color: '#64748b' }}>{r.remarks || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

function SumCard({ label, value, color }) {
  return (
    <div style={{
      background: '#111827', border: '1px solid #1e2d45', borderRadius: '12px',
      padding: '1rem', textAlign: 'center',
    }}>
      <p style={{ color, fontSize: '24px', fontWeight: 700, margin: 0 }}>{value}</p>
      <p style={{ color: '#64748b', fontSize: '12px', margin: '4px 0 0' }}>{label}</p>
    </div>
  );
}

function AttendanceButton({ icon, label, onClick, loading }) {
  return <button type="button" disabled={loading} onClick={onClick} style={{ display: 'inline-flex', alignItems: 'center', gap: 7, padding: '10px 16px', border: '1px solid rgba(124,58,237,.45)', borderRadius: 9, background: 'rgba(124,58,237,.18)', color: '#ddd6fe', fontWeight: 600, cursor: loading ? 'wait' : 'pointer', opacity: loading ? .7 : 1 }}>{icon}{loading ? 'Saving…' : label}</button>;
}

const td = {
  padding: '10px 12px', color: '#cbd5e1', verticalAlign: 'middle',
};
