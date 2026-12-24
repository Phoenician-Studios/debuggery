import {
  loadBestScores,
  practicedScore,
  resultText,
  type KeyValueStore,
} from '../bug-hunt/progress.ts';
import { reviewHref, universeHref } from '../bug-hunt/useHashRoute.ts';
import { DifficultyLabel } from '../difficulty/DifficultyLabel.tsx';
import { lessonHref } from '../practice/practiceRoute.ts';
import { usePageHeading } from '../practice/usePageHeading.ts';
import { reviews } from './catalog.ts';
import '../practice/practice.css';
import './review-list.css';

/** Every pull request to review. */
export default function ReviewsScreen({ store }: { store: KeyValueStore }) {
  const headingRef = usePageHeading();
  const bestScores = loadBestScores(store);
  return (
    <div className="practice-list practice-list--wide">
      <a className="back-link" href={universeHref}>
        ← Bug Hunt
      </a>
      <h1 ref={headingRef} tabIndex={-1}>
        Code review
      </h1>
      <p>
        A colleague wants to merge their work, and its tests pass. Read what they changed, comment
        on what you’d want to see fixed, and approve it or request changes. Then compare your review
        with a senior reviewer’s.
      </p>
      <p>
        New to this? Read{' '}
        <a href={lessonHref('code-review')}>what to look for, and how to word a comment</a> first.
      </p>
      <ul className="review-list">
        {reviews.map(({ id, title, summary, difficulty, minutes }) => {
          const best = bestScores[id];
          return (
            <li key={id}>
              <a href={reviewHref(id)}>
                <span className="review-list__title">{title}</span>
                <span>{summary}</span>
                <span className="review-list__meta">
                  <DifficultyLabel difficulty={difficulty} />
                  <span>About {minutes} min</span>
                  {best !== undefined && (
                    <span className="review-list__done">
                      {best === practicedScore ? 'Reviewed in practice' : resultText(best)}
                    </span>
                  )}
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
