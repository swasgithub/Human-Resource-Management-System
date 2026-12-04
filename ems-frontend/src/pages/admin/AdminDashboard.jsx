

import { createElement, useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MdPeople, MdCheckCircle, MdApartment, MdWork,
  MdBeachAccess, MdAccessTime, MdEvent, MdCalendarMonth,
  MdRefresh, MdArrowForward, MdPersonAdd, MdNotifications,
  MdWorkspaces, MdFactCheck, MdGroups, MdSettings,
  MdFilterList, MdSearch,
} from 'react-icons/md';
import { getDashboard } from '../../services/dashboardService';
import { getAllLeaves } from '../../services/leaveService';
import api from '../../services/api';
import { provisionHr } from '../../services/adminService';
import {
  Card, SectionHeader, SectionLoading, EmptyState,
  ErrorBanner, StatusBadge, Avatar, Skeleton, SkeletonCard,
  formatDate, formatDateTime, formatTime, extractError,
} from '../../components/ui/SharedComponents';

// ─── Colour palette & helpers ─────────────────────────────────────────────────

const palette = ['#a78bfa', '#34d399', '#60a5fa', '#fbbf24', '#f87171', '#f472b6', '#38bdf8'];

const STATUS_COLORS = {
  PLANNED:     '#60a5fa',
  IN_PROGRESS: '#a78bfa',
  COMPLETED:   '#34d399',
  ON_HOLD:     '#fbbf24',
  CANCELLED:   '#f87171',
};

const LEAVE_COLORS = {
  PENDING:   '#fbbf24',
  APPROVED:  '#34d399',
  REJECTED:  '#f87171',
  CANCELLED: '#94a3b8',
};

function pct(val, total) {
  if (!total) return 0;
  return Math.min(100, Math.round((val / total) * 100));
}

