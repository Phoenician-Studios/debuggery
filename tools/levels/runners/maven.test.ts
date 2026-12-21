import { describe, expect, it } from 'vitest';
import { mavenRunner } from './maven.ts';

describe('mavenRunner.probeCall', () => {
  it('records the value inside a try, so a throwing expression is recorded, not raised', () => {
    const call = mavenRunner.probeCall('name-length', 'name.length()');
    expect(call).toBe(
      'try { dev.debuggery.probe.Probe.hit("name-length", name.length()); } ' +
        'catch (RuntimeException debuggeryProbeError) { ' +
        'dev.debuggery.probe.Probe.threw("name-length", debuggeryProbeError); }',
    );
  });
});
