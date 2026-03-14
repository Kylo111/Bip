/**
 * Test Data Generators for Property-Based Testing
 * Uses fast-check library to generate valid test data
 */

import fc from 'fast-check';

/**
 * Generate a valid hex color code
 * @returns {Arbitrary<string>} Hex color string (#RRGGBB)
 */
export function colorArb() {
  return fc
    .hexaString({ minLength: 6, maxLength: 6 })
    .map(s => `#${s}`);
}

/**
 * Generate a valid prefix title (1-50 characters)
 * @returns {Arbitrary<string>} Prefix title string
 */
export function prefixTitleArb() {
  return fc.string({
    minLength: 1,
    maxLength: 50,
    unit16CodeUnits: true,
  });
}

/**
 * Generate a valid system prompt (0-5000 characters)
 * @returns {Arbitrary<string>} System prompt text
 */
export function prefixPromptArb() {
  return fc.string({
    minLength: 0,
    maxLength: 5000,
    unit16CodeUnits: true,
  });
}

/**
 * Generate a valid prefix configuration object
 * @returns {Arbitrary<Object>} Prefix configuration with id, title, color, prompt
 */
export function prefixConfigArb() {
  return fc.record({
    id: fc.uuid(),
    title: prefixTitleArb(),
    color: colorArb(),
    prompt: prefixPromptArb(),
    createdAt: fc.integer({ min: 0, max: Date.now() }),
    updatedAt: fc.integer({ min: 0, max: Date.now() }),
  });
}

/**
 * Generate an array of prefix configurations (0-20 prefixes)
 * @returns {Arbitrary<Array>} Array of prefix configurations
 */
export function prefixListArb() {
  return fc.array(prefixConfigArb(), {
    minLength: 0,
    maxLength: 20,
  });
}

/**
 * Generate a button press duration in milliseconds
 * @returns {Arbitrary<number>} Press duration (0-2000ms)
 */
export function pressDurationArb() {
  return fc.float({
    min: 0,
    max: 2000,
  });
}

/**
 * Generate a valid prefix count (0-20)
 * @returns {Arbitrary<number>} Prefix count
 */
export function prefixCountArb() {
  return fc.integer({
    min: 0,
    max: 20,
  });
}

/**
 * Generate message text (0-10000 characters)
 * @returns {Arbitrary<string>} Message text
 */
export function messageTextArb() {
  return fc.string({
    minLength: 0,
    maxLength: 10000,
    unit16CodeUnits: true,
  });
}
