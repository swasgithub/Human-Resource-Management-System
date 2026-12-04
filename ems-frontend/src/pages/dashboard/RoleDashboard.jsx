import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MdApartment, MdBeachAccess, MdCheckCircle, MdChevronLeft, MdChevronRight, MdGroups, MdMeetingRoom, MdPeople, MdRefresh, MdWork, MdCalendarMonth, MdAccessTime, MdArrowForward, MdEventBusy, MdFactCheck } from 'react-icons/md';
import { getDashboard } from '../../services/dashboardService';
import { Avatar, Card, EmptyState, ErrorBanner, SectionHeader, SectionLoading, StatusBadge, formatDate, formatTime, extractError } from '../../components/ui/SharedComponents';
import { useAuth } from '../../context/AuthContext';

const palette = ['#a78bfa', '#34d399', '#60a5fa', '#fbbf24', '#f87171', '#f472b6'];

export default function RoleDashboard({ role }) {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try { setData((await getDashboard()).data); }
    catch (err) { setError(extractError(err, 'Could not load dashboard data.')); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  if (loading) return <main style={page}><SectionLoading label="Loading dashboard…" /></main>;
  if (error) return <main style={page}><ErrorBanner message={error} onRetry={load} /></main>;
  if (role === 'MANAGER') return <ManagerDashboard data={data} onRefresh={load} navigate={navigate} />;

  const content = role === 'HR' ? hrContent(data) : adminContent(data);
  return <main style={page}>
    <header style={header}><div><h1 style={title}>{content.title}</h1><p style={subtitle}>{content.subtitle}</p></div><button onClick={load} style={refresh}><MdRefresh size={16} /> Refresh</button></header>
    <section style={stats}>{content.stats.map((item, index) => <Stat key={item.label} {...item} color={palette[index % palette.length]} onClick={() => navigate(item.path)} />)}</section>
    <section style={grid}>
      <Card><SectionHeader title={content.attendanceTitle} action={<button onClick={() => navigate('/attendance')} style={link}>Attendance</button>} />
        <Attendance summary={content.attendance} />
      </Card>
      <Card><SectionHeader title="Upcoming Meetings" action={<button onClick={() => navigate('/my-meetings')} style={link}>View all</button>} />
        <Meetings items={content.meetings} />
      </Card>
      {content.leaves && <Card><SectionHeader title={content.leaveTitle} action={<button onClick={() => navigate('/my-leaves')} style={link}>View leaves</button>} /><Leaves items={content.leaves} /></Card>}
      {content.departments && <Card><SectionHeader title="Department Overview" action={<button onClick={() => navigate('/departments')} style={link}>Departments</button>} /><Departments items={content.departments} /></Card>}
    </section>
  </main>;
}

function hrContent(d) { return { title: 'HR Dashboard', subtitle: 'Workforce, attendance, and leave overview.', attendanceTitle: "Today's Attendance", attendance: d.todayAttendance, meetings: d.upcomingMeetings, leaves: d.recentLeaves, leaveTitle: 'Pending Leave Requests', departments: d.departmentDistribution, stats: [
  { label: 'Total Employees', value: d.totalEmployees, icon: MdPeople, path: '/employees' }, { label: 'Active Employees', value: d.activeEmployees, icon: MdCheckCircle, path: '/employees' }, { label: 'Departments', value: d.totalDepartments, icon: MdApartment, path: '/departments' }, { label: 'Pending Leaves', value: d.leaves?.pending ?? 0, icon: MdBeachAccess, path: '/leave-approvals' },
] }; }
function adminContent(d) { return { title: 'Admin Dashboard', subtitle: 'Organization-wide overview and account administration.', attendanceTitle: "Today's Attendance", attendance: d.todayAttendance, meetings: d.upcomingMeetings, leaves: d.leaves ? [{ id: 'pending', leaveStatus: 'PENDING', reason: `${d.leaves.pending ?? 0} pending leave requests` }] : [], leaveTitle: 'Leave Overview', departments: d.departmentDistribution, stats: [
  { label: 'Total Employees', value: d.totalEmployees, icon: MdPeople, path: '/employees' }, { label: 'Active Accounts', value: d.activeEmployees, icon: MdCheckCircle, path: '/employees' }, { label: 'Departments', value: d.totalDepartments, icon: MdApartment, path: '/departments' }, { label: 'Active Projects', value: d.projects?.active ?? 0, icon: MdWork, path: '/my-projects' },
] }; }

function Stat({ label, value, icon: Icon, color, onClick }) { return <button type="button" onClick={onClick} style={{ ...card, borderColor: `${color}55`, cursor: 'pointer', textAlign: 'left', width: '100%' }}><Icon size={23} color={color} /><div><strong style={{ color: 'white', fontSize: 22 }}>{value ?? 0}</strong><p style={muted}>{label}</p></div></button>; }
function Attendance({ summary }) { const values = [['Present', summary?.present, '#34d399'], ['Absent', summary?.absent, '#f87171'], ['Late', summary?.late, '#fbbf24'], ['Recorded', summary?.total, '#60a5fa']]; return <div style={attendance}>{values.map(([label, value, color]) => <div key={label} style={{ textAlign: 'center' }}><strong style={{ color, fontSize: 24 }}>{value ?? 0}</strong><p style={muted}>{label}</p></div>)}</div>; }
function Meetings({ items = [] }) { if (!items.length) return <EmptyState icon={<MdMeetingRoom />} title="No upcoming meetings." />; return <div style={list}>{items.slice(0, 5).map(m => <div key={m.id} style={row}><div><strong style={{ color: 'white', fontSize: 13 }}>{m.title}</strong><p style={muted}>{formatDate(m.meetingDate)} · {formatTime(m.startTime)}</p></div><StatusBadge status={m.status || 'SCHEDULED'} /></div>)}</div>; }
function Leaves({ items = [] }) { if (!items.length) return <EmptyState icon={<MdBeachAccess />} title="No pending leave requests." />; return <div style={list}>{items.slice(0, 5).map((leave, i) => <div key={leave.id ?? i} style={row}><div><strong style={{ color: 'white', fontSize: 13 }}>{leave.employeeName || leave.reason || 'Leave request'}</strong><p style={muted}>{leave.startDate ? `${formatDate(leave.startDate)} – ${formatDate(leave.endDate)}` : ''}</p></div><StatusBadge status={leave.status || leave.leaveStatus || 'PENDING'} /></div>)}</div>; }
function Departments({ items = [] }) { if (!items.length) return <EmptyState title="No departments yet." />; return <div style={list}>{items.slice(0, 6).map(d => <div key={d.departmentId} style={row}><span style={{ color: '#cbd5e1' }}>{d.departmentName}</span><strong style={{ color: '#a78bfa' }}>{d.employeeCount ?? 0}</strong></div>)}</div>; }

function ManagerDashboard({ data, onRefresh, navigate }) {
  const { user } = useAuth();
  const name = (user?.email || 'Manager').split('@')[0].replace(/[._-]/g, ' ').replace(/\b\w/g, letter => letter.toUpperCase());
  const today = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });
  const statsData = [
    { label: 'Team Members', value: data.teamSize, icon: MdGroups, path: '/employees' }, { label: 'Present Today', value: data.teamPresentToday, icon: MdCheckCircle, path: '/attendance' }, { label: 'Pending Leaves', value: data.teamPendingLeaves, icon: MdBeachAccess, path: '/leave-approvals' }, { label: 'Active Projects', value: data.activeTeamProjects, icon: MdWork, path: '/my-projects' },
  ];
  return <main style={page}>
    <header style={header}><div><p style={dateLabel}>{today}</p><h1 style={title}>Good day, {name}</h1><p style={subtitle}>Here’s a concise overview of your team and what needs your attention.</p></div><button onClick={onRefresh} style={refresh}><MdRefresh size={16} /> Refresh</button></header>
    <section style={stats}>{statsData.map((item, index) => <Stat key={item.label} {...item} color={palette[index]} onClick={() => navigate(item.path)} />)}</section>
    <section className="manager-dashboard-grid" style={managerGrid}>
      <Card style={panel}><SectionHeader title="Team Attendance" action={<button onClick={() => navigate('/attendance')} style={link}>View attendance <MdArrowForward size={14} /></button>} /><AttendanceVisual data={data} /></Card>
      <Card style={panel}><SectionHeader title="Pending Leave Approvals" action={<button onClick={() => navigate('/leave-approvals')} style={link}>Review all <MdArrowForward size={14} /></button>} /><LeavePreview items={data.pendingLeaveRequests} /></Card>
      <Card style={panel}><SectionHeader title="Upcoming Meetings" action={<button onClick={() => navigate('/my-meetings')} style={link}>My meetings <MdArrowForward size={14} /></button>} /><ManagerMeetings items={data.upcomingTeamMeetings} /></Card>
      <Card style={panel}><SectionHeader title="Team Overview" action={<button onClick={() => navigate('/employees')} style={link}>Team members <MdArrowForward size={14} /></button>} /><RecentActivity items={data.recentActivity} /></Card>
      <Card style={{ ...panel, gridColumn: '1 / -1' }}><SectionHeader title="Team Calendar" action={<button onClick={() => navigate('/calendar')} style={link}>Open calendar <MdArrowForward size={14} /></button>} /><TeamCalendar meetings={data.upcomingTeamMeetings} /></Card>
    </section>
  </main>;
}

