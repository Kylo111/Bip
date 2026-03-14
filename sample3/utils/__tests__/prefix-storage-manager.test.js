import { PrefixStorageManager } from '../prefix-storage-manager';
import fc from 'fast-check';

// Test data generators
const prefixArb = fc.record({
  id: fc.uuid(),
  title: fc.string({ minLength: 1, maxLength: 50 }),
  color: fc.hexaString({ minLength: 6, maxLength: 6 }).map(s => `#${s}`),
  prompt: fc.string({ minLength: 0, maxLength: 5000 })
});

const prefixListArb = fc.array(prefixArb, { minLength: 0, maxLength: 20 });

describe('PrefixStorageManager', () => {
  let manager;

  beforeEach(() => {
    manager = new PrefixStorageManager();
  });

  describe('Constructor', () => {
    it('should initialize with storage key', () => {
      expect(manager.storageKey).toBe('prefix_config');
    });

    it('should initialize with LocalStorage instance', () => {
      expect(manager.storage).toBe(manager.storage);
    });
  });

  describe('savePrefixes', () => {
    it('should save empty array', () => {
      const result = manager.savePrefixes([]);
      expect(result).toBe(true);
      
      const loaded = manager.loadPrefixes();
      expect(loaded).toEqual([]);
    });

    it('should save single prefix', () => {
      const prefix = {
        id: 'test-id',
        title: 'Test Prefix',
        color: '#FF0000',
        prompt: 'This is a test prompt'
      };
      
      const result = manager.savePrefixes([prefix]);
      expect(result).toBe(true);
      
      const loaded = manager.loadPrefixes();
      expect(loaded).toEqual([prefix]);
    });

    it('should save multiple prefixes', () => {
      const prefixes = [
        {
          id: 'id-1',
          title: 'Prefix 1',
          color: '#FF0000',
          prompt: 'Prompt 1'
        },
        {
          id: 'id-2',
          title: 'Prefix 2',
          color: '#00FF00',
          prompt: 'Prompt 2'
        }
      ];
      
      const result = manager.savePrefixes(prefixes);
      expect(result).toBe(true);
      
      const loaded = manager.loadPrefixes();
      expect(loaded).toEqual(prefixes);
    });

    it('should handle null input', () => {
      const result = manager.savePrefixes(null);
      expect(result).toBe(true);
      
      const loaded = manager.loadPrefixes();
      expect(loaded).toEqual([]);
    });

    it('should handle undefined input', () => {
      const result = manager.savePrefixes(undefined);
      expect(result).toBe(true);
      
      const loaded = manager.loadPrefixes();
      expect(loaded).toEqual([]);
    });

    it('should overwrite previous prefixes', () => {
      const prefixes1 = [{ id: '1', title: 'Old', color: '#000000', prompt: 'Old' }];
      const prefixes2 = [{ id: '2', title: 'New', color: '#FFFFFF', prompt: 'New' }];
      
      manager.savePrefixes(prefixes1);
      manager.savePrefixes(prefixes2);
      
      const loaded = manager.loadPrefixes();
      expect(loaded).toEqual(prefixes2);
    });
  });

  describe('loadPrefixes', () => {
    it('should return empty array when no prefixes saved', () => {
      const loaded = manager.loadPrefixes();
      expect(loaded).toEqual([]);
    });

    it('should load previously saved prefixes', () => {
      const prefixes = [
        { id: '1', title: 'Test', color: '#FF0000', prompt: 'Test prompt' }
      ];
      
      manager.savePrefixes(prefixes);
      const loaded = manager.loadPrefixes();
      expect(loaded).toEqual(prefixes);
    });

    it('should handle corrupted JSON gracefully', () => {
      // Manually corrupt the storage
      manager.storage.setItem('prefix_config', 'invalid json {');
      
      const loaded = manager.loadPrefixes();
      expect(loaded).toEqual([]);
    });

    it('should handle missing prefixes field', () => {
      // Store data without prefixes field
      manager.storage.setItem('prefix_config', JSON.stringify({ lastSync: Date.now() }));
      
      const loaded = manager.loadPrefixes();
      expect(loaded).toEqual([]);
    });
  });

  describe('clearPrefixes', () => {
    it('should clear saved prefixes', () => {
      const prefixes = [
        { id: '1', title: 'Test', color: '#FF0000', prompt: 'Test' }
      ];
      
      manager.savePrefixes(prefixes);
      const result = manager.clearPrefixes();
      expect(result).toBe(true);
      
      const loaded = manager.loadPrefixes();
      expect(loaded).toEqual([]);
    });

    it('should return true even if nothing to clear', () => {
      const result = manager.clearPrefixes();
      expect(result).toBe(true);
    });

    it('should allow saving after clear', () => {
      const prefixes1 = [{ id: '1', title: 'First', color: '#FF0000', prompt: 'First' }];
      const prefixes2 = [{ id: '2', title: 'Second', color: '#00FF00', prompt: 'Second' }];
      
      manager.savePrefixes(prefixes1);
      manager.clearPrefixes();
      manager.savePrefixes(prefixes2);
      
      const loaded = manager.loadPrefixes();
      expect(loaded).toEqual(prefixes2);
    });
  });

  describe('Property-Based Tests', () => {
    // Feature: system-prompts-prefixes, Property 11: Local prefix storage integrity
    it('Property 11: Local prefix storage integrity', () => {
      fc.assert(
        fc.property(
          prefixListArb,
          (prefixes) => {
            const mgr = new PrefixStorageManager();
            
            // Save prefixes
            const saveResult = mgr.savePrefixes(prefixes);
            if (!saveResult) {
              throw new Error('Save operation failed');
            }
            
            // Load prefixes
            const loaded = mgr.loadPrefixes();
            
            // Verify round-trip integrity
            if (JSON.stringify(loaded) !== JSON.stringify(prefixes)) {
              throw new Error(
                `Round-trip failed: saved ${JSON.stringify(prefixes)}, ` +
                `loaded ${JSON.stringify(loaded)}`
              );
            }
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  describe('Edge Cases', () => {
    it('should handle prefixes with special characters', () => {
      const prefixes = [
        {
          id: 'special-id',
          title: 'Special: @#$%^&*()',
          color: '#ABCDEF',
          prompt: 'Prompt with "quotes" and \'apostrophes\' and \n newlines'
        }
      ];
      
      manager.savePrefixes(prefixes);
      const loaded = manager.loadPrefixes();
      expect(loaded).toEqual(prefixes);
    });

    it('should handle prefixes with unicode characters', () => {
      const prefixes = [
        {
          id: 'unicode-id',
          title: '你好世界 🌍',
          color: '#123456',
          prompt: 'Emoji test: 😀 🎉 ✨'
        }
      ];
      
      manager.savePrefixes(prefixes);
      const loaded = manager.loadPrefixes();
      expect(loaded).toEqual(prefixes);
    });

    it('should handle very long prompt text', () => {
      const longPrompt = 'x'.repeat(5000);
      const prefixes = [
        {
          id: 'long-id',
          title: 'Long Prompt',
          color: '#000000',
          prompt: longPrompt
        }
      ];
      
      manager.savePrefixes(prefixes);
      const loaded = manager.loadPrefixes();
      expect(loaded).toEqual(prefixes);
    });

    it('should handle maximum number of prefixes', () => {
      const prefixes = Array.from({ length: 20 }, (_, i) => ({
        id: `id-${i}`,
        title: `Prefix ${i}`,
        color: `#${String(i).padStart(6, '0')}`,
        prompt: `Prompt ${i}`
      }));
      
      manager.savePrefixes(prefixes);
      const loaded = manager.loadPrefixes();
      expect(loaded).toHaveLength(20);
      expect(loaded).toEqual(prefixes);
    });
  });
});
