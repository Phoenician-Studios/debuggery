import { JSDOM } from 'jsdom';
import { createElement, type ComponentType } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import type { WeakSpotWording } from '../../web/src/blueprints/lab/lab.ts';
import { neededWords } from './neededWords.ts';
import type { LoadModule, SitePage } from './sitePage.ts';

/** A page for every lab, with what the system has to do and what the team built. */
export async function labPages(load: LoadModule): Promise<SitePage[]> {
  const { pageKind } = await load<typeof import('../../web/src/blueprints/catalog.ts')>(
    '/src/blueprints/catalog.ts',
  );
  const { labs } =
    await load<typeof import('../../web/src/blueprints/labs.ts')>('/src/blueprints/labs.ts');
  const { blueprintHref } =
    await load<typeof import('../../web/src/addresses/hrefs.ts')>('/src/addresses/hrefs.ts');

  return labs.map(({ summary, weakSpots, Walkthrough }) => {
    const address = blueprintHref(summary.id);
    return {
      address,
      title: `${summary.title} · ${pageKind}`,
      description: summary.about,
      modules: ['src/blueprints/openBuiltBlueprint.tsx'],
      answers: {
        names: weakSpots.flatMap(termsOf),
        neededWords: neededWords[address] ?? [],
        texts: [...weakSpots.map(({ finding }) => finding), ...passagesOf(Walkthrough)],
        code: '',
        given: [],
      },
    };
  });
}

/** What engineers call a weak spot. Its plain name is one of the guesses, which the page shows. */
function termsOf({ term }: WeakSpotWording): string[] {
  return term ? [term.replace(/^an? /, '')] : [];
}

/** Each paragraph and point of a walkthrough, as text. */
function passagesOf(Walkthrough: ComponentType): string[] {
  const { document } = new JSDOM(renderToStaticMarkup(createElement(Walkthrough))).window;
  return [...document.querySelectorAll('h2, h3, p, li')].map(({ textContent }) => textContent);
}