function AttendanceVisual({ data }) { const recorded = (data.teamPresentToday || 0) + (data.teamAbsentToday || 0) + (data.teamLateToday || 0); if (!recorded) return <EmptyState icon={<MdFactCheck />} title="No attendance recorded yet" description="Attendance activity will appear here as your team checks in." />; const rows = [['Present', data.teamPresentToday, '#34d399'], ['Absent', data.teamAbsentToday, '#f87171'], ['Late', data.teamLateToday, '#fbbf24']]; return <div style={attendanceVisual}><div style={attendanceSummary}><strong style={{ color: '#fff', fontSize: 30 }}>{Math.round((data.teamPresentToday / Math.max(data.teamSize, 1)) * 100)}%</strong><span style={muted}>present today</span></div><div style={{ flex: 1, display: 'grid', gap: 11 }}>{rows.map(([label, value, color]) => <div key={label}><div style={metricHeader}><span>{label}</span><strong>{value || 0}</strong></div><div style={track}><span style={{ ...bar, width: `${((value || 0) / Math.max(data.teamSize, 1)) * 100}%`, background: color }} /></div></div>)}</div></div>; }
function LeavePreview({ items = [] }) { if (!items.length) return <EmptyState icon={<MdBeachAccess />} title="No pending leave approvals" description="New requests from your direct reports will appear here." />; return <div style={compactList}>{items.slice(0, 3).map(leave => <div key={leave.id} style={compactRow}><Avatar name={`${leave.employeeFirstName} ${leave.employeeLastName}`} size={32} /><div style={{ minWidth: 0, flex: 1 }}><strong style={rowTitle}>{leave.employeeFirstName} {leave.employeeLastName}</strong><p style={muted}>{formatDate(leave.startDate)} – {formatDate(leave.endDate)} · {leave.leaveType?.toLowerCase()}</p></div><StatusBadge status="PENDING" /></div>)}</div>; }
function ManagerMeetings({ items = [] }) { if (!items.length) return <EmptyState icon={<MdEventBusy />} title="No upcoming meetings" description="When meetings are scheduled, they’ll appear here. Use My Meetings to manage your schedule." />; return <div style={compactList}>{items.slice(0, 3).map(m => <div key={m.id} style={compactRow}><div style={meetingDate}><strong>{new Date(`${m.meetingDate}T00:00:00`).getDate()}</strong><span>{new Date(`${m.meetingDate}T00:00:00`).toLocaleDateString('en-IN', { month: 'short' })}</span></div><div style={{ minWidth: 0, flex: 1 }}><strong style={rowTitle}>{m.title}</strong><p style={muted}>{formatTime(m.startTime)} · {m.meetingType?.replace('_', ' ') || 'Meeting'}</p></div></div>)}</div>; }
function RecentActivity({ items = [] }) { if (!items.length) return <EmptyState icon={<MdGroups />} title="No recent team activity" description="Check-ins and attendance updates will appear here today." />; return <div style={compactList}>{items.slice(0, 3).map(item => <div key={`${item.employeeId}-${item.checkIn || item.status}`} style={compactRow}><Avatar name={item.employeeName} size={32} /><div style={{ minWidth: 0, flex: 1 }}><strong style={rowTitle}>{item.employeeName}</strong><p style={muted}>{item.status === 'PRESENT' ? 'Checked in' : item.status?.toLowerCase()} {item.checkIn ? `at ${formatTime(item.checkIn)}` : ''} · {item.departmentName}</p></div><StatusBadge status={item.status} /></div>)}</div>; }
function TeamCalendar({ meetings = [] }) {
  const today = new Date();
  const [selectedMonth, setSelectedMonth] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const year = selectedMonth.getFullYear(); const month = selectedMonth.getMonth();
  const days = new Date(year, month + 1, 0).getDate(); const start = new Date(year, month, 1).getDay();
  const monthMeetings = meetings.filter(m => { if (!m.meetingDate) return false; const date = new Date(`${m.meetingDate}T00:00:00`); return date.getFullYear() === year && date.getMonth() === month; });
  const meetingDays = new Set(monthMeetings.map(m => Number(m.meetingDate.split('-')[2])));
  const isCurrentMonth = year === today.getFullYear() && month === today.getMonth();
  const changeMonth = amount => setSelectedMonth(previous => new Date(previous.getFullYear(), previous.getMonth() + amount, 1));
  return <><div style={calendarToolbar}><button type="button" aria-label="Previous month" onClick={() => changeMonth(-1)} style={calendarButton}><MdChevronLeft size={18} /></button><p style={{ color: '#cbd5e1', fontWeight: 600, fontSize: 13 }}>{selectedMonth.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</p><button type="button" aria-label="Next month" onClick={() => changeMonth(1)} style={calendarButton}><MdChevronRight size={18} /></button></div><div style={weekDays}>{['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, i) => <span key={`${day}-${i}`}>{day}</span>)}</div><div style={monthGrid}>{Array.from({ length: start }, (_, i) => <span key={`blank-${i}`} />)}{Array.from({ length: days }, (_, i) => { const day = i + 1; const isToday = isCurrentMonth && day === today.getDate(); return <span key={day} style={{ ...calendarDay, ...(isToday ? todayStyle : {}), ...(meetingDays.has(day) ? eventDay : {}) }}>{day}</span>; })}</div>{monthMeetings.length ? <div style={eventList}>{monthMeetings.slice(0, 2).map(m => <div key={m.id} style={eventRow}><MdAccessTime size={14} color="#a78bfa" /><span>{formatDate(m.meetingDate)} · {m.title}</span></div>)}</div> : <EmptyState icon={<MdMeetingRoom />} title="No upcoming events or meetings this month." />}</>;
}

const page = { minHeight: '100vh', background: '#080d1a', padding: '2rem', maxWidth: 1400, margin: '0 auto' };
const header = { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16, marginBottom: 24, flexWrap: 'wrap' };
const title = { color: 'white', fontSize: 24, margin: 0 }; const subtitle = { color: '#64748b', fontSize: 13, margin: '5px 0 0' };
const refresh = { display: 'flex', gap: 6, alignItems: 'center', padding: '9px 14px', background: 'rgba(124,58,237,.15)', color: '#c4b5fd', border: '1px solid rgba(124,58,237,.35)', borderRadius: 9, cursor: 'pointer' };
const stats = { display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))', gap: 14, marginBottom: 20 };
const card = { display: 'flex', alignItems: 'center', gap: 12, padding: 18, background: '#111827', border: '1px solid #1e2d45', borderRadius: 14 };
const grid = { display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(300px,1fr))', gap: 18, alignItems: 'start' };
const managerGrid = { display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 18, alignItems: 'stretch' };
const panel = { minWidth: 0, minHeight: 242, boxShadow: '0 10px 26px rgba(0,0,0,.12)' };
const attendanceVisual = { display: 'flex', alignItems: 'center', gap: 24, minHeight: 125 }; const attendanceSummary = { width: 108, height: 108, borderRadius: '50%', border: '7px solid rgba(124,58,237,.3)', display: 'grid', placeContent: 'center', textAlign: 'center', background: 'rgba(124,58,237,.07)' }; const metricHeader = { display: 'flex', justifyContent: 'space-between', color: '#94a3b8', fontSize: 12, marginBottom: 5 }; const track = { height: 6, borderRadius: 99, background: '#1e2d45', overflow: 'hidden' }; const bar = { display: 'block', height: '100%', borderRadius: 99 };
const compactList = { display: 'grid', gap: 2 }; const compactRow = { display: 'flex', alignItems: 'center', gap: 10, minWidth: 0, padding: '9px 0', borderBottom: '1px solid #1e2d45' }; const rowTitle = { display: 'block', color: '#f1f5f9', fontSize: 13, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }; const meetingDate = { width: 38, height: 38, borderRadius: 9, display: 'grid', placeContent: 'center', textAlign: 'center', background: 'rgba(124,58,237,.13)', color: '#c4b5fd', lineHeight: 1.05, flexShrink: 0, fontSize: 10 }; const dateLabel = { color: '#a78bfa', fontSize: 12, fontWeight: 600, margin: '0 0 5px', textTransform: 'uppercase', letterSpacing: '.06em' };
const weekDays = { display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', textAlign: 'center', color: '#64748b', fontSize: 11, marginBottom: 6 }; const monthGrid = { display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 4 }; const calendarDay = { display: 'grid', placeItems: 'center', height: 27, borderRadius: 7, color: '#cbd5e1', fontSize: 12 }; const todayStyle = { background: '#7c3aed', color: 'white', fontWeight: 700 }; const eventDay = { boxShadow: 'inset 0 -2px #34d399' }; const eventList = { display: 'grid', gap: 7, marginTop: 16, borderTop: '1px solid #1e2d45', paddingTop: 12 }; const eventRow = { display: 'flex', gap: 7, alignItems: 'center', color: '#cbd5e1', fontSize: 12, overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis' };
const calendarToolbar = { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }; const calendarButton = { width: 28, height: 28, display: 'grid', placeItems: 'center', background: 'rgba(124,58,237,.12)', color: '#c4b5fd', border: '1px solid rgba(124,58,237,.3)', borderRadius: 7, cursor: 'pointer' };
const muted = { color: '#64748b', fontSize: 12, margin: '4px 0 0' }; const attendance = { display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 10, padding: '12px 0' };
const list = { display: 'grid', gap: 8 }; const row = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: '1px solid #1e2d45' };
const link = { display: 'inline-flex', alignItems: 'center', gap: 3, background: 'none', border: 0, color: '#a78bfa', cursor: 'pointer', fontSize: 12 };
