import React from 'react';
import { siteConfig } from '../data/siteConfig';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch() {
    // Diagnostic note without exposing PII or sensitive internals to browser logs
    console.warn('An unexpected UI error occurred. Fallback view rendered.');
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          style={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '2rem',
            backgroundColor: '#F7FBFF',
            color: '#07152C',
            textAlign: 'center'
          }}
        >
          <div style={{ maxWidth: '480px' }}>
            <h1 style={{ fontSize: '1.5rem', marginBottom: '0.75rem' }}>
              Something went wrong
            </h1>
            <p style={{ marginBottom: '1.5rem', lineHeight: 1.6 }}>
              We encountered an unexpected display issue while loading {siteConfig.name}. Please reload the page or contact us directly.
            </p>
            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={this.handleReload}
                className="btn btn-primary btn-md"
              >
                Reload Page
              </button>
              <a
                href={siteConfig.phoneTel}
                className="btn btn-secondary btn-md"
              >
                Call Us: {siteConfig.phoneFormatted}
              </a>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
