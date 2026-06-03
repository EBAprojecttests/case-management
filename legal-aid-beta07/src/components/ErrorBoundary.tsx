import React, { Component, ReactNode } from 'react';

interface EBState { hasError: boolean; error: string; }
class ErrorBoundary extends Component<{ children: ReactNode }, EBState> {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false, error: '' };
  }
  static getDerivedStateFromError(err: Error): EBState {
    return { hasError: true, error: err.message };
  }
  componentDidCatch(err: Error, info: any) {
    console.error('[ErrorBoundary]', err, info);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          display: 'flex', flexDirection: 'column', alignItems: 'center',
          justifyContent: 'center', height: '100vh', gap: 16, padding: 32,
          fontFamily: 'Georgia, serif', color: '#18181b'
        }}>
          <h1 style={{ fontSize: 20, fontStyle: 'italic', fontWeight: 700 }}>Something went wrong</h1>
          <p style={{ fontSize: 13, color: '#71717a', maxWidth: 400, textAlign: 'center', lineHeight: 1.6 }}>
            {this.state.error || 'An unexpected error occurred.'}
          </p>
          <button
            onClick={() => this.setState({ hasError: false, error: '' })}
            style={{
              padding: '8px 20px', background: '#4f46e5', color: '#fff',
              border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 700
            }}
          >
            Try again
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export default ErrorBoundary;
