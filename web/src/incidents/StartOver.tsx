/** Takes two clicks, because notes can't be brought back. */
export function StartOver({ onConfirm }: { onConfirm: () => void }) {
  return (
    <details className="start-over">
      <summary>Start over</summary>
      <p>This clears your steps, pins and notes for this incident.</p>
      <button type="button" className="button button--quiet" onClick={onConfirm}>
        Clear them and start over
      </button>
    </details>
  );
}
