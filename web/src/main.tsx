import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App.tsx';
import { watchForCrashes } from './crash-reports/watchForCrashes.ts';
import { forgetPageTries } from './pageTries.ts';
import { retryMissingStyles } from './retryMissingStyles.ts';
import '@fontsource-variable/hanken-grotesk';
import '@fontsource-variable/jetbrains-mono';
import '@fontsource-variable/unbounded';
import './styles.css';

forgetPageTries();
retryMissingStyles();

const root = document.getElementById('root');
if (!root) throw new Error('Missing #root element');

createRoot(root, watchForCrashes()).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
