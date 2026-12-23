// @vitest-environment jsdom
import { cleanup, configure, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it, vi } from 'vitest';
import { expectNoAxeViolations } from '../test/axe.ts';
import { colorCode } from './colorCode.ts';
import { EditorWhenLoaded } from './EditorWhenLoaded.tsx';

configure({ asyncUtilTimeout: 5_000 });
vi.setConfig({ testTimeout: 20_000 });
afterEach(cleanup);

const code = 'const lamp = "on";\nconsole.log(lamp);';
const props = {
  label: 'Lamp',
  fileName: 'lamp.ts',
  initialCode: code,
  colored: colorCode(code, 'typescript'),
  onChange: () => undefined,
  onRun: () => undefined,
};

it('shows the code to read until the editor arrives', async () => {
  const { container } = render(<EditorWhenLoaded {...props} />);
  expect(screen.getByRole('group', { name: 'Lamp' }).textContent).toBe(`${code}\n`);
  expect(screen.getByText(/^The editor is still loading/)).toBeInTheDocument();
  await expectNoAxeViolations(container);

  expect(await screen.findByRole('textbox', { name: 'Lamp' })).toHaveTextContent('console.log');
  expect(screen.queryByRole('group', { name: 'Lamp' })).not.toBeInTheDocument();
  expect(document.body).toHaveFocus();
  await expectNoAxeViolations(container);
});

it('keeps the focus on the code when the editor takes its place', async () => {
  let arrive = () => {};
  const loadEditor = async () => {
    await new Promise<void>((resolve) => (arrive = resolve));
    return import('./CodeEditor.tsx');
  };
  render(<EditorWhenLoaded {...props} loadEditor={loadEditor} />);
  await userEvent.tab();
  expect(screen.getByRole('group', { name: 'Lamp' })).toHaveFocus();
  arrive();
  expect(await screen.findByRole('textbox', { name: 'Lamp' })).toHaveFocus();
});

it("leaves the code to read when the editor can't be downloaded", async () => {
  const loadEditor = () => Promise.reject(new Error('Offline'));
  const { container } = render(<EditorWhenLoaded {...props} loadEditor={loadEditor} />);
  expect(await screen.findByText(/^The editor didn’t load/)).toBeInTheDocument();
  expect(screen.getByRole('group', { name: 'Lamp' })).toBeInTheDocument();
  await expectNoAxeViolations(container);
});
