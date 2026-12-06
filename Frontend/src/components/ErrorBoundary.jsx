import { Component } from 'react';

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    console.error('NearAid encountered an unexpected UI error:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <main style={{ minBlockSize: '100dvh', display: 'grid', placeItems: 'center', padding: '2rem' }}>
          <section style={{ maxInlineSize: '32rem', textAlign: 'center' }}>
            <h1>NearAid could not display this page</h1>
            <p style={{ marginBlock: '1rem', color: 'var(--text-secondary)' }}>
              Reload the page to try again. For immediate danger, call 112.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              style={{
                minBlockSize: '2.75rem',
                padding: '0.625rem 1.25rem',
                borderRadius: 'var(--radius-sm)',
                background: 'var(--teal)',
                color: 'var(--text-on-teal)',
              }}
            >
              Reload page
            </button>
          </section>
        </main>
      );
    }
    return this.props.children;
  }
}
