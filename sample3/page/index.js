import * as hmUI from "@zos/ui";
import { createKeyboard, inputType, deleteKeyboard, setStatusBarVisible } from "@zos/ui";
import { log as Logger } from "@zos/utils";
import { LocalStorage } from "@zos/storage";
import { BasePage } from "@zeppos/zml/base-page";
import { back, push } from "@zos/router";
import { requestPermission } from "@zos/app";
import { set } from "@zos/alarm";
import { Time, Step, Battery } from "@zos/sensor";
import * as fs from "@zos/fs";
import {
  START_VOICE_BUTTON,
  ADD_BUTTON,
  SEND_BUTTON,
  TEXT_DISPLAY,
  TEXT_CONTAINER,
  FONT_SIZE_TOGGLE_BUTTON,
} from "zosLoader:./index.[pf].layout.js";
import { LongPressDetector } from "../utils/long-press-detector";
import { BLE_METHODS, REQUEST_TIMEOUT } from "../utils/config/ble-protocol";

const logger = Logger.getLogger("voice_message");

let textWidget;
let textContainer;
let startVoiceButton;
let addButton;
let sendButton;
let fontSizeToggleButton;
let accumulatedText = "";
let currentFontSize = 32; // Default font size (smaller)
const SMALL_FONT_SIZE = 32;
const LARGE_FONT_SIZE = 48;
let isLargeFont = false;
let sendButtonLongPressDetector = null;
let addButtonLongPressDetector = null;

// Storage key for clear confirmation result
const CLEAR_CONFIRM_RESULT_KEY = 'clear_confirm_result';

// Storage key for saving state before prefix selection
const STATE_STORAGE_KEY = 'voice_message_state';

// LocalStorage instance
const localStorage = new LocalStorage();

