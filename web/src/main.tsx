import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App.tsx';
import { keepPosition } from './keptPosition.ts';
import { watchForCrashes } from './crash-reports/watchForCrashes.ts';
import { forgetPageTries } from './pageTries.ts';
import { retryMissingStyles } from './retryMissingStyles.ts';
import { takeOver } from './takeOver.tsx';
import '@fontsource-variable/hanken-grotesk';
import '@fontsource-variable/jetbrains-mono';
import '@fontsource-variable/unbounded';
import './fonts.css';
import './styles.css';

forgetPageTries();
retryMissingStyles();
keepPosition();

const root = document.getElementById('root');
if (!root) throw new Error('Missing #root element');

const options = watchForCrashes();
const { page } = root.dataset;
if (page) {
  void takeOver(root, page, options);
} else {
  createRoot(root, options).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}
