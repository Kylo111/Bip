import { log as Logger } from "@zos/utils";
import { vibrate } from "@zos/interaction";

const logger = Logger.getLogger("long_press_detector");

/**
 * LongPressDetector - Detects and differentiates between short press and long press gestures
 * 
 * Validates: Requirements 1.1, 1.2, 1.3, 1.4
 * Properties: 1, 2, 3
 */
export class LongPressDetector {
  /**
   * @param {Object} button - The button widget to monitor
   * @param {Function} shortPressCallback - Called when button is released before threshold
   * @param {Function} longPressCallback - Called when button is held >= threshold
   * @param {number} threshold - Press duration threshold in milliseconds (default 500ms)
   */
  constructor(button, shortPressCallback, longPressCallback, threshold = 500) {
    this.button = button;
    this.shortPressCallback = shortPressCallback;
    this.longPressCallback = longPressCallback;
    this.threshold = threshold;
    
    this.pressStartTime = null;
    this.pressTimer = null;
    this.hapticTriggered = false;
    this.longPressTriggered = false;
    
    logger.log(`LongPressDetector initialized with threshold: ${threshold}ms`);
  }

  /**
   * Start press detection - call this on button press down
   */
  startPress() {
    logger.log("Press started");
    
    // Reset state
    this.pressStartTime = Date.now();
    this.hapticTriggered = false;
    this.longPressTriggered = false;
    
    // Set up timer to trigger haptic feedback and long press callback at threshold
    this.pressTimer = setTimeout(() => {
      const pressDuration = Date.now() - this.pressStartTime;
      logger.log(`Threshold reached at ${pressDuration}ms`);
      
      // Trigger haptic feedback
      this.hapticTriggered = true;
      try {
        vibrate({ duration: 50 });
        logger.log("Haptic feedback triggered");
      } catch (e) {
        logger.log("Haptic feedback not available:", e);
      }
      
      // Mark that long press has been triggered
      this.longPressTriggered = true;
    }, this.threshold);
  }

  /**
   * End press detection - call this on button press up/release
   */
  endPress() {
    // Ignore if not currently pressing
    if (this.pressStartTime === null) {
      return;
    }
    
    const pressDuration = Date.now() - this.pressStartTime;
    logger.log(`Press ended after ${pressDuration}ms`);
    
    // Cancel the timer if still pending
    if (this.pressTimer !== null) {
      clearTimeout(this.pressTimer);
      this.pressTimer = null;
    }
    
    // Determine which callback to trigger
    if (this.longPressTriggered) {
      // Long press threshold was reached
      logger.log("Long press detected");
      if (this.longPressCallback) {
        this.longPressCallback();
      }
    } else if (pressDuration < this.threshold) {
      // Short press - released before threshold
      logger.log("Short press detected");
      if (this.shortPressCallback) {
        this.shortPressCallback();
      }
    }
    
    // Reset state
    this.pressStartTime = null;
  }

  /**
   * Cancel press detection - call this if gesture is interrupted
   */
  cancel() {
    logger.log("Press cancelled");
    
    // Cancel the timer
    if (this.pressTimer !== null) {
      clearTimeout(this.pressTimer);
      this.pressTimer = null;
    }
    
    // Reset state
    this.pressStartTime = null;
    this.hapticTriggered = false;
    this.longPressTriggered = false;
  }

  /**
   * Get current press duration in milliseconds
   * Returns null if not currently pressing
   */
  getCurrentPressDuration() {
    if (this.pressStartTime === null) {
      return null;
    }
    return Date.now() - this.pressStartTime;
  }

  /**
   * Check if long press has been triggered
   */
  isLongPressTriggered() {
    return this.longPressTriggered;
  }

  /**
   * Check if haptic feedback has been triggered
   */
  isHapticTriggered() {
    return this.hapticTriggered;
  }
}
