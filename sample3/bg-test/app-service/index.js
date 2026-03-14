import * as fs from "@zos/fs";
import { exit } from "@zos/app-service";
import { Step } from "@zos/sensor";

var serviceExecuted = false;

function doWork(reason) {
    if (serviceExecuted) return;
    serviceExecuted = true;

    console.log("BG-TEST V5: === WORK STARTED ===");
    console.log("BG-TEST V5: Trigger Reason = " + JSON.stringify(reason));

    var PROOF_FILE = "bg_proof.txt";
    var steps = -1;
    try {
        var stepSensor = new Step();
        steps = stepSensor.getCurrent();
    } catch (e) { }

    var proofData = "V5_RAN\ntime=" + Date.now() + "\nsteps=" + steps + "\nreason=" + JSON.stringify(reason);

    function str2ab(str) {
        var buf = new ArrayBuffer(str.length);
        var view = new Uint8Array(buf);
        for (var i = 0; i < str.length; i++) view[i] = str.charCodeAt(i);
        return buf;
    }

    try {
        var fd = fs.openSync({ path: PROOF_FILE, flag: fs.O_WRONLY | fs.O_CREAT | fs.O_TRUNC });
        fs.writeSync({ fd: fd, buffer: str2ab(proofData) });
        fs.closeSync({ fd: fd });
        console.log("BG-TEST V5: Proof file OK");
    } catch (e) { }

    console.log("BG-TEST V5: --- BLE PUSH ---");
    try {
        var ble = require("@zos/ble");
        if (ble) {
            ble.createConnect(function (index, data, size) {
                console.log("BG-TEST V5: BLE CB index=" + index);
            });
            var payload = JSON.stringify({ method: "BG_V5", ts: Date.now(), reason: reason, steps: steps });
            var buf = str2ab(payload);
            var sendResult = ble.send(buf, buf.byteLength);
            console.log("BG-TEST V5: ble.send result=" + sendResult);
        }
    } catch (e) {
        console.log("BG-TEST V5: BLE FAILED:", e);
    }

    console.log("BG-TEST V5: === EXITING CLEANLY ===");
    try {
        exit();
    } catch (e) { }
}

console.log("BG-TEST V5: Script evaluated by OS");

try {
    // Both App Events and Alarms should natively invoke this constructor
    AppService({
        onInit(options) {
            console.log("BG-TEST V5: AppService onInit called!", JSON.stringify(options));
            doWork(options || "AppService parameter empty");
        }
    });
} catch (err) {
    console.log("BG-TEST V5: AppService constructor FAILED (Expected on older engines):", err);
    // Fallback: If AppService constructor is undefined, the OS just executes the file
    // For alarms, we just doWork() directly
    doWork("Fallback executing directly via ALARM engine constraint");
}
