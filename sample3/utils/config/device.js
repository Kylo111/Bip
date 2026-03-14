import { getDeviceInfo as getZosDeviceInfo } from "@zos/device";
import { px } from "@zos/utils";

// Get device dimensions at runtime
const deviceInfo = getZosDeviceInfo();
export const DEVICE_WIDTH = deviceInfo.width;
export const DEVICE_HEIGHT = deviceInfo.height;

/**
 * Wrapper for getDeviceInfo to provide consistent device dimension access
 * @returns {Object} Device dimensions {width, height}
 */
export function getDeviceInfo() {
  return {
    width: DEVICE_WIDTH,
    height: DEVICE_HEIGHT,
  };
}

/**
 * Get full device width for responsive layouts
 * @returns {number} Device width in pixels
 */
export function fullWidth() {
  return DEVICE_WIDTH;
}

/**
 * Scale a design constant using px() function
 * Ensures proper scaling across different ZeppOS devices
 * @param {number} value - Design constant value (based on 390px baseline)
 * @returns {number} Scaled value for current device
 */
export function scaled(value) {
  return px(value);
}
