/**
 * SettingsStorageManager - Manages prefix configuration storage on the phone side
 * Uses settingsStorage API for persistent storage
 * NOTE: In Side Service context, use this.settings (provided by BaseSideService)
 */

const STORAGE_KEYS = {
  PREFIX_COUNT: 'prefix_count',
  PREFIX_TITLE: (index) => `prefix_${index}_title`,
  PREFIX_COLOR: (index) => `prefix_${index}_color`,
  PREFIX_PROMPT: (index) => `prefix_${index}_prompt`,
  FIRST_LAUNCH: 'first_launch',
};

export class SettingsStorageManager {
  constructor(settingsStorage) {
    // settingsStorage passed from Side Service context (this.settings)
    this.storage = settingsStorage;
  }

  /**
   * Save the number of configured prefixes
   * @param {number} count - Number of prefixes (0-20)
   */
  savePrefixCount(count) {
    const clampedCount = Math.max(0, Math.min(20, count));
    this.storage.setItem(STORAGE_KEYS.PREFIX_COUNT, clampedCount.toString());
  }

  /**
   * Get the number of configured prefixes
   * @returns {number} - Number of prefixes
   */
  getPrefixCount() {
    const count = this.storage.getItem(STORAGE_KEYS.PREFIX_COUNT);
    return count ? parseInt(count, 10) : 0;
  }

  /**
   * Save a prefix configuration
   * @param {number} index - Prefix index (0-19)
   * @param {Object} data - Prefix data { title, color, prompt }
   */
  savePrefix(index, data) {
    if (index < 0 || index >= 20) {
      throw new Error('Prefix index out of range (0-19)');
    }

    const { title, color, prompt } = data;
    
    if (title !== undefined) {
      this.storage.setItem(STORAGE_KEYS.PREFIX_TITLE(index), title);
    }
    if (color !== undefined) {
      this.storage.setItem(STORAGE_KEYS.PREFIX_COLOR(index), color);
    }
    if (prompt !== undefined) {
      this.storage.setItem(STORAGE_KEYS.PREFIX_PROMPT(index), prompt);
    }
  }

  /**
   * Get a prefix configuration
   * @param {number} index - Prefix index (0-19)
   * @returns {Object|null} - Prefix data or null if not found
   */
  getPrefix(index) {
    if (index < 0 || index >= 20) {
      return null;
    }

    const title = this.storage.getItem(STORAGE_KEYS.PREFIX_TITLE(index));
    
    // If no title, prefix is not configured
    if (!title) {
      return null;
    }

    return {
      id: `prefix_${index}`,
      title: title,
      color: this.storage.getItem(STORAGE_KEYS.PREFIX_COLOR(index)) || '#10b981',
      prompt: this.storage.getItem(STORAGE_KEYS.PREFIX_PROMPT(index)) || '',
    };
  }

  /**
   * Get all configured prefixes
   * @returns {Array} - Array of prefix configuration objects
   */
  getAllPrefixes() {
    const count = this.getPrefixCount();
    const prefixes = [];

    for (let i = 0; i < count; i++) {
      const prefix = this.getPrefix(i);
      if (prefix) {
        prefixes.push(prefix);
      }
    }

    return prefixes;
  }

  /**
   * Clear all prefix configurations
   */
  clearAllPrefixes() {
    const count = this.getPrefixCount();

    for (let i = 0; i < count; i++) {
      this.storage.removeItem(STORAGE_KEYS.PREFIX_TITLE(i));
      this.storage.removeItem(STORAGE_KEYS.PREFIX_COLOR(i));
      this.storage.removeItem(STORAGE_KEYS.PREFIX_PROMPT(i));
    }

    this.storage.removeItem(STORAGE_KEYS.PREFIX_COUNT);
  }

  /**
   * Check if this is the first app launch
   * @returns {boolean} - True if first launch
   */
  getFirstLaunch() {
    const firstLaunch = this.storage.getItem(STORAGE_KEYS.FIRST_LAUNCH);
    // If first_launch is not set, assume it's the first launch
    return firstLaunch === null || firstLaunch === 'true';
  }

  /**
   * Set first launch flag
   * @param {boolean} value - True if first launch, false otherwise
   */
  setFirstLaunch(value) {
    this.storage.setItem(STORAGE_KEYS.FIRST_LAUNCH, value.toString());
  }
}

export default SettingsStorageManager;
