# Implementation Plan: System Prompts Prefixes

## Overview

This implementation plan breaks down the System Prompt
s Prefixes feature into incremental coding tasks. The approach follows a bottom-up strategy: build core utilities first, then UI components, then integration, and finally end-to-end wiring. Each task builds on previous work to ensure continuous progress with testable milestones.                                             
The implementation is divided into two parallel tracks
:                                                     1. **Device App (Watch)**: Long press detection, prefi
x selection screen, message composition               2. **Side Service (Phone)**: Configuration UI, storage
 management, BLE synchronization                      
## Tasks

- [x] 1. Set up project configuration and utilities
  - Update app.json to include `designWidth: 390` for 
responsive scaling (Bip 6 baseline)                     - Create utility functions for device dimensions (ge
tDeviceInfo wrapper)                                    - Define BLE protocol constants (BLE_METHODS enum) i
n shared module for consistency between Device App and Side Service                                           - Set up test framework (Jest) with @fast-check/jest
 for property-based testing                             - Create test data generators for prefix configurati
ons                                                     - Note: All design constants (margins, heights, posi
tions, font sizes) MUST use px() for proper scaling     - _Requirements: All (foundation)_

- [ ] 2. Implement Device App: Responsive design utili
ties                                                    - [x] 2.1 Create responsive layout helper module
    - Export functions: `getDeviceDimensions()`, `full
Width()`, `scaled(value)`                                 - Use `getDeviceInfo()` from `@zos/device` and `px
()` from `@zos/utils`                                     - Ensure all design constants use px() for proper 
scaling (margins, heights, positions, font sizes)         - Runtime device dimensions (deviceWidth, deviceHe
ight) are used directly without px()                      - _Requirements: 2.2_
  
  - [ ]* 2.2 Write property tests for responsive utili
ties                                                      - **Property 5: Button layout consistency** (test 
that button width equals deviceWidth)                     - Test pure calculation functions only (not widget
 rendering)                                               - **Validates: Requirements 2.2**

- [x] 3. Implement Device App: Long press detection
  - [x] 3.1 Create LongPressDetector class
    - Constructor: accepts button widget, callbacks, t
hreshold (default 500ms)                                  - Methods: `startPress()`, `endPress()`, `cancel()
`                                                         - Use timer to track press duration
    - Trigger haptic feedback at threshold using `@zos
/interaction`                                             - _Requirements: 1.1, 1.2, 1.3, 1.4_
  
  - [ ]* 3.2 Write property tests for long press detec
tion                                                      - **Property 1: Long press threshold detection**
    - **Property 2: Haptic feedback timing**
    - **Property 3: Long press cancellation**
    - **Validates: Requirements 1.1, 1.2, 1.3, 1.4**
  
  - [ ]* 3.3 Write unit tests for edge cases
    - Test rapid press/release cycles
    - Test timer cancellation on screen navigation
    - _Requirements: 1.1, 1.2, 1.3, 1.4_

- [x] 4. Implement Device App: Prefix storage manager
  - [ ] 4.1 Create PrefixStorageManager class
    - Use `LocalStorage` class from `@zos/storage` (me
thods: setItem, getItem, removeItem, clear)               - Methods: `savePrefixes(prefixes)`, `loadPrefixes
()`, `clearPrefixes()`                                    - Storage key: `prefix_config`
    - Handle JSON serialization/deserialization
    - _Requirements: 8.3, 8.4_
  
  - [ ]* 4.2 Write property test for storage round-tri
p                                                         - **Property 11: Local prefix storage integrity**
    - **Validates: Requirements 8.3, 8.4**
  
  - [ ]* 4.3 Write unit tests for storage errors
    - Test corrupted JSON handling
    - Test missing data handling
    - _Requirements: 10.2_

- [x] 5. Implement Device App: Message composer
  - [x] 5.1 Create MessageComposer class
    - Method: `composeMessage(prefix, messageText)` re
