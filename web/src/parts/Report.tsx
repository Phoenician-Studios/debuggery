import { splitFacts } from './facts.ts';

/** What somebody reported, with its numbers and quotes standing out. */
export function Report({ children }: { children: string }) {
  return (
    <blockquote>
      {splitFacts(children).map(({ text, isFact }, index) =>
        isFact ? (
          <span key={index} className="fact">
            {text}
          </span>
        ) : (
          text
        ),
      )}
    </blockquote>
  );
}
