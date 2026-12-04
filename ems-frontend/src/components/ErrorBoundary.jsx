
import { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    // Log to console so it's visible in DevTools
    console.error('[ErrorBoundary] Uncaught error:', error, info.componentStack);
  }

  handleReload = () => {
    window.location.reload();
  };

  handleReset = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (!this.state.hasError) return this.props.children;

    const msg = this.state.error?.message || 'An unexpected error occurred.';

    return (
      <div style={styles.overlay}>
        <div style={styles.card}>
          {/* Icon */}
          <div style={styles.iconWrap}>
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#f87171" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
          </div>

          <h1 style={styles.heading}>Something went wrong</h1>
          <p style={styles.sub}>
            An unexpected error occurred in the application. Your data is safe — this is a display issue only.
          </p>

          {/* Error detail (collapsed) */}
          <details style={styles.details}>
            <summary style={styles.summary}>Error details</summary>
            <pre style={styles.pre}>{msg}</pre>
          </details>

          {/* Actions */}
          <div style={styles.actions}>
            <button onClick={this.handleReload} style={styles.primaryBtn}>
              Reload page
            </button>
            <button onClick={this.handleReset} style={styles.ghostBtn}>
              Try to recover
            </button>
          </div>

          <p style={styles.hint}>
            If this keeps happening, please contact your system administrator.
          </p>
        </div>
      </div>
    );
  }
}

const styles = {
  overlay: {
    minHeight: '100vh',
    background: 'var(--bg-base, #080d1a)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '1.5rem',
    fontFamily: "'Inter', sans-serif",
  },
  card: {
    width: '100%',
    maxWidth: '460px',
    background: 'var(--bg-card, #111827)',
    border: '1px solid rgba(248,113,113,0.25)',
    borderRadius: '20px',
    padding: '2.5rem 2rem',
    textAlign: 'center',
    boxShadow: '0 25px 60px rgba(0,0,0,0.5)',
  },
  iconWrap: {
    width: 72,
    height: 72,
    borderRadius: '50%',
    background: 'rgba(248,113,113,0.1)',
    border: '1px solid rgba(248,113,113,0.25)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    margin: '0 auto 1.5rem',
  },
  heading: {
    color: '#f1f5f9',
    fontSize: '20px',
    fontWeight: 700,
    margin: '0 0 0.75rem',
  },
  sub: {
    color: '#64748b',
    fontSize: '14px',
    lineHeight: 1.6,
    margin: '0 0 1.25rem',
  },
  details: {
    textAlign: 'left',
    marginBottom: '1.5rem',
  },
  summary: {
    color: '#475569',
    fontSize: '12px',
    cursor: 'pointer',
    userSelect: 'none',
    marginBottom: '0.5rem',
  },
  pre: {
    color: '#f87171',
    fontSize: '11px',
    background: 'rgba(248,113,113,0.06)',
    border: '1px solid rgba(248,113,113,0.15)',
    borderRadius: '8px',
    padding: '10px 12px',
    overflow: 'auto',
    whiteSpace: 'pre-wrap',
    wordBreak: 'break-word',
    marginTop: '6px',
    maxHeight: '120px',
  },
  actions: {
    display: 'flex',
    gap: '10px',
    justifyContent: 'center',
    marginBottom: '1.25rem',
    flexWrap: 'wrap',
  },
  primaryBtn: {
    padding: '10px 24px',
    borderRadius: '10px',
    border: 'none',
    background: 'linear-gradient(135deg, #7c3aed, #4f46e5)',
    color: 'white',
    fontSize: '14px',
    fontWeight: 600,
    cursor: 'pointer',
  },
  ghostBtn: {
    padding: '10px 24px',
    borderRadius: '10px',
    border: '1px solid #1e2d45',
    background: 'rgba(30,45,69,0.4)',
    color: '#94a3b8',
    fontSize: '14px',
    fontWeight: 500,
    cursor: 'pointer',
  },
  hint: {
    color: '#334155',
    fontSize: '11px',
    margin: 0,
  },
};
