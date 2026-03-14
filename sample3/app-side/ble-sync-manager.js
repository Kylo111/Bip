/**
 * BLESyncManager - Manages BLE synchronization between phone and watch
 * Handles sending prefixes to watch and retry logic
 */

import { BLE_METHODS, RETRY_CONFIG } from '../utils/config/ble-protocol';

export class BLESyncManager {
  constructor(messaging) {
    this.messaging = messaging;
    this.pendingSyncs = new Map();
  }

  /**
   * Sync all prefixes to the watch
   * @param {Array} prefixes - Array of prefix configurations
   * @returns {Promise} - Resolves when sync is complete
   */
  async syncPrefixesToWatch(prefixes) {
    console.log(`BLESyncManager: Syncing ${prefixes.length} prefixes to watch`);

    return new Promise((resolve, reject) => {
      const payload = {
        method: BLE_METHODS.GET_PREFIXES,
        params: {
          prefixes: prefixes,
          timestamp: Date.now(),
        },
      };

      this.sendWithRetry(payload, 0, resolve, reject);
    });
  }

  /**
   * Send message with exponential backoff retry
   * @param {Object} payload - Message payload
   * @param {number} attempt - Current attempt number
   * @param {Function} resolve - Promise resolve function
   * @param {Function} reject - Promise reject function
   */
  sendWithRetry(payload, attempt, resolve, reject) {
    if (attempt >= RETRY_CONFIG.maxAttempts) {
      console.error('BLESyncManager: Max retry attempts reached');
      reject(new Error('Max retry attempts reached'));
      return;
    }

    try {
      // Send via messaging API
      this.messaging.send(payload, (error, response) => {
        if (error) {
          console.error(`BLESyncManager: Send failed (attempt ${attempt + 1}):`, error);
          
          // Calculate delay with exponential backoff
          const delay = RETRY_CONFIG.initialDelayMs * Math.pow(RETRY_CONFIG.backoffMultiplier, attempt);
          
          console.log(`BLESyncManager: Retrying in ${delay}ms...`);
          
          setTimeout(() => {
            this.sendWithRetry(payload, attempt + 1, resolve, reject);
          }, delay);
        } else {
          console.log('BLESyncManager: Sync successful');
          resolve(response);
        }
      });
    } catch (error) {
      console.error(`BLESyncManager: Send error (attempt ${attempt + 1}):`, error);
      
      // Retry on exception
      const delay = RETRY_CONFIG.initialDelayMs * Math.pow(RETRY_CONFIG.backoffMultiplier, attempt);
      
      setTimeout(() => {
        this.sendWithRetry(payload, attempt + 1, resolve, reject);
      }, delay);
    }
  }

  /**
   * Handle incoming watch request
   * @param {string} method - Request method
   * @param {Object} params - Request parameters
   * @param {Function} res - Response callback
   */
  handleWatchRequest(method, params, res) {
    console.log(`BLESyncManager: Handling request: ${method}`);

    switch (method) {
      case BLE_METHODS.GET_PREFIXES:
        // This is handled by the main side service
        // It will load prefixes from storage and return them
        res(null, { status: 'handled_by_main' });
        break;

      case BLE_METHODS.SYNC_STATUS:
        console.log('BLESyncManager: Received sync status from watch:', params);
        res(null, { status: 'ok' });
        break;

      default:
        console.warn(`BLESyncManager: Unknown method: ${method}`);
        res(new Error(`Unknown method: ${method}`), null);
    }
  }

  /**
   * Send response to watch request
   * @param {string} requestId - Request ID
   * @param {Object} data - Response data
   */
  sendResponse(requestId, data) {
    console.log(`BLESyncManager: Sending response for request ${requestId}`);
    
    const response = {
      requestId: requestId,
      ...data,
    };

    try {
      this.messaging.send(response);
    } catch (error) {
      console.error('BLESyncManager: Failed to send response:', error);
    }
  }
}

export default BLESyncManager;
