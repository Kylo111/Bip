/**
 * Mock for @zos/utils
 * Provides px() function for design constant scaling
 */

export function px(value) {
  // Mock implementation: assumes designWidth of 390
  // In real ZeppOS, this scales based on actual device width
  return Math.round(value);
}

export const log = {
  getLogger: () => ({
    log: () => {},
    warn: () => {},
    error: () => {},
  }),
};