function today() {
  return new Date().toLocaleDateString('en-IN', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  });
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [dash, setDash]         = useState(null);
  const [allLeaves, setAllLeaves] = useState([]);
  const [projects, setProjects]  = useState([]);
  const [projectTeams, setProjectTeams] = useState({});   // { [projectId]: members[] }
  const [loading, setLoading]    = useState(true);
  const [error, setError]        = useState('');

  // HR provisioning panel state
  const [hrForm, setHrForm]      = useState({ firstName: '', lastName: '', email: '' });
  const [hrLink, setHrLink]      = useState('');
  const [hrError, setHrError]    = useState('');
  const [hrLoading, setHrLoading] = useState(false);

  // Leave filter / search
  const [leaveFilter, setLeaveFilter]   = useState('ALL');
  const [leaveSearch, setLeaveSearch]   = useState('');

  // Project search
  const [projectSearch, setProjectSearch] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [dashRes, leavesRes, projectsRes] = await Promise.all([
        getDashboard(),
        getAllLeaves(),
        api.get('/api/projects'),
      ]);

      setDash(dashRes.data);
      setAllLeaves(leavesRes.data ?? []);

      const projs = projectsRes.data ?? [];
      setProjects(projs);

      // Fetch team members for every project in parallel
      const teamResults = await Promise.allSettled(
        projs.map(p => api.get(`/api/projects/${p.id}/employees`))
      );
      const teams = {};
      projs.forEach((p, i) => {
        teams[p.id] = teamResults[i].status === 'fulfilled'
          ? (teamResults[i].value.data ?? [])
          : [];
      });
      setProjectTeams(teams);
    } catch (err) {
      setError(extractError(err, 'Could not load admin dashboard.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleProvisionHr = async (e) => {
    e.preventDefault();
    setHrError(''); setHrLink(''); setHrLoading(true);
    try {
      const { data } = await provisionHr(hrForm);
      setHrLink(data.activationUrl);
      setHrForm({ firstName: '', lastName: '', email: '' });
    } catch (err) {
      setHrError(extractError(err, 'Could not provision the HR account.'));
    } finally {
      setHrLoading(false);
    }
  };

  if (loading) return (
    <main style={s.page}>
      {/* Header skeleton */}
      <div style={{ marginBottom: '2rem' }}>
        <Skeleton width={200} height={13} style={{ marginBottom: '10px' }} />
        <Skeleton width={240} height={28} style={{ marginBottom: '8px' }} />
        <Skeleton width={340} height={13} />
      </div>
      {/* Stat card skeletons */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
        {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
          <div key={n} style={{ background: '#111827', border: '1px solid #1e2d45', borderRadius: '16px', padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <Skeleton width={36} height={36} radius={10} />
            <Skeleton width="40%" height={28} />
            <Skeleton width="70%" height={12} />
          </div>
        ))}
      </div>
      {/* Section skeletons */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.25rem' }}>
        {[1, 2, 3].map((n) => (
          <div key={n} style={{ background: '#111827', border: '1px solid #1e2d45', borderRadius: '16px', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <Skeleton width="50%" height={15} />
            {[1, 2, 3, 4].map((r) => <SkeletonCard key={r} rows={1} />)}
          </div>
        ))}
      </div>
    </main>
  );

  if (error) return (
    <main style={s.page}>
      <ErrorBanner message={error} onRetry={load} />
    </main>
  );

  const d = dash;

  // ── Derived leave data ────────────────────────────────────────────────────
  const filteredLeaves = allLeaves
    .filter(l => leaveFilter === 'ALL' || l.status === leaveFilter)
    .filter(l => {
      if (!leaveSearch.trim()) return true;
      const q = leaveSearch.toLowerCase();
      const name = `${l.employeeFirstName ?? ''} ${l.employeeLastName ?? ''}`.toLowerCase();
      return name.includes(q) || l.leaveType?.toLowerCase().includes(q);
    });

  // ── Derived project data ──────────────────────────────────────────────────
  const filteredProjects = projects.filter(p => {
    if (!projectSearch.trim()) return true;
    return p.name?.toLowerCase().includes(projectSearch.toLowerCase());
  });

  // ── Stat cards ────────────────────────────────────────────────────────────
  const statCards = [
    { label: 'Total Employees',  value: d.totalEmployees,   icon: MdPeople,       color: palette[0], path: '/employees' },
    { label: 'Active Accounts',  value: d.activeEmployees,  icon: MdCheckCircle,  color: palette[1], path: '/employees' },
    { label: 'Departments',      value: d.totalDepartments, icon: MdApartment,    color: palette[2], path: '/departments' },
    { label: 'Total Projects',   value: d.projects?.total ?? 0,     icon: MdWorkspaces,   color: palette[3], path: null },
    { label: 'Active Projects',  value: d.projects?.active ?? 0,    icon: MdWork,         color: palette[4], path: null },
    { label: 'Pending Leaves',   value: d.leaves?.pending ?? 0,     icon: MdBeachAccess,  color: '#f87171',  path: '/leave-approvals' },
    { label: 'Today Present',    value: d.todayAttendance?.present ?? 0, icon: MdFactCheck, color: palette[1], path: '/attendance' },
    { label: 'Notifications',    value: d.unreadNotifications ?? 0,  icon: MdNotifications, color: palette[6], path: '/notifications' },
  ];

  return (
    <main style={s.page}>
      {/* ── Page header ── */}
      <header style={s.header}>
        <div>
          <p style={s.dateLabel}>{today()}</p>
          <h1 style={s.heading}>Admin Dashboard</h1>
          <p style={s.sub}>Organisation-wide overview · people, projects, leaves & attendance</p>
        </div>
        <button onClick={load} style={s.refreshBtn}>
          <MdRefresh size={16} /> Refresh
        </button>
      </header>

      {/* ── Stat cards ── */}
      <section style={s.statsGrid}>
        {statCards.map((card) => (
          <StatCard key={card.label} {...card} onClick={card.path ? () => navigate(card.path) : undefined} />
        ))}
      </section>

      {/* ── Row 1: Attendance + Leave summary + Department distribution ── */}
      <section style={s.threeCol}>
        <Card style={s.card}>
          <SectionHeader
            title="Today's Attendance"
            action={<NavBtn onClick={() => navigate('/attendance')}>Attendance <MdArrowForward size={12} /></NavBtn>}
          />
          <AttendanceDonut data={d.todayAttendance} totalEmployees={d.totalEmployees} />
        </Card>

        <Card style={s.card}>
          <SectionHeader
            title="Leave Overview"
            action={<NavBtn onClick={() => navigate('/leave-approvals')}>Review queue <MdArrowForward size={12} /></NavBtn>}
          />
          <LeaveSummaryPanel data={d.leaves} />
        </Card>

        <Card style={s.card}>
          <SectionHeader
            title="Department Distribution"
            action={<NavBtn onClick={() => navigate('/departments')}>Departments <MdArrowForward size={12} /></NavBtn>}
          />
          <DepartmentBars items={d.departmentDistribution} />
        </Card>
      </section>

      {/* ── Row 2: Project status breakdown ── */}
      <Card>
        <SectionHeader
          title="Project Status Breakdown"
          action={<span style={s.muted}>{d.projects?.total ?? 0} total projects</span>}
        />
        <ProjectStatusBars items={d.projectStatusDistribution} total={d.projects?.total ?? 0} />
      </Card>

      {/* ── Row 3: All Projects with Teams ── */}
      <Card>
        <SectionHeader
          title="All Projects & Teams"
          action={
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <span style={s.muted}>{projects.length} project{projects.length !== 1 ? 's' : ''}</span>
            </div>
          }
        />
        {/* Search */}
        <div style={s.searchWrap}>
          <MdSearch size={16} color="#475569" style={{ flexShrink: 0 }} />
          <input
            placeholder="Search projects…"
            value={projectSearch}
            onChange={e => setProjectSearch(e.target.value)}
            style={s.searchInput}
          />
        </div>
        <ProjectsWithTeams
          projects={filteredProjects}
          teams={projectTeams}
        />
      </Card>

      {/* ── Row 4: All Leaves Table ── */}
      <Card>
        <SectionHeader
          title="All Leave Requests"
          action={<span style={s.muted}>{allLeaves.length} total</span>}
        />
        {/* Filter bar */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14, alignItems: 'center' }}>
          <div style={s.searchWrap}>
            <MdSearch size={16} color="#475569" style={{ flexShrink: 0 }} />
            <input
              placeholder="Search by name or type…"
              value={leaveSearch}
              onChange={e => setLeaveSearch(e.target.value)}
              style={s.searchInput}
            />
          </div>
          <div style={s.filterTabs}>
            {['ALL', 'PENDING', 'APPROVED', 'REJECTED', 'CANCELLED'].map(f => (
              <button
                key={f}
                onClick={() => setLeaveFilter(f)}
                style={{ ...s.filterTab, ...(leaveFilter === f ? s.filterTabActive : {}) }}
              >
                {f === 'ALL' ? 'All' : f.charAt(0) + f.slice(1).toLowerCase()}
                {f !== 'ALL' && ` (${allLeaves.filter(l => l.status === f).length})`}
              </button>
            ))}
          </div>
        </div>
        <LeavesTable leaves={filteredLeaves} />
      </Card>

      {/* ── Row 5: Upcoming holidays + Meetings + HR Provisioning ── */}
      <section style={s.threeCol}>
        <Card style={s.card}>
          <SectionHeader
            title="Upcoming Holidays"
            action={<NavBtn onClick={() => navigate('/calendar')}>Calendar <MdArrowForward size={12} /></NavBtn>}
          />
          <HolidayList items={d.upcomingHolidays} />
        </Card>

        <Card style={s.card}>
          <SectionHeader
            title="Upcoming Meetings"
            action={<NavBtn onClick={() => navigate('/my-meetings')}>Meetings <MdArrowForward size={12} /></NavBtn>}
          />
          <MeetingList items={d.upcomingMeetings} />
        </Card>

        <Card style={s.card}>
          <SectionHeader title="Provision HR Account" action={<MdPersonAdd size={18} color="#a78bfa" />} />
          <ProvisionHrPanel
            form={hrForm}
            setForm={setHrForm}
            onSubmit={handleProvisionHr}
            link={hrLink}
            error={hrError}
            loading={hrLoading}
            onClear={() => setHrLink('')}
          />
        </Card>
      </section>
    </main>
  );
}

// ─── Stat Card ────────────────────────────────────────────────────────────────

function StatCard({ label, value, icon: Icon, color, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!onClick}
      style={{
        display: 'flex', alignItems: 'center', gap: 14,
        padding: '16px 18px',
        background: '#111827',
        border: `1px solid ${color}44`,
        borderRadius: 14,
        textAlign: 'left', width: '100%',
        cursor: onClick ? 'pointer' : 'default',
        transition: 'border-color 0.2s, transform 0.1s',
      }}
    >
      <div style={{
        width: 42, height: 42, borderRadius: 11,
        background: `${color}1a`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        flexShrink: 0,
      }}>
        {createElement(Icon, { size: 20, color })}
      </div>
      <div>
        <strong style={{ color: 'white', fontSize: 22, display: 'block', fontVariantNumeric: 'tabular-nums' }}>
          <AnimatedNumber value={value} />
        </strong>
        <p style={{ color: '#64748b', fontSize: 12, margin: 0 }}>{label}</p>
      </div>
    </button>
  );
}

/** Counts a dashboard metric into view once its data has loaded. */
function AnimatedNumber({ value, duration = 650 }) {
  const target = Math.max(0, Number(value) || 0);
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion || target === 0) {
      setDisplayValue(target);
      return undefined;
    }

    let frameId;
    let startTime;
    const tick = (timestamp) => {
      startTime ??= timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      // Ease out keeps the cards responsive while giving the final number emphasis.
      const easedProgress = 1 - (1 - progress) ** 3;
      setDisplayValue(Math.round(target * easedProgress));

      if (progress < 1) frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [duration, target]);

  return displayValue.toLocaleString('en-IN');
}

// ─── Attendance donut ─────────────────────────────────────────────────────────

function AttendanceDonut({ data, totalEmployees }) {
  const present  = data?.present ?? 0;
  const absent   = data?.absent  ?? 0;
  const recorded = present + absent;
  const pctPresent = pct(present, Math.max(totalEmployees, recorded));

  const rows = [
    ['Present',  present,  '#34d399'],
    ['Absent',   absent,   '#f87171'],
    ['Not recorded', Math.max(0, totalEmployees - recorded), '#1e2d45'],
  ];

  return (
    <div style={{ display: 'flex', gap: 20, alignItems: 'center', paddingTop: 12 }}>
      {/* Circle */}
      <div style={{
        width: 90, height: 90, borderRadius: '50%', flexShrink: 0,
        background: `conic-gradient(#34d399 0% ${pctPresent}%, #f87171 ${pctPresent}% ${pctPresent + pct(absent, Math.max(totalEmployees, 1))}%, #1e2d45 ${pctPresent + pct(absent, Math.max(totalEmployees, 1))}% 100%)`,
        display: 'grid', placeItems: 'center',
        boxShadow: 'inset 0 0 0 20px #111827',
      }}>
        <span style={{ color: 'white', fontWeight: 700, fontSize: 18 }}>{pctPresent}%</span>
      </div>
      <div style={{ flex: 1, display: 'grid', gap: 8 }}>
        {rows.map(([label, val, color]) => (
          <div key={label}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: '#94a3b8', marginBottom: 4 }}>
              <span>{label}</span><strong style={{ color: 'white' }}>{val}</strong>
            </div>
            <div style={{ height: 5, borderRadius: 99, background: '#1e2d45', overflow: 'hidden' }}>
              <div style={{ height: '100%', borderRadius: 99, background: color, width: `${pct(val, Math.max(totalEmployees, 1))}%` }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Leave summary panel ──────────────────────────────────────────────────────

function LeaveSummaryPanel({ data }) {
  const items = [
    { label: 'Pending',  value: data?.pending  ?? 0, color: '#fbbf24' },
    { label: 'Approved', value: data?.approved ?? 0, color: '#34d399' },
    { label: 'Rejected', value: data?.rejected ?? 0, color: '#f87171' },
  ];
  const total = items.reduce((s, i) => s + i.value, 0);
  return (
    <div style={{ paddingTop: 12, display: 'grid', gap: 12 }}>
      {items.map(({ label, value, color }) => (
        <div key={label}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: '#94a3b8', marginBottom: 5 }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: color, display: 'inline-block' }} />
              {label}
            </span>
            <strong style={{ color: 'white' }}>{value}</strong>
          </div>
          <div style={{ height: 6, borderRadius: 99, background: '#1e2d45', overflow: 'hidden' }}>
            <div style={{ height: '100%', borderRadius: 99, background: color, width: `${pct(value, total || 1)}%`, transition: 'width 0.5s ease' }} />
          </div>
        </div>
      ))}
      <p style={{ color: '#334155', fontSize: 11, margin: '4px 0 0', textAlign: 'right' }}>{total} total leave requests</p>
    </div>
  );
}

// ─── Department bars ──────────────────────────────────────────────────────────

function DepartmentBars({ items = [] }) {
  if (!items.length) return <EmptyState title="No departments yet." />;
  const max = Math.max(...items.map(d => d.employeeCount), 1);
  return (
    <div style={{ paddingTop: 12, display: 'grid', gap: 10 }}>
      {items.map((dept, i) => (
        <div key={dept.departmentId ?? i}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: '#94a3b8', marginBottom: 4 }}>
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '70%' }}>
              {dept.departmentName}
            </span>
            <strong style={{ color: 'white' }}>{dept.employeeCount}</strong>
          </div>
          <div style={{ height: 5, borderRadius: 99, background: '#1e2d45', overflow: 'hidden' }}>
            <div style={{
              height: '100%', borderRadius: 99,
              background: palette[i % palette.length],
              width: `${pct(dept.employeeCount, max)}%`,
              transition: 'width 0.5s ease',
            }} />
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Project status breakdown ─────────────────────────────────────────────────

function ProjectStatusBars({ items = [], total }) {
  if (!total) return <EmptyState icon={<MdWorkspaces />} title="No projects yet." />;
  return (
    <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', paddingTop: 8 }}>
      {items.filter(i => i.count > 0).map(({ status, count }) => {
        const color = STATUS_COLORS[status] ?? '#94a3b8';
        const label = status.replace(/_/g, ' ');
        return (
          <div key={status} style={{
            flex: '1 1 140px',
            padding: '14px 16px',
            background: `${color}10`,
            border: `1px solid ${color}35`,
            borderRadius: 12,
          }}>
            <span style={{ display: 'block', color, fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 6 }}>
              {label}
            </span>
            <strong style={{ color: 'white', fontSize: 26 }}>{count}</strong>
            <span style={{ color: '#64748b', fontSize: 11, marginLeft: 6 }}>
              {pct(count, total)}%
            </span>
            <div style={{ height: 4, borderRadius: 99, background: '#1e2d45', overflow: 'hidden', marginTop: 10 }}>
              <div style={{ height: '100%', borderRadius: 99, background: color, width: `${pct(count, total)}%` }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ─── Projects with Teams ──────────────────────────────────────────────────────

function ProjectsWithTeams({ projects, teams }) {
  if (!projects.length) return (
    <EmptyState icon={<MdWorkspaces />} title="No projects found." description="Create a project to get started." />
  );

  return (
    <div style={{ display: 'grid', gap: 12, marginTop: 4 }}>
      {projects.map(project => {
        const members = teams[project.id] ?? [];
        const statusColor = STATUS_COLORS[project.status] ?? '#94a3b8';
        return (
          <div key={project.id} style={{
            padding: '16px 18px',
            background: 'rgba(30,45,69,0.3)',
            border: `1px solid ${statusColor}30`,
            borderLeft: `3px solid ${statusColor}`,
            borderRadius: 12,
          }}>
            {/* Project header row */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, marginBottom: 10 }}>
              <div style={{ minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <span style={{ color: 'white', fontWeight: 600, fontSize: 14 }}>{project.name}</span>
                  <StatusBadge status={project.status} />
                  {project.priority && <PriorityBadge priority={project.priority} />}
                </div>
                {project.description && (
                  <p style={{ color: '#64748b', fontSize: 12, margin: '4px 0 0', lineHeight: 1.5 }}>
                    {project.description}
                  </p>
                )}
              </div>
              <div style={{ textAlign: 'right', flexShrink: 0 }}>
                <span style={{ color: '#94a3b8', fontSize: 11 }}>
                  {project.startDate ? formatDate(project.startDate) : '—'}
                  {project.endDate ? ` → ${formatDate(project.endDate)}` : ''}
                </span>
              </div>
            </div>

            {/* Team members */}
            {members.length === 0 ? (
              <p style={{ color: '#334155', fontSize: 12, margin: 0 }}>No team members assigned yet.</p>
            ) : (
              <div>
                <p style={{ color: '#475569', fontSize: 11, margin: '0 0 8px', textTransform: 'uppercase', letterSpacing: '0.07em', fontWeight: 600 }}>
                  Team ({members.length})
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {members.map(m => (
                    <div key={m.employeeId} style={{
                      display: 'flex', alignItems: 'center', gap: 7,
                      padding: '5px 10px 5px 5px',
                      background: 'rgba(15,23,42,0.6)',
                      border: '1px solid #1e2d45',
                      borderRadius: 20,
                    }}>
                      <Avatar name={`${m.firstName} ${m.lastName}`} size={22} />
                      <span style={{ color: '#cbd5e1', fontSize: 12 }}>{m.firstName} {m.lastName}</span>
                      {m.projectRole && (
                        <span style={{ color: '#475569', fontSize: 11 }}>· {m.projectRole}</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

// ─── Full leaves table ────────────────────────────────────────────────────────

function LeavesTable({ leaves }) {
  if (!leaves.length) return (
    <EmptyState icon={<MdBeachAccess />} title="No leave requests match your filter." />
  );
  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={s.table}>
        <thead>
          <tr>
            {['Employee', 'Type', 'From', 'To', 'Applied On', 'Status'].map(h => (
              <th key={h} style={s.th}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {leaves.map(leave => {
            return (
              <tr key={leave.id} style={s.tr}>
                <td style={s.td}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Avatar name={`${leave.employeeFirstName ?? ''} ${leave.employeeLastName ?? ''}`} size={28} />
                    <span style={{ color: '#e2e8f0', fontSize: 13 }}>
                      {leave.employeeFirstName} {leave.employeeLastName}
                    </span>
                  </div>
                </td>
                <td style={s.td}>
                  <span style={{ color: '#94a3b8', fontSize: 12 }}>
                    {leave.leaveType?.replace(/_/g, ' ')}
                  </span>
                </td>
                <td style={s.td}><span style={s.dateCell}>{formatDate(leave.startDate)}</span></td>
                <td style={s.td}><span style={s.dateCell}>{formatDate(leave.endDate)}</span></td>
                <td style={s.td}><span style={{ color: '#64748b', fontSize: 11 }}>{formatDateTime(leave.appliedAt)}</span></td>
                <td style={s.td}><StatusBadge status={leave.status} /></td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

// ─── Holiday list ─────────────────────────────────────────────────────────────

function HolidayList({ items = [] }) {
  if (!items.length) return <EmptyState icon={<MdCalendarMonth />} title="No upcoming holidays." />;
  return (
    <div style={{ paddingTop: 8, display: 'grid', gap: 2 }}>
      {items.map(h => (
        <div key={h.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '9px 0', borderBottom: '1px solid #1e2d45' }}>
          <div style={{
            width: 36, height: 36, borderRadius: 9, flexShrink: 0,
            background: 'rgba(167,139,250,0.12)', border: '1px solid rgba(167,139,250,0.3)',
            display: 'grid', placeItems: 'center', textAlign: 'center',
            color: '#a78bfa', lineHeight: 1.1, fontSize: 10,
          }}>
            <strong style={{ fontSize: 14 }}>{new Date(`${h.date}T00:00:00`).getDate()}</strong>
            <span>{new Date(`${h.date}T00:00:00`).toLocaleDateString('en-IN', { month: 'short' })}</span>
          </div>
          <div>
            <p style={{ color: '#e2e8f0', fontSize: 13, margin: 0 }}>{h.name}</p>
            <p style={{ color: '#64748b', fontSize: 11, margin: '2px 0 0' }}>{formatDate(h.date)}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Meeting list ─────────────────────────────────────────────────────────────

function MeetingList({ items = [] }) {
  if (!items.length) return <EmptyState icon={<MdEvent />} title="No upcoming meetings." />;
  return (
    <div style={{ paddingTop: 8, display: 'grid', gap: 2 }}>
      {items.map(m => (
        <div key={m.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '9px 0', borderBottom: '1px solid #1e2d45' }}>
          <div style={{
            width: 36, height: 36, borderRadius: 9, flexShrink: 0,
            background: 'rgba(52,211,153,0.1)', border: '1px solid rgba(52,211,153,0.25)',
            display: 'grid', placeItems: 'center', textAlign: 'center',
            color: '#34d399', lineHeight: 1.1, fontSize: 10,
          }}>
            <strong style={{ fontSize: 14 }}>{new Date(`${m.meetingDate}T00:00:00`).getDate()}</strong>
            <span>{new Date(`${m.meetingDate}T00:00:00`).toLocaleDateString('en-IN', { month: 'short' })}</span>
          </div>
          <div style={{ minWidth: 0 }}>
            <p style={{ color: '#e2e8f0', fontSize: 13, margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{m.title}</p>
            <p style={{ color: '#64748b', fontSize: 11, margin: '2px 0 0' }}>{formatTime(m.startTime)} · {m.meetingType?.replace('_', ' ') || 'Meeting'}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Provision HR panel ───────────────────────────────────────────────────────

function ProvisionHrPanel({ form, setForm, onSubmit, link, error, loading, onClear }) {
  const fields = [
    { key: 'firstName', placeholder: 'First name', type: 'text' },
    { key: 'lastName',  placeholder: 'Last name',  type: 'text' },
    { key: 'email',     placeholder: 'Work email', type: 'email' },
  ];
  return (
    <div style={{ paddingTop: 8 }}>
      <p style={{ color: '#64748b', fontSize: 12, margin: '0 0 12px', lineHeight: 1.5 }}>
        Create an HR account. The one-time activation link must be sent to the HR colleague over a private channel.
      </p>
      {error && <p style={{ color: '#f87171', fontSize: 12, margin: '0 0 10px' }}>⚠ {error}</p>}
      {link ? (
        <div style={{ marginBottom: 12 }}>
          <p style={{ color: '#86efac', fontSize: 12, margin: '0 0 6px' }}>✓ HR account created. Copy the one-time link:</p>
          <input
            readOnly value={link}
            onFocus={e => e.target.select()}
            style={{ ...s.provInput, fontSize: 11, wordBreak: 'break-all' }}
          />
          <button onClick={onClear} style={{ ...s.provBtn, marginTop: 8, background: 'rgba(30,45,69,0.6)', color: '#94a3b8', border: '1px solid #1e2d45' }}>
            Provision another
          </button>
        </div>
      ) : (
        <form onSubmit={onSubmit} style={{ display: 'grid', gap: 8 }}>
          {fields.map(f => (
            <input
              key={f.key}
              type={f.type}
              placeholder={f.placeholder}
              value={form[f.key]}
              onChange={e => setForm({ ...form, [f.key]: e.target.value })}
              required
              style={s.provInput}
            />
          ))}
          <button type="submit" disabled={loading} style={s.provBtn}>
            {loading ? 'Creating…' : '+ Create HR invitation'}
          </button>
        </form>
      )}
    </div>
  );
}

// ─── Tiny helpers ─────────────────────────────────────────────────────────────

function NavBtn({ children, onClick }) {
  return (
    <button onClick={onClick} style={{
      display: 'inline-flex', alignItems: 'center', gap: 4,
      background: 'none', border: 0, color: '#a78bfa',
      cursor: 'pointer', fontSize: 12, padding: 0,
    }}>
      {children}
    </button>
  );
}

function PriorityBadge({ priority }) {
  const colors = { HIGH: '#f87171', MEDIUM: '#fbbf24', LOW: '#34d399' };
  const color = colors[priority] ?? '#94a3b8';
  return (
    <span style={{
      padding: '1px 7px', borderRadius: 20, fontSize: 10, fontWeight: 700,
      textTransform: 'uppercase', letterSpacing: '0.05em',
      color, background: `${color}15`, border: `1px solid ${color}35`,
    }}>
      {priority}
    </span>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const s = {
  page: {
    minHeight: '100vh', background: '#080d1a',
    padding: '2rem', maxWidth: 1400, margin: '0 auto',
    display: 'flex', flexDirection: 'column', gap: '1.25rem',
  },
  header: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start',
    gap: 16, flexWrap: 'wrap',
  },
  dateLabel: { color: '#a78bfa', fontSize: 11, fontWeight: 700, margin: '0 0 4px', textTransform: 'uppercase', letterSpacing: '0.07em' },
  heading:   { color: 'white', fontSize: 24, fontWeight: 700, margin: 0 },
  sub:       { color: '#64748b', fontSize: 13, margin: '5px 0 0' },
  muted:     { color: '#475569', fontSize: 12 },
  refreshBtn: {
    display: 'flex', gap: 6, alignItems: 'center',
    padding: '9px 14px', background: 'rgba(124,58,237,.15)',
    color: '#c4b5fd', border: '1px solid rgba(124,58,237,.35)',
    borderRadius: 9, cursor: 'pointer', fontSize: 13,
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))',
    gap: 12,
  },
  threeCol: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
    gap: 16,
    alignItems: 'start',
  },
  card: { minWidth: 0 },

  // Table
  table: { width: '100%', borderCollapse: 'collapse', fontSize: 13 },
  th: { color: '#475569', fontWeight: 600, fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.07em', padding: '8px 12px', textAlign: 'left', borderBottom: '1px solid #1e2d45', whiteSpace: 'nowrap' },
  tr: { borderBottom: '1px solid #1a2235' },
  td: { padding: '10px 12px', verticalAlign: 'middle' },
  dateCell: { color: '#94a3b8', fontSize: 12 },

  // Search + filter
  searchWrap: {
    display: 'flex', alignItems: 'center', gap: 8,
    padding: '7px 12px',
    background: 'rgba(15,23,42,0.6)',
    border: '1px solid #1e2d45',
    borderRadius: 9,
    flex: '1 1 180px', maxWidth: 280,
  },
  searchInput: {
    background: 'none', border: 'none', outline: 'none',
    color: '#e2e8f0', fontSize: 13, flex: 1,
  },
  filterTabs: {
    display: 'flex', gap: 4,
    background: 'rgba(15,23,42,0.6)',
    border: '1px solid #1e2d45',
    borderRadius: 10, padding: 4,
    flexWrap: 'wrap',
  },
  filterTab: {
    padding: '5px 12px', borderRadius: 7, border: 'none',
    background: 'transparent', color: '#64748b',
    fontSize: 12, fontWeight: 500, cursor: 'pointer',
  },
  filterTabActive: {
    background: 'rgba(124,58,237,0.2)', color: '#a78bfa', fontWeight: 600,
  },

  // HR provisioning
  provInput: {
    display: 'block', width: '100%', boxSizing: 'border-box',
    padding: '10px 12px', background: '#0f172a', color: 'white',
    border: '1px solid #334155', borderRadius: 8, fontSize: 13, outline: 'none',
  },
  provBtn: {
    width: '100%', padding: 11, background: 'linear-gradient(135deg,#7c3aed,#4f46e5)',
    color: 'white', border: 0, borderRadius: 8, cursor: 'pointer',
    fontWeight: 600, fontSize: 13,
  },
};
