import React from 'react';

interface ErrorBoundaryProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
  label?: string;
}

interface ErrorBoundaryState { hasError: boolean; error?: any; }

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(error: any): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: any, info: any) {
    // eslint-disable-next-line no-console
    console.error('[ErrorBoundary]', this.props.label || 'boundary', error, info);
  }

  reset = () => this.setState({ hasError: false, error: undefined });

  render() {
    if (this.state.hasError) {
      return this.props.fallback || (
        <div style={{ padding: 24, background: '#fff4f4', border: '1px solid #f5b5b5', borderRadius: 12, fontFamily: 'system-ui, sans-serif' }}>
          <div style={{ fontWeight: 600, marginBottom: 8 }}>A rendering error occurred</div>
          <div style={{ fontSize: 12, opacity: 0.75, whiteSpace: 'pre-wrap', maxHeight: 160, overflow: 'auto' }}>{String(this.state.error)}</div>
          <button onClick={this.reset} style={{ marginTop: 12, padding: '6px 12px', fontSize: 12, borderRadius: 8, cursor: 'pointer', background: '#fff', border: '1px solid #d0d7de' }}>Retry</button>
        </div>
      );
    }
    return this.props.children;
  }
}
