import 'react';

declare module 'react' {
  interface CSSProperties {
    /** The colour of the star or constellation this element belongs to. */
    '--star'?: string;
  }
}
