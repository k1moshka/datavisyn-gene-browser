import React from "react";

type ErrorBoundaryProps = {
  children: React.ReactNode;
};

type ErrorBoundaryState = {
  hasError: boolean;
  error?: Error;
};

export class ErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);

    this.state = {
      hasError: false,
    };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      error,
    };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error("Caught by ErrorBoundary:", error, errorInfo);
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="ErrorBoundary__wrapper">
          <div className="ErrorBoundary__card">
            <h1 className="ErrorBoundary__title">⚠️ Something went wrong</h1>

            <p className="ErrorBoundary__message">
              An unexpected error occurred while loading this page.
            </p>

            {this.state.error && (
              <pre className="ErrorBoundary__error">
                {this.state.error.message}
              </pre>
            )}

            <button
              className="ErrorBoundary__button"
              onClick={this.handleReload}
            >
              Reload application
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}