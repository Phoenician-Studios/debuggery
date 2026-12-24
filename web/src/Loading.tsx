export type LoadingShape = 'list' | 'article' | 'workspace' | 'map';

const cards = [1, 2, 3, 4];

/**
 * Stands in for a page that's still downloading, roughly where its parts will be, so nothing jumps
 * when it arrives. It fades in late enough that a fast connection never sees it.
 */
export function Loading({ shape }: { shape: LoadingShape }) {
  return (
    <div className="loading" data-shape={shape}>
      <p role="status" className="visually-hidden">
        Loading…
      </p>
      <div className="loading__text" aria-hidden="true">
        <span className="loading__title" />
        <span className="loading__line" />
        <span className="loading__line" />
      </div>
      {shape !== 'map' && (
        <div className="loading__parts" aria-hidden="true">
          {(shape === 'list' ? cards : [1]).map((card) => (
            <span key={card} />
          ))}
        </div>
      )}
    </div>
  );
}