turns formatted string                                    - Format: `{prefix}\n\n{messageText}`
    - Handle empty prefix and empty message cases
    - Method: `formatPayload(composedMessage)` returns
 payload object                                           - _Requirements: 3.1, 3.2, 9.1, 9.2_
  
  - [ ]* 5.2 Write property test for message compositi
on                                                        - **Property 8: Message composition with prefix**
    - **Property 12: Payload structure consistency**
    - **Validates: Requirements 3.1, 3.2, 9.1, 9.2**
  
  - [ ]* 5.3 Write unit tests for edge cases
    - Test empty prefix (send message only)
    - Test empty message (send prefix only)
    - Test whitespace handling
    - _Requirements: 10.3_

- [ ] 6. Checkpoint - Ensure all Device App utility te
sts pass                                                - Ensure all tests pass, ask the user if questions a
rise.                                                 
- [ ] 7. Implement Device App: Prefix selection screen
  - [ ] 7.1 Create PrefixSelectionScreen page componen
t                                                         - Extend BasePage from `@zeppos/zml/base-page`
    - Create page file: `page/prefix-selection.js`
    - Create layout file: `page/prefix-selection.layou
t.js`                                                     - Implement `build()` method with scrollable conta
iner                                                      - _Requirements: 2.1, 2.4_
  
  - [ ] 7.2 Implement prefix list rendering
    - Load prefixes from PrefixStorageManager in `onIn
it()`                                                     - Create vertical scrollable VIEW_CONTAINER
    - Render BUTTON widgets for each prefix with full 
width and px(80) height                                   - Apply title text and background color from prefi
x config                                                  - Handle empty state with TEXT widget message
    - _Requirements: 2.1, 2.2, 2.3, 2.5_
  
  - [ ] 7.3 Implement prefix selection handler
    - Add click_func to each button
    - Call MessageComposer to prepend prefix to accumu
lated text                                                - Trigger BLE send via `this.request()` to Side Se
rvice                                                     - Close screen and return to main on success
    - _Requirements: 3.1, 3.2, 3.3, 3.4_
  
  - [ ] 7.4 Implement back gesture handling
    - Use `onDestroy()` lifecycle method
    - Return to main screen via `back()` from `@zos/ro
uter`                                                     - _Requirements: 2.4_
  
  - [ ]* 7.5 Write property tests for prefix screen
    - **Property 4: Prefix list rendering completeness
** (test button model creation, not widget rendering)     - **Property 6: Button visual properties** (test d
ata structures, not actual UI widgets)                    - **Property 7: Back gesture navigation** (test na
vigation logic, not gesture detection)                    - Focus on pure logic: button model generation, la
yout calculations, data transformations                   - Do NOT test ZeppOS widget rendering (BUTTON, TEX
T, VIEW_CONTAINER) - no runtime environment in tests      - **Validates: Requirements 2.1, 2.3, 2.4**
  
  - [ ]* 7.6 Write unit tests for prefix screen
    - Test empty prefix list displays message
    - Test load failure displays error
    - _Requirements: 2.5, 10.2_

- [ ] 8. Integrate long press detection with main scre
en                                                      - [ ] 8.1 Modify page/index.js to add long press det
ection                                                    - Import LongPressDetector
    - Wrap send button with LongPressDetector
    - Short press: existing send behavior
    - Long press: navigate to PrefixSelectionScreen us
ing `push()` from `@zos/router`                           - Pass accumulated text to prefix screen via route
 params                                                   - _Requirements: 1.1, 1.2_
  
  - [ ] 8.2 Update main screen to handle prefix select
ion result                                                - Implement callback to receive composed message f
rom prefix screen                                         - Clear accumulated text after successful send
    - Reset UI state (hide add/send buttons, show star
t button)                                                 - _Requirements: 3.5_
  
  - [ ]* 8.3 Write integration tests for main screen f
low                                                       - Test long press opens prefix screen
    - Test short press sends message normally
    - Test prefix selection sends and clears state
    - _Requirements: 1.1, 1.2, 3.4, 3.5_

- [ ] 9. Checkpoint - Test Device App end-to-end flow
  - Ensure all tests pass, ask the user if questions a
