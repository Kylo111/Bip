import { BaseSideService } from "@zeppos/zml/base-side";
import { BLE_METHODS } from "../utils/config/ble-protocol";
import { SettingsStorageManager } from "./settings-storage-manager";

// Backend configuration - local Android server
const BACKEND_URL = "http://localhost:8080/api/messages";

/**
 * Send message to backend
 */
async function sendToBackend(payload, res) {
  try {
    console.log("Side Service: Sending to backend:", JSON.stringify(payload));

    const response = await fetch({
      url: BACKEND_URL,
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    console.log("Side Service: Response status:", response.status);

    const resBody = typeof response.body === "string" ? JSON.parse(response.body) : response.body;

    if (response.status >= 200 && response.status < 300) {
      res(null, {
        status: "ok",
        message: "Message sent to backend",
        backend_response: resBody
      });
    } else {
      res(null, {
        status: "error",
        message: `Backend returned status ${response.status}`
      });
    }
  } catch (error) {
    console.error("Side Service: Error sending to backend:", error);
    res(null, {
      status: "error",
      message: error.toString()
    });
  }
}

/**
 * Handle GET_PREFIXES request from watch
 */
function handleGetPrefixes(req, res, settingsStorage) {
  console.log("Side Service: Handling GET_PREFIXES request");

  try {
    const storageManager = new SettingsStorageManager(settingsStorage);
    const prefixes = storageManager.getAllPrefixes();

    console.log(`Side Service: Returning ${prefixes.length} prefixes`);

    res(null, {
      status: "ok",
      prefixes: prefixes,
      timestamp: Date.now()
    });
  } catch (error) {
    console.error("Side Service: Error getting prefixes:", error);
    res(null, {
      status: "error",
      message: error.toString()
    });
  }
}

/**
 * Handle SEND_MESSAGE request from watch
 */
function handleSendMessage(req, res) {
  console.log("Side Service: Handling SEND_MESSAGE request");

  const { message, hasPrefix, prefixId } = req.params || {};

  if (!message) {
    res(null, {
      status: "error",
      message: "No message provided"
    });
    return;
  }

  const payload = {
    message: message,
    hasPrefix: hasPrefix || false,
    prefixId: prefixId || null,
    timestamp: Date.now(),
    deviceId: "watch-device"
  };

  // Send to backend
  sendToBackend(payload, res);
}

/**
 * Handle MORNING_REPORT request from background service
 */
function handleMorningReport(req, res) {
  console.log("Side Service: Handling MORNING_REPORT request");

  const report = req.params?.report;

  if (!report) {
    res(null, {
      status: "error",
      message: "No report payload provided"
    });
    return;
  }

  const payload = {
    message: "MORNING_REPORT:" + JSON.stringify(report),
    hasPrefix: false,
    prefixId: null,
    timestamp: Date.now(),
    deviceId: "watch-device"
  };

  // Forward everything exactly to the backend
  sendToBackend(payload, res);
}

/**
 * Handle SYNC_STATUS request from watch
 */
function handleSyncStatus(req, res) {
  console.log("Side Service: Handling SYNC_STATUS request:", req.params);

  res(null, {
    status: "ok",
    message: "Sync status received"
  });
}

AppSideService(
  BaseSideService({
    onInit() {
      console.log("Side Service: Initialized");

      // Raw BLE Listener for Background Service (which cannot use ZML messaging)
      try {
        if (typeof messaging !== "undefined" && messaging.peerSocket) {
          messaging.peerSocket.addListener("message", (payload) => {
            try {
              let textData = "";
              if (payload instanceof ArrayBuffer) {
                textData = String.fromCharCode.apply(null, new Uint8Array(payload));
              } else if (typeof payload === "string") {
                textData = payload;
              } else {
                textData = JSON.stringify(payload);
                console.log("Side Service: Intercepted raw object payload:", textData);
              }

              if (textData.includes("MORNING_REPORT")) {
                const reqObj = JSON.parse(textData);
                if (reqObj.method === "MORNING_REPORT") {
                  console.log("Side Service: Correctly intercepted raw MORNING_REPORT via BLE Event");

                  // Dummy response handler since the watch daemon sleeps immediately
                  const dummyRes = (err, data) => {
                    console.log("Side Service: Raw BLE response dispatched:", data);
                  };

                  // Forward to our existing ZML handler
                  handleMorningReport({ params: reqObj }, dummyRes);
                }
              }
            } catch (err) {
              console.log("Side Service: Raw BLE parsing error", err);
            }
          });
          console.log("Side Service: Initialized raw BLE listener for AppService events");
        }
      } catch (err) {
        console.log("Side Service: Could not init raw listener", err);
      }
    },

    onRequest(req, res) {
      console.log("Side Service: Received request, method:", req.method);

      // Route requests based on method
      switch (req.method) {
        case BLE_METHODS.GET_PREFIXES:
          handleGetPrefixes(req, res, this.settings);
          break;

        case BLE_METHODS.SEND_MESSAGE:
          handleSendMessage(req, res);
          break;

        case BLE_METHODS.SYNC_STATUS:
          handleSyncStatus(req, res);
          break;

        case "MORNING_REPORT":
          handleMorningReport(req, res);
          break;

        case "SEND_WAKE":
          // Legacy method - treat as SEND_MESSAGE without prefix
          handleSendMessage({
            ...req,
            params: {
              message: req.params?.message || "",
              hasPrefix: false,
              prefixId: null
            }
          }, res);
          break;

        default:
          console.warn("Side Service: Unknown method:", req.method);
          res(null, {
            status: "error",
            message: `Unknown method: ${req.method}`
          });
      }
    },

    onRun() {
      console.log("Side Service: Running");
    },

    onDestroy() {
      console.log("Side Service: Destroyed");
    },

    onSettingsChange({ key, newValue, oldValue }) {
      console.log("Side Service: Settings changed:", key, newValue, oldValue);

      // Handle prefix sync request from settings app
      if (key === 'sync:prefixes' && newValue) {
        try {
          const prefixes = JSON.parse(newValue);
          console.log("Side Service: Received prefixes to sync:", prefixes.length);
          // Prefixes are now in settingsStorage and will be retrieved by watch via GET_PREFIXES
        } catch (e) {
          console.error("Side Service: Failed to parse prefixes:", e);
        }
      }
    },
  })
);
