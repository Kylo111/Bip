import * as hmUI from "@zos/ui";
import { createKeyboard, inputType, deleteKeyboard, setStatusBarVisible } from "@zos/ui";
import { log as Logger } from "@zos/utils";
import { BasePage } from "@zeppos/zml/base-page";
import { exit } from "@zos/router";
import { TEXT_DISPLAY, STATUS_TEXT } from "zosLoader:./index.[pf].layout.js";

const logger = Logger.getLogger("simple_bridge");

let textWidget;
let statusWidget;

Page(
  BasePage({
    onInit() {
      logger.log("Simple Bridge: Page initialized");
    },

    build() {
      logger.log("Simple Bridge: Building UI");
      
      // Hide status bar for clean UI
      setStatusBarVisible(false);
      
      // Create text display widget
      textWidget = hmUI.createWidget(hmUI.widget.TEXT, {
        ...TEXT_DISPLAY,
        text: "Mów teraz..."
      });
      
      // Create status widget
      statusWidget = hmUI.createWidget(hmUI.widget.TEXT, {
        ...STATUS_TEXT,
        text: ""
      });
      
      // Open keyboard immediately
      this.openKeyboard();
    },

    openKeyboard() {
      logger.log("Simple Bridge: Opening voice keyboard");
      
      createKeyboard({
        inputType: inputType.VOICE,
        text: "",
        onComplete: (_, result) => {
          logger.log("Simple Bridge: Voice input completed:", result.data);
          const message = result.data || "";
          deleteKeyboard();
          
          if (message.length > 0) {
            // Show captured text
            textWidget.setProperty(hmUI.prop.TEXT, message);
            // Send immediately
            this.sendMessage(message);
          } else {
            // No text captured, exit
            exit();
          }
        },
        onCancel: (_, result) => {
          logger.log("Simple Bridge: Voice input cancelled");
          deleteKeyboard();
          // Exit on cancel
          exit();
        }
      });
    },

    sendMessage(message) {
      logger.log("Simple Bridge: Sending message:", message);
      this.showStatus("Wysyłanie...", "info");

      this.request({
        method: "SEND_MESSAGE",
        params: {
          message: message,
          timestamp: Date.now()
        }
      })
        .then((response) => {
          logger.log("Simple Bridge: Message sent successfully:", response);
          this.showStatus("Wysłano!", "success");
          
          // Exit after short delay
          setTimeout(() => {
            exit();
          }, 1000);
        })
        .catch((error) => {
          logger.error("Simple Bridge: Failed to send message:", error);
          this.showStatus("Błąd!", "error");
          
          // Show error for 2 seconds then exit
          setTimeout(() => {
            exit();
          }, 2000);
        });
    },

    showStatus(message, type) {
      statusWidget.setProperty(hmUI.prop.TEXT, message);
      
      // Color code based on type
      let color = 0xffffff; // white
      if (type === "success") color = 0x00ff00;
      if (type === "error") color = 0xff0000;
      if (type === "info") color = 0xffff00;
      
      statusWidget.setProperty(hmUI.prop.COLOR, color);
    },

    onDestroy() {
      logger.log("Simple Bridge: Page destroyed");
      // Clean up keyboard if still open
      try {
        deleteKeyboard();
      } catch (e) {
        // Keyboard might not be open
      }
    }
  })
);
