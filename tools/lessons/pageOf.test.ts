import { describe, expect, it } from 'vitest';
import { pageOf } from './pageOf.ts';

describe('pageOf', () => {
  it('puts the HTML in a page that loads the stylesheet and the script', () => {
    const page = pageOf([
      { name: 'menu.html', code: '<nav>Menu</nav>' },
      { name: 'menu.css', code: 'nav { color: teal; }' },
      { name: 'menu.ts', code: 'console.log(1);' },
      { name: 'hidden.ts', code: "import './menu';" },
    ]);
    expect(page).toContain('<body><nav>Menu</nav></body>');
    expect(page).toContain('<link rel="stylesheet" href="menu.css">');
    expect(page).toContain('<script type="module" src="menu.js"></script>');
    expect(page).not.toContain('hidden');
  });

  it('leaves a whole page as it is', () => {
    const code =
      '<!doctype html>\n<title>Tickets</title>\n<script src="tickets.js" defer></script>';
    expect(pageOf([{ name: 'tickets.html', code }])).toBe(code);
  });

  it('gives an example without HTML an empty page', () => {
    expect(pageOf([{ name: 'theme.ts', code: 'export {};' }])).toContain('<body></body>');
  });
});
