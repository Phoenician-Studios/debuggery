import type { IncidentRecording } from './recording.ts';

/** Which evidence there is, for a page that the app hasn't opened yet. */
export function EvidenceContents({ incident }: { incident: IncidentRecording }) {
  const { logs, tables, deploys, files } = incident;
  return (
    <section className="evidence-contents" aria-labelledby="evidence-heading">
      <h2 id="evidence-heading">Evidence</h2>
      <ul aria-labelledby="evidence-heading">
        <li>{counted(logs, 'log line')}</li>
        <li>{counted(tables, 'database table')}</li>
        <li>{counted(deploys, 'deploy')}</li>
        <li>{counted(files, 'file')} of code</li>
      </ul>
      <noscript>
        <p>You need JavaScript to look through it and find the cause.</p>
      </noscript>
    </section>
  );
}

function counted({ length }: readonly unknown[], what: string): string {
  return `${length} ${what}${length === 1 ? '' : 's'}`;
}
