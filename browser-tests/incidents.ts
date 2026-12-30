import { readFileSync } from 'node:fs';
import type { Page } from '@playwright/test';
import type { IncidentRecording } from '../web/src/catalog/incidentRecording.ts';

export function readIncident(incidentId: string): IncidentRecording {
  const file = new URL(`../web/src/incidents/recordings/${incidentId}.json`, import.meta.url);
  return JSON.parse(readFileSync(file, 'utf8')) as IncidentRecording;
}

/** Selects a line of code and says that it's the cause. */
export async function accuse(page: Page, { file, line }: IncidentRecording['fault']) {
  await page.getByRole('tab', { name: 'Code' }).click();
  const files = page.getByRole('group', { name: 'Files' });
  await files.getByRole('button', { name: file.split('/').at(-1) ?? '', exact: true }).click();
  await page.getByRole('button', { name: new RegExp(`^Line ${line}:`) }).click();
  await page.getByRole('button', { name: `Line ${line} is the problem` }).click();
}
