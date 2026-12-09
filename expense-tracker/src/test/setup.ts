import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, beforeEach, vi } from 'vitest';

// jsdom ไม่มี API ที่ Radix และ vaul ใช้ ใส่ตัวแทนแบบง่าย
class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}
globalThis.ResizeObserver = globalThis.ResizeObserver ?? ResizeObserverStub;

if (!window.matchMedia) {
  window.matchMedia = ((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
}

if (!window.PointerEvent) {
  class PointerEventStub extends MouseEvent {
    pointerId: number;
    pointerType: string;
    constructor(type: string, init: PointerEventInit = {}) {
      super(type, init);
      this.pointerId = init.pointerId ?? 1;
      this.pointerType = init.pointerType ?? 'mouse';
    }
  }
  window.PointerEvent = PointerEventStub as unknown as typeof window.PointerEvent;
}

// vaul อ่าน getComputedStyle(el).transform ซึ่ง jsdom ไม่ให้ค่า
const realGetComputedStyle = window.getComputedStyle.bind(window);
window.getComputedStyle = ((el: Element, pseudo?: string | null) => {
  const style = realGetComputedStyle(el, pseudo);
  if (!style.transform) {
    Object.defineProperty(style, 'transform', { value: 'none', configurable: true });
  }
  return style;
}) as typeof window.getComputedStyle;

const proto = window.HTMLElement.prototype;
proto.hasPointerCapture = proto.hasPointerCapture ?? (() => false);
proto.setPointerCapture = proto.setPointerCapture ?? (() => {});
proto.releasePointerCapture = proto.releasePointerCapture ?? (() => {});
proto.scrollIntoView = proto.scrollIntoView ?? (() => {});
window.scrollTo = vi.fn() as unknown as typeof window.scrollTo;

// Node รุ่นใหม่มี localStorage ของตัวเองที่บังของ jsdom ทำให้ใช้ไม่ได้ ใส่ที่เก็บในหน่วยความจำแทน
class MemoryStorage implements Storage {
  private map = new Map<string, string>();
  get length() {
    return this.map.size;
  }
  clear() {
    this.map.clear();
  }
  getItem(key: string) {
    return this.map.get(key) ?? null;
  }
  key(index: number) {
    return [...this.map.keys()][index] ?? null;
  }
  removeItem(key: string) {
    this.map.delete(key);
  }
  setItem(key: string, value: string) {
    this.map.set(key, String(value));
  }
}
let working = false;
try {
  working = typeof globalThis.localStorage?.clear === 'function';
} catch {
  working = false;
}
if (!working) {
  const storage = new MemoryStorage();
  Object.defineProperty(globalThis, 'localStorage', { value: storage, configurable: true });
  Object.defineProperty(window, 'localStorage', { value: storage, configurable: true });
}

beforeEach(() => {
  localStorage.clear();
  window.location.hash = '';
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
});
