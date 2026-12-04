
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  MdEmail, MdLock, MdPerson, MdVisibility, MdVisibilityOff, MdBadge,
} from 'react-icons/md';
import { RiPulseFill } from 'react-icons/ri';
import { register } from '../services/authService';
import { useAuth } from '../context/AuthContext';

const ROLES = [
  { value: 'EMPLOYEE', label: 'Employee' },
  { value: 'MANAGER', label: 'Manager' },
  { value: 'HR', label: 'HR' },
];

export default function RegisterPage() {
  const navigate = useNavigate();
  const { handleAuthResponse } = useAuth();

  const [form, setForm] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    employeeId: '',
    role: 'EMPLOYEE',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const validate = () => {
    if (!form.email || !form.password || !form.employeeId) {
      return 'All fields are required.';
    }
    if (!form.employeeId || isNaN(Number(form.employeeId)) || Number(form.employeeId) <= 0) {
      return 'Employee ID must be a valid positive number.';
    }
    if (form.password !== form.confirmPassword) {
      return 'Passwords do not match.';
    }
    // Backend password rules: 8+ chars, upper, lower, digit, special char
    const pwdRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;
    if (!pwdRegex.test(form.password)) {
      return 'Password must be 8+ characters with uppercase, lowercase, number, and special character.';
    }
    return null;
  };

  const submit = async (e) => {
    e.preventDefault();
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const payload = {
        email: form.email,
        password: form.password,
        employeeId: Number(form.employeeId),
        role: form.role,
      };
      const res = await register(payload);
      handleAuthResponse(res.data);

      navigate('/dashboard', { replace: true });
    } catch (err) {
      const data = err.response?.data;
      const msg =
        data?.message ||
        (typeof data === 'string' ? data : null) ||
        'Registration failed. Please check your details and try again.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #080d1a 0%, #0f1629 50%, #080d1a 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '460px',
          background: '#111827',
          border: '1px solid #1e2d45',
          borderRadius: '20px',
          padding: '2.5rem',
          boxShadow: '0 25px 50px rgba(0,0,0,0.5)',
        }}
      >
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '2rem' }}>
          <div
            style={{
              width: 44, height: 44, borderRadius: '12px',
              background: 'linear-gradient(135deg, #7c3aed, #4f46e5)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 4px 14px rgba(124,58,237,0.45)', flexShrink: 0,
            }}
          >
            <RiPulseFill style={{ color: 'white', fontSize: '22px' }} />
          </div>
          <div>
            <p style={{ color: 'white', fontWeight: 700, fontSize: '15px', margin: 0 }}>HRMS Portal</p>
            <p style={{ color: '#475569', fontSize: '11px', margin: 0 }}>Human Resource Management System</p>
          </div>
        </div>

        <h1 style={{ color: 'white', fontSize: '22px', fontWeight: 700, marginBottom: '6px' }}>
          Create your account
        </h1>
        <p style={{ color: '#64748b', fontSize: '13px', marginBottom: '1.5rem' }}>
          You need an existing Employee ID from HR/Admin to register.
        </p>

        {error && (
          <div
            style={{
              background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)',
              borderRadius: '10px', padding: '12px 14px', color: '#f87171',
              fontSize: '13px', marginBottom: '1.2rem',
            }}
          >
            {error}
          </div>
        )}

        <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
          {/* Employee ID */}
          <Field label="Employee ID" icon={MdBadge}>
            <input
              name="employeeId"
              type="number"
              value={form.employeeId}
              onChange={change}
              placeholder="Enter your Employee ID (provided by HR)"
              required
              min="1"
              style={inputStyle}
            />
          </Field>

          {/* Email */}
          <Field label="Work Email" icon={MdEmail}>
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={change}
              placeholder="you@company.com"
              required
              style={inputStyle}
            />
          </Field>

          {/* Role */}
          <div>
            <label style={labelStyle}>Role</label>
            <div style={{ position: 'relative' }}>
              <MdPerson
                style={{
                  position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)',
                  color: '#475569', fontSize: '18px', pointerEvents: 'none',
                }}
              />
              <select
                name="role"
                value={form.role}
                onChange={change}
                style={{ ...inputStyle, paddingLeft: '40px', appearance: 'none' }}
              >
                {ROLES.map((r) => (
                  <option key={r.value} value={r.value} style={{ background: '#111827' }}>
                    {r.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Password */}
          <Field label="Password" icon={MdLock}>
            <input
              name="password"
              type={showPassword ? 'text' : 'password'}
              value={form.password}
              onChange={change}
              placeholder="Min. 8 chars, uppercase, number, special"
              required
              style={{ ...inputStyle, paddingRight: '42px' }}
            />
            <EyeToggle show={showPassword} toggle={() => setShowPassword(!showPassword)} />
          </Field>

          {/* Confirm Password */}
          <Field label="Confirm Password" icon={MdLock}>
            <input
              name="confirmPassword"
              type={showConfirm ? 'text' : 'password'}
              value={form.confirmPassword}
              onChange={change}
              placeholder="Re-enter password"
              required
              style={{ ...inputStyle, paddingRight: '42px' }}
            />
            <EyeToggle show={showConfirm} toggle={() => setShowConfirm(!showConfirm)} />
          </Field>

          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%', padding: '12px', borderRadius: '12px', border: 'none',
              background: loading ? 'rgba(124,58,237,0.4)' : 'linear-gradient(135deg, #7c3aed, #4f46e5)',
              color: 'white', fontSize: '14px', fontWeight: 600,
              cursor: loading ? 'not-allowed' : 'pointer',
              marginTop: '4px', display: 'flex', alignItems: 'center',
              justifyContent: 'center', gap: '8px',
            }}
          >
            {loading && <Spinner />}
            {loading ? 'Creating account…' : 'Create account'}
          </button>
        </form>

        <p style={{ textAlign: 'center', color: '#475569', fontSize: '13px', marginTop: '1.5rem' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: '#a78bfa', textDecoration: 'none', fontWeight: 500 }}>
            Sign in
          </Link>
        </p>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

function Field({ label, icon: Icon, children }) {
  return (
    <div>
      <label style={labelStyle}>{label}</label>
      <div style={{ position: 'relative' }}>
        {Icon && <Icon
          style={{
            position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)',
            color: '#475569', fontSize: '18px', pointerEvents: 'none',
          }}
        />}
        {children}
      </div>
    </div>
  );
}

function EyeToggle({ show, toggle }) {
  return (
    <button
      type="button"
      onClick={toggle}
      style={{
        position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)',
        background: 'none', border: 'none', cursor: 'pointer', color: '#475569', padding: 0,
        display: 'flex', alignItems: 'center',
      }}
    >
      {show ? <MdVisibilityOff size={18} /> : <MdVisibility size={18} />}
    </button>
  );
}

function Spinner() {
  return (
    <span
      style={{
        width: 16, height: 16, borderRadius: '50%',
        border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white',
        animation: 'spin 0.8s linear infinite', display: 'inline-block',
      }}
    />
  );
}

const labelStyle = { color: '#94a3b8', fontSize: '12px', fontWeight: 500, display: 'block', marginBottom: '6px' };

const inputStyle = {
  width: '100%',
  padding: '11px 12px 11px 40px',
  background: 'rgba(30,45,69,0.4)',
  border: '1px solid #1e2d45',
  borderRadius: '10px',
  color: 'white',
  fontSize: '14px',
  outline: 'none',
  fontFamily: 'inherit',
};
