import { Component, type ReactNode } from 'react';

/**
 * Catches an editor that can't be downloaded. It offers no reload, because that would throw
 * away the round: the Fix options in the other tab still work.
 */
export class EditorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  override state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  override render() {
    if (!this.state.failed) return this.props.children;
    return (
      <p className="notice" role="alert">
        The editor didn’t load, so this Level can only be fixed by picking a fix for now.
      </p>
    );
  }
}
