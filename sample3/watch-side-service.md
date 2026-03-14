# Watch + Side Service: ZeppOS Project for Amazfit Bip 6

## Project Goal
Simple application for Amazfit Bip 6 watch (ZeppOS 4.5/5.0, 390×450 resolution) that:
- Displays screen with button/UI for tapping,
- Sends payload to Side Service after tap,
- Side Service forwards data to backend (VPS) via HTTP,
- Application closes (fire and forget).

---

## Architecture

```
┌─────────────┐
│   Watch     │ (Device App)
│   Bip 6     │ - Screen + tap
│  390×450    │ - this.request(payload)
└──────┬──────┘
       │ BLE (ZML)
       ↓
┌─────────────┐
│   Phone     │ (Side Service in Zepp app)
│  Side Svc   │ - onRequest(req, res)
│             │ - fetch(https://vps/ingest, payload)
└──────┬──────┘
       │ HTTPS
       ↓
┌─────────────┐
│   Backend   │
│     VPS     │ - Telegram bot (webhook)
│             │ - LLM / research / notes
└─────────────┘
```

---

## Technologies

### Device App (watch)
- **Framework**: ZeppOS 4.5 / 5.0
- **Target**: `390x450-...` (Amazfit Bip 6)
- **API Level**: 4 or 5 (depends on system version)
- **Communication**: `this.request()` to Side Service (ZML / BLE)

### Side Service (phone)
- **Environment**: Zepp App (Android/iOS)
- **Modules**: Messaging, Fetch API, Settings Storage
- **Tasks**: 
  - Receives payload from watch (`onRequest`),
  - Sends HTTP POST to VPS (`fetch`),
  - Optionally: stores user configuration in `settingsStorage`.

---

## Payload Format

### JSON Structure (example)
```json
{
  "event_id": "uuid-v4-or-timestamp",
  "timestamp": "2026-02-09T17:00:00Z",
  "source_device": "bip6",
  "type": "wake",
  "data": {
    "heart_rate": 72,
    "steps": 5432,
    "battery": 85
  }
}
```

### Required Fields
- `event_id`: unique event identifier (for deduplication on backend),
- `timestamp`: payload generation time,
- `source_device`: device identifier (optionally: model, S/N),
- `type`: action type (`wake`, `health_snapshot`, `custom_trigger`),
- `data`: arbitrary context data (optional).

---

## Device App: Project Structure

```
watch-telegram-wake/
├── app.json              # Mini program configuration
├── page/
│   └── index.js          # Main application screen
├── app-service/
│   └── index.js          # Side Service communication logic
└── assets/
    └── 390x450-bip6/     # Graphics for Bip 6
```

### `app.json` Configuration
Refer to official documentation for structure:
- **Mini Program Configuration**: https://docs.zepp.com/docs/reference/app-json/

Key sections:
- `app`: metadata (appId, appName, version, icon)
- `runtime`: API version compatibility
- `targets`: device targets (390x450-bip6)
- `permissions`: required permissions (if any)

---

## Device App Implementation

### UI and Interaction
Device App creates interactive UI (button, screen) that triggers payload sending.

**Documentation:**
- **Device App API**: https://docs.zepp.com/docs/reference/device-app-api/
- **UI Widgets**: https://docs.zepp.com/docs/reference/device-app-api/newAPI/ui/
- **Sensors API** (optional, for health data): https://docs.zepp.com/docs/reference/device-app-api/newAPI/sensor/

### Communication with Side Service
Use ZML framework for Device ↔ Side Service communication:
- **ZML Documentation**: https://github.com/zepp-health/zml
- **BasePage class**: for Device App pages
- **Messaging API**: `this.request()` method

---

## Side Service Implementation

### Core Functionality
Side Service receives data from watch and forwards to backend via HTTP.

**Documentation:**
- **Side Service Introduction**: https://docs.zepp.com/docs/guides/framework/side-service/intro/
- **Side Service Registration**: https://docs.zepp.com/docs/guides/framework/side-service/register/
- **Fetch API**: https://docs.zepp.com/docs/reference/side-service-api/fetch/
- **Settings Storage API**: https://docs.zepp.com/docs/reference/side-service-api/settings-storage/

