# Design Document: System Prompts Prefixes

## Overview

The System Prompts Prefixes feature extends the existing ZeppOS watch application to support configurable system prompts that can be prepended to voice messages. The design follows a client-server architecture where the phone (Side Service) acts as the configuration hub and data store, while the watch (Device App) provides the user interface for prefix selection.

The feature introduces:
- Long-press gesture detection on the watch send button
- A new prefix selection screen on the watch
- A configuration interface on the phone with persistent storage
- Bidirectional BLE communication for configuration synchronization

## Architecture

### Configuration Requirements

Before implementing, ensure `app.json` includes:
```json
{
  "runtime": {
    "apiVersion": {
      "compatible": "4.0",
      "target": "4.0",
      "minVersion": "4.0"
    }
  },
  "designWidth": 390
}
```

The `designWidth: 390` setting establishes Bip 6 (390×450) as the design baseline, enabling the `px()` function to scale all design constants proportionally on other devices.

### System Components

```mermaid
graph TB
    subgraph "Watch (Device App)"
        A[Main Screen] -->|Long Press| B[Prefix Selection Screen]
        B -->|Select Prefix| C[Message Handler]
        C -->|BLE Request| D[BLE Communication Layer]
    end
    
    subgraph "Phone (Side Service)"
        D -->|Request| E[Side Service Router]
        E -->|Config Request| F[Settings Storage]
        E -->|Send Message| G[HTTP Client]
        G -->|POST| H[Backend API]
        I[Configuration UI] -->|Save| F
        F -->|Sync| D
    end
    
    style B fill:#e1f5ff
    style I fill:#e1f5ff
```

### Communication Flow

1. **Configuration Flow**: User configures prefixes on phone → Settings Storage → BLE sync to watch
2. **Message Flow**: User selects prefix on watch → Prepend to message → BLE to Side Service → HTTP to backend

### Data Flow

```mermaid
sequenceDiagram
    participant User
    participant Watch
    participant Phone
    participant Backend
    
    User->>Phone: Configure prefixes
    Phone->>Phone: Save to settingsStorage
    Phone->>Watch: Sync via BLE
    Watch->>Watch: Store locally
    
    User->>Watch: Long press send button
    Watch->>Watch: Open prefix screen
    User->>Watch: Select prefix
    Watch->>Watch: Prepend prefix to message
    Watch->>Phone: Send via BLE
    Phone->>Backend: Forward via HTTP
```

## Components and Interfaces

### Device App Components

#### 0. Responsive Design Configuration

**Purpose**: Ensure UI scales properly across different ZeppOS devices

**Configuration**:
- Set `designWidth: 390` in app.json (Bip 6 baseline)
- Import `px` function from `@zos/utils` for scaling all design constants
- Use `getDeviceInfo()` from `@zos/device` for runtime device dimensions

**Usage Pattern**:
```javascript
import { px } from '@zos/utils';
import { getDeviceInfo } from '@zos/device';

const { width: deviceWidth, height: deviceHeight } = getDeviceInfo();

// ALL design values must use px() for proper scaling
const fullWidthButton = {
  w: deviceWidth,      // Runtime device width (no px() needed)
  h: px(80)           // Design constant (must use px())
};

// For margins, positions, font sizes - always use px()
const margin = px(16);
const fontSize = px(24);
```

**Rules**:
- `designWidth: 390` establishes Bip 6 as the design baseline
- ALL design constants (widths, heights, margins, positions, font sizes) MUST use `px()` for proper scaling
- Runtime device dimensions from `getDeviceInfo()` are used directly (no px() wrapper)
- This ensures 1:1 rendering on Bip 6 and proportional scaling on other devices

#### 1. Long Press Detector

**Purpose**: Detect and differentiate between short press (send) and long press (open prefix screen)

**Interface**:
```javascript
class LongPressDetector {
  constructor(button, shortPressCallback, longPressCallback, threshold = 500)
  startPress()
  endPress()
  cancel()
}
```

**Behavior**:
- Starts timer on button press down
- Triggers haptic feedback at 0.5s threshold
- Calls longPressCallback if held ≥ 0.5s
- Calls shortPressCallback if released < 0.5s
- Cancels timer if gesture interrupted

#### 2. Prefix Selection Screen

**Purpose**: Display available prefixes and handle user selection

