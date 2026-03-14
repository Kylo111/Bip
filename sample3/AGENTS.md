# AGENTS.md - Watch Wake Project

This file provides guidelines for agentic coding agents working in this repository.

## 1. Project Overview

This is a Zepp OS watch application (v4.0 API) with an Android companion server. The watch app sends voice messages to the phone via BLE, with support for system prompt prefixes.

### Key Components
- **Watch App** (`page/`, `app.js`, `app-side/`, `app-service/`): Zepp OS v4.0 UI and BLE communication
- **Android Server** (`android-server/`): Kotlin Room database for message persistence
- **Tests** (`utils/__tests__/`): Jest with ESM and property-based testing

---

## 2. Build, Test, and Lint Commands

### Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run a single test file
npm test -- utils/__tests__/message-composer.test.js

# Run a single test (by name)
npm test -- --testNamePattern="should compose message"
```

### Build Commands

```bash
# Zepp OS (run from watch app directory, e.g., bg-test/)
zeus build
zeus preview
```

### Android Commands

```bash
# From android-server/ directory
./gradlew build
./gradlew assembleDebug
```

---

## 3. Code Style Guidelines

### General Principles
- Use ES modules (`import`/`export`) - project uses `"type": "module"` in package.json
- Use JSDoc comments for public APIs (see `utils/message-composer.js` as reference)
- Wrap operations in try/catch for graceful error handling
- Use meaningful variable names in English

### Naming Conventions

| Element | Convention | Example |
|---------|------------|---------|
| Classes | PascalCase | `MessageComposer`, `PrefixStorageManager` |
| Functions | camelCase | `composeMessage()`, `savePrefixes()` |
| Constants | UPPER_SNAKE_CASE | `BLE_METHODS`, `REQUEST_TIMEOUT` |
| File names | kebab-case | `message-composer.js`, `long-press-detector.js` |
| Widget IDs | UPPER_SNAKE_CASE | `START_VOICE_BUTTON`, `TEXT_DISPLAY` |

### Imports

```javascript
// Zepp OS modules (use @zos/ or @zeppos/ prefix)
import { BaseApp } from "@zeppos/zml/base-app";
import * as hmUI from "@zos/ui";
import { log as Logger } from "@zos/utils";
import { LocalStorage } from "@zos/storage";

// Internal modules (relative paths)
import { LongPressDetector } from "../utils/long-press-detector";
import { BLE_METHODS, REQUEST_TIMEOUT } from "../utils/config/ble-protocol";

// Mocked modules (for testing)
import { MessageComposer } from '../message-composer';
```

### Formatting

- Use 2 spaces for indentation
- Maximum line length: ~100 characters (use discretion)
- Use template literals for string interpolation
- Prefer early returns to reduce nesting

```javascript
// Good
composeMessage(prefix, messageText) {
  const trimmedPrefix = (prefix || '').trim();
  const trimmedMessage = (messageText || '').trim();

  if (!trimmedPrefix && !trimmedMessage) {
    return '';
  }
  if (!trimmedMessage) {
    return trimmedPrefix;
  }
  if (!trimmedPrefix) {
    return trimmedMessage;
  }
  return `${trimmedPrefix}\n\n${trimmedMessage}`;
}
```

### Types

- Use JSDoc for type documentation (no TypeScript in this project)
- Handle null/undefined explicitly with fallback operators (`||`, `??`, `?.`)

```javascript
/**
 * @param {string} prefix - The system prompt prefix (can be empty)
 * @param {string} messageText - The user's message text (can be empty)
 * @returns {string} Formatted message with prefix prepended
 */
```

### Error Handling

- Always wrap async operations and storage calls in try/catch
- Log errors with appropriate severity (logger.error vs logger.log)
- Return sensible defaults or boolean success indicators

```javascript
try {
  const savedState = localStorage.getItem(STATE_STORAGE_KEY);
  if (savedState) {
    const state = JSON.parse(savedState);
    // ...
  }
} catch (error) {
  logger.error("Failed to restore text state:", error);
  this.state.restoredFromPrefixScreen = false;
}
```

---

## 4. Testing Guidelines

### Test Structure

```javascript
import { MessageComposer } from '../message-composer';
import fc from 'fast-check';

describe('MessageComposer', () => {
  let composer;

  beforeEach(() => {
    composer = new MessageComposer();
  });

  describe('composeMessage', () => {
    it('should compose message with both prefix and text', () => {
      // Arrange
      const prefix = 'You are a helpful assistant';
      const message = 'Hello, how are you?';
      
      // Act
      const result = composer.composeMessage(prefix, message);
      
      // Assert
      expect(result).toBe('You are a helpful assistant\n\nHello, how are you?');
    });
  });
});
```

### Property-Based Testing

```javascript
describe('Property-Based Tests', () => {
  it('Property 8: Message composition with prefix', () => {
    fc.assert(
      fc.property(
        fc.string(),
        fc.string(),
        (prefix, message) => {
          const composed = composer.composeMessage(prefix, message);
          // assertions
        }
      ),
      { numRuns: 100 }
    );
  });
});
```

### Test File Locations
- Place tests in `__tests__/` directories next to source files
- Use `.test.js` or `.spec.js` suffix
- Test files: `utils/__tests__/*.test.js`

---

## 5. Existing Project Rules (from .agents/workflows/rules.md)

### Critical Rules

1. **No Auto-Testing/Auto-Building**: Never run tests or builds without explicit human authorization
2. **Single Source of Truth**: Always read `.agents/workflows/CODEBASE_MAP.md` before planning or writing code
3. **No API Hallucination**: Use Context7 MCP to retrieve Zepp OS documentation before writing API calls
4. **Session Compression**: Use the `/plan` → `/execute` → `/summarize` cycle

### Project-Specific Constraints

- **Zepp OS API**: v4.0 only (do not mix v3/v5 APIs)
- **Entry point**: `app.js` → sets alarm for `app-service/index.js`
- **BLE Protocol version**: 1 (`utils/config/ble-protocol.js`)
- **Side Service endpoint**: `http://localhost:8080/api/messages`

---

## 6. File Structure Reference

```
/home/kysio/Desktop/Bip-Telegram/sample3/
├── app.js                 # Main app entry point
├── app-side/              # Side service (BLE communication)
├── app-service/           # Alarm-triggered service
├── page/                  # UI pages
│   ├── index.js          # Main voice message page
│   ├── prefix-selection.js
│   └── clear-confirm.js
├── utils/                # Utility modules
│   ├── __tests__/       # Jest tests
│   ├── config/          # Configuration (ble-protocol.js, device.js)
│   ├── message-composer.js
│   ├── prefix-storage-manager.js
│   └── long-press-detector.js
├── __mocks__/            # Jest mocks for @zos/* modules
├── jest.config.js        # Jest configuration
└── android-server/       # Kotlin Android app
```

---

## 7. Dependencies

### Runtime
- `@zeppos/zml`: Zepp OS framework

### Dev
- `jest`: Testing framework (v29+)
- `@fast-check/jest`: Property-based testing
- `fast-check`: Property-based testing library

---

Last updated: February 2026
