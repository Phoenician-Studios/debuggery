import 'react';

declare module 'react' {
  interface CSSProperties {
    /** The colour of the star or constellation this element belongs to. */
    '--star'?: string;
    '--category'?: string;
    '--brief-width'?: string;
    /** How long a page had been loading when this stand-in drew. */
    '--time-loading'?: string;
    /** How far in a wrapped line of code continues. */
    '--hang'?: string;
    /** How far in the line of code starts that this belongs to. */
    '--indent'?: string;
    /** How many lines of a file come before the code that's shown. */
    '--lines-before'?: number;
  }
}
