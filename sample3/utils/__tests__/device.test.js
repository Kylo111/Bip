/**
 * Tests for device utility functions
 * Validates responsive design configuration and device dimension access
 */

import { getDeviceInfo, fullWidth, scaled, DEVICE_WIDTH, DEVICE_HEIGHT } from '../config/device';

describe('Device Utilities', () => {
  describe('getDeviceInfo', () => {
    it('should return device dimensions object', () => {
      const info = getDeviceInfo();
      expect(info).toHaveProperty('width');
      expect(info).toHaveProperty('height');
    });

    it('should return consistent dimensions', () => {
      const info1 = getDeviceInfo();
      const info2 = getDeviceInfo();
      expect(info1.width).toBe(info2.width);
      expect(info1.height).toBe(info2.height);
    });

    it('should return positive dimensions', () => {
      const info = getDeviceInfo();
      expect(info.width).toBeGreaterThan(0);
      expect(info.height).toBeGreaterThan(0);
    });
  });

  describe('fullWidth', () => {
    it('should return device width', () => {
      const width = fullWidth();
      expect(width).toBe(DEVICE_WIDTH);
    });

    it('should return positive width', () => {
      const width = fullWidth();
      expect(width).toBeGreaterThan(0);
    });
  });

  describe('scaled', () => {
    it('should scale design constants', () => {
      const scaled80 = scaled(80);
      expect(typeof scaled80).toBe('number');
      expect(scaled80).toBeGreaterThan(0);
    });

    it('should handle zero values', () => {
      const scaled0 = scaled(0);
      expect(scaled0).toBe(0);
    });

    it('should handle negative values', () => {
      const scaledNeg = scaled(-10);
      expect(typeof scaledNeg).toBe('number');
    });
  });

  describe('Constants', () => {
    it('should export DEVICE_WIDTH', () => {
      expect(DEVICE_WIDTH).toBeGreaterThan(0);
    });

    it('should export DEVICE_HEIGHT', () => {
      expect(DEVICE_HEIGHT).toBeGreaterThan(0);
    });
  });
});
