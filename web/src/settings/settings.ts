import { loadBestScores } from '../best-scores/bestScores.ts';
import { findLanguage, languageIds } from '../languages/languages.ts';
import { languageKey, readSavedLanguage, saveLanguage } from '../languages/savedLanguage.ts';
import { depthKey, readChosenDepth, saveChosenDepth } from '../learn/chosenDepth.ts';
import { loadIsScored, saveIsScored, scoredChoiceKey } from '../scored-rounds/scoredChoice.ts';
import type { KeyValueStore } from '../storage/store.ts';
import { depths } from '../subjects/depth.ts';
import { depthNames } from '../subjects/depthNames.ts';
import { lastViewKey, loadLastView, saveLastView } from '../view-switch/lastView.ts';

interface Choice<Value> {
  value: Value;
  name: string;
}

interface SettingSpec<Value extends string> {
  /** Where the browser keeps it. A reset leaves every key in `settings` alone. */
  key: string;
  name: string;
  /** What it changes, and where else it can change. */
  about: string;
  choices: readonly Choice<Value>[];
  read: (store: KeyValueStore) => Value;
  save: (store: KeyValueStore, value: Value) => void;
}

export interface Setting extends Pick<SettingSpec<string>, 'key' | 'name' | 'about' | 'read'> {
  choices: readonly (Choice<string> & { save: (store: KeyValueStore) => void })[];
}

/** Checks that a setting can save each of its own choices, and then forgets which type they are. */
function setting<Value extends string>({ choices, save, ...rest }: SettingSpec<Value>): Setting {
  return {
    ...rest,
    choices: choices.map((choice) => ({
      ...choice,
      save: (store) => save(store, choice.value),
    })),
  };
}

/** Everything on the settings page that a player can choose, in order. */
export const settingGroups: readonly { title: string; settings: readonly Setting[] }[] = [
  {
    title: 'Bugs and code reviews',
    settings: [
      setting({
        key: scoredChoiceKey,
        name: 'How to play',
        about:
          'In practice, nothing is scored. For a score, each one is worth up to 100 points, and mistakes cost some.',
        choices: [
          { value: 'practice', name: 'Practice' },
          { value: 'score', name: 'For a score' },
        ],
        read: (store) => (loadIsScored(store, loadBestScores(store)) ? 'score' : 'practice'),
        save: (store, value) => saveIsScored(store, value === 'score'),
      }),
      setting({
        key: lastViewKey,
        name: 'Open Bug Hunt as',
        about: 'This also changes when you switch between them in Bug Hunt.',
        choices: [
          { value: 'galaxy', name: 'Map' },
          { value: 'list', name: 'List' },
        ],
        read: loadLastView,
        save: saveLastView,
      }),
    ],
  },
  {
    title: 'Learn and Problems',
    settings: [
      setting({
        key: depthKey,
        name: 'Depth',
        about: 'Which part of each subject the Learn page points you to.',
        choices: [
          { value: 'all', name: 'All' },
          ...depths.map((depth) => ({ value: depth, name: depthNames[depth] })),
        ],
        read: (store) => readChosenDepth(store) ?? 'all',
        save: (store, value) => saveChosenDepth(store, value === 'all' ? undefined : value),
      }),
      setting({
        key: languageKey,
        name: 'Your language',
        about:
          'For lessons, data structures and solutions to Problems, where there’s a choice. You can switch on each page too. To solve a Problem, you write your code in TypeScript, or in SQL where the Problem is about a database.',
        choices: languageIds.map((id) => ({ value: id, name: findLanguage(id).name })),
        read: readSavedLanguage,
        save: saveLanguage,
      }),
    ],
  },
];

export const settings: readonly Setting[] = settingGroups.flatMap((group) => group.settings);
