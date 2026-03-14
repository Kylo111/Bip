import { SettingsStorageManager } from '../../app-side/settings-storage-manager';

// Mock settingsStorage
global.settingsStorage = {
  data: new Map(),
  setItem(key, value) {
    this.data.set(key, value);
  },
  getItem(key) {
    return this.data.get(key) || null;
  },
  removeItem(key) {
    this.data.delete(key);
  },
  clear() {
    this.data.clear();
  }
};

describe('SettingsStorageManager', () => {
  let manager;

  beforeEach(() => {
    global.settingsStorage.clear();
    manager = new SettingsStorageManager();
  });

  describe('Prefix Count', () => {
    it('should save and get prefix count', () => {
      manager.savePrefixCount(5);
      expect(manager.getPrefixCount()).toBe(5);
    });

    it('should clamp count to 0-20 range', () => {
      manager.savePrefixCount(25);
      expect(manager.getPrefixCount()).toBe(20);

      manager.savePrefixCount(-5);
      expect(manager.getPrefixCount()).toBe(0);
    });

    it('should return 0 for uninitialized count', () => {
      expect(manager.getPrefixCount()).toBe(0);
    });
  });

  describe('Single Prefix', () => {
    it('should save and get a prefix', () => {
      const prefix = {
        title: 'Test Prefix',
        color: '#ff0000',
        prompt: 'Test prompt text'
      };

      manager.savePrefix(0, prefix);
      const retrieved = manager.getPrefix(0);

      expect(retrieved).toMatchObject({
        id: 'prefix_0',
        title: 'Test Prefix',
        color: '#ff0000',
        prompt: 'Test prompt text'
      });
    });

    it('should return null for non-existent prefix', () => {
      expect(manager.getPrefix(0)).toBeNull();
    });

    it('should return null for out of range index', () => {
      expect(manager.getPrefix(-1)).toBeNull();
      expect(manager.getPrefix(20)).toBeNull();
    });

    it('should throw error for out of range save', () => {
      expect(() => manager.savePrefix(-1, { title: 'Test' })).toThrow();
      expect(() => manager.savePrefix(20, { title: 'Test' })).toThrow();
    });

    it('should update existing prefix partially', () => {
      manager.savePrefix(0, { title: 'Original', color: '#000000', prompt: 'Original prompt' });
      manager.savePrefix(0, { title: 'Updated' });

      const retrieved = manager.getPrefix(0);
      expect(retrieved.title).toBe('Updated');
      expect(retrieved.color).toBe('#000000');
      expect(retrieved.prompt).toBe('Original prompt');
    });
  });

  describe('All Prefixes', () => {
    it('should get all configured prefixes', () => {
      manager.savePrefixCount(3);
      manager.savePrefix(0, { title: 'First', color: '#ff0000', prompt: 'Prompt 1' });
      manager.savePrefix(1, { title: 'Second', color: '#00ff00', prompt: 'Prompt 2' });
      manager.savePrefix(2, { title: 'Third', color: '#0000ff', prompt: 'Prompt 3' });

      const all = manager.getAllPrefixes();
      expect(all).toHaveLength(3);
      expect(all[0].title).toBe('First');
      expect(all[1].title).toBe('Second');
      expect(all[2].title).toBe('Third');
    });

    it('should return empty array when no prefixes', () => {
      expect(manager.getAllPrefixes()).toEqual([]);
    });

    it('should clear all prefixes', () => {
      manager.savePrefixCount(2);
      manager.savePrefix(0, { title: 'First' });
      manager.savePrefix(1, { title: 'Second' });

      manager.clearAllPrefixes();

      expect(manager.getPrefixCount()).toBe(0);
      expect(manager.getAllPrefixes()).toEqual([]);
    });
  });

  describe('First Launch', () => {
    it('should return true for first launch', () => {
      expect(manager.getFirstLaunch()).toBe(true);
    });

    it('should return false after setting', () => {
      manager.setFirstLaunch(false);
      expect(manager.getFirstLaunch()).toBe(false);
    });

    it('should return true after setting to true', () => {
      manager.setFirstLaunch(false);
      manager.setFirstLaunch(true);
      expect(manager.getFirstLaunch()).toBe(true);
    });
  });

  describe('Default Values', () => {
    it('should use default color when not set', () => {
      manager.savePrefix(0, { title: 'Test' });
      const prefix = manager.getPrefix(0);
      expect(prefix.color).toBe('#10b981');
    });

    it('should use empty prompt when not set', () => {
      manager.savePrefix(0, { title: 'Test' });
      const prefix = manager.getPrefix(0);
      expect(prefix.prompt).toBe('');
    });
  });
});