**Interface**:
```javascript
class PrefixSelectionScreen extends BasePage {
  build()
  loadPrefixes()
  renderPrefixButtons(prefixes)
  handlePrefixSelection(prefix)
  handleBackGesture()
}
```

**Layout**:
- Full screen: w = deviceWidth, h = deviceHeight (from getDeviceInfo())
- Scrollable vertical list
- Each button: width = deviceWidth, height = px(80)
- Button properties: title text, background color
- Empty state message if no prefixes configured
- Use designWidth: 390 in app.json for Bip 6 baseline
- All design constants wrapped in px() for scaling

#### 3. Prefix Storage Manager

**Purpose**: Manage local storage of synced prefix configurations

**Interface**:
```javascript
class PrefixStorageManager {
  savePrefixes(prefixes)
  loadPrefixes()
  clearPrefixes()
}
```

**Implementation**:
- Uses `LocalStorage` class from `@zos/storage`
- Methods: `setItem(key, value)`, `getItem(key)`, `removeItem(key)`, `clear()`
- Storage key: `prefix_config`

**Storage Format**:
```javascript
{
  prefixes: [
    {
      id: "uuid",
      title: "string",
      color: "hex_color",
      prompt: "string"
    }
  ],
  lastSync: "timestamp"
}
```

#### 4. Message Composer

**Purpose**: Combine prefix with accumulated message text

**Interface**:
```javascript
class MessageComposer {
  composeMessage(prefix, messageText)
  formatPayload(composedMessage)
}
```

**Composition Logic**:
- Format: `{prefix}\n\n{messageText}`
- Handles empty prefix (sends message only)
- Handles empty message (sends prefix only)
- Trims whitespace appropriately

### Side Service Components

#### 1. Settings Storage Manager

**Purpose**: Persist and retrieve prefix configurations using ZeppOS settingsStorage API

**Interface**:
```javascript
class SettingsStorageManager {
  savePrefixCount(count)
  getPrefixCount()
  savePrefix(index, prefixData)
  getPrefix(index)
  getAllPrefixes()
  clearAllPrefixes()
}
```

**Implementation**:
- Uses `settingsStorage` API from ZeppOS Side Service
- Methods: `setItem(key, value)`, `getItem(key)`, `removeItem(key)`
- Note: Settings App UI is automatically reactive to settingsStorage changes (no manual listener needed in Settings App)
- Use `settingsStorage.addListener('change', callback)` only in Side Service if needed for cross-component sync

**Storage Keys**:
- `prefix_count`: Number of configured prefixes
- `prefix_{index}_title`: Button title
- `prefix_{index}_color`: Button color (hex)
- `prefix_{index}_prompt`: System prompt text
- `first_launch`: Boolean flag for help screen

#### 2. Configuration UI Manager

**Purpose**: Render and manage the phone-side configuration interface

**Interface**:
```javascript
class ConfigurationUIManager {
  renderMainScreen()
  renderHelpScreen()
  renderPrefixEditor(index)
  handlePrefixCountChange(newCount)
  handlePrefixEdit(index, field, value)
  handleColorSelection(index, color)
}
```

**UI Structure**:
- Main screen: Prefix count input + list of prefix buttons
- Help icon: Top-right corner, opens help overlay
- Prefix editor: Modal with title input, prompt textarea, color picker
- Auto-save on field blur

#### 3. BLE Sync Manager

**Purpose**: Handle bidirectional communication with watch

**Interface**:
```javascript
class BLESyncManager {
  syncPrefixesToWatch()
  handleWatchRequest(method, params)
  sendResponse(requestId, data)
}
```

**Protocol Layer**:
Define a unified protocol for BLE communication to ensure consistency between Device App and Side Service:

```javascript
// Shared protocol constants
const BLE_METHODS = {
  GET_PREFIXES: 'GET_PREFIXES',    // Watch pulls prefix config
  SEND_MESSAGE: 'SEND_MESSAGE',    // Watch sends prefixed message
  SYNC_STATUS: 'SYNC_STATUS'       // Watch confirms sync success
};
```

**Request Methods**:
- `GET_PREFIXES`: Watch requests current prefix configuration (pull-based sync)
- `SEND_MESSAGE`: Watch sends prefixed message to backend
- `SYNC_STATUS`: Watch confirms successful sync

**Sync Strategy**:
- **Pull-based**: Watch requests prefixes via `GET_PREFIXES` when opening Prefix Selection Screen
- **Push-based**: Side Service can also push updates after configuration changes (optional enhancement)
- Initial implementation uses pull-based sync for simplicity

