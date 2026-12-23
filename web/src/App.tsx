import { BugHunt } from './bug-hunt/BugHunt.tsx';

export function App() {
  return (
    <>
      <header className="site-header">
        <a className="site-header__name" href="#/">
          Debuggery
        </a>
      </header>
      <main>
        <BugHunt />
      </main>
    </>
  );
}
