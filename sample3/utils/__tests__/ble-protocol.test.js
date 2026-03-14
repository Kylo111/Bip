/**
 * Tests for BLE protocol constants
 * Validates protocol definitions for Device App and Side Service communication
 */

import {
  BLE_METHODS,
  PROTOCOL_VERSION,
  REQUEST_TIMEOUT,
  RETRY_CONFIG,
} from '../config/ble-protocol';

describe('BLE Protocol Constants', () => {
  describe('BLE_METHODS', () => {
    it('should define GET_PREFIXES method', () => {
      expect(BLE_METHODS.GET_PREFIXES).toBe('GET_PREFIXES');
    });

    it('should define SEND_MESSAGE method', () => {
      expect(BLE_METHODS.SEND_MESSAGE).toBe('SEND_MESSAGE');
    });

    it('should define SYNC_STATUS method', () => {
      expect(BLE_METHODS.SYNC_STATUS).toBe('SYNC_STATUS');
    });

    it('should have exactly 3 methods', () => {
      expect(Object.keys(BLE_METHODS).length).toBe(3);
    });

    it('should have unique method names', () => {
      const methods = Object.values(BLE_METHODS);
      const uniqueMethods = new Set(methods);
      expect(uniqueMethods.size).toBe(methods.length);
    });
  });

  describe('PROTOCOL_VERSION', () => {
    it('should be a positive integer', () => {
      expect(typeof PROTOCOL_VERSION).toBe('number');
      expect(PROTOCOL_VERSION).toBeGreaterThan(0);
      expect(Number.isInteger(PROTOCOL_VERSION)).toBe(true);
    });
  });

  describe('REQUEST_TIMEOUT', () => {
    it('should be a positive number in milliseconds', () => {
      expect(typeof REQUEST_TIMEOUT).toBe('number');
      expect(REQUEST_TIMEOUT).toBeGreaterThan(0);
    });

    it('should be reasonable timeout value (1-10 seconds)', () => {
      expect(REQUEST_TIMEOUT).toBeGreaterThanOrEqual(1000);
      expect(REQUEST_TIMEOUT).toBeLessThanOrEqual(10000);
    });
  });

  describe('RETRY_CONFIG', () => {
    it('should have maxAttempts property', () => {
      expect(RETRY_CONFIG).toHaveProperty('maxAttempts');
      expect(RETRY_CONFIG.maxAttempts).toBeGreaterThan(0);
    });

    it('should have initialDelayMs property', () => {
      expect(RETRY_CONFIG).toHaveProperty('initialDelayMs');
      expect(RETRY_CONFIG.initialDelayMs).toBeGreaterThan(0);
    });

    it('should have backoffMultiplier property', () => {
      expect(RETRY_CONFIG).toHaveProperty('backoffMultiplier');
      expect(RETRY_CONFIG.backoffMultiplier).toBeGreaterThan(1);
    });

    it('should have reasonable retry configuration', () => {
      expect(RETRY_CONFIG.maxAttempts).toBeLessThanOrEqual(10);
      expect(RETRY_CONFIG.initialDelayMs).toBeLessThanOrEqual(5000);
      expect(RETRY_CONFIG.backoffMultiplier).toBeLessThanOrEqual(10);
    });
  });
});
