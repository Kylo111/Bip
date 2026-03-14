# Requirements Document

## Introduction

The System Prompts Prefixes feature enables users to configure and use predefined system prompts (prefixes) that can be prepended to voice messages before sending them to the backend. This feature consists of two main components: a prefix selection interface on the watch (Device App) and a configuration interface on the phone (Side Service).

Users can configure multiple prefix buttons on their phone, each with a custom title, color, and associated system prompt text. These configured prefixes sync to the watch, where users can long-press the send button to access a prefix selection screen and choose which prefix to prepend to their message before sending.

## Glossary

- **Device_App**: The ZeppOS application running on the Amazfit Bip 6 watch
- **Side_Service**: The companion application running on the paired phone
- **Prefix**: A predefined system prompt text that can be prepended to user messages
- **Prefix_Button**: A UI button representing a configured prefix with title, color, and associated prompt text
- **Send_Button**: The bird icon button on the main watch screen used to send messages
- **Long_Press**: A touch gesture lasting more than 0.5 seconds
- **Prefix_Selection_Screen**: The watch screen displaying available prefix buttons
- **Configuration_Screen**: The phone screen where users configure prefix buttons
- **Help_Screen**: The tutorial screen shown on first launch of Side Service
- **Settings_Storage**: The ZeppOS API for persistent data storage on the phone
- **BLE**: Bluetooth Low Energy communication protocol between watch and phone
- **Sync**: The process of transferring prefix configuration data from phone to watch

## Requirements

### Requirement 1: Long Press Detection

**User Story:** As a watch user, I want to long-press the send button to access prefix options, so that I can choose a system prompt to prepend to my message.

#### Acceptance Criteria

1. WHEN a user presses and holds the send button for more than 0.5 seconds, THEN THE Device_App SHALL open the Prefix_Selection_Screen
2. WHEN a user presses the send button for less than 0.5 seconds, THEN THE Device_App SHALL maintain existing send behavior without opening the Prefix_Selection_Screen
3. WHEN the long press duration reaches 0.5 seconds, THEN THE Device_App SHALL provide haptic feedback to indicate the gesture was recognized
4. WHEN a user releases the button before 0.5 seconds, THEN THE Device_App SHALL cancel the long press detection

### Requirement 2: Prefix Selection Screen

**User Story:** As a watch user, I want to see and select from available prefix buttons, so that I can choose which system prompt to use with my message.

#### Acceptance Criteria

1. WHEN the Prefix_Selection_Screen opens, THEN THE Device_App SHALL display all configured Prefix_Buttons in a vertical scrollable list
2. WHEN displaying Prefix_Buttons, THEN THE Device_App SHALL render each button with full device width (using deviceWidth from getDeviceInfo())
3. WHEN displaying Prefix_Buttons, THEN THE Device_App SHALL show the button title and apply the configured color to each button
4. WHEN a user performs a back gesture on the Prefix_Selection_Screen, THEN THE Device_App SHALL close the screen and return to the main screen
5. WHEN no prefixes are configured, THEN THE Device_App SHALL display a message indicating no prefixes are available

### Requirement 3: Prefix Application and Message Sending

**User Story:** As a watch user, I want my selected prefix to be prepended to my message, so that the complete text is sent to the backend.

#### Acceptance Criteria

1. WHEN a user clicks a Prefix_Button on the Prefix_Selection_Screen, THEN THE Device_App SHALL prepend the associated system prompt text to the accumulated message text
2. WHEN prepending a prefix, THEN THE Device_App SHALL insert the prefix at the beginning of the message with appropriate spacing
3. WHEN a prefix is applied, THEN THE Device_App SHALL immediately send the combined text to the Side_Service via BLE
4. WHEN sending with a prefix, THEN THE Device_App SHALL close the Prefix_Selection_Screen and return to the main screen
5. WHEN the message is sent successfully, THEN THE Device_App SHALL clear the accumulated text and reset the UI state

### Requirement 4: Side Service First Launch Experience

**User Story:** As a phone user launching the app for the first time, I want to see a help tutorial, so that I understand how to configure and use the prefix feature.

#### Acceptance Criteria

1. WHEN the Side_Service launches for the first time, THEN THE Side_Service SHALL display the Help_Screen
2. WHEN the Help_Screen is displayed, THEN THE Side_Service SHALL explain the purpose of prefix configuration and how to use the feature
3. WHEN a user completes the Help_Screen, THEN THE Side_Service SHALL navigate to the Configuration_Screen
4. WHEN the Side_Service launches on subsequent occasions, THEN THE Side_Service SHALL display the Configuration_Screen directly

### Requirement 5: Side Service Configuration Screen

**User Story:** As a phone user, I want to configure the number and properties of prefix buttons, so that I can customize the available system prompts on my watch.

