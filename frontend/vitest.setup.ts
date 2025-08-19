import '@testing-library/jest-dom';
import { cleanup } from '@testing-library/react';
import { vi, expect, afterEach, beforeEach } from 'vitest';
import { TextEncoder, TextDecoder } from 'util';
import { performanceMonitor } from './src/services/performanceMonitor';

// jsdom globals polyfills
global.TextEncoder = TextEncoder as unknown as typeof global.TextEncoder;
// @ts-expect-error jsdom lacks TextDecoder type on global
global.TextDecoder = TextDecoder;

// performance polyfill extension
// @ts-expect-error allow overriding performance
global.performance = {
  ...performance,
  memory: {
    usedJSHeapSize: 0,
    totalJSHeapSize: 0,
    jsHeapSizeLimit: 0,
  },
};

// matchMedia mock
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
});

// IntersectionObserver mock
class MockIntersectionObserver {
  // eslint-disable-next-line @typescript-eslint/no-useless-constructor
  constructor(_callback: IntersectionObserverCallback) {}
  observe = vi.fn();
  unobserve = vi.fn();
  disconnect = vi.fn();
}
Object.defineProperty(window, 'IntersectionObserver', {
  writable: true,
  value: MockIntersectionObserver,
});

// ResizeObserver mock
class MockResizeObserver {
  // eslint-disable-next-line @typescript-eslint/no-useless-constructor
  constructor(_callback: ResizeObserverCallback) {}
  observe = vi.fn();
  unobserve = vi.fn();
  disconnect = vi.fn();
}
Object.defineProperty(window, 'ResizeObserver', {
  writable: true,
  value: MockResizeObserver,
});

beforeEach(() => {
  performanceMonitor.resetAllMetrics();
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

// next/router mock
vi.mock('next/router', () => ({
  useRouter() {
    return {
      route: '/',
      pathname: '',
      query: {},
      asPath: '',
      push: vi.fn(),
      replace: vi.fn(),
      reload: vi.fn(),
      back: vi.fn(),
      prefetch: vi.fn(),
      beforePopState: vi.fn(),
      events: {
        on: vi.fn(),
        off: vi.fn(),
        emit: vi.fn(),
      },
      isFallback: false,
    };
  },
}));

// next/navigation mock
vi.mock('next/navigation', () => ({
  useRouter() {
    return {
      push: vi.fn(),
      replace: vi.fn(),
      prefetch: vi.fn(),
      back: vi.fn(),
    };
  },
  usePathname() {
    return '/';
  },
  useSearchParams() {
    return new URLSearchParams();
  },
}));

// next-auth mock
vi.mock('next-auth/react', () => ({
  useSession() {
    return {
      data: null,
      status: 'unauthenticated',
    };
  },
  signIn: vi.fn(),
  signOut: vi.fn(),
}));

// Custom matcher equivalent example (if needed in tests)
expect.extend({
  toHaveBeenCalledWithMatch(received: any, expected: any) {
    const pass = received.mock.calls.some((call: unknown[]) => expect(call[0]).toMatchObject(expected));
    return {
      pass,
      message: () =>
        `expected ${received.getMockName()} to have been called with an object matching ${JSON.stringify(
          expected,
        )}`,
    };
  },
});