Page(
  BasePage({
    state: {
      isRecording: false,
      restoredFromPrefixScreen: false,
    },

    onInit(params) {
      logger.log("Main page initialized, params:", params);

      const permissionsToRequest = [
        "device:os.bg_service",
        "device:os.alarm",
        "event:os.health.wear_status",
        "event:os.health.sleep_status"
      ];

      // Try scheduling immediately in case permissions are already granted
      this.scheduleDatadumpAlarm();

      requestPermission({
        permissions: permissionsToRequest,
        callback: (results) => {
          logger.log("Permission result callback:", JSON.stringify(results));
          this.scheduleDatadumpAlarm();
        }
      });

      try {
        if (typeof params === 'string' && params.includes('send_report')) {
          logger.log("Launched by AppService to send morning report");
          this.state.autoSendReport = true;
          return;
        }
      } catch (e) {
        logger.error("Failed to parse params:", e);
      }

      // Always check if there's saved state in LocalStorage
      // This handles both returning from prefix screen and app restarts
      this.checkAndRestoreState();
    },

    scheduleDatadumpAlarm() {
      if (this.state.alarmAlreadySet) {
        logger.log("Alarm already scheduled in this session, skipping duplicate.");
        return;
      }
      this.state.alarmAlreadySet = true;

      // Setup datadump alarm
      try {
        const timeSensor = new Time();
        const hour = timeSensor.getHours();
        const minute = timeSensor.getMinutes();
        const second = timeSensor.getSeconds();

        let targetHour = 23;
        let targetMinute = 50;

        // Calculate seconds until 23:50
        let currentSeconds = hour * 3600 + minute * 60 + second;
        let targetSeconds = targetHour * 3600 + targetMinute * 60;

        let delaySeconds = targetSeconds - currentSeconds;
        if (delaySeconds <= 0) {
          // If it's already past target, schedule for tomorrow
          delaySeconds += 24 * 3600;
        }

        logger.log(`Scheduling datadump alarm for ${delaySeconds} seconds from now.`);

        const id = set({
          appid: 21906, // MUST match app.json appId
          url: "app-service/index",
          delay: delaySeconds,
          param: JSON.stringify({ reason: "datadump" }),
          store: true
        });
        logger.log("Datadump alarm set, id=" + id);
      } catch (e) {
        logger.error("Failed to schedule datadump alarm:", e);
      }
    },

    checkAndRestoreState() {
      try {
        // First check if we're returning from clear confirmation dialog
        const clearResult = localStorage.getItem(CLEAR_CONFIRM_RESULT_KEY);
        if (clearResult) {
          const result = JSON.parse(clearResult);
          logger.log("Found clear confirmation result:", result);

          if (result.shouldClear) {
            logger.log("User confirmed clear - resetting state");
            accumulatedText = "";
            this.clearStateStorage();
            this.state.restoredFromPrefixScreen = false;
          } else {
            // User cancelled - restore normal state if exists
            logger.log("User cancelled clear - restoring normal state");
            this.restoreTextState();
          }

          // Clear the confirmation result
          localStorage.removeItem(CLEAR_CONFIRM_RESULT_KEY);
          return;
        }

        // No clear confirmation result - restore normal state
        this.restoreTextState();
      } catch (error) {
        logger.error("Failed to check/restore state:", error);
        this.state.restoredFromPrefixScreen = false;
      }
    },

    restoreTextState() {
      try {
        const savedState = localStorage.getItem(STATE_STORAGE_KEY);
        if (savedState) {
          const state = JSON.parse(savedState);
          logger.log("Found saved state:", state);

          if (state.accumulatedText && state.accumulatedText.length > 0) {
            logger.log("Restoring saved state with text:", state.accumulatedText);
            accumulatedText = state.accumulatedText;
            this.state.restoredFromPrefixScreen = true;
          } else {
            // Empty state, clear it
            this.clearStateStorage();
            this.state.restoredFromPrefixScreen = false;
          }
        } else {
          this.state.restoredFromPrefixScreen = false;
        }
      } catch (error) {
        logger.error("Failed to restore text state:", error);
        this.state.restoredFromPrefixScreen = false;
      }
    },

    saveStateToStorage() {
      try {
        const state = {
          accumulatedText: accumulatedText,
          hasText: accumulatedText.length > 0,
          timestamp: Date.now(),
        };
        localStorage.setItem(STATE_STORAGE_KEY, JSON.stringify(state));
        logger.log("State saved to storage:", state);
      } catch (error) {
        logger.error("Failed to save state:", error);
      }
    },

    clearStateStorage() {
      try {
        localStorage.removeItem(STATE_STORAGE_KEY);
        logger.log("State storage cleared");
      } catch (error) {
        logger.error("Failed to clear state storage:", error);
      }
    },

    build() {
      // Hide status bar for full screen
      setStatusBarVisible(false);

      // Scrollable text container
      textContainer = hmUI.createWidget(hmUI.widget.VIEW_CONTAINER, {
        ...TEXT_CONTAINER,
        scroll_enable: 1,
      });

      // Text display area inside container
      // Check if we have restored text from prefix screen or we are auto-sending report
      let displayText = "Naciśnij przycisk, aby rozpocząć";
      if (this.state.autoSendReport) {
        displayText = "Wysyłanie raportu porannego...";
        // Delay slightly for UI to settle
        setTimeout(() => {
          this.handleSendReportSilently();
        }, 100);
      } else if (accumulatedText.length > 0) {
        displayText = accumulatedText;
      }

      textWidget = textContainer.createWidget(hmUI.widget.TEXT, {
        ...TEXT_DISPLAY,
        text: displayText,
        text_size: currentFontSize,
      });

      // Check if we should show buttons (if we have restored text and NOT auto-sending)
      const hasText = accumulatedText.length > 0 && !this.state.autoSendReport;

      // Initial "Start Voice" button
      startVoiceButton = hmUI.createWidget(hmUI.widget.BUTTON, {
        ...START_VOICE_BUTTON,
        click_func: () => {
          logger.log("Start Voice button clicked");
          this.startVoiceInput();
        },
      });
      // Hide start button if we have text or are auto-sending
      startVoiceButton.setProperty(hmUI.prop.VISIBLE, !hasText && !this.state.autoSendReport);

      // "Add" button (hidden initially, shown when has text)
      // Supports long press to clear message
      addButton = hmUI.createWidget(hmUI.widget.BUTTON, {
        ...ADD_BUTTON,
      });
      addButton.setProperty(hmUI.prop.VISIBLE, hasText);

      // Font size toggle button (hidden initially, shown when has text)
      fontSizeToggleButton = hmUI.createWidget(hmUI.widget.BUTTON, {
        ...FONT_SIZE_TOGGLE_BUTTON,
        click_func: () => {
          // Toggle between small and large font
          isLargeFont = !isLargeFont;
          currentFontSize = isLargeFont ? LARGE_FONT_SIZE : SMALL_FONT_SIZE;
          textWidget.setProperty(hmUI.prop.TEXT_SIZE, currentFontSize);
          logger.log("Font size toggled to:", currentFontSize);

          // Update button text
          fontSizeToggleButton.setProperty(hmUI.prop.TEXT, isLargeFont ? "A-" : "A+");
        },
      });
      fontSizeToggleButton.setProperty(hmUI.prop.VISIBLE, hasText);

      // "Send" button (hidden initially, shown when has text)
      // Supports long press to select prefix
      sendButton = hmUI.createWidget(hmUI.widget.BUTTON, {
        ...SEND_BUTTON,
      });
      sendButton.setProperty(hmUI.prop.VISIBLE, hasText);

      // Initialize long press detector for send button
      sendButtonLongPressDetector = new LongPressDetector(
        sendButton,
        () => {
          // Short press - send without prefix
          logger.log("Send button short press - sending without prefix");
          this.sendMessage();
        },
        () => {
          // Long press - open prefix selection
          logger.log("Send button long press - opening prefix selection");
          this.openPrefixSelection();
        },
        500 // 500ms threshold
      );

      // Attach press handlers for send button
      sendButton.addEventListener(hmUI.event.CLICK_DOWN, () => {
        sendButtonLongPressDetector.startPress();
      });

      sendButton.addEventListener(hmUI.event.CLICK_UP, () => {
        sendButtonLongPressDetector.endPress();
      });

      sendButton.addEventListener(hmUI.event.MOVE_OUT, () => {
        sendButtonLongPressDetector.cancel();
      });

      // Initialize long press detector for add button
      addButtonLongPressDetector = new LongPressDetector(
        addButton,
        () => {
          // Short press - add more text
          logger.log("Add button short press - opening voice input");
          this.startVoiceInput();
        },
        () => {
          // Long press - show clear dialog
          logger.log("Add button long press - showing clear dialog");
          this.showClearDialog();
        },
        500 // 500ms threshold
      );

      // Attach press handlers for add button
      addButton.addEventListener(hmUI.event.CLICK_DOWN, () => {
        addButtonLongPressDetector.startPress();
      });

      addButton.addEventListener(hmUI.event.CLICK_UP, () => {
        addButtonLongPressDetector.endPress();
      });

      addButton.addEventListener(hmUI.event.MOVE_OUT, () => {
        addButtonLongPressDetector.cancel();
      });
    },
    startVoiceInput() {
      logger.log("Opening voice input...");

      createKeyboard({
        inputType: inputType.VOICE,
        text: "",
        onComplete: (_, result) => {
          logger.log("Voice input result:", result.data);

          // Append new text to accumulated text
          if (accumulatedText.length > 0) {
            accumulatedText += " " + result.data;
          } else {
            accumulatedText = result.data;
          }

          logger.log("Accumulated text:", accumulatedText);

          // Update display
          textWidget.setProperty(hmUI.prop.TEXT, accumulatedText);

          // Scroll to bottom to show latest text
          // Use a small delay to ensure text is rendered before scrolling
          const scrollToBottom = () => {
            // Calculate text height based on current font size
            const lineHeight = currentFontSize + 4; // Add some line spacing
            const containerWidth = TEXT_DISPLAY.w;
            const avgCharWidth = currentFontSize * 0.6; // Approximate character width
            const charsPerLine = Math.floor(containerWidth / avgCharWidth);
            const estimatedLines = Math.ceil(accumulatedText.length / charsPerLine);
            const estimatedHeight = estimatedLines * lineHeight;

            logger.log("Estimated height:", estimatedHeight, "Container height:", TEXT_CONTAINER.h);

            // Scroll to bottom if content exceeds container height
            // Leave some padding at the bottom so text doesn't touch buttons
            if (estimatedHeight > TEXT_CONTAINER.h) {
              const scrollOffset = estimatedHeight - TEXT_CONTAINER.h + 20; // Add 20px padding
              textContainer.pos_y = -scrollOffset;
              logger.log("Scrolling to bottom, offset:", -scrollOffset);
            } else {
              // Reset scroll if content fits
              textContainer.pos_y = 0;
            }
          };

          // Execute scroll after a brief moment
          scrollToBottom();

          // Hide start button, show add, font toggle, and send buttons
          if (startVoiceButton) {
            startVoiceButton.setProperty(hmUI.prop.VISIBLE, false);
          }
          addButton.setProperty(hmUI.prop.VISIBLE, true);
          fontSizeToggleButton.setProperty(hmUI.prop.VISIBLE, true);
          sendButton.setProperty(hmUI.prop.VISIBLE, true);

          // Save state after adding new text
          this.saveStateToStorage();

          deleteKeyboard();
        },
        onCancel: (_, result) => {
          logger.log("Voice input cancelled");
          deleteKeyboard();
        }
      });
    },
    sendMessage() {
      logger.log("Sending message:", accumulatedText);

      const messageToSend = accumulatedText;

      if (!messageToSend.trim()) {
        logger.log("Empty message, not sending");
        textWidget.setProperty(hmUI.prop.TEXT, "Naciśnij przycisk, aby rozpocząć");
        return;
      }

      textWidget.setProperty(hmUI.prop.TEXT, "Wysyłanie...");

      // Send via BLE to side service
      this.request({
        method: BLE_METHODS.SEND_MESSAGE,
        params: {
          message: messageToSend,
          hasPrefix: false,
          prefixId: null,
        },
        timeout: REQUEST_TIMEOUT,
      })
        .then((response) => {
          logger.log("Message sent successfully:", JSON.stringify(response));

          // Clear accumulated text
          accumulatedText = "";

          // Clear saved state since message was sent
          this.clearStateStorage();

          // Show confirmation
          textWidget.setProperty(hmUI.prop.TEXT, "Wysłano!");

          // Hide buttons
          addButton.setProperty(hmUI.prop.VISIBLE, false);
          fontSizeToggleButton.setProperty(hmUI.prop.VISIBLE, false);
          sendButton.setProperty(hmUI.prop.VISIBLE, false);

          // Show start button again
          if (startVoiceButton) {
            startVoiceButton.setProperty(hmUI.prop.VISIBLE, true);
          }

          // Close app after short delay
          setTimeout(() => {
            back();
          }, 500);
        })
        .catch((error) => {
          logger.error("Failed to send message:", error);
          textWidget.setProperty(hmUI.prop.TEXT, "Błąd wysyłania");
        });
    },

    handleSendReportSilently() {
      logger.log("Handling background morning report silently...");

      const DUMP_FILE = "param_dump.json";
      let dumpData = null;

      function ab2str(buf) {
        return String.fromCharCode.apply(null, new Uint8Array(buf));
      }

      try {
        const stat = fs.statSync({ path: DUMP_FILE });
        if (stat) {
          const fd = fs.openSync({ path: DUMP_FILE, flag: fs.O_RDONLY });
          const buffer = new ArrayBuffer(stat.size);
          fs.readSync({ fd: fd, buffer: buffer });
          fs.closeSync({ fd: fd });
          const strData = ab2str(buffer);
          dumpData = JSON.parse(strData);
          logger.log("Read dump data OK");
        }
      } catch (err) {
        logger.log("Failed to read dump, maybe missing", err);
      }

      if (!dumpData) {
        logger.log("No dump data found, generating fallback data.");
        let currentSteps = -1;
        let currentBattery = -1;
        try { currentSteps = new Step().getCurrent(); } catch (e) { }
        try { currentBattery = new Battery().getCurrent(); } catch (e) { }

        let localHour = "unknown";
        let localMinute = "unknown";
        try {
          const t = new Time();
          localHour = t.getHours();
          localMinute = t.getMinutes();
        } catch (e) { }

        dumpData = {
          timestamp: Date.now(),
          localTime: localHour + ":" + localMinute,
          steps: currentSteps,
          battery: currentBattery,
          type: "datadump_fallback"
        };
      }

      const reportPayload = {
        lastNightData: dumpData,
        wakeupTime: Date.now()
      };

      // Set nice UI text in case user is looking at the screen
      if (textWidget) {
        textWidget.setProperty(hmUI.prop.TEXT, "Wysyłanie raportu porannego...");
      }

      this.request({
        method: "MORNING_REPORT",
        params: {
          report: reportPayload
        },
        timeout: REQUEST_TIMEOUT,
      }).then((response) => {
        logger.log("Morning report sent successfully:", JSON.stringify(response));
        try {
          fs.unlinkSync({ path: DUMP_FILE });
          logger.log("Dump file cleared");
        } catch (e) { }

        if (textWidget) {
          textWidget.setProperty(hmUI.prop.TEXT, "Raport wysłany!");
        }
      }).catch((error) => {
        logger.error("Failed to send morning report:", error);
      }).finally(() => {
        setTimeout(() => {
          back();
        }, 1500);
      });
    },

    openPrefixSelection() {
      logger.log("Opening prefix selection screen");

      // Save current state before navigating
      this.saveStateToStorage();

      // Navigate to prefix selection page with accumulated text
      push({
        url: "page/prefix-selection",
        params: JSON.stringify({
          messageText: accumulatedText,
        }),
      });
    },

    showClearDialog() {
      logger.log("Opening clear confirmation dialog");

      // Save current state before navigating to dialog
      this.saveStateToStorage();

      // Navigate to clear confirmation page
      push({
        url: "page/clear-confirm",
        params: JSON.stringify({
          messageText: accumulatedText,
        }),
      });
    },

    clearMessage() {
      logger.log("Clearing message and resetting to initial state");

      // Clear accumulated text
      accumulatedText = "";

      // Clear saved state
      this.clearStateStorage();

      // Reset UI to initial state
      textWidget.setProperty(hmUI.prop.TEXT, "Naciśnij przycisk, aby rozpocząć");

      // Hide add, font toggle, and send buttons
      addButton.setProperty(hmUI.prop.VISIBLE, false);
      fontSizeToggleButton.setProperty(hmUI.prop.VISIBLE, false);
      sendButton.setProperty(hmUI.prop.VISIBLE, false);

      // Show start button
      if (startVoiceButton) {
        startVoiceButton.setProperty(hmUI.prop.VISIBLE, true);
      }

      // Reset font size
      isLargeFont = false;
      currentFontSize = SMALL_FONT_SIZE;
      textWidget.setProperty(hmUI.prop.TEXT_SIZE, currentFontSize);
      if (fontSizeToggleButton) {
        fontSizeToggleButton.setProperty(hmUI.prop.TEXT, "A+");
      }

      // Reset text container scroll
      if (textContainer) {
        textContainer.pos_y = 0;
      }
    },

    onDestroy() {
      logger.log("Main page destroyed - saving state");
      // Save state when app is closed
      this.saveStateToStorage();
    },
  })
);
