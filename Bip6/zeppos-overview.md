---
inclusion: auto
---

# ZeppOS 5.0 Development Guide - Overview

## Introduction

This documentation provides comprehensive guidance for developing mini-programs for ZeppOS 5.0 on the Amazfit Bip 6 smartwatch. The agent will code while the user tests using `zeus dev` command.

## ZeppOS Architecture

ZeppOS uses a JavaScript-based framework following ES6 standards. The development workflow involves:

1. **Agent codes** - AI assistant writes and modifies code
2. **User tests** - Developer runs `zeus dev` and tests in simulator
3. **Agent debugs** - AI assistant helps troubleshoot issues

## Key Concepts

### Mini Program Structure
- **Device App**: Runs on the watch (JavaScript ES6)
- **Side Service**: Companion service on phone (optional)
- **Settings App**: Configuration interface (optional)
- **Widgets**: Shortcut cards and secondary widgets (optional)

### Development Tools
- **Zeus CLI**: Command-line tool for building and previewing
- **Simulator**: Cross-platform device emulator
- **Bridge Mode**: Real-time debugging connection

## Amazfit Bip 6 Specifications

```json
{
  "deviceName": "Amazfit Bip 6",
  "deviceSource": [9765120, 9765121, 10158337],
  "screenShape": "Square",
  "screenRadius": 86,
  "screenResolution": "390 x 450",
  "physicalKeys": 2,
  "apiLevel": "4.2",
  "zeppOSVersion": "5.0",
  "secondaryWidgetSupport": true
}
```

## Project Structure

```
project-root/
├── app.js                 # Mini Program entry point
├── app.json              # Configuration file
├── assets/               # Resources (images, fonts)
│   └── bip6/            # Device-specific assets
├── page/                 # Application pages
│   ├── index.js         # Page logic
│   ├── index.layout.js  # Page UI structure
│   └── i18n/            # Translations
├── utils/                # Utility functions
├── app-side/            # Side Service (optional)
├── setting/             # Settings App (optional)
└── package.json         # Dependencies
```

## Development Workflow

1. **Create Project**: `zeus create project-name`
2. **Development**: `zeus dev` (auto-refresh on changes)
3. **Preview on Device**: `zeus preview` (generates QR code)
4. **Build Package**: `zeus build` (creates .zab installer)

## Best Practices

### Code Organization
- Separate structure, style, and behavior
- Use `page.js` for logic
- Use `page.layout.js` for UI structure
- Use `page.styles.js` for styling
- Create classes for complex logic

### Performance
- Use absolute coordinates for widget positioning
- Optimize image assets for screen resolution
- Minimize API calls
- Cache data when possible

### Testing
- Test pure JavaScript functions with Jest
- Use simulator for UI testing
- Test on real device before release
- Verify all screen interactions

## Common Commands

```bash
# Create new project
zeus create my-app

# Start development with auto-refresh
zeus dev

# Login to platform
zeus login

# Preview on real device (QR code)
zeus preview

# Build production package
zeus build

# Check status
zeus status

# Enable bridge mode for debugging
zeus bridge
```

## Debugging

### Simulator Console
- View logs in real-time
- Filter by log level
- Monitor sensor data
- Mock user settings

### Physical Keys Simulation
- HOME: Home key (fn + ← on Mac)
- SHORTCUT: End key (fn + → on Mac)
- SELECT: Enter
- BACK: Delete
- UP/DOWN: Arrow keys
- Digital Crown: Mouse wheel

## Resources

- Official Docs: https://docs.zepp.com/
- Device List: https://docs.zepp.com/docs/reference/related-resources/device-list/
- API Reference: https://docs.zepp.com/docs/reference/
- Design Guidelines: https://docs.zepp.com/docs/designs/

## Next Steps

Refer to the following documentation files:
- `zeppos-app-json.md` - Configuration file reference
- `zeppos-api-guide.md` - API usage and examples
- `zeppos-debugging.md` - Debugging techniques
- `zeppos-best-practices.md` - Development best practices
