# System Prompts Prefixes - Implementation Plan

## Overview

This feature adds configurable system prompt prefixes to voice messages in the Watch Wake ZeppOS app. Users configure prefixes on their phone, which sync to the watch via BLE. On the watch, users long-press the send button to select a prefix that gets prepended to their message.

## Architecture

**Watch (Device App)**: Long-press detection → Prefix selection screen → Message composition → BLE send
**Phone (Side Service)**: Configuration UI → Settings storage → BLE sync → HTTP forwarding to backend

## Key Design Principles

### Responsive Design (CRITICAL)
- Set `designWidth: 390` in app.json (Bip 6 baseline)
- ALL design constants (margins, heights, positions, font sizes) MUST use `px()` from `@zos/utils`
- Runtime device dimensions from `getDeviceInfo()` are used directly (no px() wrapper)
- Example: `{ w: deviceWidth, h: px(80) }` for full-width button

### BLE Protocol
Define shared constants for consistency:
```javascript
const BLE_METHODS = {
  GET_PREFIXES: 'GET_PREFIXES',    // Watch pulls prefix config
  SEND_MESSAGE: 'SEND_MESSAGE',    // Watch sends prefixed message
  SYNC_STATUS: 'SYNC_STATUS'       // Watch confirms sync
};
```

### Storage Strategy
- **Watch**: `LocalStorage` from `@zos/storage` (key: `prefix_config`)
- **Phone**: `settingsStorage` API (keys: `prefix_count`, `prefix_{index}_title`, `prefix_{index}_color`, `prefix_{index}_prompt`, `first_launch`)
- Settings App UI is automatically reactive to settingsStorage changes (no manual listener needed)

### Sync Strategy
- **Pull-based**: Watch requests prefixes via `GET_PREFIXES` when opening Prefix Selection Screen
- Side Service can also push updates after configuration changes (optional enhancement)

## Data Models

### Prefix Configuration
```javascript
{
  id: string,              // UUID
  title: string,           // Display name (max 50 chars)
  color: string,           // Hex color (#RRGGBB)
  prompt: string,          // System prompt (max 5000 chars)
  createdAt: timestamp,
  updatedAt: timestamp
}
```

### Message Composition Format
```
{prefix}\n\n{messageText}
```

## Implementation Tasks

### Phase 1: Foundation & Utilities

#### Task 1: Project Configuration
- [ ] Update `app.json`: Add `designWidth: 390`
- [ ] Create BLE protocol constants module (shared between Device App and Side Service)
- [ ] Set up Jest with `@fast-check/jest` for property-based testing
- [ ] Create test data generators for prefix configurations

#### Task 2: Device App - Responsive Utilities
- [ ] Create `utils/responsive.js`:
  - `getDeviceDimensions()` - wraps `getDeviceInfo()`
  - `fullWidth()` - returns deviceWidth
  - `scaled(value)` - wraps `px(value)`
- [ ] Write property tests for layout calculations

#### Task 3: Device App - Long Press Detector
- [ ] Create `utils/long-press-detector.js`:
  ```javascript
  class LongPressDetector {
    constructor(button, shortPressCallback, longPressCallback, threshold = 500)
    startPress()  // Start timer
    endPress()    // Check duration, call appropriate callback
    cancel()      // Cancel timer
  }
  ```
- [ ] Trigger haptic feedback at 0.5s using `@zos/interaction`
- [ ] Write property tests: threshold detection, haptic timing, cancellation

#### Task 4: Device App - Prefix Storage Manager
- [ ] Create `utils/prefix-storage-manager.js`:
  ```javascript
  class PrefixStorageManager {
    savePrefixes(prefixes)   // JSON.stringify + setItem
    loadPrefixes()           // getItem + JSON.parse
    clearPrefixes()          // removeItem
  }
  ```
- [ ] Use `LocalStorage` from `@zos/storage`
- [ ] Write property test for storage round-trip
- [ ] Write unit tests for corrupted JSON handling

#### Task 5: Device App - Message Composer
- [ ] Create `utils/message-composer.js`:
  ```javascript
  class MessageComposer {
    composeMessage(prefix, messageText)  // Returns "{prefix}\n\n{messageText}"
    formatPayload(composedMessage)       // Returns payload object
  }
  ```
- [ ] Handle empty prefix and empty message cases
- [ ] Write property tests for composition format
- [ ] Write unit tests for edge cases (empty inputs, whitespace)

### Phase 2: Device App UI

