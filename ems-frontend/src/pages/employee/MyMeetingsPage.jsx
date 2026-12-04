
import { useCallback, useEffect, useMemo, useState } from 'react';
import { MdEvent, MdLocationOn, MdRefresh, MdAdd } from 'react-icons/md';
import { Link } from 'react-router-dom';
import {
  getMyMeetings,
  getMeetingParticipants,
  updateParticipantStatus,
} from '../../services/meetingService';
import { useAuth } from '../../context/AuthContext';
import {
  Card, SectionLoading, EmptyState, ErrorBanner,
  PrimaryButton, GhostButton, StatusBadge,
  extractError, formatDate, formatTime,
} from '../../components/ui/SharedComponents';

export default function MyMeetingsPage() {
  const { user, role } = useAuth();
  const canCreate = role === 'HR' || role === 'MANAGER';

  const [meetings, setMeetings] = useState([]);
  const [responses, setResponses] = useState({});
  const [participantCounts, setParticipantCounts] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [acting, setActing] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await getMyMeetings();
      const list = data ?? [];

      // Fetch participant info for each meeting in parallel
      const participantLists = await Promise.all(
        list.map(async (m) => {
          try {
            const res = await getMeetingParticipants(m.id);
            return { id: m.id, participants: res.data ?? [] };
          } catch {
            return { id: m.id, participants: [] };
          }
        })
      );

      setMeetings(list);
      setResponses(
        Object.fromEntries(
          participantLists.map(({ id, participants }) => [
            id,
            participants.find((p) => p.employeeId === user?.employeeId)?.status ?? 'INVITED',
          ])
        )
      );
      setParticipantCounts(
        Object.fromEntries(
          participantLists.map(({ id, participants }) => [id, participants.length])
        )
      );
    } catch (err) {
      setError(extractError(err, 'Could not load your meetings.'));
    } finally {
      setLoading(false);
    }
  }, [user?.employeeId]);

  useEffect(() => { load(); }, [load]);

  const respond = async (meetingId, status) => {
    setActing(meetingId);
    setError('');
    try {
      await updateParticipantStatus(meetingId, user.employeeId, { status });
      await load();
    } catch (err) {
      setError(extractError(err, 'Could not update your response.'));
    } finally {
      setActing(null);
    }
  };

  const { upcoming, past } = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    return {
      upcoming: meetings.filter((m) => m.meetingDate >= today && m.status === 'SCHEDULED'),
      past: meetings.filter((m) => m.meetingDate < today || m.status !== 'SCHEDULED'),
    };
  }, [meetings]);

  return (
    <main style={{ padding: '2rem', background: '#080d1a', minHeight: '100vh', maxWidth: '1000px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ color: 'white', fontSize: '22px', fontWeight: 700, margin: 0 }}>My Meetings</h1>
          <p style={{ color: '#64748b', fontSize: '13px', margin: '4px 0 0' }}>
            Meetings where you are an invited participant
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <GhostButton onClick={load} disabled={loading}>
            <MdRefresh size={16} /> Refresh
          </GhostButton>
          {canCreate && (
            <Link to="/create-meeting" style={{ textDecoration: 'none' }}>
              <PrimaryButton>
                <MdAdd size={16} /> Create Meeting
              </PrimaryButton>
            </Link>
          )}
        </div>
      </div>

      {error && <ErrorBanner message={error} onRetry={load} style={{ marginBottom: '1rem' }} />}

      {loading ? (
        <SectionLoading label="Loading your meetings…" />
      ) : meetings.length === 0 ? (
        <Card>
          <EmptyState
            icon={<MdEvent />}
            title="No meetings yet"
            description={
              canCreate
                ? 'Create a meeting to get started, or wait to be invited.'
                : 'Meetings you are invited to will appear here.'
            }
          />
        </Card>
      ) : (
        <>
          <MeetingSection
            title="Upcoming"
            meetings={upcoming}
            responses={responses}
            participantCounts={participantCounts}
            acting={acting}
            onRespond={respond}
            empty="No upcoming meetings."
          />
          <MeetingSection
            title="Past & Cancelled"
            meetings={past}
            responses={responses}
            participantCounts={participantCounts}
            acting={acting}
            onRespond={respond}
            empty="No past meetings."
          />
        </>
      )}
    </main>
  );
}

function MeetingSection({ title, meetings, responses, participantCounts, acting, onRespond, empty }) {
  return (
    <section style={{ marginTop: '1.75rem' }}>
      <h2 style={{ color: 'white', fontSize: '16px', fontWeight: 600, margin: '0 0 12px' }}>{title}</h2>
      {meetings.length === 0 ? (
        <Card><EmptyState title={empty} /></Card>
      ) : (
        <div style={{ display: 'grid', gap: '12px' }}>
          {meetings.map((m) => (
            <MeetingCard
              key={m.id}
              meeting={m}
              response={responses[m.id]}
              participantCount={participantCounts[m.id]}
              acting={acting === m.id}
              onRespond={onRespond}
            />
          ))}
        </div>
      )}
    </section>
  );
}

function MeetingCard({ meeting: m, response, participantCount, acting, onRespond }) {
  const canRespond = m.status === 'SCHEDULED' && response === 'INVITED';
  const organizerName = [m.organizerFirstName, m.organizerLastName].filter(Boolean).join(' ')
    || `Employee #${m.organizerId ?? '—'}`;

  return (
    <Card>
      {/* Title row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', alignItems: 'start' }}>
        <div style={{ minWidth: 0 }}>
          <h3 style={{ color: 'white', margin: 0, fontSize: '16px', fontWeight: 600 }}>{m.title}</h3>
          {m.description && (
            <p style={{ color: '#94a3b8', margin: '6px 0 0', fontSize: '13px' }}>{m.description}</p>
          )}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '6px', flexShrink: 0 }}>
          <StatusBadge status={m.status} />
          <span style={{ fontSize: '11px', color: '#334155', whiteSpace: 'nowrap' }}>
            {(m.meetingType ?? '').replace(/_/g, ' ')}
          </span>
        </div>
      </div>

      {/* Details grid */}
      <div style={{ color: '#cbd5e1', fontSize: '13px', display: 'grid', gap: '5px', marginTop: '14px' }}>
        <span>📅 {formatDate(m.meetingDate)} · {formatTime(m.startTime)} – {formatTime(m.endTime)}</span>
        <span>
          <MdLocationOn style={{ verticalAlign: 'middle', marginRight: '2px' }} />
          {m.location || 'Location / link not provided'}
        </span>
        <span style={{ color: '#64748b' }}>
          Organizer: <span style={{ color: '#94a3b8' }}>{organizerName}</span>
        </span>
        <span style={{ color: '#64748b' }}>
          Participants: <span style={{ color: '#94a3b8' }}>{participantCount ?? '—'}</span>
          &nbsp;·&nbsp; Your response: <StatusBadge status={response} />
        </span>
      </div>

      {/* Accept / Decline buttons */}
      {canRespond && (
        <div style={{ display: 'flex', gap: '10px', marginTop: '16px' }}>
          <PrimaryButton
            loading={acting}
            onClick={() => onRespond(m.id, 'ACCEPTED')}
            style={{ background: 'linear-gradient(135deg,#059669,#047857)' }}
          >
            Accept
          </PrimaryButton>
          <GhostButton disabled={acting} onClick={() => onRespond(m.id, 'DECLINED')}>
            Decline
          </GhostButton>
        </div>
      )}
    </Card>
  );
}
