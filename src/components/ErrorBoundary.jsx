import { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <div style={{ maxWidth: 560, margin: '48px auto', padding: 24, background: '#fff', borderRadius: 16, border: '1px solid #e2e8f0', fontFamily: 'system-ui, sans-serif' }}>
          <h1 style={{ fontSize: '1.35rem', marginBottom: 8, color: '#be123c' }}>Something went wrong</h1>
          <p style={{ color: '#475569', marginBottom: 16 }}>{this.state.error.message || 'Unexpected application error.'}</p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn small"
              onClick={() => window.location.reload()}
            >
              Reload page
            </button>
            <button
              type="button"
              className="link-btn"
              onClick={() => {
                localStorage.removeItem('lapstore_session');
                window.location.reload();
              }}
            >
              Reset session & reload
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
