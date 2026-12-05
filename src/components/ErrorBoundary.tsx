import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'An unexpected error occurred.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#080808] text-[#F7F3E9] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-[#111111] border border-[#D4AF37]/30 p-8 text-center space-y-4">
            <h1 className="font-display text-2xl text-[#E7C66A]">
              Something went wrong
            </h1>
            <p className="text-sm text-[#F7F3E9]/75 leading-relaxed">
              We encountered a temporary issue loading this view. Please reload the page to continue.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-6 py-2.5 bg-[#D4AF37] text-[#080808] text-xs font-semibold tracking-wider uppercase hover:bg-[#E7C66A] transition-colors cursor-pointer"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
