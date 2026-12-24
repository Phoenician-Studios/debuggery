import { Component, type ReactNode } from 'react';
import { useIsOnline } from '../useIsOnline.ts';
import { feedbackHref } from '../visitor-feedback/feedbackRoute.ts';

interface LoadBoundaryProps {
  children: ReactNode;
  /** The page inside. When it changes, a failure of the last one is forgotten. */
  page?: string;
}

/** Shows a way out when part of the site can't be downloaded or breaks while drawing. */
export class LoadBoundary extends Component<LoadBoundaryProps, { failed: boolean }> {
  override state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  override componentDidUpdate(previous: LoadBoundaryProps) {
    if (this.state.failed && previous.page !== this.props.page) this.setState({ failed: false });
  }

  override render() {
    return this.state.failed ? <LoadFailure /> : this.props.children;
  }
}

function LoadFailure() {
  const isOnline = useIsOnline();
  return (
    <div className="notice" role="alert">
      <p>
        {isOnline
          ? 'This page didn’t load. Your progress is still saved in this browser.'
          : 'You’re offline, and this page isn’t downloaded yet. Your progress is still saved in this browser.'}
      </p>
      {/* Offline, a reload would swap the whole site for the browser's error page. */}
      {isOnline && (
        <p className="notice__actions">
          <button type="button" className="button" onClick={() => window.location.reload()}>
            Reload
          </button>
          <a href={feedbackHref(window.location.hash)}>Tell us it’s broken</a>
        </p>
      )}
    </div>
  );
}
