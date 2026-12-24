import 'react';

declare module 'react' {
  interface CSSProperties {
    /** The colour of the star or constellation this element belongs to. */
    '--star'?: string;
    '--category'?: string;
    '--brief-width'?: string;
    /** How far in a wrapped line of code continues. */
    '--hang'?: string;
  }
}
