/**
 * Tests for test data generators
 * Validates that generators produce valid test data for property-based testing
 */

import fc from 'fast-check';
import {
  colorArb,
  prefixTitleArb,
  prefixPromptArb,
  prefixConfigArb,
  prefixListArb,
  pressDurationArb,
  prefixCountArb,
  messageTextArb,
} from '../test-generators';

describe('Test Data Generators', () => {
  describe('colorArb', () => {
    it('should generate valid hex color codes', () => {
      fc.assert(
        fc.property(colorArb(), (color) => {
          expect(color).toMatch(/^#[0-9a-fA-F]{6}$/);
        }),
        { numRuns: 50 }
      );
    });
  });

  describe('prefixTitleArb', () => {
    it('should generate strings between 1-50 characters', () => {
      fc.assert(
        fc.property(prefixTitleArb(), (title) => {
          expect(title.length).toBeGreaterThanOrEqual(1);
          expect(title.length).toBeLessThanOrEqual(50);
        }),
        { numRuns: 50 }
      );
    });
  });

  describe('prefixPromptArb', () => {
    it('should generate strings between 0-5000 characters', () => {
      fc.assert(
        fc.property(prefixPromptArb(), (prompt) => {
          expect(prompt.length).toBeGreaterThanOrEqual(0);
          expect(prompt.length).toBeLessThanOrEqual(5000);
        }),
        { numRuns: 50 }
      );
    });
  });

  describe('prefixConfigArb', () => {
    it('should generate valid prefix configuration objects', () => {
      fc.assert(
        fc.property(prefixConfigArb(), (config) => {
          expect(config).toHaveProperty('id');
          expect(config).toHaveProperty('title');
          expect(config).toHaveProperty('color');
          expect(config).toHaveProperty('prompt');
          expect(config).toHaveProperty('createdAt');
          expect(config).toHaveProperty('updatedAt');
        }),
        { numRuns: 50 }
      );
    });

    it('should generate configs with valid field types', () => {
      fc.assert(
        fc.property(prefixConfigArb(), (config) => {
          expect(typeof config.id).toBe('string');
          expect(typeof config.title).toBe('string');
          expect(typeof config.color).toBe('string');
          expect(typeof config.prompt).toBe('string');
          expect(typeof config.createdAt).toBe('number');
          expect(typeof config.updatedAt).toBe('number');
        }),
        { numRuns: 50 }
      );
    });
  });

  describe('prefixListArb', () => {
    it('should generate arrays with 0-20 prefixes', () => {
      fc.assert(
        fc.property(prefixListArb(), (list) => {
          expect(Array.isArray(list)).toBe(true);
          expect(list.length).toBeGreaterThanOrEqual(0);
          expect(list.length).toBeLessThanOrEqual(20);
        }),
        { numRuns: 50 }
      );
    });

    it('should generate arrays of valid prefix configs', () => {
      fc.assert(
        fc.property(prefixListArb(), (list) => {
          list.forEach((prefix) => {
            expect(prefix).toHaveProperty('id');
            expect(prefix).toHaveProperty('title');
            expect(prefix).toHaveProperty('color');
            expect(prefix).toHaveProperty('prompt');
          });
        }),
        { numRuns: 50 }
      );
    });
  });

  describe('pressDurationArb', () => {
    it('should generate durations between 0-2000ms', () => {
      fc.assert(
        fc.property(pressDurationArb(), (duration) => {
          expect(duration).toBeGreaterThanOrEqual(0);
          expect(duration).toBeLessThanOrEqual(2000);
        }),
        { numRuns: 50 }
      );
    });
  });

  describe('prefixCountArb', () => {
    it('should generate counts between 0-20', () => {
      fc.assert(
        fc.property(prefixCountArb(), (count) => {
          expect(count).toBeGreaterThanOrEqual(0);
          expect(count).toBeLessThanOrEqual(20);
          expect(Number.isInteger(count)).toBe(true);
        }),
        { numRuns: 50 }
      );
    });
  });

  describe('messageTextArb', () => {
    it('should generate strings between 0-10000 characters', () => {
      fc.assert(
        fc.property(messageTextArb(), (text) => {
          expect(text.length).toBeGreaterThanOrEqual(0);
          expect(text.length).toBeLessThanOrEqual(10000);
        }),
        { numRuns: 50 }
      );
    });
  });
});
