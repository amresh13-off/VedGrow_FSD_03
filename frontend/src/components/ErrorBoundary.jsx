import { Component } from 'react';
import Button from './Button';

const IS_DEV = import.meta.env.DEV;

/**
 * Top-level React error boundary. Without this, an uncaught error in any
 * descendant would unmount the entire tree and show a blank page.
 *
 * Use:
 *   <ErrorBoundary>
 *     <App />
 *   </ErrorBoundary>
 *
 * In dev mode, the actual error message + component stack are rendered for
 * faster debugging. In production, only a friendly fallback is shown.
 */
class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null, info: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    // Log to the console so devs can find it. In a real app this would go
    // to an error reporter (Sentry, etc.).
    console.error('[ErrorBoundary]', error, info);
    this.setState({ info });
  }

  handleReset = () => {
    this.setState({ error: null, info: null });
  };

  handleReload = () => {
    window.location.reload();
  };

  render() {
    const { error, info } = this.state;
    if (!error) return this.props.children;

    return (
      <div
        role="alert"
        className="min-h-screen flex items-center justify-center p-6 bg-gray-50"
      >
        <div className="max-w-lg w-full bg-white border border-stone-200 rounded-2xl p-6 shadow-md">
          <div className="flex items-center gap-3">
            <h1 className="text-lg font-semibold text-gray-900">
              Something went wrong
            </h1>
          </div>
          <p className="mt-2 text-sm text-gray-600">
            The page hit an unexpected error. You can try reloading, or head
            back to the home page and start over.
          </p>

          {IS_DEV && (
            <details className="mt-4 bg-red-50 border border-red-200 rounded-md p-3 text-xs text-red-800">
              <summary className="cursor-pointer font-medium">
                Error details (dev only)
              </summary>
              <pre className="mt-2 whitespace-pre-wrap break-words">
                {String(error?.message || error)}
                {info?.componentStack && '\n\nStack:\n' + info.componentStack}
              </pre>
            </details>
          )}

          <div className="mt-5 flex items-center gap-2">
            <Button variant="primary" onClick={this.handleReload}>
              Reload page
            </Button>
            <Button variant="secondary" onClick={this.handleReset}>
              Try again
            </Button>
            <a
              href="/"
              className="text-sm text-primary-600 hover:text-primary-700 hover:underline ml-auto"
            >
              Go home
            </a>
          </div>
        </div>
      </div>
    );
  }
}

export default ErrorBoundary;
