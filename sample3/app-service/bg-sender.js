import { AppService } from "@zos/app-service";
import { Step, HeartRate } from "@zos/sensor";
import { appPlugin } from "@zeppos/zml/3.0/module/messaging/plugin/app";

/**
 * bg-sender.js — Continuous Running App Service (no 600ms limit)
 *
 * Launched by app-service/index.js via start().
 * Collects basic sensor data, sends to orchestrator via BLE, then exits.
 */
AppService({
    onInit(e) {
        console.log("=== BG-SENDER: Continuous service started ===", e);

        const payload = {
            message: "BACKGROUND_TEST_SUCCESS",
            hasPrefix: false,
            deviceId: "bip6-bg-continuous",
            timestamp: Date.now(),
            sensorData: {}
        };

        // Collect sensor data (no time pressure here)
        try {
            const stepSensor = new Step();
            payload.sensorData.steps = stepSensor.getCurrent();
            console.log("BG-SENDER: Steps collected:", payload.sensorData.steps);
        } catch (err) {
            console.log("BG-SENDER: Failed to get steps", err);
            payload.sensorData.steps = -1;
        }

        try {
            const hrSensor = new HeartRate();
            payload.sensorData.heartRate = hrSensor.getCurrent();
            payload.sensorData.restingHR = hrSensor.getResting ? hrSensor.getResting() : null;
            console.log("BG-SENDER: HR collected:", payload.sensorData.heartRate);
        } catch (err) {
            console.log("BG-SENDER: Failed to get HR", err);
            payload.sensorData.heartRate = -1;
        }

        // Send via BLE — using the ZML appPlugin bypass (no getApp() in bg service)
        this.sendViaBLE(payload);
    },

    sendViaBLE(payload) {
        console.log("BG-SENDER: Initiating BLE send...");
        try {
            const zmlApp = appPlugin();
            const mockApp = { globalData: {} };
            zmlApp.onCreate.call(mockApp);

            const messaging = mockApp.globalData.messaging;

            messaging
                .request({
                    method: "MORNING_REPORT",
                    params: { report: payload }
                })
                .then(() => {
                    console.log("=== BG-SENDER: SUCCESS — message delivered to side service ===");
                    this.exit();
                })
                .catch((err) => {
                    console.error("BG-SENDER: messaging.request failed", err);
                    this.exit();
                });
        } catch (e) {
            console.error("BG-SENDER: Critical error in BLE send", e);
            this.exit();
        }
    }
});
