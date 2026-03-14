# Thread Summary

## 1. Executive Summary (Compressed History)
The user is developing background service features for a "Watch Wake" application targeting Zepp OS (specifically for the Amazfit Bip 6). The primary goals were to enable the watch app to collect sensor data (steps, battery) automatically at 23:50 each night via a scheduled background alarm, store it in `param_dump.json`, and send a "MORNING_REPORT" to an Android phone orchestrator upon detecting waking events (wear/sleep status). The conversation iteratively navigated debugging Zepp OS's permission lifecycle, time zone handling differences across APIs, the internal alarm queue limitations, and establishing a robust communication bridge from the App Service (raw BLE) to the Side Service (ZML-based).

## 2. Solved Problems & Resolutions
- **Silent Alarm Overrides/Loss:** Alarms were failing to trigger at the designated hours. 
  - **Resolution:** Discovered that calling the `@zos/alarm` `set()` method multiple times consecutively destroyed preceding schedules. Added a strict lock (`state.alarmAlreadySet`) to ensure the alarm generates cleanly once per launch. Furthermore, rolled back to the stable `delay` parameter instead of the undocumented `time` Unix timestamp variant.
- **Service Invocation Crash (AppService undefined):** At runtime, the background worker threw a "not a function" exception.
  - **Resolution:** Removed the `@zos/app-service` import for `AppService`. Zepp injects the `AppService` object globally; importing it shadowed the system variable causing execution crashes.
- **Permission Callback Inconsistencies:** Alarms were occasionally unassigned because Zepp OS drops or ignores the callback of `requestPermission` if the user had previously granted access.
  - **Resolution:** Scheduled the datadump alarm immediately prior to, and redundantly inside, the permission request block (with locking) to guarantee initialization under all circumstances.
- **Timezone and QuickJS Limitations:** Calling standard `Date.now()` operations failed to produce correct local offsets on the watch.
  - **Resolution:** Avoided internal UTC manipulations altogether. The UI now relies strictly on the `Time` sensor's literal layout (`getHours()`, `getMinutes()`) to compute the exact physical seconds until 23:50 and logs local time as a distinct string within the JSON envelope payload.
- **Missing Data (Fallback Creation):** In fresh installations or if the watch lost power before 23:50, sending the morning report failed on a missing parameter file.
  - **Resolution:** Implemented a failsafe generator (`datadump_fallback`); if `param_dump.json` is absent during a wake event, the service scrapes live metrics and packages them spontaneously before emitting the BLE signal.
- **Device Logs App-Standby Anomaly:** Background trace logs mysteriously disappeared intermittently.
  - **Resolution:** Identified that Zepp Developer tools on Android aggressively kill log streaming when the host screen turns off (Android Doze/App Standby). Keeping the screen strictly on during testing resolved the visibility issue.

## 3. Unresolved Problems & Current Blockers
- **BLE Payload Interception into the ZML Framework:** 
  - **Problem:** Data is successfully built by the App Service and transported (`ble.send` reports `true`), yet the Node side service (`app-side/index.js`) and consequently the Android backend Orchestrator remain silent.
  - **Current Status:** Previous fixes exposed that `require("@aspect/side-service")` was invalid for Zepp OS, and ZML expects messages exceeding certain payload limits. Replaced it with the true global `messaging` listener, refactored the transmission envelope into an explicit `message: "MORNING_REPORT: {...}"` property, and padded the raw BLE buffer with whitespace to circumvent `ZML` offset extraction errors (`RangeError`). Still awaiting manual confirmation from the user to see if this iteration clears the Android chat UI hurdle.

## 4. Detailed Investigation Findings
- **Battery Efficiency in Alarms:** Research evaluated whether Zepp OS `delay` loops consume power continuously. It was confirmed that setting an alarm with `delay` allows the processor logic to completely die (`exit()`), offloading the timer strictly to the hardware RTC chip, generating an extremely power-efficient interrupt.
- **Re-entrapment Scheduling (Infinite Loops):** Zepp OS's `delay` parameter functions brilliantly even for overnight scheduling by merely adding `86400` seconds if the calculated time distance goes negative, effectively chaining self-destructing background jobs without complex CRON schedules.
- **Side Service Abstractions:** We discovered that mixing pure BLE API transmissions (`@zos/ble`) with Side Service endpoints controlled by the `@zeppos/zml` library runs the risk of packet drops if the raw bytes mismatch internal ZML headers. Manual extraction using `messaging.peerSocket.addListener` is required, along with potential dummy padding to bypass header validation constraints in ZML internals.
