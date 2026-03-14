/**
 * MessageComposer - Handles composition of messages with prefixes
 * 
 * Combines a system prompt prefix with user message text and formats
 * the result into a payload structure for transmission.
 */

export class MessageComposer {
  /**
   * Compose a message by prepending a prefix to message text
   * 
   * @param {string} prefix - The system prompt prefix (can be empty)
   * @param {string} messageText - The user's message text (can be empty)
   * @returns {string} Formatted message with prefix prepended
   * 
   * Format: "{prefix}\n\n{messageText}"
   * - If prefix is empty, returns messageText only
   * - If messageText is empty, returns prefix only
   * - Trims whitespace appropriately
   */
  composeMessage(prefix, messageText) {
    const trimmedPrefix = (prefix || '').trim();
    const trimmedMessage = (messageText || '').trim();

    // Both empty
    if (!trimmedPrefix && !trimmedMessage) {
      return '';
    }

    // Only prefix
    if (!trimmedMessage) {
      return trimmedPrefix;
    }

    // Only message
    if (!trimmedPrefix) {
      return trimmedMessage;
    }

    // Both present - combine with double newline separator
    return `${trimmedPrefix}\n\n${trimmedMessage}`;
  }

  /**
   * Format a composed message into a payload object for transmission
   * 
   * @param {string} composedMessage - The complete message (prefix + text)
   * @returns {object} Payload object with message and metadata
   * 
   * Returns:
   * {
   *   message: string,      // The complete composed message
   *   timestamp: number,    // Unix timestamp in milliseconds
   *   deviceId: string,     // Device identifier (placeholder)
   *   hasPrefix: boolean,   // Whether a prefix was applied
   *   prefixId: string|null // ID of applied prefix (null if none)
   * }
   */
  formatPayload(composedMessage) {
    return {
      message: composedMessage,
      timestamp: Date.now(),
      deviceId: 'watch-device',
      hasPrefix: false,
      prefixId: null
    };
  }
}
