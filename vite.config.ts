import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';
import { incidentColors } from './tools/incident-colors/vitePlugin.ts';
import { levelColors } from './tools/level-colors/vitePlugin.ts';
import { interviewQuestions } from './tools/interview-questions/vitePlugin.ts';
import { topicContent } from './tools/dsa/vitePlugin.ts';
import { lessonParts } from './tools/lessons/vitePlugin.ts';
import { postgresFiles } from './tools/postgres/vitePlugin.ts';
import { progressCatalogFile } from './tools/progress-catalog/vitePlugin.ts';
import { reviewColors } from './tools/review-colors/vitePlugin.ts';
import {
  incidentSummaries,
  levelReports,
  levelSummaries,
  problemTerms,
  problemSummaries,
  reviewSummaries,
} from './tools/summaries/vitePlugin.ts';
import { siteVersionTag } from './tools/site-version/vitePlugin.ts';
import { typescriptLibs } from './tools/typescript-libs/vitePlugin.ts';
import { wholeProblems } from './tools/whole-problems/vitePlugin.ts';

const libraries = () => typescriptLibs(['es2023', 'dom']);

export default defineConfig({
  root: 'web',
  plugins: [
    react(),
    libraries(),
    postgresFiles(),
    levelColors(),
    topicContent(),
    lessonParts(),
    interviewQuestions(import.meta.dirname),
    incidentColors(),
    incidentSummaries(import.meta.dirname),
    levelReports(import.meta.dirname),
    levelSummaries(import.meta.dirname),
    problemTerms(import.meta.dirname),
    problemSummaries(import.meta.dirname),
    reviewColors(),
    reviewSummaries(import.meta.dirname),
    wholeProblems(),
    progressCatalogFile(import.meta.dirname),
    // CI sets the first for a release. Cloudflare sets the second while it builds the dev site.
    siteVersionTag(process.env.SITE_COMMIT ?? process.env.WORKERS_CI_COMMIT_SHA),
  ],
  // Problems and lessons live beside web/, and the dev server only reads its root by default.
  server: { fs: { allow: ['..'] } },
  worker: { format: 'es', plugins: () => [libraries()] },
  build: {
    outDir: '../dist',
    emptyOutDir: true,
    // Says which files a page needs. tools/pages reads it, then deletes it.
    manifest: true,
    // Small font files would go inside the stylesheet, and be downloaded even when nothing uses them.
    assetsInlineLimit: (file) => (file.endsWith('.woff2') ? false : undefined),
  },
  test: {
    root: '.',
    include: ['web/**/*.test.{ts,tsx}', 'tools/**/*.test.ts', 'shared/**/*.test.ts'],
    // The ones on PostgreSQL need a server, so `pnpm lessons:test` runs them.
    exclude: ['**/node_modules/**', '**/__fixtures__/**', '**/*.postgresql.test.ts'],
    environment: 'node',
    setupFiles: ['web/src/test/setup.ts'],
    // It doesn't notice when a file that our plugins read changes, such as a Problem's approach.md.
    fsModuleCache: false,
  },
});
