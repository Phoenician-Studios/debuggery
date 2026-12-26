import type { ClearableStore } from '../bug-hunt/progress.ts';
import { usePageHeading } from '../practice/usePageHeading.ts';
import type { Account } from '../progress-sync/useAccount.ts';
import { AccountActions } from './AccountActions.tsx';
import { ResetSection } from './ResetSection.tsx';
import { SettingChoice } from './SettingChoice.tsx';
import { settingGroups } from './settings.ts';
import './settings.css';

interface SettingsScreenProps {
  store: ClearableStore;
  account: Pick<Account, 'session' | 'reset' | 'signOutEverywhere' | 'deleteAccount'>;
}

/** How the site works for this player, and the ways to start over or leave. */
export default function SettingsScreen({ store, account }: SettingsScreenProps) {
  const headingRef = usePageHeading();
  const isSignedIn = Boolean(account.session?.player);
  return (
    <div className="settings">
      <h1 ref={headingRef} tabIndex={-1}>
        Settings
      </h1>
      <p>Your choices are saved in this browser, and a change counts right away.</p>
      {settingGroups.map(({ title, settings }) => (
        <section key={title}>
          <h2>{title}</h2>
          <div className="settings__panel">
            {settings.map((setting) => (
              <SettingChoice key={setting.key} setting={setting} store={store} />
            ))}
          </div>
        </section>
      ))}
      <ResetSection store={store} isSignedIn={isSignedIn} onReset={account.reset} />
      {/* Last, because it arrives after the rest of the page and would push that down. */}
      <AccountActions account={account} />
    </div>
  );
}
