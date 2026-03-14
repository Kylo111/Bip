import { exit } from "@zos/app-service";
import * as fs from "@zos/fs";
import { Step, Battery, Vibrator } from "@zos/sensor";
import * as alarm from "@zos/alarm";
import { Time } from "@zos/sensor";
import { addListener, connectStatus } from "@zos/ble";

var DUMP_FILE = "param_dump.json";

let isBleListenerRegistered = false;
let lastKnownBleStatus = true; // Zmienna uzywana przez systemowe checki

function triggerDisconnectionVibrations() {
  try {
    const vibrator = new Vibrator();
    vibrator.stop(); // Zerowanie na start

    // Z uwagi na zerowy stopień zaufania do setTimeout/setInterval w usłudze w tle Zepp OS 
    // (który jak zdiagnozowałeś, zamraża wykonanie asynchroniczne i psuje własne asynchroniczne pętle JS),
    // użyjemy wbudowanego, natywnego TRYBU 0.
    // Tryb "0" według dokumentacji to "Dwie krótkie, ciągłe wibracje - zgodne ze wbudowanym powiadomieniem MSG na zegarku".
    // Nie jest to 3, a 2 - ale sprzętowo odetnie to sam system bez zawieszania czegokolwiek (w przeciwieństwie do nieskończonego mode: 9).
    vibrator.start({ mode: 0 });
  } catch (e) {
    console.log("AppService: Błąd wibracji:", e);
  }
}

function str2ab(str) {
  var buf = new ArrayBuffer(str.length);
  var bufView = new Uint8Array(buf);
  for (var i = 0; i < str.length; i++) {
    bufView[i] = str.charCodeAt(i);
  }
  return buf;
}

function ab2str(buf) {
  return String.fromCharCode.apply(null, new Uint8Array(buf));
}

function handleDatadump() {
  console.log("AppService: Performing 23:50 Datadump");

  var steps = -1;
  var batteryLvl = -1;

  try {
    var stepSensor = new Step();
    steps = stepSensor.getCurrent();
  } catch (err) {
    console.log("AppService: Step sensor failed", err);
  }

  try {
    var batterySensor = new Battery();
    batteryLvl = batterySensor.getCurrent();
  } catch (err) {
    console.log("AppService: Battery sensor failed", err);
  }

  var localHour = "unknown";
  var localMinute = "unknown";
  try {
    var t = new Time();
    localHour = t.getHours();
    localMinute = t.getMinutes();
  } catch (e) { }

  var data = JSON.stringify({
    timestamp: Date.now(),
    localTime: localHour + ":" + localMinute,
    steps: steps,
    battery: batteryLvl,
    type: "datadump"
  });

  try {
    var fd = fs.openSync({ path: DUMP_FILE, flag: fs.O_WRONLY | fs.O_CREAT | fs.O_TRUNC });
    fs.writeSync({ fd: fd, buffer: str2ab(data) });
    fs.closeSync({ fd: fd });
    console.log("AppService: Datadump file written OK");
  } catch (err) {
    console.log("AppService: File write failed", err);
  }

  // Reschedule for next day 23:50 just to be safe (ZeppOS Alarms with store:true sometimes need this)
  rescheduleDatadump();
}

function rescheduleDatadump() {
  try {
    const timeSensor = new Time();
    const hour = timeSensor.getHours();
    const minute = timeSensor.getMinutes();
    const second = timeSensor.getSeconds();

    let targetHour = 23;
    let targetMinute = 50;

    let currentSeconds = hour * 3600 + minute * 60 + second;
    let targetSeconds = targetHour * 3600 + targetMinute * 60;

    let delaySeconds = targetSeconds - currentSeconds;
    if (delaySeconds <= 0) { delaySeconds += 24 * 3600; }

    alarm.set({
      appid: 21906,
      url: "app-service/index",
      delay: delaySeconds,
      param: JSON.stringify({ reason: "datadump" }),
      store: true
    });
    console.log("AppService: Rescheduled datadump alarm in", delaySeconds);
  } catch (e) {
    console.log("AppService: Failed to reschedule alarm", e);
  }
}

function handleWakeup() {
  console.log("AppService: Wakeup triggered. Forwarding to UI for robust BLE transmission.");
  try {
    var router = require("@zos/router");
    if (router && router.launchApp) {
      router.launchApp({
        appId: 21906,
        url: "page/index",
        params: "send_report"
      });
      console.log("AppService: Successfully dispatched to UI via launchApp");
    } else {
      console.log("AppService: launchApp not found on router");
    }
  } catch (err) {
    console.log("AppService: Failed to launch UI", err);
  }
}

AppService({
  onInit(e) {
    console.log("=== AppService onInit ===", e);

    var reason = "";
    try {
      if (e) {
        if (e.includes("datadump")) {
          // It's JSON from alarm
          var param = JSON.parse(e);
          reason = param.reason || "";
        } else {
          // System event strings like `eventName=event:os.health.sleep_status&type=0` or raw
          reason = e;
        }
      }
    } catch (err) {
      console.log("AppService: Failed to parse param", err);
      reason = e;
    }

    if (reason === "datadump") {
      handleDatadump();
    } else if (reason && reason.includes("sleep")) {
      // Treat sleep_status as wakeup
      // We could add hour validation (e.g. only 4 AM - 12 PM) but let's test simply first
      handleWakeup();
    } else {
      console.log("AppService: Unknown reason, ignoring:", reason);
    }

    // Konfiguracja natywnego nasluchiwania Bluetooth w usludze
    if (!isBleListenerRegistered) {
      lastKnownBleStatus = connectStatus(); // startowy zrzut wstepnej wibracji w momencie wywolania

      addListener((currentStatus) => {
        console.log("AppService: Systemowa zmiana stanu BLE:", currentStatus);

        // Zmiana z polaczony (true) na rozlaczony (false)
        if (lastKnownBleStatus === true && currentStatus === false) {
          console.log("AppService: Utracono relacje BLE z Side Service! Wibracja.");
          triggerDisconnectionVibrations();
        }

        lastKnownBleStatus = currentStatus;
      });
      isBleListenerRegistered = true;
      console.log("AppService: Systemowy callback Bluetooth podtrzymany w pamięci.");
    }

    // Brak exit() po stronie onInit by nie wygasic uslugi w RAM
  }
});
