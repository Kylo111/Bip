import { LocalStorage } from '@zos/storage';

/**
 * PrefixStorageManager handles local storage of synced prefix configurations
 * on the device using the LocalStorage API from @zos/storage.
 * 
 * Storage Format:
 * {
 *   prefixes: [
 *     {
 *       id: "uuid",
 *       title: "string",
 *       color: "hex_color",
 *       prompt: "string"
 *     }
 *   ],
 *   lastSync: "timestamp"
 * }
 */
export class PrefixStorageManager {
  constructor() {
    this.storage = new LocalStorage();
    this.storageKey = 'prefix_config';
  }

  /**
   * Save prefixes to local storage
   * @param {Array} prefixes - Array of prefix configuration objects
   * @returns {boolean} - True if save was successful
   */
  savePrefixes(prefixes) {
    try {
      const data = {
        prefixes: prefixes || [],
        lastSync: Date.now()
      };
      const jsonString = JSON.stringify(data);
      this.storage.setItem(this.storageKey, jsonString);
      return true;
    } catch (error) {
      console.error('Failed to save prefixes:', error);
      return false;
    }
  }

  /**
   * Load prefixes from local storage
   * @returns {Array} - Array of prefix configuration objects, or empty array if none exist
   */
  loadPrefixes() {
    try {
      const jsonString = this.storage.getItem(this.storageKey);
      if (!jsonString) {
        return [];
      }
      const data = JSON.parse(jsonString);
      return data.prefixes || [];
    } catch (error) {
      console.error('Failed to load prefixes:', error);
      return [];
    }
  }

  /**
   * Clear all prefixes from local storage
   * @returns {boolean} - True if clear was successful
   */
  clearPrefixes() {
    try {
      this.storage.removeItem(this.storageKey);
      return true;
    } catch (error) {
      console.error('Failed to clear prefixes:', error);
      return false;
    }
  }
}