#### Acceptance Criteria

1. WHEN the Configuration_Screen is displayed, THEN THE Side_Service SHALL show an input field for specifying the number of prefix buttons
2. WHEN a user changes the number of prefixes, THEN THE Side_Service SHALL dynamically add or remove Prefix_Buttons to match the specified count
3. WHEN the Configuration_Screen is displayed, THEN THE Side_Service SHALL show all configured Prefix_Buttons with their current titles or default placeholder text
4. WHEN the Configuration_Screen is displayed, THEN THE Side_Service SHALL show a help icon in the corner that opens the Help_Screen when clicked
5. WHEN no prefixes are configured, THEN THE Side_Service SHALL display buttons without titles or with default placeholder text

### Requirement 6: Prefix Button Configuration

**User Story:** As a phone user, I want to edit each prefix button's properties, so that I can set meaningful titles, prompts, and colors.

#### Acceptance Criteria

1. WHEN a user clicks a Prefix_Button on the Configuration_Screen, THEN THE Side_Service SHALL display an editing interface with title, prompt, and color fields
2. WHEN the editing interface is displayed, THEN THE Side_Service SHALL show a small text input field for the button title
3. WHEN the editing interface is displayed, THEN THE Side_Service SHALL show a large text input field occupying most of the screen for the system prompt text
4. WHEN the editing interface is displayed, THEN THE Side_Service SHALL show a color picker with a palette of selectable colors
5. WHEN a user types in the title field, THEN THE Side_Service SHALL update the button title in real-time
6. WHEN a user types or pastes in the prompt field, THEN THE Side_Service SHALL accept and store the full text content
7. WHEN a user selects a color from the picker, THEN THE Side_Service SHALL apply that color to the button preview

### Requirement 7: Configuration Persistence

**User Story:** As a phone user, I want my prefix configurations to be saved automatically, so that I don't lose my settings when closing the app.

#### Acceptance Criteria

1. WHEN a user modifies any prefix configuration, THEN THE Side_Service SHALL save the changes to Settings_Storage immediately
2. WHEN a user exits the Configuration_Screen, THEN THE Side_Service SHALL persist all prefix configurations including titles, prompts, and colors
3. WHEN the Side_Service launches, THEN THE Side_Service SHALL load all saved prefix configurations from Settings_Storage
4. WHEN no saved configuration exists, THEN THE Side_Service SHALL initialize with zero configured prefixes

### Requirement 8: Configuration Synchronization

**User Story:** As a watch user, I want my phone's prefix configurations to appear on my watch, so that I can use the same prefixes on both devices.

#### Acceptance Criteria

1. WHEN a user saves prefix configurations on the phone, THEN THE Side_Service SHALL transmit all prefix data to the Device_App via BLE
2. WHEN transmitting prefix data, THEN THE Side_Service SHALL include button title, color, and system prompt text for each prefix
3. WHEN the Device_App receives prefix configuration data, THEN THE Device_App SHALL store the data locally for offline access
4. WHEN the Device_App receives updated prefix data, THEN THE Device_App SHALL replace existing prefix configurations with the new data
5. WHEN the Device_App displays the Prefix_Selection_Screen, THEN THE Device_App SHALL render buttons matching the synced configuration exactly

### Requirement 9: Message Payload Structure

**User Story:** As a system integrator, I want prefix-enhanced messages to maintain the existing payload structure, so that the backend can process them correctly.

#### Acceptance Criteria

1. WHEN a message with a prefix is sent, THEN THE Device_App SHALL format the payload with the prefix text prepended to the message text
2. WHEN sending to the Side_Service, THEN THE Device_App SHALL use the existing request method and payload structure
3. WHEN the Side_Service receives a prefixed message, THEN THE Side_Service SHALL forward it to the backend using the existing HTTP endpoint
4. WHEN forwarding to the backend, THEN THE Side_Service SHALL include the complete prefixed message in the payload body

### Requirement 10: Error Handling and Edge Cases

**User Story:** As a user, I want the app to handle errors gracefully, so that I can continue using the feature even when issues occur.

#### Acceptance Criteria

1. WHEN BLE communication fails during sync, THEN THE Side_Service SHALL retry the synchronization and notify the user if it continues to fail
2. WHEN the Device_App cannot load prefix configurations, THEN THE Device_App SHALL display an error message on the Prefix_Selection_Screen
3. WHEN a user attempts to send a message with an empty prefix, THEN THE Device_App SHALL send the message with only the user's text
4. WHEN Settings_Storage operations fail, THEN THE Side_Service SHALL log the error and notify the user that settings could not be saved
5. IF the watch and phone configurations become out of sync, THEN THE Side_Service SHALL provide a manual sync option to re-transmit all configurations
