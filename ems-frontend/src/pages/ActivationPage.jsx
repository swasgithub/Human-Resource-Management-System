import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { activate } from '../services/authService';

export default function ActivationPage() {
  const [params] = useSearchParams();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const token = params.get('token');

  const submit = async (event) => {
    event.preventDefault();
    if (!token) return setError('This activation link is invalid.');
    if (password !== confirm) return setError('Passwords do not match.');
    try { await activate({ token, password }); setDone(true); }
    catch (err) { setError(err.response?.data?.message || 'Activation failed. Request a new invitation.'); }
  };
  return <main style={page}><section style={card}>
    <h1>Activate your account</h1>
    {done ? <p>Your account is ready. <Link to="/login">Sign in</Link>.</p> : <form onSubmit={submit}>
      <p>Choose a password with at least 8 characters, uppercase, lowercase, a number, and a special character.</p>
      {error && <p style={{ color: '#f87171' }}>{error}</p>}
      <input type="password" placeholder="New password" value={password} onChange={e => setPassword(e.target.value)} required style={input} />
      <input type="password" placeholder="Confirm password" value={confirm} onChange={e => setConfirm(e.target.value)} required style={input} />
      <button style={button}>Activate account</button>
    </form>}
  </section></main>;
}
const page = { minHeight: '100vh', display: 'grid', placeItems: 'center', background: '#080d1a', color: '#e2e8f0', padding: 24 };
const card = { width: 'min(420px,100%)', background: '#111827', border: '1px solid #1e2d45', borderRadius: 16, padding: 32 };
const input = { display: 'block', width: '100%', boxSizing: 'border-box', margin: '12px 0', padding: 12, background: '#0f172a', color: 'white', border: '1px solid #334155', borderRadius: 8 };
const button = { width: '100%', padding: 12, background: '#7c3aed', color: 'white', border: 0, borderRadius: 8, cursor: 'pointer' };
