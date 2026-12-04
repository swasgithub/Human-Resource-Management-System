
import { useEffect, useState, useCallback } from 'react';
import { MdWork } from 'react-icons/md';
import { getEmployeeProjects } from '../../services/EmployeeService';
import {
  Card, SectionHeader, SectionLoading, EmptyState, ErrorBanner,
  StatusBadge, extractError, formatDate,
} from '../../components/ui/SharedComponents';
import { useAuth } from '../../context/AuthContext';

export default function MyProjectsPage() {
  const { user } = useAuth();
  const employeeId = user?.employeeId;

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchProjects = useCallback(async () => {
    if (!employeeId) return;
    setLoading(true);
    setError('');
    try {
      const res = await getEmployeeProjects(employeeId);
      setProjects(res.data || []);
    } catch (err) {
      setError(extractError(err, 'Could not load projects.'));
    } finally {
      setLoading(false);
    }
  }, [employeeId]);

  useEffect(() => { fetchProjects(); }, [fetchProjects]);

  return (
    <div style={{ padding: '2rem', background: '#080d1a', minHeight: '100vh', maxWidth: '1000px', margin: '0 auto' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ color: 'white', fontSize: '22px', fontWeight: 700, margin: 0 }}>My Projects</h1>
        <p style={{ color: '#64748b', fontSize: '13px', marginTop: '4px' }}>
          Projects you are assigned to
        </p>
      </div>

      {error && <ErrorBanner message={error} onRetry={fetchProjects} />}

      {loading ? (
        <SectionLoading label="Loading projects…" />
      ) : projects.length === 0 ? (
        <Card>
          <EmptyState
            icon={<MdWork />}
            title="No projects assigned yet."
            description="Projects assigned to you by your manager or admin will appear here."
          />
        </Card>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.25rem' }}>
          {projects.map((p) => (
            <ProjectCard key={p.projectId} project={p} />
          ))}
        </div>
      )}
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

function ProjectCard({ project: p }) {
  return (
    <div
      style={{
        background: '#111827', border: '1px solid #1e2d45', borderRadius: '16px',
        padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '10px',
      }}
    >
      {/* Title row */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '8px' }}>
        <h3 style={{ color: 'white', fontWeight: 600, fontSize: '14px', margin: 0, flex: 1 }}>
          {p.name}
        </h3>
        <StatusBadge status={p.status} />
      </div>

      {/* Priority */}
      <StatusBadge status={p.priority} />

      {/* Description */}
      {p.description && (
        <p style={{ color: '#64748b', fontSize: '12px', margin: 0, lineHeight: '1.5' }}>
          {p.description}
        </p>
      )}

      {/* Dates */}
      <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
        <InfoPill label="Start" value={formatDate(p.startDate)} />
        {p.endDate && <InfoPill label="End" value={formatDate(p.endDate)} />}
      </div>

      {/* Assignment details */}
      {(p.projectRole || p.allocatedHoursPerWeek != null) && (
        <div style={{ borderTop: '1px solid #1e2d45', paddingTop: '10px', display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
          {p.projectRole && <InfoPill label="My Role" value={p.projectRole} />}
          {p.allocatedHoursPerWeek != null && (
            <InfoPill label="Hrs/Week" value={`${p.allocatedHoursPerWeek}h`} />
          )}
        </div>
      )}
    </div>
  );
}

function InfoPill({ label, value }) {
  return (
    <div>
      <p style={{ color: '#475569', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.06em', margin: '0 0 2px' }}>
        {label}
      </p>
      <p style={{ color: '#cbd5e1', fontSize: '12px', fontWeight: 500, margin: 0 }}>{value}</p>
    </div>
  );
}
