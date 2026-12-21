import { BugHunt } from './bug-hunt/BugHunt.tsx';

export function App() {
  return (
    <>
      <header className="site-header">
        <a className="site-header__name" href="#/">
          Debuggery
        </a>
        <span className="site-header__tagline">
          Short games that train reading and debugging code
        </span>
      </header>
      <main className="page">
        <BugHunt />
      </main>
    </>
  );
}
