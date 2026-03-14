import * as hmUI from "@zos/ui";
import { setStatusBarVisible } from "@zos/ui";
import { log as Logger } from "@zos/utils";
import { BasePage } from "@zeppos/zml/base-page";
import { back } from "@zos/router";
import { LocalStorage } from "@zos/storage";
import {
  DIALOG_BACKGROUND,
  DIALOG_TITLE,
  DIALOG_YES_BUTTON,
  DIALOG_NO_BUTTON,
} from "zosLoader:./clear-confirm.[pf].layout.js";

const logger = Logger.getLogger("clear_confirm");

// Storage key to communicate result back to main page
const CLEAR_CONFIRM_RESULT_KEY = 'clear_confirm_result';

Page(
  BasePage({
    state: {
      messageText: "",
    },

    onInit(params) {
      logger.log("ClearConfirm page initialized");

      // Parse route params to get message text (in case we want to show preview)
      if (params) {
        try {
          const parsed = JSON.parse(params);
          this.state.messageText = parsed.messageText || "";
        } catch (e) {
          logger.log("Failed to parse params:", e);
        }
      }
    },

    build() {
      logger.log("Building ClearConfirm page");

      // Hide status bar
      setStatusBarVisible(false);

      // Create solid black background
      hmUI.createWidget(hmUI.widget.FILL_RECT, {
        ...DIALOG_BACKGROUND,
      });

      // Create dialog title
      hmUI.createWidget(hmUI.widget.TEXT, {
        ...DIALOG_TITLE,
      });

      // Create Yes button
      hmUI.createWidget(hmUI.widget.BUTTON, {
        ...DIALOG_YES_BUTTON,
        click_func: () => {
          logger.log("Yes clicked - clearing message");
          this.confirmClear();
        },
      });

      // Create No button
      hmUI.createWidget(hmUI.widget.BUTTON, {
        ...DIALOG_NO_BUTTON,
        click_func: () => {
          logger.log("No clicked - cancelling");
          this.cancelClear();
        },
      });
    },

    confirmClear() {
      logger.log("Confirming clear");

      // Save result to LocalStorage so main page knows to clear
      try {
        const localStorage = new LocalStorage();
        localStorage.setItem(CLEAR_CONFIRM_RESULT_KEY, JSON.stringify({
          shouldClear: true,
          timestamp: Date.now(),
        }));
        logger.log("Clear confirmation saved");
      } catch (error) {
        logger.error("Failed to save clear confirmation:", error);
      }

      // Go back to main page
      back();
    },

    cancelClear() {
      logger.log("Cancelling clear");

      // Save result to LocalStorage so main page knows NOT to clear
      try {
        const localStorage = new LocalStorage();
        localStorage.setItem(CLEAR_CONFIRM_RESULT_KEY, JSON.stringify({
          shouldClear: false,
          timestamp: Date.now(),
        }));
        logger.log("Clear cancellation saved");
      } catch (error) {
        logger.error("Failed to save clear cancellation:", error);
      }

      // Go back to main page
      back();
    },
  })
);
