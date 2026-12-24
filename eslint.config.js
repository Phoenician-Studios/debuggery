import js from '@eslint/js';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  {
    ignores: [
      'dist',
      '.wrangler',
      'playwright-report',
      'test-results',
      'levels/**/project',
      'levels/**/fixes',
      'levels/**/hidden',
      'problems/*/starter.ts',
      'problems/*/near-misses',
      '.workbench',
      '**/target',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.strict,
  {
    files: ['**/*.{js,mjs}'],
    languageOptions: { globals: { ...globals.node } },
  },
  {
    files: ['**/*.{ts,tsx}'],
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
    plugins: { 'react-hooks': reactHooks },
    rules: {
      ...reactHooks.configs.recommended.rules,
      '@typescript-eslint/no-explicit-any': 'error',
    },
  },
  {
    files: ['web/**', 'shared/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        { name: 'zod', message: "Use 'zod/mini' in the browser. It's 20 kB smaller." },
      ],
    },
  },
  {
    files: ['web/src/**'],
    ignores: ['**/*.test.*'],
    rules: {
      'no-restricted-syntax': [
        'error',
        ...[
          'Literal[value=/^#\\u002F/]',
          'TemplateElement:first-child[value.raw=/^#(\\u002F|$)/]',
        ].map((selector) => ({
          selector,
          message: 'Start links from the root of the site: /#/...',
        })),
      ],
    },
  },
);
