import type { Story } from './stories.ts';

export function CustomerStories({ stories }: { stories: readonly Story[] }) {
  return (
    <>
      <p className="evidence__about">
        A few people from this evening. Their numbers are in the logs and the database too.
      </p>
      {stories.map(({ customer, headline, moments }) => (
        <details key={customer} className="story">
          <summary>
            {headline} <span>Customer {customer}</span>
          </summary>
          <ol>
            {moments.map(({ at, text }, index) => (
              // Two things can happen to someone in one second, and the list never changes.
              <li key={index}>
                <span>{at}</span> {text}
              </li>
            ))}
          </ol>
        </details>
      ))}
    </>
  );
}
