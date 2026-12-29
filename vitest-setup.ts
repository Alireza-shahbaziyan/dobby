// Registers @testing-library/jest-dom's matchers (toHaveTextContent etc.)
// with vitest's expect, including their types.
import '@testing-library/jest-dom/vitest';

// jsdom does not implement scrollTo; the router calls it after navigation.
if (typeof window !== 'undefined') {
  window.scrollTo = () => {};
}
