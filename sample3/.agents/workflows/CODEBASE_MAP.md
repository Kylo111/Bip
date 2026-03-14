# CODEBASE MAP – Watch Wake + Android Server

> **Single Source of Truth** – read this BEFORE any code changes.

## System Overview

Two-part IoT project: **Zepp OS watch app** on Amazfit Bip 6 communicates with an **Android server app** on the phone via BLE → Side Service → HTTP.

```mermaid
graph LR
  W["Watch App<br/>Zepp OS 4.0<br/>appId 21906"] -->|BLE / ZML| SS["Side Service<br/>(app-side/)"]
  SS -->|HTTP POST<br/>localhost:8080| AS["Android Server<br/>(android-server/)"]
  AS -->|Room DB| DB[(MessageDatabase)]
  AS -->|Foreground Svc| FG["WatchBridgeService"]
  BGS["app-service/<br/>Background Service"] -->|MORNING_REPORT| SS
```

---

## Directory Map

```
sample3/
├── app.js                  # Zepp OS entry – sets daily alarm (23:50)
├── app.json                # Zepp OS manifest (appId 21906, API v4.0)
├── package.json            # Node deps: @zeppos/zml, jest, fast-check
│
├── page/                   # WATCH UI (Device App)
│   ├── index.js            # Main screen: voice input, send, prefix selection
│   ├── prefix-selection.js # Prefix picker sub-page
│   └── clear-confirm.js    # Clear confirmation dialog
│
├── app-side/               # SIDE SERVICE (runs on phone in Zepp App)
│   ├── index.js            # Request router: GET_PREFIXES, SEND_MESSAGE,
│   │                       #   MORNING_REPORT, SYNC_STATUS → HTTP to backend
│   ├── ble-sync-manager.js # BLE synchronisation logic
│   └── settings-storage-manager.js # Prefix settings persistence
│
├── app-service/            # BACKGROUND SERVICE (runs on watch)
│   └── index.js            # Night stats collector (23:50) + morning wake handler
│                           # Collects: Steps, PAI, HR, Stress, SpO2, Sleep, Workouts
│
├── utils/
│   ├── config/
│   │   ├── ble-protocol.js # BLE_METHODS enum, PROTOCOL_VERSION, timeouts
│   │   ├── constants.js    # Shared constants
│   │   └── device.js       # Device config
│   ├── message-composer.js # Message formatting
│   ├── prefix-storage-manager.js # Prefix local storage
│   ├── long-press-detector.js    # UI gesture detector
│   ├── responsive.js       # Screen size helpers
│   └── __tests__/          # Jest unit tests (7 files)
│
├── simple-bridge/          # STRIPPED-DOWN VARIANT (appId 21907)
│   ├── app.json            # Minimal permissions (BLE only)
│   └── page/index.js       # Simple voice-to-HTTP bridge
│
├── android-server/         # ANDROID SERVER (Kotlin, Gradle)
│   └── app/src/main/
│       ├── AndroidManifest.xml
│       └── kotlin/com/watchbridge/
│           ├── WatchBridgeApplication.kt
│           ├── WatchBridgeService.kt     # Foreground service (HTTP server)
│           ├── BootReceiver.kt           # Auto-start on boot
│           ├── data/
│           │   ├── MessageEntity.kt      # Room entity
│           │   ├── MessageDao.kt         # Room DAO
│           │   ├── MessageDatabase.kt    # Room database
│           │   └── MessageRepository.kt  # Repository pattern
│           └── ui/
│               ├── MessagesActivity.kt   # Message list UI
│               └── MessagesAdapter.kt    # RecyclerView adapter
│
├── __mocks__/              # Jest mocking support
└── watch-side-service.md   # Original architecture doc
```

---

## Communication Protocol

| Method           | Direction        | Purpose                              |
|------------------|------------------|--------------------------------------|
| `GET_PREFIXES`   | Watch → Side Svc | Fetch prefix config from phone       |
| `SEND_MESSAGE`   | Watch → Side Svc | Send voice message to backend        |
| `MORNING_REPORT` | BG Svc → Side Svc| Send health report after sleep       |
| `SYNC_STATUS`    | Watch → Side Svc | Confirm prefix sync                  |
| `SEND_WAKE`      | Watch → Side Svc | Legacy trigger (maps to SEND_MESSAGE)|

Backend endpoint: `http://localhost:8080/api/messages` (Android server on same phone).

---

## Build & Deploy

| Component       | Tool            | Command                          |
|-----------------|-----------------|----------------------------------|
| Watch App       | Zeus CLI        | `zeus build` / `zeus preview`    |
| Android Server  | Gradle (Kotlin) | `./gradlew assembleDebug`        |
| Unit Tests (JS) | Jest (ESM)      | `npm test`                       |

> ⚠️ **Do NOT auto-run** any of these commands. See `rules.md`.

---

## Key Constraints

- **Zepp OS API v4.0** – do not use v3 or v5 APIs
- **BLE protocol version**: 1 (see `utils/config/ble-protocol.js`)
- **Android Server**: `connectedDevice` FGS type (Android 15+ compatibility)
- **Room DB**: single `messages` table via `MessageDatabase`
- **Side Service target**: `localhost:8080` – runs on same device as Android server
