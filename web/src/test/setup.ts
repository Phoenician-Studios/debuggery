import '@testing-library/jest-dom/vitest';
import { vi } from 'vitest';

// jsdom has no layout engine, so it leaves these out. Component tests run with motion off,
// which makes flights between stars instant, and without WebGL, which the map must survive.
if (typeof window !== 'undefined') {
  window.matchMedia = (query) =>
    Object.assign(new EventTarget(), {
      matches: query.includes('prefers-reduced-motion'),
      media: query,
      onchange: null,
      addListener: () => undefined,
      removeListener: () => undefined,
    });
  window.ResizeObserver = class {
    observe() {
      return undefined;
    }
    unobserve() {
      return undefined;
    }
    disconnect() {
      return undefined;
    }
  };
  window.scrollTo = vi.fn();
  Element.prototype.scrollIntoView = vi.fn();
  Range.prototype.getClientRects = () => document.createElement('div').getClientRects();
  HTMLCanvasElement.prototype.getContext = () => null;
  HTMLElement.prototype.hidePopover ??= () => undefined;
  HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
    this.open = true;
  };
  HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
    this.open = false;
  };
}
