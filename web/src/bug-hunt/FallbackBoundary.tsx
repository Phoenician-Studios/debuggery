import { Component, type ReactNode } from 'react';

interface FallbackBoundaryProps {
  children: ReactNode;
  /** What to show instead when the children can't be downloaded or break while drawing. */
  fallback: ReactNode;
}

/**
 * Keeps a failure in one part of the Level screen from taking the round with it. The page's
 * own boundary would offer a reload, which throws the round away.
 */
export class FallbackBoundary extends Component<FallbackBoundaryProps, { failed: boolean }> {
  override state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  override render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
