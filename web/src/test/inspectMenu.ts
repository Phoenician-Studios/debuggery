import { screen } from '@testing-library/react';
import { required } from './required.ts';

/**
 * Opens the choices behind "Inspect a value", which narrow windows have. jsdom keeps every popover
 * hidden, so this shows them.
 */
export function openInspectMenu(): HTMLElement {
  const opener = screen.getByRole('button', { name: /^Inspect a value/ });
  const id = required(opener.getAttribute('popovertarget'), 'a menu to open');
  const menu = required(document.getElementById(id), 'the menu');
  menu.style.display = 'block';
  return menu;
}
