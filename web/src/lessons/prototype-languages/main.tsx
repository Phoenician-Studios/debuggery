import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import lessons from 'virtual:prototype-lessons';
import type { LanguageId } from '../../dsa/languages.ts';
import { menuSections } from '../../menu/sections.ts';
import { LessonList } from './LessonList.tsx';
import { goTo, hashOf, usePlace } from './place.ts';
import { PrototypeBar } from './PrototypeBar.tsx';
import { VariantA } from './VariantA.tsx';
import { VariantB } from './VariantB.tsx';
import { VariantC } from './VariantC.tsx';
import '@fontsource-variable/hanken-grotesk';
import '@fontsource-variable/jetbrains-mono';
import '@fontsource-variable/unbounded';
import '../../fonts.css';
import '../../styles.css';
import '../../practice/practice.css';
import '../../dsa/dsa.css';
import './prototype.css';

const site = 'https://debuggery.io';

function Prototype() {
  const place = usePlace();
  const { screen, variant, language, known } = place;
  const lesson = lessons.find(({ id }) => id === screen);
  // Choosing the language that's on the other side swaps the two.
  const setLanguage = (chosen: LanguageId) =>
    goTo({ ...place, language: chosen, known: chosen === known ? language : known });
  const setKnown = (chosen: LanguageId) =>
    goTo({ ...place, known: chosen, language: chosen === language ? known : language });
  const shared = lesson && { lesson, language, onLanguage: setLanguage };

  return (
    <>
      <header className="site-header" data-workspace="false">
        <a className="site-header__name" href={site}>
          Debuggery
        </a>
        <nav className="site-header__nav" aria-label="Main">
          {menuSections.map(({ id, name, href }) => (
            <a key={id} href={site + href} aria-current={id === 'learn' ? 'true' : undefined}>
              {name}
            </a>
          ))}
        </nav>
      </header>
      <main>
        {!shared ? (
          <LessonList place={place} onLanguage={setLanguage} />
        ) : (
          <article className={`lesson topic variant-${variant}`} key={`${screen}-${variant}`}>
            <a className="back-link" href={hashOf({ ...place, screen: 'list' })}>
              ← Programming
            </a>
            <h1>{shared.lesson.title}</h1>
            <p className="practice-card__meta">{shared.lesson.minutes} min</p>
            {variant === 'a' && <VariantA {...shared} />}
            {variant === 'b' && <VariantB {...shared} />}
            {variant === 'c' && <VariantC {...shared} known={known} onKnown={setKnown} />}
          </article>
        )}
      </main>
      <PrototypeBar place={place} />
    </>
  );
}

const root = document.getElementById('root');
if (!root) throw new Error('Missing #root element');
createRoot(root).render(
  <StrictMode>
    <Prototype />
  </StrictMode>,
);
