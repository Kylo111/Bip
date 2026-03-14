import { BaseSideService } from "@zeppos/zml/base-side";

// Backend configuration
const BACKEND_URL = "http://localhost:8080/api/messages";

/**
 * Send message to backend
 */
async function sendToBackend(message, timestamp) {
  const payload = {
    message: message,
    timestamp: timestamp,
    deviceId: "simple-bridge",
    source: "simple_bridge_app"
  };

  try {
    console.log("Simple Bridge Side: Sending to backend:", JSON.stringify(payload));

    const response = await fetch({
      url: BACKEND_URL,
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    console.log("Simple Bridge Side: Response status:", response.status);

    const resBody = typeof response.body === "string" ? JSON.parse(response.body) : response.body;

    if (response.status >= 200 && response.status < 300) {
      return {
        status: "ok",
        message: "Message sent to backend",
        backend_response: resBody
      };
    } else {
      return {
        status: "error",
        message: `Backend returned status ${response.status}`
      };
    }
  } catch (error) {
    console.error("Simple Bridge Side: Error sending to backend:", error);
    return {
      status: "error",
      message: error.toString()
    };
  }
}

AppSideService(
  BaseSideService({
    onInit() {
      console.log("Simple Bridge Side: Initialized");
    },

    onRequest(req, res) {
      console.log("Simple Bridge Side: Received request, method:", req.method);
      
      // Only handle SEND_MESSAGE
      if (req.method === "SEND_MESSAGE") {
        const { message, timestamp } = req.params || {};
        
        if (!message) {
          res(null, {
            status: "error",
            message: "No message provided"
          });
          return;
        }
        
        // Send to backend and respond
        sendToBackend(message, timestamp)
          .then(result => {
            res(null, result);
          })
          .catch(error => {
            res(null, {
              status: "error",
              message: error.toString()
            });
          });
        return;
      }
      
      // Unknown method
      console.warn("Simple Bridge Side: Unknown method:", req.method);
      res(null, {
        status: "error",
        message: `Unknown method: ${req.method}`
      });
    },

    onRun() {
      console.log("Simple Bridge Side: Running");
    },

    onDestroy() {
      console.log("Simple Bridge Side: Destroyed");
    }
  })
);
