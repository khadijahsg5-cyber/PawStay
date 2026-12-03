import '@testing-library/jest-dom/vitest';
import { afterEach, vi } from 'vitest';
import { cleanup } from '@testing-library/react';
import { loadStoredLanguage } from '@/i18n/core';

// --- jsdom gaps -------------------------------------------------------------
// jsdom does not implement modal <dialog> methods; emulate the parts we use.
if (typeof HTMLDialogElement !== 'undefined' && !HTMLDialogElement.prototype.showModal) {
  HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
    this.setAttribute('open', '');
  };
  HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
    this.removeAttribute('open');
  };
}

if (!window.matchMedia) {
  window.matchMedia = (query: string) =>
    ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => false,
    }) as MediaQueryList;
}

// The homepage yarn animation measures itself with ResizeObserver.
if (typeof window.ResizeObserver === 'undefined') {
  window.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
}

// ...and samples its SVG path, which jsdom does not lay out.
const svgProto = SVGElement.prototype as unknown as Record<string, unknown>;
svgProto.getTotalLength ??= () => 0;
svgProto.getPointAtLength ??= () => ({ x: 0, y: 0 });

window.scrollTo = vi.fn() as unknown as typeof window.scrollTo;
Element.prototype.scrollIntoView = vi.fn();

afterEach(async () => {
  cleanup();
  window.localStorage.clear();
  // The language lives in a module-level store: re-read the (now empty)
  // storage so every test starts in English, like a fresh visit.
  await loadStoredLanguage();
});
