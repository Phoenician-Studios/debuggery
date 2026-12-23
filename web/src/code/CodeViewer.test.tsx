// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { colorCode } from '../editor/colorCode.ts';
import { expectNoAxeViolations } from '../test/axe.ts';
import { CodeViewer } from './CodeViewer.tsx';

afterEach(cleanup);

describe('CodeViewer', () => {
  it.each([
    ['java', 'class Lamp {\n\n    // off at first\n    boolean on;\n}'],
    ['typescript', 'const lamp = <Lamp on />;\n\nexport { lamp };'],
  ] as const)('shows all of some %s, colored', async (language, code) => {
    const { container } = render(<CodeViewer label="Lamp" lines={colorCode(code, language)} />);
    const viewer = screen.getByRole('group', { name: 'Lamp' });
    expect(viewer.textContent).toBe(`${code}\n`);
    expect(viewer).toHaveAttribute('tabindex', '0');
    expect(container.querySelector('.syntax-keyword')).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });
});
