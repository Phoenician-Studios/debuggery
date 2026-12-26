/**
 * The part of jsdom that the build uses. The whole of `@types/jsdom` gives the Worker the types of a
 * browser, because the Worker's tests import vitest, and vitest imports jsdom's types.
 */
declare module 'jsdom' {
  export class JSDOM {
    constructor(html: string);
    readonly window: Window;
  }
}
