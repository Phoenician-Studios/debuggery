/**
 * Puts the component of an Angular example on a page in memory and uses it the way a visitor would.
 * Lessons show what this prints, and never the code that calls it.
 */
import type { Provider, Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { text, type Shows } from './steps';
import { passTime, visit, type Page, type Run } from './visitor';

export { html, note, sent } from './steps';

interface Options {
  providers?: Provider[];
  shows?: Shows;
}

export async function open(
  component: Type<unknown>,
  { providers = [], shows = text }: Options = {},
): Promise<Page> {
  TestBed.configureTestingModule({ providers });
  const run: Run = async (action) => {
    await action();
    // A finished request can change the page, and the change can start another request.
    for (let round = 0; round < 3; round++) {
      TestBed.tick();
      await passTime(0);
    }
    TestBed.tick();
  };
  const { step, setView, page } = visit(shows, run);
  await step('Open the page', () => {
    const fixture = TestBed.createComponent(component);
    document.body.append(fixture.nativeElement);
    setView({ container: fixture.nativeElement, unmount: () => fixture.destroy() });
  });
  return page;
}
