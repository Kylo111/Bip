import { getDeviceInfo as getZosDeviceInfo } from "@zos/device";
import { px } from "@zos/utils";

/**
 * Get device dimensions at runtime
 * Returns the actual device width and height without any scaling
 * @returns {Object} Device dimensions {width, height}
 */
export function getDeviceDimensions() {
  const deviceInfo = getZosDeviceInfo();
  return {
    width: deviceInfo.width,
    height: deviceInfo.height,
  };
}

/**
 * Get full device width for responsive layouts
 * Used for buttons and containers that should span the entire screen width
 * @returns {number} Device width in pixels (runtime value, no px() scaling)
 */
export function fullWidth() {
  const { width } = getDeviceDimensions();
  return width;
}

/**
 * Scale a design constant using px() function
 * Ensures proper scaling across different ZeppOS devices
 * All design constants (margins, heights, positions, font sizes) must use this function
 * @param {number} value - Design constant value (based on 390px baseline from app.json designWidth)
 * @returns {number} Scaled value for current device
 */
export function scaled(value) {
  return px(value);
}
