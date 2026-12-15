import React from 'react';

/**
 * Isolates runtime rendering failures in optional 3D canvases or deferred
 * sections so a local failure cannot unmount the entire portfolio into a blank screen.
 */
export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error('ErrorBoundary caught a component error:', error, info);
    this.props.onError?.(error);
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback !== undefined) {
        return this.props.fallback;
      }
      return (
        <div className="py-12 px-6 border border-[#292929] bg-[#0e1117] text-center font-mono text-xs text-[#A1A1A1] uppercase tracking-wider">
          {this.props.fallbackLabel || 'Section temporarily unavailable.'}
        </div>
      );
    }
    return this.props.children;
  }
}
