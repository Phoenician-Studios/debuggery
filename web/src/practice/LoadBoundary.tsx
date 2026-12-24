import { Component, type ReactNode } from 'react';
import { PageFailure } from './PageFailure.tsx';

interface LoadBoundaryProps {
  children: ReactNode;
  /** The page inside. When it changes, a failure of the last one is forgotten. */
  page?: string;
  /** True around the whole site, where a failure takes the main landmark with it. */
  isWholeSite?: boolean;
}

interface LoadBoundaryState {
  /** Wrapped, because anything can be thrown, even undefined. */
  failure: { error: unknown } | null;
}

/** Shows a way out when a page can't be downloaded or breaks. */
export class LoadBoundary extends Component<LoadBoundaryProps, LoadBoundaryState> {
  override state: LoadBoundaryState = { failure: null };

  static getDerivedStateFromError(error: unknown): LoadBoundaryState {
    return { failure: { error } };
  }

  override componentDidUpdate(previous: LoadBoundaryProps) {
    if (this.state.failure && previous.page !== this.props.page) this.setState({ failure: null });
  }

  override render() {
    const { failure } = this.state;
    if (!failure) return this.props.children;
    const page = <PageFailure error={failure.error} />;
    return this.props.isWholeSite ? <main>{page}</main> : page;
  }
}