#### 4. Backend Forwarder

**Purpose**: Forward prefixed messages to backend API (existing functionality, minimal changes)

**Interface**:
```javascript
class BackendForwarder {
  sendMessage(payload)
  handleResponse(response)
  handleError(error)
}
```

## Data Models

### Prefix Configuration

```javascript
{
  id: string,              // UUID for unique identification
  title: string,           // Display name (max 50 chars)
  color: string,           // Hex color code (#RRGGBB)
  prompt: string,          // System prompt text (max 5000 chars)
  createdAt: timestamp,    // Creation timestamp
  updatedAt: timestamp     // Last modification timestamp
}
```

### Message Payload

```javascript
{
  message: string,         // Complete message (prefix + user text)
  timestamp: number,       // Unix timestamp
  deviceId: string,        // Watch device identifier
  hasPrefix: boolean,      // Indicates if prefix was applied
  prefixId: string | null  // ID of applied prefix (null if none)
}
```

### Sync Packet

```javascript
{
  type: "SYNC_PREFIXES",
  version: number,         // Protocol version
  prefixes: Prefix[],      // Array of prefix configurations
  timestamp: number        // Sync timestamp
}
```


## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Device App Properties

**Property 1: Long press threshold detection**
*For any* button press event with duration D, the Device_App should open the Prefix_Selection_Screen if and only if D >= 0.5 seconds, otherwise it should trigger the normal send behavior
**Validates: Requirements 1.1, 1.2**

**Property 2: Haptic feedback timing**
*For any* button press event that reaches exactly 0.5 seconds duration, the Device_App should trigger haptic feedback at that moment
**Validates: Requirements 1.3**

**Property 3: Long press cancellation**
*For any* button press event that is released before 0.5 seconds, the long press timer should be cancelled and no long press callback should execute
**Validates: Requirements 1.4**

**Property 4: Prefix list rendering completeness**
*For any* set of N configured prefixes, opening the Prefix_Selection_Screen should render exactly N buttons in a vertical scrollable list
**Validates: Requirements 2.1**

**Property 5: Button layout consistency**
*For any* rendered prefix button, its width should equal deviceWidth (obtained from getDeviceInfo() at runtime)
**Validates: Requirements 2.2**

**Property 6: Button visual properties**
*For any* prefix configuration with title T and color C, the rendered button should display text T and background color C
**Validates: Requirements 2.3**

**Property 7: Back gesture navigation**
*For any* state of the Prefix_Selection_Screen, performing a back gesture should close the screen and return to the main screen
**Validates: Requirements 2.4**

**Property 8: Message composition with prefix**
*For any* prefix text P and message text M, clicking the prefix button should produce a composed message in the format "{P}\n\n{M}" with proper spacing
**Validates: Requirements 3.1, 3.2**

**Property 9: Send trigger on prefix selection**
*For any* prefix selection, the Device_App should immediately initiate a BLE send operation to the Side_Service
**Validates: Requirements 3.3**

**Property 10: UI state cleanup after send**
*For any* successful message send operation, the Device_App should close the Prefix_Selection_Screen, return to main screen, and clear the accumulated message text
**Validates: Requirements 3.4, 3.5**

**Property 11: Local prefix storage integrity**
*For any* prefix configuration data received via BLE, storing then loading that data should produce an equivalent configuration
**Validates: Requirements 8.3, 8.4**

**Property 12: Payload structure consistency**
*For any* message with prefix P and text M, the payload sent to Side_Service should contain the complete composed message "{P}\n\n{M}" in the message field
**Validates: Requirements 9.1, 9.2**

### Side Service Properties

**Property 13: Prefix count synchronization**
*For any* change to the prefix count input from N to M, the Configuration_Screen should dynamically adjust to display exactly M prefix buttons
**Validates: Requirements 5.2**

**Property 14: Configuration display completeness**
*For any* set of configured prefixes, the Configuration_Screen should display all prefixes with their current titles or default placeholders
**Validates: Requirements 5.3**

**Property 15: Editor field population**
*For any* prefix button clicked on the Configuration_Screen, the editing interface should open with all three fields (title, prompt, color) populated with that prefix's current values
**Validates: Requirements 6.1**

**Property 16: Real-time title updates**
*For any* text input T in the title field, the corresponding button's displayed title should update to T in real-time
**Validates: Requirements 6.5**

