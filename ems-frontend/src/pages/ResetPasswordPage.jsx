import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { resetPassword } from '../services/authService';
import { AuthCard } from './ForgotPasswordPage';

export default function ResetPasswordPage() {
  const [params] = useSearchParams(); const token = params.get('token') || ''; const [password, setPassword] = useState(''); const [confirm, setConfirm] = useState(''); const [done, setDone] = useState(false); const [error, setError] = useState(''); const [loading, setLoading] = useState(false);
  const submit = async (e) => { e.preventDefault(); if (!token) return setError('This reset link is missing its token.'); if (password !== confirm) return setError('Passwords do not match.'); setLoading(true); setError(''); try { await resetPassword(token, password); setDone(true); } catch (err) { setError(err.response?.data?.message || 'This reset link is invalid or expired.'); } finally { setLoading(false); } };
  return <AuthCard title="Set a new password" description="Use a strong password with at least 8 characters, uppercase and lowercase letters, a number, and a special character.">{done ? <><p style={{color:'#86efac'}}>Your password has been reset. You can now sign in.</p><Link to="/login" style={link}>Go to sign in</Link></> : <form onSubmit={submit} style={form}><input required minLength="8" type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="New password" style={input}/><input required type="password" value={confirm} onChange={e=>setConfirm(e.target.value)} placeholder="Confirm new password" style={input}/>{error&&<p style={errorStyle}>{error}</p>}<button disabled={loading} style={button}>{loading?'Resetting…':'Reset password'}</button></form>}</AuthCard>;
}
const form={display:'grid',gap:12}; const input={boxSizing:'border-box',width:'100%',padding:12,borderRadius:10,border:'1px solid #334155',background:'#0f172a',color:'white'}; const button={padding:12,border:0,borderRadius:10,background:'#7c3aed',color:'white',cursor:'pointer',fontWeight:600}; const link={display:'block',marginTop:20,color:'#a78bfa',fontSize:13}; const errorStyle={color:'#f87171',fontSize:13,margin:0};
