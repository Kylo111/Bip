# PTT (Push-To-Talk) App for ZeppOS

A Push-To-Talk application for Amazfit Bip 6 smartwatch running ZeppOS 5.0.

## Project Structure

```
ptt-app/
├── app.json              # App configuration with permissions
├── page/
│   └── index.js         # Main page (all logic for MVP)
├── utils/               # Optional utility functions
├── assets/              # App assets (icons, images)
├── deploy.sh            # Quick deployment script
├── package.json         # NPM configuration
├── jsconfig.json        # JavaScript configuration
└── global.d.ts          # TypeScript definitions
```

## Configuration

### Device Target
- **Device**: Amazfit Bip 6
- **Screen**: 390 x 450 pixels
- **API Level**: 4.0
- **ZeppOS Version**: 5.0

### Permissions
The app requires the following permissions:
- `device:os.device.info` - Device information
- `device:hardware.recorder` - Audio recording
- `data:user.hd.step` - Step count data
- `data:user.hd.heart_rate` - Heart rate data
- `device:os.geolocation` - GPS location
- `device:os.fs` - File system access
- `device:os.local_storage` - Local storage (CRITICAL)

## Development

### Prerequisites
- Zeus CLI installed
- ZeppOS Simulator

### Quick Start

1. **Install dependencies** (if needed):
   ```bash
   npm install
   ```

2. **Deploy to emulator**:
   ```bash
   ./deploy.sh
   ```

   Or manually:
   ```bash
   zeus build
   zeus dev
   ```

### Development Commands

```bash
zeus dev        # Development with auto-refresh
zeus build      # Build production package
zeus preview    # Generate QR code for device
zeus status     # Check connection status
```

## Features (MVP)

- ✅ Press and hold key to record audio
- ✅ Automatic file transfer to companion app
- ✅ Optional workout tracking data collection
- ✅ Optional confirmation before sending
- ✅ Progress tracking during transfer
- ✅ Persistent toggle settings

## Implementation Status

See `tasks.md` in `.kiro/specs/ptt-app/` for detailed implementation plan.

## License

MIT
