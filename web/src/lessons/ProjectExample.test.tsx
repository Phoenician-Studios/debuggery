// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { colorCode } from '../editor/colorCode.ts';
import { expectNoAxeViolations } from '../test/axe.ts';
import { ProjectExample } from './ProjectExample.tsx';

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
    const code = ['import java.util.List;', 'import java.util.Map;', '', 'class Trails {}'].join(
      '\n',
    );
    const { container } = render(
      <ProjectExample label="Example 1" files={[file('Trails.java', code)]} output="1" />,
    );
    const viewer = screen.getByRole('group', { name: 'Example 1, Trails.java' });
    expect(viewer.textContent).toBe('class Trails {}\n');
    expect(viewer.style.getPropertyValue('--lines-before')).toBe('3');
    const imports = container.querySelector('details');
    expect(imports).not.toHaveAttribute('open');
    await userEvent.click(screen.getByText('2 imports'));
    expect(imports).toHaveAttribute('open');
    expect(imports).toHaveTextContent('import java.util.Map;');
    await expectNoAxeViolations(container);
  });
});
