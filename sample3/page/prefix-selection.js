import * as hmUI from "@zos/ui";
import { setStatusBarVisible } from "@zos/ui";
import { log as Logger } from "@zos/utils";
import { BasePage } from "@zeppos/zml/base-page";
import { back } from "@zos/router";
import { showToast } from "@zos/interaction";
import { PrefixStorageManager } from "../utils/prefix-storage-manager";
import { MessageComposer } from "../utils/message-composer";
import { BLE_METHODS, REQUEST_TIMEOUT } from "../utils/config/ble-protocol";
import { fullWidth, scaled } from "../utils/responsive";
import {
  PREFIX_LIST_CONTAINER,
  PREFIX_BUTTON,
  EMPTY_STATE_TEXT,
  HEADER_TEXT,
} from "zosLoader:./prefix-selection.[pf].layout.js";

const logger = Logger.getLogger("prefix_selection");

let prefixContainer;
let prefixButtons = [];
let emptyStateWidget = null;
let headerWidget;

Page(
  BasePage({
    state: {
      prefixes: [],
      messageText: "",
      isLoading: true,
    },

    onInit(params) {
      logger.log("PrefixSelection page initialized");
      
      // Parse route params to get accumulated message text
      if (params) {
        try {
          const parsed = JSON.parse(params);
          this.state.messageText = parsed.messageText || "";
        } catch (e) {
          logger.log("Failed to parse params:", e);
        }
      }
      
      // Load prefixes from local storage first
      this.loadPrefixesFromStorage();
      
      // Request fresh prefixes from phone
      this.requestPrefixesFromPhone();
    },

    build() {
      logger.log("Building PrefixSelection page");

      // Hide status bar for full screen
      setStatusBarVisible(false);

      // Header text
      headerWidget = hmUI.createWidget(hmUI.widget.TEXT, {
        ...HEADER_TEXT,
      });

      // Scrollable container for prefix buttons
      prefixContainer = hmUI.createWidget(hmUI.widget.VIEW_CONTAINER, {
        ...PREFIX_LIST_CONTAINER,
        scroll_enable: 1,
      });

      // Render prefix buttons or empty state
      this.renderPrefixes();
    },

    loadPrefixesFromStorage() {
      try {
        const storageManager = new PrefixStorageManager();
        this.state.prefixes = storageManager.loadPrefixes();
        logger.log(`Loaded ${this.state.prefixes.length} prefixes from storage`);
      } catch (error) {
        logger.error("Failed to load prefixes from storage:", error);
        this.state.prefixes = [];
      }
    },

    requestPrefixesFromPhone() {
      logger.log("Requesting prefixes from phone via BLE");
      this.state.isLoading = true;

      this.request({
        method: BLE_METHODS.GET_PREFIXES,
        params: {},
        timeout: REQUEST_TIMEOUT,
      })
        .then((response) => {
          logger.log("Received prefixes from phone:", JSON.stringify(response));
          
          if (response && response.prefixes) {
            logger.log(`Got ${response.prefixes.length} prefixes from phone`);
            this.state.prefixes = response.prefixes;
            
            // Save to local storage
            try {
              const storageManager = new PrefixStorageManager();
              storageManager.savePrefixes(this.state.prefixes);
              logger.log("Prefixes saved to local storage");
            } catch (error) {
              logger.error("Failed to save prefixes to storage:", error);
            }
            
            // Re-render if page is already built
            if (prefixContainer) {
              logger.log("Re-rendering prefixes");
              this.renderPrefixes();
            }
          } else {
            logger.log("No prefixes in response");
          }
          
          this.state.isLoading = false;
        })
        .catch((error) => {
          logger.error("Failed to get prefixes from phone:", error);
          this.state.isLoading = false;
          
          // Show error toast
          showToast({
            content: "Cannot connect to phone",
          });
        });
    },

    renderPrefixes() {
      logger.log(`Rendering ${this.state.prefixes.length} prefixes`);

      // Clear existing buttons
      prefixButtons.forEach((button) => {
        try {
          hmUI.deleteWidget(button);
        } catch (e) {
          // Widget may already be deleted
        }
      });
      prefixButtons = [];

      // Remove empty state if exists
      if (emptyStateWidget) {
        try {
          hmUI.deleteWidget(emptyStateWidget);
        } catch (e) {
          // Widget may already be deleted
        }
        emptyStateWidget = null;
      }

      // Show empty state if no prefixes
      if (this.state.prefixes.length === 0) {
        emptyStateWidget = prefixContainer.createWidget(hmUI.widget.TEXT, {
          ...EMPTY_STATE_TEXT,
        });
        return;
      }

      // Create button for each prefix
      this.state.prefixes.forEach((prefix, index) => {
        const y = index * scaled(120);
        const color = this.hexToColor(prefix.color || "#10b981");

        const button = prefixContainer.createWidget(hmUI.widget.BUTTON, {
          ...PREFIX_BUTTON,
          y: y,
          text: prefix.title || "Unnamed Prefix",
          normal_color: color,
          press_color: this.darkenColor(color),
        });

        // Add click handler - use CLICK_UP to avoid triggering during scroll
        button.addEventListener(hmUI.event.CLICK_UP, () => {
          logger.log(`Prefix selected: ${prefix.title}`);
          this.handlePrefixSelected(prefix);
        });

        prefixButtons.push(button);
      });
    },

    handlePrefixSelected(prefix) {
      logger.log("Handling prefix selection");

      // Compose message with prefix
      const composer = new MessageComposer();
      const composedMessage = composer.composeMessage(
        prefix.prompt,
        this.state.messageText
      );

      logger.log("Composed message:", composedMessage);

      // Send message via BLE
      this.request({
        method: BLE_METHODS.SEND_MESSAGE,
        params: {
          message: composedMessage,
          prefixId: prefix.id,
          hasPrefix: true,
        },
        timeout: REQUEST_TIMEOUT,
      })
        .then((response) => {
          logger.log("Message sent successfully:", JSON.stringify(response));
          
          showToast({
            content: "Message sent!",
          });

          // Clear the saved state since message was sent
          // This is done by removing the state from LocalStorage
          // The index page will check this in onResume/onInit
          try {
            const { LocalStorage } = require('@zos/storage');
            const storage = new LocalStorage();
            storage.removeItem('voice_message_state');
          } catch (e) {
            logger.error("Failed to clear state:", e);
          }

          // Navigate back to main page
          back();
        })
        .catch((error) => {
          logger.error("Failed to send message:", error);
          
          showToast({
            content: "Failed to send message",
          });
        });
    },

    hexToColor(hex) {
      // Convert hex string (e.g., "#10b981") to number (0x10b981)
      if (!hex || typeof hex !== "string") {
        return 0x10b981; // Default green
      }
      
      const cleanHex = hex.replace("#", "");
      try {
        return parseInt(cleanHex, 16);
      } catch (e) {
        return 0x10b981; // Default green
      }
    },

    darkenColor(color) {
      // Simple darkening by reducing each component
      const r = (color >> 16) & 0xff;
      const g = (color >> 8) & 0xff;
      const b = color & 0xff;
      
      const factor = 0.8; // Darken by 20%
      
      const newR = Math.floor(r * factor);
      const newG = Math.floor(g * factor);
      const newB = Math.floor(b * factor);
      
      return (newR << 16) | (newG << 8) | newB;
    },

    onDestroy() {
      logger.log("PrefixSelection page destroyed");

      // Clean up
      prefixButtons = [];
      prefixContainer = null;
      emptyStateWidget = null;
    },
  })
);