rise.                                                 
- [ ] 10. Implement Side Service: Settings storage man
ager                                                    - [ ] 10.1 Create SettingsStorageManager class
    - Use `settingsStorage` API from ZeppOS Side Servi
ce (methods: setItem, getItem, removeItem)                - Methods: `savePrefixCount(count)`, `getPrefixCou
nt()`                                                     - Methods: `savePrefix(index, data)`, `getPrefix(i
ndex)`, `getAllPrefixes()`                                - Methods: `clearAllPrefixes()`, `getFirstLaunch()
`, `setFirstLaunch(value)`                                - Storage keys: `prefix_count`, `prefix_{index}_ti
tle`, `prefix_{index}_color`, `prefix_{index}_prompt`, `first_launch`                                           - Note: Settings App UI is automatically reactive 
to settingsStorage changes (no manual listener needed)    - Use settingsStorage.addListener('change', callba
ck) only in Side Service if cross-component sync is needed                                                      - _Requirements: 7.1, 7.2, 7.3_
  
  - [ ]* 10.2 Write property test for settings persist
ence                                                      - **Property 19: Configuration persistence round-t
rip**                                                     - **Validates: Requirements 7.1, 7.2, 7.3**
  
  - [ ]* 10.3 Write unit tests for storage edge cases
    - Test zero prefix count initialization
    - Test storage failure handling
    - _Requirements: 7.4, 10.4_

- [ ] 11. Implement Side Service: BLE sync manager
  - [ ] 11.1 Create BLESyncManager class
    - Method: `syncPrefixesToWatch()` sends all prefix
es via messaging API                                      - Method: `handleWatchRequest(method, params)` rou
tes incoming requests                                     - Use shared BLE_METHODS protocol constants (defin
ed in Task 1) for consistency                             - Use retry logic with exponential backoff (3 atte
mpts)                                                     - _Requirements: 8.1, 8.2, 10.1_
  
  - [ ]* 11.2 Write property tests for BLE sync
    - **Property 20: BLE sync data completeness** (tes
t payload structure, not BLE transmission)                - **Property 22: Sync retry on failure** (test ret
ry logic with exponential backoff)                        - Focus on pure logic: payload formatting, retry a
lgorithms, data validation                                - **Validates: Requirements 8.1, 8.2, 10.1**
  
  - [ ]* 11.3 Write unit tests for sync errors
    - Test BLE timeout handling
    - Test retry exhaustion notification
    - _Requirements: 10.1_

- [ ] 12. Implement Side Service: Configuration UI (Se
ttings App)                                             - [ ] 12.1 Create settings app entry point
    - Create `settings/index.js` file
    - Check first launch flag using SettingsStorageMan
ager                                                      - Show help screen on first launch, config screen 
on subsequent launches                                    - _Requirements: 4.1, 4.3, 4.4_
  
  - [ ] 12.2 Create help screen component
    - Display tutorial text explaining prefix feature
    - Add "Got it" button to proceed to config screen
    - Add help icon to config screen that reopens help
    - _Requirements: 4.2, 5.4_
  
  - [ ] 12.3 Create main configuration screen
    - Input field for prefix count (0-20, with validat
ion)                                                      - Display list of prefix buttons (scrollable)
    - Each button shows title or "Tap to configure" pl
aceholder                                                 - Help icon in top-right corner
    - _Requirements: 5.1, 5.2, 5.3, 5.5_
  
  - [ ] 12.4 Implement prefix count change handler
    - Validate input (clamp to 0-20 range)
    - Dynamically add/remove prefix buttons to match c
ount                                                      - Save count to SettingsStorageManager
    - Trigger sync to watch
    - _Requirements: 5.2, 10.4_
  
  - [ ]* 12.5 Write property tests for configuration U