**Property 17: Prompt text storage**
*For any* text content T entered or pasted in the prompt field, the stored prefix configuration should contain exactly T
**Validates: Requirements 6.6**

**Property 18: Color application**
*For any* color C selected from the color picker, the button preview should immediately display background color C
**Validates: Requirements 6.7**

**Property 19: Configuration persistence round-trip**
*For any* set of prefix configurations, saving to Settings_Storage then loading on next launch should produce equivalent configurations with all fields (title, color, prompt) preserved
**Validates: Requirements 7.1, 7.2, 7.3**

**Property 20: BLE sync data completeness**
*For any* prefix configuration with title T, color C, and prompt P, the BLE transmission should include all three fields, and the watch should render a button matching T and C exactly
**Validates: Requirements 8.1, 8.2, 8.5**

**Property 21: Message forwarding integrity**
*For any* message payload received from the Device_App, the Side_Service should forward it to the backend with the complete message text preserved in the HTTP request body
**Validates: Requirements 9.3, 9.4**

**Property 22: Sync retry on failure**
*For any* BLE sync operation that fails, the Side_Service should attempt to retry the synchronization at least once before notifying the user
**Validates: Requirements 10.1**

### Edge Cases and Examples

The following are specific test cases that validate edge conditions and specific scenarios:

- **Empty prefix list**: When no prefixes are configured, the Prefix_Selection_Screen displays "No prefixes available" message (Requirements 2.5)
- **First launch help screen**: On first launch, Side_Service displays Help_Screen; on subsequent launches, displays Configuration_Screen directly (Requirements 4.1, 4.3, 4.4)
- **Configuration UI elements**: Configuration_Screen contains prefix count input field and help icon (Requirements 5.1, 5.4)
- **Editor UI elements**: Editing interface contains small title field, large prompt field, and color picker (Requirements 6.2, 6.3, 6.4)
- **Empty prefix handling**: Sending with an empty prefix sends only the user's message text (Requirements 10.3)
- **Storage failure handling**: When Settings_Storage operations fail, log error and notify user (Requirements 10.4)
- **Manual sync option**: Provide manual sync button to re-transmit configurations when out of sync (Requirements 10.5)
- **Load failure handling**: When Device_App cannot load configurations, display error message on Prefix_Selection_Screen (Requirements 10.2)
- **Zero prefix initialization**: When no saved configuration exists, initialize with zero configured prefixes (Requirements 7.4, 5.5)

## Error Handling

### Device App Error Scenarios

1. **BLE Communication Failure**
   - Detection: Timeout on BLE request (5 second timeout)
   - Response: Display error toast "Cannot connect to phone"
   - Recovery: Allow user to retry or cancel operation

2. **Prefix Load Failure**
   - Detection: Local storage read error or corrupted data
   - Response: Display "No prefixes available" with sync prompt
   - Recovery: Trigger manual sync from Side Service

3. **Invalid Prefix Data**
   - Detection: Missing required fields (title, color, prompt)
   - Response: Skip invalid prefix, log warning
   - Recovery: Display valid prefixes only

4. **Screen Navigation Failure**
   - Detection: Exception during screen transition
   - Response: Log error, return to main screen
   - Recovery: User can retry long press

### Side Service Error Scenarios

1. **Settings Storage Failure**
   - Detection: settingsStorage API throws exception
   - Response: Display error notification "Cannot save settings"
   - Recovery: Retry save operation, keep UI state

2. **BLE Sync Failure**
   - Detection: BLE transmission timeout or error
   - Response: Retry up to 3 times with exponential backoff
   - Recovery: Display "Sync failed" notification with manual sync button

3. **Backend Forward Failure**
   - Detection: HTTP request timeout or non-2xx status
   - Response: Log error, return error response to watch
   - Recovery: Watch displays "Send failed" toast

4. **Invalid Configuration Input**
   - Detection: Prefix count < 0 or > 20
   - Response: Clamp value to valid range [0, 20]
   - Recovery: Update input field with clamped value

### Error Logging

All errors should be logged with:
- Timestamp
- Component name (Device App / Side Service)
- Error type and message
- Context (current operation, user action)
- Stack trace (if applicable)

## Testing Strategy

### Dual Testing Approach

This feature requires both unit tests and property-based tests for comprehensive coverage:

