import { useState, type FormEvent } from 'react';
import type { AccountDetails } from '../../../shared/adminAccounts.ts';
import { standings, type StandingChange } from '../../../shared/standing.ts';
import type { ChangeOutcome } from './adminApi.ts';
import { formatMoment } from './formats.ts';
import { standingNames } from './standingNames.ts';

const outcomeTexts: Record<ChangeOutcome, string> = {
  saved: 'Saved. It counts from the account’s next request.',
  admin: 'This account is on the list of admins, so it can’t be limited.',
  gone: 'This account has been deleted.',
  failed: 'That didn’t save. Reload the page and try again.',
};

interface StandingFormProps extends Pick<AccountDetails, 'account' | 'standingChange'> {
  onChange: (change: StandingChange) => Promise<ChangeOutcome>;
}

/** Limits or blocks the account, or lifts that again. */
export function StandingForm({ account, standingChange, onChange }: StandingFormProps) {
  const [chosen, setChosen] = useState(account.standing);
  const [progress, setProgress] = useState<ChangeOutcome | 'idle' | 'saving'>('idle');

  // The button isn't disabled while it saves, because that drops the focus.
  async function save(event: FormEvent) {
    event.preventDefault();
    if (progress === 'saving') return;
    setProgress('saving');
    setProgress(await onChange({ id: account.id, standing: chosen }));
  }

  return (
    <form className="standing-form" onSubmit={(event) => void save(event)}>
      <fieldset>
        <legend>What it may do</legend>
        {standings.map((standing) => (
          <label key={standing}>
            <input
              type="radio"
              name="standing"
              value={standing}
              checked={chosen === standing}
              onChange={() => setChosen(standing)}
            />
            <span>
              <strong>{standingNames[standing].name}.</strong> {standingNames[standing].meaning}
            </span>
          </label>
        ))}
      </fieldset>
      {standingChange && (
        <p className="admin-note">
          {standingNames[account.standing].name} since {formatMoment(standingChange.at)}, set by{' '}
          {standingChange.by ?? 'an admin whose account is gone'}.
        </p>
      )}
      <button type="submit" className="button button--quiet">
        Save
      </button>
      <span role="status" className="standing-form__outcome">
        {progress !== 'idle' && progress !== 'saving' && outcomeTexts[progress]}
      </span>
    </form>
  );
}