I                                                         - **Property 13: Prefix count synchronization** (t
est count validation and clamping logic)                  - **Property 14: Configuration display completenes
s** (test configuration data structures)                  - Focus on pure logic: input validation, data tran
sformations, state management                             - Do NOT test UI rendering - test the data layer o
nly                                                       - **Validates: Requirements 5.2, 5.3**
  
  - [ ]* 12.6 Write unit tests for configuration scree
n                                                         - Test first launch shows help screen
    - Test subsequent launches show config screen
    - Test help icon opens help screen
    - Test invalid prefix count clamping
    - _Requirements: 4.1, 4.3, 4.4, 5.1, 5.4, 10.4_

- [ ] 13. Implement Side Service: Prefix editor UI
  - [ ] 13.1 Create prefix editor modal/screen
    - Small text input for title (max 50 chars)
    - Large textarea for prompt (max 5000 chars, suppo
rts paste)                                                - Color picker with palette (8-12 colors)
    - Save button (auto-save on blur)
    - _Requirements: 6.1, 6.2, 6.3, 6.4_
  
  - [ ] 13.2 Implement real-time updates
    - Title input updates button preview immediately
    - Color selection updates button preview immediate
ly                                                        - Prompt text saved to storage on blur
    - _Requirements: 6.5, 6.6, 6.7_
  
  - [ ] 13.3 Wire editor to configuration screen
    - Open editor when prefix button clicked
    - Load existing values into editor fields
    - Save changes to SettingsStorageManager
    - Trigger sync to watch after save
    - _Requirements: 6.1, 7.1, 8.1_
  
  - [ ]* 13.4 Write property tests for editor
    - **Property 15: Editor field population** (test d
ata loading logic)                                        - **Property 16: Real-time title updates** (test u
pdate logic, not UI rendering)                            - **Property 17: Prompt text storage** (test stora
ge round-trip)                                            - **Property 18: Color application** (test color v
alidation and formatting)                                 - Focus on pure logic: data validation, character 
limits, storage operations                                - **Validates: Requirements 6.1, 6.5, 6.6, 6.7**
  
  - [ ]* 13.5 Write unit tests for editor
    - Test editor opens with correct values
    - Test title character limit
    - Test prompt character limit
    - Test paste functionality
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 6.6_

- [ ] 14. Checkpoint - Test Side Service configuration
 flow                                                   - Ensure all tests pass, ask the user if questions a
rise.                                                 
- [ ] 15. Implement Side Service: Message forwarding
  - [ ] 15.1 Update app-side/index.js request handler
    - Use shared BLE_METHODS protocol constants (defin
ed in Task 1) for method names                            - Add new request method: `BLE_METHODS.GET_PREFIXE
S` (returns all prefixes)                                 - Rename existing method to `BLE_METHODS.SEND_MESS
AGE` for consistency (was SEND_WAKE)                      - Update message handler to process prefixed messa
ges                                                       - Ensure protocol layer is consistent between Devi
ce App and Side Service                                   - _Requirements: 9.3, 9.4_
  
  - [ ] 15.2 Implement GET_PREFIXES handler
    - Load all prefixes from SettingsStorageManager
    - Format as sync packet with version and timestamp
    - Return to watch via response callback
    - _Requirements: 8.1, 8.2_
  
  - [ ]* 15.3 Write property test for message forwardi
ng                                                        - **Property 21: Message forwarding integrity**
    - **Validates: Requirements 9.3, 9.4**
  
  - [ ]* 15.4 Write unit tests for request handlers
    - Test GET_PREFIXES returns all prefixes
    - Test SEND_WAKE forwards complete message
    - Test backend error handling
    - _Requirements: 9.3, 9.4, 10.1_

- [ ] 16. Implement end-to-end synchronization
  - [ ] 16.1 Add sync trigger on configuration save
    - Call BLESyncManager.syncPrefixesToWatch() after 
any config change                                         - Show sync status indicator in UI
    - Handle sync failures with retry and user notific
ation                                                     - _Requirements: 8.1, 10.1_
  
  - [ ] 16.2 Add manual sync button
    - Add "Sync to Watch" button in config screen
    - Trigger full sync of all prefixes
    - Show success/failure notification
    - _Requirements: 10.5_
  
  - [ ] 16.3 Implement watch-side sync receiver
    - Implement pull-based sync: Watch requests prefix