#### Task 6: Prefix Selection Screen
- [ ] Create `page/prefix-selection.js` and `page/prefix-selection.layout.js`
- [ ] Extend `BasePage` from `@zeppos/zml/base-page`
- [ ] Implement `build()` method:
  - Create scrollable `VIEW_CONTAINER`
  - Load prefixes from `PrefixStorageManager` in `onInit()`
  - Render `BUTTON` widgets: `w: deviceWidth, h: px(80)`
  - Apply title text and background color from config
  - Handle empty state: display "No prefixes available"
- [ ] Implement prefix selection handler:
  - Use `MessageComposer` to prepend prefix
  - Send via BLE using `this.request()`
  - Close screen and return to main
- [ ] Implement back gesture: use `onDestroy()` + `back()` from `@zos/router`
- [ ] Write property tests for button model generation (not widget rendering)
- [ ] Write unit tests for empty list and load failure

#### Task 7: Integrate Long Press with Main Screen
- [ ] Modify `page/index.js`:
  - Import `LongPressDetector`
  - Wrap send button with detector
  - Short press: existing send behavior
  - Long press: navigate to `PrefixSelectionScreen` using `push()` from `@zos/router`
  - Pass accumulated text via route params
- [ ] Handle prefix selection result:
  - Clear accumulated text after successful send
  - Reset UI state (hide add/send buttons, show start button)
- [ ] Write integration tests for flow

### Phase 3: Side Service Storage & Sync

#### Task 8: Settings Storage Manager
- [ ] Create `app-side/settings-storage-manager.js`:
  ```javascript
  class SettingsStorageManager {
    savePrefixCount(count)
    getPrefixCount()
    savePrefix(index, data)
    getPrefix(index)
    getAllPrefixes()
    clearAllPrefixes()
    getFirstLaunch()
    setFirstLaunch(value)
  }
  ```
- [ ] Use `settingsStorage` API (setItem, getItem, removeItem)
- [ ] Write property test for persistence round-trip
- [ ] Write unit tests for zero count initialization and storage failures

#### Task 9: BLE Sync Manager
- [ ] Create `app-side/ble-sync-manager.js`:
  ```javascript
  class BLESyncManager {
    syncPrefixesToWatch()                    // Send all prefixes via messaging API
    handleWatchRequest(method, params)       // Route incoming requests
    sendResponse(requestId, data)            // Send response to watch
  }
  ```
- [ ] Use shared `BLE_METHODS` constants
- [ ] Implement retry logic with exponential backoff (3 attempts)
- [ ] Write property tests for payload structure and retry logic
- [ ] Write unit tests for timeout and retry exhaustion

### Phase 4: Side Service UI (Settings App)

#### Task 10: Settings App Entry Point
- [ ] Create `settings/index.js`:
  - Check `first_launch` flag using `SettingsStorageManager`
  - Show help screen on first launch
  - Show config screen on subsequent launches
- [ ] Write unit tests for first launch detection

#### Task 11: Help Screen
- [ ] Create help screen component:
  - Display tutorial text explaining prefix feature
  - Add "Got it" button to proceed to config screen
  - Set `first_launch` flag to false
- [ ] Add help icon to config screen that reopens help

#### Task 12: Configuration Screen
- [ ] Create main configuration screen:
  - Input field for prefix count (0-20, with validation)
  - Scrollable list of prefix buttons
  - Each button shows title or "Tap to configure" placeholder
  - Help icon in top-right corner
- [ ] Implement prefix count change handler:
  - Validate input (clamp to 0-20)
  - Dynamically add/remove buttons
  - Save to `SettingsStorageManager`
  - Trigger sync to watch
- [ ] Write property tests for count validation and clamping
- [ ] Write unit tests for invalid input handling

#### Task 13: Prefix Editor UI
- [ ] Create prefix editor modal/screen:
  - Small text input for title (max 50 chars)
  - Large textarea for prompt (max 5000 chars, supports paste)
  - Color picker with palette (8-12 colors)
  - Auto-save on blur
- [ ] Implement real-time updates:
  - Title input updates button preview immediately
  - Color selection updates button preview immediately
  - Prompt text saved to storage on blur
- [ ] Wire editor to configuration screen:
  - Open editor when prefix button clicked
  - Load existing values into editor fields
  - Save changes to `SettingsStorageManager`
  - Trigger sync to watch after save
- [ ] Write property tests for data validation and storage
- [ ] Write unit tests for character limits and paste functionality

### Phase 5: Message Forwarding & Integration

#### Task 14: Update Message Handler
- [ ] Modify `app-side/index.js`:
  - Use shared `BLE_METHODS` constants
  - Add `GET_PREFIXES` handler: Load all prefixes from `SettingsStorageManager`, return as sync packet
  - Rename existing method to `SEND_MESSAGE` for consistency
  - Update message handler to process prefixed messages
- [ ] Write property test for message forwarding integrity
- [ ] Write unit tests for request handlers and backend error handling

