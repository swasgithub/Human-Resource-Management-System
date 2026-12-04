
import { useNavigate, useLocation } from 'react-router-dom';
import { MdSearchOff, MdArrowBack, MdHome } from 'react-icons/md';

export default function NotFoundPage() {
  const navigate  = useNavigate();
  const location  = useLocation();

  return (
    <main
      style={{
        minHeight: '100vh',
        background: 'var(--bg-base, #080d1a)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2rem',
      }}
    >
      <div
        style={{
          textAlign: 'center',
          maxWidth: '480px',
          width: '100%',
        }}
      >
        {/* Icon */}
        <div
          aria-hidden="true"
          style={{
            width: 88,
            height: 88,
            borderRadius: '50%',
            background: 'rgba(124,58,237,0.12)',
            border: '1px solid rgba(124,58,237,0.25)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '1.75rem',
          }}
        >
          <MdSearchOff size={40} color="#a78bfa" />
        </div>

        {/* 404 heading */}
        <p
          style={{
            fontSize: '72px',
            fontWeight: 800,
            lineHeight: 1,
            margin: '0 0 0.5rem',
            background: 'linear-gradient(135deg, #7c3aed, #a78bfa)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
          }}
        >
          404
        </p>

        <h1
          style={{
            color: '#e2e8f0',
            fontSize: '20px',
            fontWeight: 700,
            margin: '0 0 0.75rem',
          }}
        >
          Page not found
        </h1>

        <p
          style={{
            color: '#64748b',
            fontSize: '14px',
            lineHeight: 1.6,
            margin: '0 0 0.5rem',
          }}
        >
          The page you're looking for doesn't exist or you may not have
          permission to view it.
        </p>

        {/* Show the bad path so users know what went wrong */}
        <p
          style={{
            color: '#334155',
            fontSize: '12px',
            margin: '0 0 2rem',
            fontFamily: 'monospace',
          }}
        >
          {location.pathname}
        </p>

        {/* Action buttons */}
        <div
          style={{
            display: 'flex',
            gap: '0.75rem',
            justifyContent: 'center',
            flexWrap: 'wrap',
          }}
        >
          <button
            type="button"
            onClick={() => navigate(-1)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '9px 18px',
              borderRadius: '10px',
              border: '1px solid #1e2d45',
              background: 'rgba(30,45,69,0.4)',
              color: '#94a3b8',
              fontSize: '13px',
              fontWeight: 500,
              cursor: 'pointer',
              transition: 'border-color 0.2s, color 0.2s',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = '#7c3aed';
              e.currentTarget.style.color = '#e2e8f0';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = '#1e2d45';
              e.currentTarget.style.color = '#94a3b8';
            }}
          >
            <MdArrowBack size={16} />
            Go back
          </button>

          <button
            type="button"
            onClick={() => navigate('/dashboard', { replace: true })}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '9px 18px',
              borderRadius: '10px',
              border: 'none',
              background: 'linear-gradient(135deg, #7c3aed, #4f46e5)',
              color: 'white',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'opacity 0.2s',
            }}
            onMouseEnter={(e) => { e.currentTarget.style.opacity = '0.88'; }}
            onMouseLeave={(e) => { e.currentTarget.style.opacity = '1'; }}
          >
            <MdHome size={16} />
            Back to Dashboard
          </button>
        </div>
      </div>
    </main>
  );
}
