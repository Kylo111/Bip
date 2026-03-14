import { MessageComposer } from '../message-composer';
import fc from 'fast-check';

describe('MessageComposer', () => {
  let composer;

  beforeEach(() => {
    composer = new MessageComposer();
  });

  describe('composeMessage', () => {
    it('should compose message with both prefix and text', () => {
      const prefix = 'You are a helpful assistant';
      const message = 'Hello, how are you?';
      const result = composer.composeMessage(prefix, message);
      expect(result).toBe('You are a helpful assistant\n\nHello, how are you?');
    });

    it('should return only message when prefix is empty', () => {
      const prefix = '';
      const message = 'Hello, how are you?';
      const result = composer.composeMessage(prefix, message);
      expect(result).toBe('Hello, how are you?');
    });

    it('should return only prefix when message is empty', () => {
      const prefix = 'You are a helpful assistant';
      const message = '';
      const result = composer.composeMessage(prefix, message);
      expect(result).toBe('You are a helpful assistant');
    });

    it('should return empty string when both prefix and message are empty', () => {
      const result = composer.composeMessage('', '');
      expect(result).toBe('');
    });

    it('should handle null prefix', () => {
      const message = 'Hello, how are you?';
      const result = composer.composeMessage(null, message);
      expect(result).toBe('Hello, how are you?');
    });

    it('should handle null message', () => {
      const prefix = 'You are a helpful assistant';
      const result = composer.composeMessage(prefix, null);
      expect(result).toBe('You are a helpful assistant');
    });

    it('should handle undefined prefix', () => {
      const message = 'Hello, how are you?';
      const result = composer.composeMessage(undefined, message);
      expect(result).toBe('Hello, how are you?');
    });

    it('should handle undefined message', () => {
      const prefix = 'You are a helpful assistant';
      const result = composer.composeMessage(prefix, undefined);
      expect(result).toBe('You are a helpful assistant');
    });

    it('should trim whitespace from prefix', () => {
      const prefix = '  You are a helpful assistant  ';
      const message = 'Hello';
      const result = composer.composeMessage(prefix, message);
      expect(result).toBe('You are a helpful assistant\n\nHello');
    });

    it('should handle whitespace-only prefix as empty', () => {
      const prefix = '   ';
      const message = 'Hello';
      const result = composer.composeMessage(prefix, message);
      expect(result).toBe('Hello');
    });

    it('should handle whitespace-only message as empty', () => {
      const prefix = 'You are helpful';
      const message = '   ';
      const result = composer.composeMessage(prefix, message);
      expect(result).toBe('You are helpful');
    });

    it('should handle multiline prefix', () => {
      const prefix = 'Line 1\nLine 2';
      const message = 'Message';
      const result = composer.composeMessage(prefix, message);
      expect(result).toBe('Line 1\nLine 2\n\nMessage');
    });

    it('should handle multiline message', () => {
      const prefix = 'Prefix';
      const message = 'Line 1\nLine 2';
      const result = composer.composeMessage(prefix, message);
      expect(result).toBe('Prefix\n\nLine 1\nLine 2');
    });
  });

  describe('formatPayload', () => {
    it('should create payload with message', () => {
      const message = 'Test message';
      const payload = composer.formatPayload(message);
      expect(payload.message).toBe('Test message');
    });

    it('should include timestamp', () => {
      const message = 'Test message';
      const beforeTime = Date.now();
      const payload = composer.formatPayload(message);
      const afterTime = Date.now();
      expect(payload.timestamp).toBeGreaterThanOrEqual(beforeTime);
      expect(payload.timestamp).toBeLessThanOrEqual(afterTime);
    });

    it('should include deviceId', () => {
      const payload = composer.formatPayload('Test');
      expect(payload.deviceId).toBe('watch-device');
    });

    it('should set hasPrefix to false', () => {
      const payload = composer.formatPayload('Test');
      expect(payload.hasPrefix).toBe(false);
    });

    it('should set prefixId to null', () => {
      const payload = composer.formatPayload('Test');
      expect(payload.prefixId).toBeNull();
    });

    it('should handle empty message', () => {
      const payload = composer.formatPayload('');
      expect(payload.message).toBe('');
      expect(payload.timestamp).toBeDefined();
      expect(payload.deviceId).toBe('watch-device');
    });

    it('should handle multiline message', () => {
      const message = 'Line 1\n\nLine 2';
      const payload = composer.formatPayload(message);
      expect(payload.message).toBe('Line 1\n\nLine 2');
    });

    it('should have all required fields', () => {
      const payload = composer.formatPayload('Test');
      expect(payload).toHaveProperty('message');
      expect(payload).toHaveProperty('timestamp');
      expect(payload).toHaveProperty('deviceId');
      expect(payload).toHaveProperty('hasPrefix');
      expect(payload).toHaveProperty('prefixId');
    });
  });

  describe('Property-Based Tests', () => {
    // Feature: system-prompts-prefixes, Property 8: Message composition with prefix
    it('Property 8: Message composition with prefix', () => {
      fc.assert(
        fc.property(
          fc.string(),
          fc.string(),
          (prefix, message) => {
            const composed = composer.composeMessage(prefix, message);
            const trimmedPrefix = (prefix || '').trim();
            const trimmedMessage = (message || '').trim();

            if (!trimmedPrefix && !trimmedMessage) {
              expect(composed).toBe('');
            } else if (!trimmedMessage) {
              expect(composed).toBe(trimmedPrefix);
            } else if (!trimmedPrefix) {
              expect(composed).toBe(trimmedMessage);
            } else {
              expect(composed).toBe(`${trimmedPrefix}\n\n${trimmedMessage}`);
            }
          }
        ),
        { numRuns: 100 }
      );
    });

    // Feature: system-prompts-prefixes, Property 12: Payload structure consistency
    it('Property 12: Payload structure consistency', () => {
      fc.assert(
        fc.property(
          fc.string(),
          (message) => {
            const payload = composer.formatPayload(message);
            expect(payload.message).toBe(message);
            expect(payload).toHaveProperty('timestamp');
            expect(payload).toHaveProperty('deviceId');
            expect(payload).toHaveProperty('hasPrefix');
            expect(payload).toHaveProperty('prefixId');
          }
        ),
        { numRuns: 100 }
      );
    });
  });
});
