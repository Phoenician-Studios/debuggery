// @vitest-environment jsdom
import { act, cleanup, configure, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { colorCode } from '../code/colorCode.ts';
import { expectNoAxeViolations } from '../test/axe.ts';
import { EditorWhenLoaded } from './EditorWhenLoaded.tsx';

configure({ asyncUtilTimeout: 5_000 });
vi.setConfig({ testTimeout: 20_000 });
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const code = 'const lamp = "on";\nconsole.log(lamp);';
const props = {
  label: 'Lamp',
  fileName: 'lamp.ts',
  initialCode: code,
  colored: colorCode(code, 'typescript'),
  onChange: () => undefined,
  onRun: () => undefined,
};

/** jsdom has no layout, so a test says how much room the editor's place takes up. */
function setPlaceSize({ width, height }: { width: number; height: number }) {
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue(
    new DOMRect(0, 0, width, height),
  );
}

async function openEditor() {
  const { container } = render(<EditorWhenLoaded {...props} />);
  await screen.findByRole('textbox', { name: 'Lamp' });
  return container.querySelector('.editor-place');
}

const resizeWindow = () => act(() => window.dispatchEvent(new Event('resize')));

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

it("leaves the code to read when the editor can't be downloaded", async () => {
  const loadEditor = () => Promise.reject(new Error('Offline'));
  const { container } = render(<EditorWhenLoaded {...props} loadEditor={loadEditor} />);
  expect(await screen.findByText(/^The editor didn’t load/)).toBeInTheDocument();
  expect(screen.getByRole('group', { name: 'Lamp' })).toBeInTheDocument();
  await expectNoAxeViolations(container);
});

it('keeps the height of the code when a phone hides its address bar', async () => {
  setPlaceSize({ width: 320, height: 480 });
  const place = await openEditor();
  resizeWindow();
  expect(place).toHaveStyle({ height: '480px' });
});

it('lets the editor choose its own height at a new width, where lines wrap differently', async () => {
  setPlaceSize({ width: 320, height: 480 });
  const place = await openEditor();
  setPlaceSize({ width: 640, height: 480 });
  resizeWindow();
  expect(place).not.toHaveStyle({ height: '480px' });
});
