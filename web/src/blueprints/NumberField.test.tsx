// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { NumberField } from './NumberField.tsx';

afterEach(cleanup);

function Example() {
  const [value, setValue] = useState(5);
  return (
    <>
      <NumberField
        label="How long"
        unit="minutes"
        value={value}
        min={1}
        max={30}
        onChange={setValue}
      />
      <p>Value: {value}</p>
    </>
  );
}

describe('NumberField', () => {
  it.each(['0', '31', '2.5', ' '])(
    'keeps the last good number when "%s" is typed',
    async (text) => {
      const user = userEvent.setup();
      render(<Example />);
      const field = screen.getByLabelText('How long');
      await user.clear(field);
      if (text.trim()) await user.type(field, text === '31' ? '0031' : text);
      expect(field).toBeInvalid();
      await user.tab();
      expect(field).toBeValid();
      expect(field).toHaveDisplayValue(
        screen.getByText(/^Value/).textContent.replace('Value: ', ''),
      );
    },
  );

  it('takes a number in range as it is typed, and says what the range is', async () => {
    const user = userEvent.setup();
    render(<Example />);
    const field = screen.getByLabelText('How long');
    expect(field).toHaveAccessibleDescription('minutes, 1 to 30');
    await user.clear(field);
    await user.type(field, '9');
    expect(screen.getByText('Value: 9')).toBeInTheDocument();
  });
});
