import { describe, expect, it } from 'vitest';
import { levelHref } from '../addresses/hrefs.ts';
import { recordings } from '../test/recordings.ts';
import { buildShareText } from './shareText.ts';
import { required } from '../test/required.ts';

describe('buildShareText', () => {
  it('shows the path the player took and the score', () => {
    const text = buildShareText({
      levelTitle: 'Out of stock',
      levelUrl: 'https://example.test/#/bug-hunt/out-of-stock-everywhere',
      score: 75,
      moves: ['probe', 'wrong-line', 'right-line', 'right-fix'],
    });
    expect(text).toBe(
      'Debuggery · Bug Hunt\nOut of stock\n🔍🟥🟨🟩 75/100\nhttps://example.test/#/bug-hunt/out-of-stock-everywhere',
    );
  });

  it('never contains code from the Level or its fixes', () => {
    for (const level of recordings) {
      const text = buildShareText({
        levelTitle: level.title,
        levelUrl: `https://example.test${levelHref(level.id)}`,
        score: 100,
        moves: ['right-line', 'right-fix'],
      });
      for (const fix of level.fixes) expect(text).not.toContain(fix.snippet);
      const faultFile = required(
        level.files.find((file) => file.path === level.fault.file),
        'the file with the Fault',
      );
      const faultyLine = required(faultFile.lines[level.fault.line - 1], 'the faulty line');
      expect(text).not.toContain(faultyLine.trim());
    }
  });
});