#### Task 15: End-to-End Synchronization
- [ ] Add sync trigger on configuration save:
  - Call `BLESyncManager.syncPrefixesToWatch()` after any config change
  - Show sync status indicator in UI
  - Handle sync failures with retry and notification
- [ ] Add manual sync button:
  - Add "Sync to Watch" button in config screen
  - Trigger full sync of all prefixes
  - Show success/failure notification
- [ ] Implement watch-side sync receiver:
  - Watch requests prefixes via `GET_PREFIXES` when opening Prefix Selection Screen
  - Handle `GET_PREFIXES` response
  - Save to `PrefixStorageManager`
  - Update UI if prefix screen is open
- [ ] Write integration tests for sync flow (data transformations only)

### Phase 6: Error Handling & Polish

#### Task 16: Error Handling
- [ ] BLE communication errors:
  - Implement 5-second timeout for watch requests
  - Display error toast on watch: "Cannot connect to phone"
  - Log all BLE errors with context
- [ ] Storage errors:
  - Wrap all storage operations in try-catch
  - Display user-friendly error notifications
  - Log errors with stack traces
  - Implement fallback to empty state on load failure
- [ ] Input validation:
  - Validate prefix count range (0-20)
  - Validate title length (max 50 chars)
  - Validate prompt length (max 5000 chars)
  - Validate color format (hex codes)
- [ ] Write unit tests for all error scenarios

#### Task 17: Final Integration
- [ ] Update `app.json`:
  - Add prefix-selection page to pages array
  - Verify all permissions are included
  - Update app version and description
- [ ] Add logging throughout:
  - Use `log` from `@zos/utils` for Device App
  - Use `console.log` for Side Service
  - Log all user actions, errors, and state transitions
- [ ] Optimize performance:
  - Minimize BLE payload size
  - Debounce real-time UI updates (title input)
  - Lazy load prefix list on screen open
  - Cache device dimensions
- [ ] Write performance tests for data operations

## Testing Strategy

### Property-Based Testing (fast-check)
- Use `@fast-check/jest` package
- Minimum 100 iterations per property test
- Tag format: `// Feature: system-prompts-prefixes, Property {N}: {description}`
- Focus on pure logic modules: MessageComposer, validation functions, retry logic, data transformations
- NOT suitable for ZeppOS UI widgets (no runtime environment in tests)
- Test the data layer (button models, layout calculations), not widget rendering

### Unit Testing (Jest)
- Focus on edge cases, error conditions, UI interactions
- Minimum 80% code coverage
- 100% coverage of error handling paths

### Test Data Generators
```javascript
const prefixConfigArb = fc.record({
  id: fc.uuid(),
  title: fc.string({ minLength: 1, maxLength: 50 }),
  color: fc.hexaString({ minLength: 6, maxLength: 6 }).map(s => `#${s}`),
  prompt: fc.string({ minLength: 0, maxLength: 5000 }),
  createdAt: fc.integer({ min: 0 }),
  updatedAt: fc.integer({ min: 0 })
});

const prefixListArb = fc.array(prefixConfigArb, { minLength: 0, maxLength: 20 });
const pressDurationArb = fc.float({ min: 0, max: 2.0 });
```

## Key Requirements Summary

1. **Long Press Detection**: 0.5s threshold, haptic feedback, cancel on release
2. **Prefix Selection Screen**: Scrollable list, full-width buttons (deviceWidth × px(80)), back gesture
3. **Message Composition**: Format `{prefix}\n\n{messageText}`, handle empty cases
4. **Configuration UI**: Prefix count input (0-20), title/prompt/color editor, help screen on first launch
5. **Storage**: LocalStorage on watch, settingsStorage on phone, auto-save
6. **Sync**: Pull-based (watch requests), retry with exponential backoff, manual sync button
7. **Error Handling**: 5s timeout, user-friendly notifications, fallback to empty state

## Common Pitfalls to Avoid

- Forgetting to wrap design constants in `px()` - breaks responsive scaling
- Testing ZeppOS widget rendering in unit tests - no runtime environment available
- Not using shared BLE_METHODS constants - causes protocol mismatches
- Forgetting to handle empty prefix/message cases - causes formatting issues
- Not implementing retry logic for BLE - causes sync failures
- Hardcoding device dimensions - breaks on other devices

## Success Criteria

- User can configure prefixes on phone with title, color, and prompt
- Prefixes sync reliably to watch via BLE
- Long press on send button opens prefix selection screen
- Selected prefix prepends to message correctly
- Message sends to backend with complete prefixed text
- All error scenarios handled gracefully with user feedback
- UI scales properly across different ZeppOS devices
