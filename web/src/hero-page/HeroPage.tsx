import type { ReactNode } from 'react';
import { WaysInList } from './WaysInList.tsx';
import './hero-page.css';

interface HeroPageProps {
  /** The heading and a few words. */
  words: ReactNode;
  /** What to do right away. It's beside the words, or under them on a phone. */
  beside: ReactNode;
  /** The end of the page, after the list of sections. */
  children?: ReactNode;
}

/** A page that opens on the galaxy and ends with a way into every section. */
export function HeroPage({ words, beside, children }: HeroPageProps) {
  return (
    <div className="hero-page">
      <div className="hero-page__top">
        <div className="hero-page__words">{words}</div>
        {beside}
      </div>
      <WaysInList />
      {children}
    </div>
  );
}