- **Unit tests**: Validate specific examples, edge cases, and error conditions
- **Property tests**: Verify universal properties across all inputs using randomized test data

Both testing approaches are complementary and necessary. Unit tests catch concrete bugs in specific scenarios, while property tests verify general correctness across a wide range of inputs.

### Property-Based Testing

**Framework**: Use **fast-check** library for JavaScript/TypeScript property-based testing

**Integration**: fast-check integrates with Jest via `@fast-check/jest` package

**Configuration**:
- Minimum 100 iterations per property test
- Each test must reference its design document property
- Tag format: `// Feature: system-prompts-prefixes, Property {N}: {property_text}`

**Test Organization**:
- Device App tests: `page/__tests__/properties.test.js`
- Side Service tests: `app-side/__tests__/properties.test.js`

**Scope Limitations**:
- Property tests work well for **pure logic modules**: MessageComposer, validation functions, retry/backoff logic, data transformations
- Property tests are **NOT suitable** for ZeppOS UI widgets (BUTTON, TEXT, VIEW_CONTAINER) due to lack of runtime environment in tests
- For UI components: Test the **data layer** (button models, layout calculations) with property tests, not the widget rendering itself
- Use **contract tests** for UI: Verify that correct data structures are created, not that widgets render correctly

**Example Property Test Structure**:
```javascript
import fc from 'fast-check';

// Feature: system-prompts-prefixes, Property 8: Message composition with prefix
test('message composition with prefix', () => {
  fc.assert(
    fc.property(
      fc.string(), // prefix text
      fc.string(), // message text
      (prefix, message) => {
        const composed = composeMessage(prefix, message);
        const expected = `${prefix}\n\n${message}`;
        expect(composed).toBe(expected);
      }
    ),
    { numRuns: 100 }
  );
});
```

### Unit Testing

**Framework**: Use **Jest** for unit testing

**Focus Areas**:
- Edge cases (empty lists, zero counts, null values)
- Error conditions (BLE failures, storage errors)
- UI interactions (button clicks, navigation)
- Integration points (BLE communication, storage APIs)

**Test Organization**:
- Component tests: Test individual classes/functions
- Integration tests: Test component interactions
- UI tests: Test screen rendering and user interactions

**Coverage Goals**:
- Minimum 80% code coverage
- 100% coverage of error handling paths
- All edge cases explicitly tested

### Test Data Generators

For property-based tests, define custom generators:

```javascript
// Generate valid prefix configurations
const prefixConfigArb = fc.record({
  id: fc.uuid(),
  title: fc.string({ minLength: 1, maxLength: 50 }),
  color: fc.hexaString({ minLength: 6, maxLength: 6 }).map(s => `#${s}`),
  prompt: fc.string({ minLength: 0, maxLength: 5000 }),
  createdAt: fc.integer({ min: 0 }),
  updatedAt: fc.integer({ min: 0 })
});

// Generate arrays of prefixes
const prefixListArb = fc.array(prefixConfigArb, { minLength: 0, maxLength: 20 });

// Generate button press durations
const pressDurationArb = fc.float({ min: 0, max: 2.0 });
```

### Integration Testing

**Scenarios to Test**:
1. End-to-end configuration flow: Phone config → BLE sync → Watch display
2. End-to-end message flow: Watch selection → Compose → Send → Backend forward
3. Persistence flow: Save → Exit → Relaunch → Load
4. Error recovery: Sync failure → Retry → Success

### Manual Testing Checklist

- [ ] Long press detection feels responsive (0.5s threshold)
- [ ] Haptic feedback is noticeable at threshold
- [ ] Prefix buttons are visually distinct with colors
- [ ] Scrolling works smoothly with many prefixes
- [ ] Configuration UI is intuitive on phone
- [ ] Color picker has good color selection
- [ ] Large prompt text field is easy to use
- [ ] Help screen is clear and helpful
- [ ] Sync happens reliably between devices
- [ ] Messages send successfully with prefixes
- [ ] Error messages are clear and actionable

### Performance Testing

**Metrics to Monitor**:
- Long press detection latency: < 50ms after threshold
- Screen transition time: < 300ms
- BLE sync time: < 2 seconds for 20 prefixes
- Storage save time: < 100ms
- Message send time: < 1 second

**Load Testing**:
- Test with maximum 20 prefixes configured
- Test with maximum prompt length (5000 chars)
- Test rapid button presses and gestures
- Test BLE sync with poor connection quality
