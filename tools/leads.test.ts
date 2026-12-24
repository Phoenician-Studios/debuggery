import { describe, expect, it } from 'vitest';
import { locateAcceptedLine, locateLead } from './leads.ts';

const code = {
  files: [{ path: 'bell.js', lines: ['count += 1;', '  ring();', 'count += 1;', 'stop();'] }],
  fault: { file: 'bell.js', line: 4 },
};
const lead = (line: string, file = 'bell.js') => ({ file, line, reply: 'It rings.' });

describe('locateLead', () => {
  it('finds the line, whatever its indentation', () => {
    expect(locateLead(lead('ring();'), code)).toEqual({
      file: 'bell.js',
      line: 2,
      reply: 'It rings.',
    });
  });

  it('refuses a line that is missing, repeated or in a file that is not shown', () => {
    expect(() => locateLead(lead('gone();'), code)).toThrow('has it 0 times: gone();');
    expect(() => locateLead(lead('count += 1;'), code)).toThrow('has it 2 times');
    expect(() => locateLead(lead('ring();', 'door.js'), code)).toThrow('has it 0 times');
  });

  it('refuses the faulty line', () => {
    expect(() => locateLead(lead('stop();'), code)).toThrow("a lead can't be the faulty line");
  });

  it('refuses a line that counts as the cause too', () => {
    const acceptedLines = [{ file: 'bell.js', line: 2 }];
    expect(() => locateLead(lead('ring();'), { ...code, acceptedLines })).toThrow(
      "a lead can't be the faulty line",
    );
  });
});

describe('locateAcceptedLine', () => {
  it('finds the line closest to the faulty one', () => {
    expect(locateAcceptedLine('count += 1;', code)).toEqual({ file: 'bell.js', line: 3 });
  });

  it('finds a line in another file, if it is there once', () => {
    const files = [...code.files, { path: 'door.js', lines: ['open();', 'ring();', 'ring();'] }];
    const inDoor = (line: string) =>
      locateAcceptedLine({ file: 'door.js', line }, { ...code, files });
    expect(inDoor('open();')).toEqual({ file: 'door.js', line: 1 });
    expect(() => inDoor('ring();')).toThrow('has it 2 times');
    expect(locateAcceptedLine({ file: 'bell.js', line: 'ring();' }, code)).toEqual({
      file: 'bell.js',
      line: 2,
    });
  });

  it('refuses a line that is missing, or the faulty line itself', () => {
    expect(() => locateAcceptedLine('gone();', code)).toThrow('should have this line: gone();');
    expect(() => locateAcceptedLine('stop();', code)).toThrow('should have this line: stop();');
  });
});