### Key Concepts
- `onRequest(req, res)`: handles requests from Device App
- `fetch()`: makes HTTP requests to backend
- `settingsStorage`: persistent key-value storage for configuration

---

## User Configuration (Optional)

If you want users to configure endpoint/token in Zepp app:

### Settings Storage
Store configuration like backend URL, client token, user preferences.

**Documentation:**
- **Settings Storage API**: https://docs.zepp.com/docs/reference/side-service-api/settings-storage/

API methods:
- `setItem(key, value)`: save setting
- `getItem(key)`: retrieve setting
- `addListener('change', callback)`: watch for changes

---

## Security

### Deduplication (backend side)
Backend should verify `event_id` and reject duplicates (user clicked 2×, BLE retry).

### Authentication
- Side Service sends `Authorization: Bearer TOKEN` in header,
- Backend verifies token and/or HMAC signature of payload.

**Best practices:**
- Store secrets server-side, not in client package
- Use short-lived tokens or HMAC signatures
- Implement rate limiting on backend

---

## Testing

### Official Simulator
Use official ZeppOS Simulator with Fetch API support.

**Documentation:**
- **Simulator Guide**: https://docs.zepp.com/docs/guides/tools/simulator/
- **Zepp CLI**: https://docs.zepp.com/docs/guides/tools/cli/

### Real Device Testing
1. Enable Developer Mode in Zepp app
2. Build with `zeus build` / `zeus preview`
3. Install on watch via Wi-Fi/USB

**Documentation:**
- **Developer Mode**: https://docs.zepp.com/docs/guides/tools/zepp-app/
- **Zeus CLI**: https://docs.zepp.com/docs/guides/tools/cli/

### Debugging Side Service
- Android: Android Studio logcat
- iOS: Xcode console

---

## Roadmap

### MVP (version 1.0)
- [x] Simple UI: screen + "Send" button
- [x] Payload with `event_id` + `timestamp`
- [x] Side Service forwards HTTP POST to VPS
- [x] Backend responds "listening" via Telegram

### Future Features
- [ ] Add sensor data (HR, steps, sleep) to payload
- [ ] Feedback on watch (toast/vibration after sending)
- [ ] Endpoint configuration in Zepp app Settings
- [ ] Background sending (Background Service) instead of only when app is open

---

## Useful Resources

### ZeppOS Documentation
- **Architecture**: https://docs.zepp.com/docs/guides/architecture/arc/
- **Quick Start**: https://docs.zepp.com/docs/guides/quick-start/
- **Side Service**: https://docs.zepp.com/docs/guides/framework/side-service/intro/
- **Device App API**: https://docs.zepp.com/docs/reference/device-app-api/
- **Side Service API**: https://docs.zepp.com/docs/reference/side-service-api/

### Examples and Tools
- **Official Samples**: https://github.com/zepp-health/zeppos-samples
- **Awesome ZeppOS**: https://github.com/zepp-health/awesome-zeppos
- **ZML Library**: https://github.com/zepp-health/zml
- **Community Discussion (health data)**: https://github.com/orgs/zepp-health/discussions/276

### Development Tools
- **Simulator**: https://docs.zepp.com/docs/guides/tools/simulator/
- **Zeus CLI**: https://docs.zepp.com/docs/guides/tools/cli/
- **Zepp App Developer Mode**: https://docs.zepp.com/docs/guides/tools/zepp-app/

---

## Backend Integration

Backend receives payload at `POST /api/ingest` endpoint.

**Request:**
```http
POST /api/ingest HTTP/1.1
Host: your-vps.com
Content-Type: application/json
Authorization: Bearer CLIENT_TOKEN

{
  "event_id": "1234567890-0.123",
  "timestamp": "2026-02-09T17:00:00Z",
  "source_device": "bip6",
  "type": "wake",
  "data": {}
}
```

**Response (success):**
```json
{
  "status": "ok",
  "message": "Telegram notification sent"
}
```

**Response (error):**
```json
{
  "status": "error",
  "message": "Invalid event_id or duplicate"
}
```

---

## Summary

This project is a **simple trigger** on watch that:
- Minimizes code on device (only UI + send),
- Moves all business logic to backend (Telegram, LLM, integrations),
- Enables easy future expansion (sensor data, configuration, background).

**Next step**: Backend on VPS (see: `backend-vps.md`).
