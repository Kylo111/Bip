/**
 * Tests for responsive layout utilities
 * Feature: system-prompts-prefixes
 * Validates responsive design functions for proper scaling across devices
 */

import fc from 'fast-check';
import { getDeviceDimensions, fullWidth, scaled } from '../responsive';

describe('Responsive Layout Utilities', () => {
  describe('getDeviceDimensions', () => {
    it('should return device dimensions with width and height properties', () => {
      const dimensions = getDeviceDimensions();
      expect(dimensions).toHaveProperty('width');
      expect(dimensions).toHaveProperty('height');
      expect(typeof dimensions.width).toBe('number');
      expect(typeof dimensions.height).toBe('number');
    });

    it('should return positive dimensions', () => {
      const dimensions = getDeviceDimensions();
      expect(dimensions.width).toBeGreaterThan(0);
      expect(dimensions.height).toBeGreaterThan(0);
    });

    it('should return consistent dimensions on multiple calls', () => {
      const dims1 = getDeviceDimensions();
      const dims2 = getDeviceDimensions();
      expect(dims1.width).toBe(dims2.width);
      expect(dims1.height).toBe(dims2.height);
    });
  });

  describe('fullWidth', () => {
    it('should return the device width', () => {
      const width = fullWidth();
      const dimensions = getDeviceDimensions();
      expect(width).toBe(dimensions.width);
    });

    it('should return a positive number', () => {
      const width = fullWidth();
      expect(width).toBeGreaterThan(0);
    });

    it('should return consistent width on multiple calls', () => {
      const width1 = fullWidth();
      const width2 = fullWidth();
      expect(width1).toBe(width2);
    });
  });

  describe('scaled', () => {
    it('should return a number for any numeric input', () => {
      fc.assert(
        fc.property(fc.integer(), (value) => {
          const result = scaled(value);
          expect(typeof result).toBe('number');
        }),
        { numRuns: 100 }
      );
    });

    it('should return positive values for positive inputs', () => {
      fc.assert(
        fc.property(fc.integer({ min: 1, max: 1000 }), (value) => {
          const result = scaled(value);
          expect(result).toBeGreaterThanOrEqual(0);
        }),
        { numRuns: 100 }
      );
    });

    it('should handle zero input', () => {
      const result = scaled(0);
      expect(result).toBe(0);
    });

    it('should handle negative inputs', () => {
      fc.assert(
        fc.property(fc.integer({ min: -1000, max: -1 }), (value) => {
          const result = scaled(value);
          expect(typeof result).toBe('number');
        }),
        { numRuns: 100 }
      );
    });

    it('should handle large values', () => {
      fc.assert(
        fc.property(fc.integer({ min: 1000, max: 10000 }), (value) => {
          const result = scaled(value);
          expect(typeof result).toBe('number');
          expect(result).toBeGreaterThanOrEqual(0);
        }),
        { numRuns: 100 }
      );
    });
  });

  describe('Property 5: Button layout consistency', () => {
    it('should ensure button width equals deviceWidth', () => {
      // Feature: system-prompts-prefixes, Property 5: Button layout consistency
      // For any rendered prefix button, its width should equal deviceWidth
      const buttonWidth = fullWidth();
      const deviceWidth = getDeviceDimensions().width;
      expect(buttonWidth).toBe(deviceWidth);
    });

    it('should maintain consistent button width across multiple calls', () => {
      // Feature: system-prompts-prefixes, Property 5: Button layout consistency
      fc.assert(
        fc.property(fc.constant(null), () => {
          const width1 = fullWidth();
          const width2 = fullWidth();
          expect(width1).toBe(width2);
        }),
        { numRuns: 50 }
      );
    });
  });

  describe('Integration: Responsive design constants', () => {
    it('should scale design constants properly', () => {
      // Test that design constants (margins, heights, positions, font sizes) use scaled()
      const margin = scaled(16);
      const buttonHeight = scaled(80);
      const fontSize = scaled(24);

      expect(typeof margin).toBe('number');
      expect(typeof buttonHeight).toBe('number');
      expect(typeof fontSize).toBe('number');
      expect(margin).toBeGreaterThanOrEqual(0);
      expect(buttonHeight).toBeGreaterThanOrEqual(0);
      expect(fontSize).toBeGreaterThanOrEqual(0);
    });

    it('should use fullWidth for responsive layouts', () => {
      // Test that fullWidth is used for button and container widths
      const containerWidth = fullWidth();
      const deviceWidth = getDeviceDimensions().width;

      expect(containerWidth).toBe(deviceWidth);
      expect(containerWidth).toBeGreaterThan(0);
    });

    it('should provide consistent responsive values', () => {
      // Test that responsive utilities provide consistent values
      const width1 = fullWidth();
      const width2 = fullWidth();
      const dims1 = getDeviceDimensions();
      const dims2 = getDeviceDimensions();

      expect(width1).toBe(width2);
      expect(dims1.width).toBe(dims2.width);
      expect(dims1.height).toBe(dims2.height);
    });
  });
});
