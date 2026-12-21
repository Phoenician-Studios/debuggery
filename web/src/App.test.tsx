// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from './App.tsx';

describe('App', () => {
  it('shows the site name', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Debuggery' })).toBeInTheDocument();
  });
});
