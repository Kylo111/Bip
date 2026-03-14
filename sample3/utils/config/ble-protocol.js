/**
 * BLE Protocol Constants
 * Defines unified protocol for bidirectional communication between Device App and Side Service
 * Ensures consistency in method names and request/response handling
 */

/**
 * BLE method names for request routing
 * Used by both Device App and Side Service to identify request types
 */
export const BLE_METHODS = {
  // Watch requests current prefix configuration from phone
  GET_PREFIXES: 'GET_PREFIXES',
  
  // Watch sends prefixed message to phone for backend forwarding
  SEND_MESSAGE: 'SEND_MESSAGE',
  
  // Watch confirms successful sync of prefix configuration
  SYNC_STATUS: 'SYNC_STATUS',
};

/**
 * Protocol version for compatibility checking
 * Increment when making breaking changes to the protocol
 */
export const PROTOCOL_VERSION = 1;

/**
 * Request timeout in milliseconds
 * Used by Device App when waiting for Side Service responses
 */
export const REQUEST_TIMEOUT = 5000;

/**
 * Retry configuration for failed BLE operations
 */
export const RETRY_CONFIG = {
  maxAttempts: 3,
  initialDelayMs: 500,
  backoffMultiplier: 2,
};
