---
inclusion: auto
---

# Technology Stack

## Platform

- **Framework**: ZeppOS 5.0 (JavaScript ES6)
- **Target Device**: Amazfit Bip 6
- **API Level**: 4.0+
- **Config Version**: v3

## Build System

### Zeus CLI

Primary development tool for ZeppOS applications.

**Common Commands:**
```bash
# Development with auto-refresh
zeus dev

# Build production package
zeus build

# Generate QR code for device preview
zeus preview

# Check connection status
zeus status

# Enable bridge mode for debugging
zeus bridge
```

### Quick Deployment

Use the provided deployment script:
```bash
./deploy.sh
```

This script runs `zeus build` followed by `zeus dev`.

## Core Libraries & APIs

### UI Framework
- `@zos/ui` - Widget creation (TEXT, BUTTON, FILL_RECT, etc.)
- `@zos/utils` - Utilities (px conversion, logging)

### Media & Recording
- `@zos/media` - Audio codec (Opus format)
- `@zos/sensor` - Recorder sensor, Vibrator

### Data & Storage
- `@zos/storage` - LocalStorage for persistent settings
- `@zos/fs` - File system operations (rmSync)

### Communication
- `@zos/ble` - TransferFile for BLE file transfer

### Sensors
- `@zos/sensor` - Geolocation, heart rate, steps (optional tracking)

### Interaction
- `@zos/interaction` - Key events, toast notifications

## Project Configuration

### package.json
```json
{
  "scripts": {
    "dev": "zeus dev",
    "build": "zeus build",
    "preview": "zeus preview"
  }
}
```

### app.json
Critical configuration file containing:
- App metadata (appId, version, icon)
- Permissions (recorder, file system, sensors, BLE)
- Runtime API version
- Target platforms (bip6, bip6-w, bip6-2)
- Page routes

## Required Permissions

The app requires these permissions in `app.json`:
- `device:os.device.info` - Device information
- `device:hardware.recorder` - Audio recording
- `data:user.hd.step` - Step count data
- `data:user.hd.heart_rate` - Heart rate data
- `device:os.geolocation` - GPS location
- `device:os.fs` - File system access
- `device:os.local_storage` - Local storage (CRITICAL)

## Development Workflow

1. **Code** - Modify JavaScript files
2. **Build** - Run `zeus dev` (auto-refresh enabled)
3. **Test** - Use ZeppOS Simulator
4. **Debug** - Check console logs
5. **Iterate** - Make changes, auto-refresh updates

## Testing

- **Simulator**: Primary testing environment
- **Physical Keys**: Simulated via keyboard shortcuts
- **Logging**: Extensive console.log throughout codebase
- **Real Device**: Use `zeus preview` for QR code deployment

## File Formats

- **Audio**: Opus codec (`.opus` files)
- **Storage**: `data://` protocol for app-specific storage
- **Transfer**: BLE file transfer via TransferFile API

## Code Style

- ES6 JavaScript
- Page-based architecture
- Extensive logging for debugging
- Try-catch error handling
- Graceful degradation for optional features
