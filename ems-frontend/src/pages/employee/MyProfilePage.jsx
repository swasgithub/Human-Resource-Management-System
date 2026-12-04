import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MdEdit, MdSave, MdPerson } from 'react-icons/md';
import { getMyProfile, updateMyProfile } from '../../services/EmployeeService';
import { Card, SectionLoading, EmptyState, ErrorBanner, PrimaryButton, GhostButton, extractError } from '../../components/ui/SharedComponents';
import { useAuth } from '../../context/AuthContext';

const inputStyle = { width: '100%', boxSizing: 'border-box', padding: '10px 12px', borderRadius: '8px', border: '1px solid #334155', background: '#0f172a', color: 'white' };

export default function MyProfilePage() {
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', phoneNumber: '' });
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();
  const { logout } = useAuth();

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const { data } = await getMyProfile();
      setProfile(data);
      setForm({ firstName: data?.firstName ?? '', lastName: data?.lastName ?? '', email: data?.email ?? '', phoneNumber: data?.phoneNumber ?? '' });
    } catch (err) {
      setError(extractError(err, 'Could not load your profile.'));
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const save = async (event) => {
    event.preventDefault(); setError(''); setSuccess('');
    const firstName = form.firstName.trim(); const lastName = form.lastName.trim(); const email = form.email.trim(); const phoneNumber = form.phoneNumber.trim();
    if (!firstName || !lastName || !email) { setError('First name, last name, and email are required.'); return; }
    setSaving(true);
    try {
      const emailChanged = profile.email.toLowerCase() !== email.toLowerCase();
      const { data } = await updateMyProfile({ firstName, lastName, email, phoneNumber });
      setProfile(data); setForm({ firstName: data.firstName, lastName: data.lastName, email: data.email, phoneNumber: data.phoneNumber ?? '' });
      if (emailChanged) {
        logout();
        navigate('/login', { replace: true, state: { profileEmailUpdated: true, email: data.email } });
        return;
      }
      setEditing(false); setSuccess('Your profile has been updated.');
    } catch (err) { setError(extractError(err, 'Could not update your profile.')); }
    finally { setSaving(false); }
  };

  if (loading) return <Page><SectionLoading label="Loading your profile…" /></Page>;
  if (!profile && !error) return <Page><Card><EmptyState icon={<MdPerson />} title="Profile unavailable" description="Your employee profile has not been set up yet." /></Card></Page>;

  return <Page>
    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', alignItems: 'start', marginBottom: '1.5rem' }}>
      <div><h1 style={heading}>My Profile</h1><p style={subheading}>Your personal and employment information</p></div>
      {!editing && profile && <PrimaryButton onClick={() => { setEditing(true); setSuccess(''); }}><MdEdit size={16} /> Edit profile</PrimaryButton>}
    </div>
    {error && <ErrorBanner message={error} onRetry={load} />}
    {success && <p role="status" style={{ color: '#6ee7b7', margin: '0 0 1rem' }}>{success}</p>}
    {profile && <Card>
      <form onSubmit={save}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
          <Field label="Employee ID" value={profile.id} />
          {editing ? <label style={labelStyle}>Email<input type="email" autoComplete="email" maxLength="254" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} style={inputStyle} /></label> : <Field label="Email" value={profile.email} />}
          {!editing && <Field label="Phone" value={profile.phoneNumber} />}
          <Field label="Department" value={profile.departmentName} />
          <Field label="Designation" value={profile.designation} />
          <Field label="Manager" value={profile.managerName} />
          <Field label="Employment status" value={profile.employmentStatus} />
          {editing ? <>
            <label style={labelStyle}>First name<input autoFocus maxLength="100" value={form.firstName} onChange={e => setForm({ ...form, firstName: e.target.value })} style={inputStyle} /></label>
            <label style={labelStyle}>Last name<input maxLength="100" value={form.lastName} onChange={e => setForm({ ...form, lastName: e.target.value })} style={inputStyle} /></label>
            <label style={labelStyle}>Phone<input type="tel" autoComplete="tel" maxLength="30" value={form.phoneNumber} onChange={e => setForm({ ...form, phoneNumber: e.target.value })} style={inputStyle} /></label>
          </> : <><Field label="First name" value={profile.firstName} /><Field label="Last name" value={profile.lastName} /></>}
        </div>
        {editing && <div style={{ display: 'flex', gap: '10px', marginTop: '1.5rem' }}><PrimaryButton type="submit" loading={saving}><MdSave size={16} /> Save changes</PrimaryButton><GhostButton type="button" onClick={() => { setEditing(false); setForm({ firstName: profile.firstName, lastName: profile.lastName, email: profile.email, phoneNumber: profile.phoneNumber ?? '' }); setError(''); }}>Cancel</GhostButton></div>}
      </form>
      <p style={{ color: '#64748b', fontSize: '12px', margin: '1.5rem 0 0' }}>Department, manager, role, and employment status are managed by HR. Changing your email will sign you out so you can sign in with the new address.</p>
    </Card>}
  </Page>;
}

function Page({ children }) { return <main style={{ padding: '2rem', background: '#080d1a', minHeight: '100vh', maxWidth: '1000px', margin: '0 auto' }}>{children}</main>; }
function Field({ label, value }) { return <div style={{ padding: '10px 0', borderBottom: '1px solid #1e293b' }}><p style={{ color: '#64748b', fontSize: '12px', margin: '0 0 4px' }}>{label}</p><p style={{ color: value == null || value === '' ? '#94a3b8' : '#e2e8f0', margin: 0 }}>{value ?? 'Not available'}</p></div>; }
const heading = { color: 'white', fontSize: '22px', fontWeight: 700, margin: 0 };
const subheading = { color: '#64748b', fontSize: '13px', margin: '4px 0 0' };
const labelStyle = { color: '#cbd5e1', fontSize: '13px', display: 'grid', gap: '6px' };