es via GET_PREFIXES when opening Prefix Selection Screen                                                        - Update Device App to handle GET_PREFIXES respons
e                                                         - Save received prefixes to PrefixStorageManager
    - Update UI if prefix screen is open
    - Note: Initial implementation uses pull-based syn
c (watch requests data); push-based sync (Side Service pushes updates) is optional enhancement                  - _Requirements: 8.3, 8.4, 8.5_
  
  - [ ]* 16.4 Write integration tests for sync flow
    - Test phone config → sync → watch storage → watch
 display (data flow only)                                 - Test sync failure → retry → success (retry logic
)                                                         - Test manual sync button (trigger logic)
    - Focus on data transformations and state transiti
ons, not UI rendering                                     - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5, 10.1, 10
.5_                                                   
- [ ] 17. Implement error handling and edge cases
  - [ ] 17.1 Add BLE communication error handling
    - Implement timeout (5 seconds) for watch requests
    - Display error toast on watch: "Cannot connect to
 phone"                                                   - Log all BLE errors with context
    - _Requirements: 10.1, 10.2_
  
  - [ ] 17.2 Add storage error handling
    - Wrap all storage operations in try-catch
    - Display user-friendly error notifications
    - Log errors with stack traces
    - Implement fallback to empty state on load failur
e                                                         - _Requirements: 10.2, 10.4_
  
  - [ ] 17.3 Add input validation
    - Validate prefix count range (0-20)
    - Validate title length (max 50 chars)
    - Validate prompt length (max 5000 chars)
    - Validate color format (hex codes)
    - _Requirements: 10.4_
  
  - [ ]* 17.4 Write unit tests for all error scenarios
    - Test all error handling paths
    - Test all validation rules
    - Test fallback behaviors
    - _Requirements: 10.1, 10.2, 10.3, 10.4_

- [ ] 18. Final integration and polish
  - [ ] 18.1 Update app.json with new page routes
    - Add prefix-selection page to pages array
    - Verify all permissions are included
    - Update app version and description
    - _Requirements: All_
  
  - [ ] 18.2 Add logging throughout the application
    - Use `log` from `@zos/utils` for Device App
    - Use `console.log` for Side Service
    - Log all user actions, errors, and state transiti
ons                                                       - Include timestamps and context in logs
    - _Requirements: All (debugging)_
  
  - [ ] 18.3 Optimize performance
    - Minimize BLE payload size (compress if needed)
    - Debounce real-time UI updates (title input)
    - Lazy load prefix list on screen open
    - Cache device dimensions
    - _Requirements: All (performance)_
  
  - [ ]* 18.4 Write performance tests
    - Test BLE payload size with 20 prefixes (data ser
ialization)                                               - Test storage save time (I/O operations)
    - Test data processing time (serialization, valida
tion)                                                     - Focus on measurable operations, not UI rendering
 performance                                              - _Requirements: All (performance)_

- [ ] 19. Final checkpoint - End-to-end testing
  - Ensure all tests pass, ask the user if questions a
rise.                                                   - Test complete flow: Configure on phone → Sync → Lo
ng press on watch → Select prefix → Send message        - Verify all error scenarios are handled gracefully
  - Verify UI is responsive and performant

## Notes

- Tasks marked with `*` are optional test-related sub-
tasks and can be skipped for faster MVP               - Each task references specific requirements for trace
ability                                               - Checkpoints ensure incremental validation at key mil
estones                                               - Property tests validate universal correctness proper
ties using fast-check library                         - Unit tests validate specific examples, edge cases, a
nd error conditions                                   - The implementation follows a bottom-up approach: uti
lities → components → integration                     - Device App and Side Service can be developed in para
llel after task 1                                     - All BLE communication uses existing `this.request()`
 pattern from Device App                              - All storage uses ZeppOS native APIs (localStorage fo
r watch, settingsStorage for phone)                   
