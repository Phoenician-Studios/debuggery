// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { colorCode } from '../editor/colorCode.ts';
import { expectNoAxeViolations } from '../test/axe.ts';
import { ChangedExample, ProjectExample } from './ProjectExample.tsx';

afterEach(cleanup);

const file = (name: string, code: string) => ({ name, colored: colorCode(code, 'java') });

describe('ProjectExample', () => {
  it('shows each file under its name, and then the result', async () => {
    const { container } = render(
      <ProjectExample
        label="Example 2"
        files={[
          file('Trail.java', 'public record Trail(long id, int km) {}'),
          file('TrailController.java', 'public class TrailController {}'),
        ]}
        output={'GET /trails/7\n  404 Not Found'}
      />,
    );
    const example = within(screen.getByRole('region', { name: 'Example 2' }));
    const [trail, controller] = example.getAllByRole('figure');
    expect(trail).toHaveTextContent(/^Trail\.java.*public record Trail/);
    expect(controller).toHaveTextContent(/^TrailController\.java.*public class TrailController/);
    expect(example.getByRole('group', { name: 'Example 2, Trail.java' })).toBeInTheDocument();
    expect(example.getByText('Result')).toBeInTheDocument();
    expect(example.getByText(/404 Not Found/)).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it("folds a file's imports, and counts its lines from the top all the same", async () => {
    const names = ['List', 'Map', 'Optional', 'Set'];
    const imports = names.map((name) => `import java.util.${name};`);
    const code = [...imports, '', 'class Trails {}'].join('\n');
    const { container } = render(
      <ProjectExample label="Example 1" files={[file('Trails.java', code)]} output="1" />,
    );
    const viewer = screen.getByRole('group', { name: 'Example 1, Trails.java' });
    expect(viewer.textContent).toBe('class Trails {}\n');
    expect(viewer.style.getPropertyValue('--lines-before')).toBe('5');
    const folded = container.querySelector('details');
    expect(folded).not.toHaveAttribute('open');
    await userEvent.click(screen.getByText('4 imports'));
    expect(folded).toHaveAttribute('open');
    expect(folded).toHaveTextContent('import java.util.Map;');
    await expectNoAxeViolations(container);
  });
});

describe('ChangedExample', () => {
  it('shows what changes in which file, and then the result', async () => {
    const lines = ['   <ul>', '-    <li key={index}>', '+    <li key={id}>'];
    const { container } = render(
      <ChangedExample label="Example 3" diff={{ path: 'Inbox.tsx', lines }} output="Page: Ana" />,
    );
    const example = within(screen.getByRole('region', { name: 'Example 3' }));
    expect(example.getByText('Inbox.tsx')).toBeInTheDocument();
    const [, removed, added] = example.getAllByRole('listitem');
    expect(removed).toHaveTextContent('Removed: <li key={index}>');
    expect(added).toHaveTextContent('Added: <li key={id}>');
    expect(example.getByText('Page: Ana')).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });
});
