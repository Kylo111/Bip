# ZeppOS 5.0 Documentation for AI Agent

## Overview

This documentation provides comprehensive guidance for developing mini-programs for ZeppOS 5.0 on the Amazfit Bip 6 smartwatch. The documentation is designed to be used by an AI agent to assist developers in creating and debugging ZeppOS applications.

## Documentation Files

Copy all these files to `.kiro/steering/` directory to enable automatic context loading for the AI agent.

### 1. zeppos-overview.md
**Purpose**: High-level introduction to ZeppOS development
**Contents**:
- ZeppOS architecture overview
- Development workflow
- Bip 6 specifications
- Project structure
- Common commands
- Debugging basics
- Resources and links

**When to use**: Starting a new project or getting familiar with ZeppOS

### 2. zeppos-app-json.md
**Purpose**: Complete reference for app.json configuration
**Contents**:
- Configuration structure
- All configuration options explained
- Bip 6 specific settings
- Permissions list
- Module configuration
- Platform configuration
- Internationalization
- Complete examples
- Common mistakes
- Validation checklist

**When to use**: Creating or modifying app.json, adding permissions, configuring targets

### 3. zeppos-api-guide.md
**Purpose**: API reference and usage examples
**Contents**:
- Core framework APIs (App, Page)
- UI widgets (TEXT, BUTTON, IMG, etc.)
- Navigation (Router)
- Data storage (localStorage, file system)
- Sensors (heart rate, steps, calories)
- Time and date
- Device information
- Vibration
- Internationalization
- Logging
- Best practices for each API

**When to use**: Implementing features, using sensors, creating UI, handling data

### 4. zeppos-debugging.md
**Purpose**: Debugging techniques and troubleshooting
**Contents**:
- Development workflow
- Zeus CLI commands
- Simulator usage
- Logging best practices
- Common issues and solutions
- Performance debugging
- Testing strategies
- Debugging workflow examples
- Error messages reference

**When to use**: Troubleshooting issues, debugging code, testing applications

### 5. zeppos-best-practices.md
**Purpose**: Code organization and design patterns
**Contents**:
- Project structure recommendations
- Code organization patterns
- Separation of concerns
- Reusable services
- Utility functions
- UI best practices
- Performance optimization
- Error handling patterns
- Testing patterns
- Documentation guidelines

**When to use**: Structuring code, refactoring, optimizing performance

### 6. zeppos-quick-start.md
**Purpose**: Quick reference and common patterns
**Contents**:
- Agent instructions
- Creating new pages
- Common UI patterns
- Data patterns
- Navigation patterns
- Debugging patterns
- Complete example app
- Testing workflow
- Agent checklist

**When to use**: Quick reference, implementing common features, starting new pages

## Installation

### For AI Agent (Kiro)

1. Copy all `.md` files to `.kiro/steering/` directory:
```bash
cp zeppos-*.md .kiro/steering/
cp README-DOCUMENTATION.md .kiro/steering/
```

2. The files with `inclusion: auto` front-matter will be automatically loaded into the agent's context.

### For Manual Reference

Keep these files in the project root or a `docs/` directory for manual reference.

## Usage Guide

### For Developers

When working with the AI agent:

1. **Start with clear requirements**: "Create a page that shows heart rate and step count"
2. **Let the agent code**: The agent will write the code following best practices
3. **Test with zeus dev**: Run `zeus dev` to test in simulator
4. **Report issues clearly**: "The button doesn't respond when clicked" or "Heart rate shows 0"
5. **Iterate**: The agent will debug and fix issues

### For AI Agent

When assisting with ZeppOS development:

1. **Check app.json first**: Verify configuration is correct for Bip 6
2. **Use the documentation**: Reference the appropriate .md file for the task
3. **Follow patterns**: Use the patterns from zeppos-quick-start.md
4. **Add logging**: Always add console.log for debugging
5. **Test incrementally**: User will test with `zeus dev`
6. **Debug systematically**: Use zeppos-debugging.md for troubleshooting

## Quick Reference

### Bip 6 Specifications
- Screen: 390 x 450 pixels (square)
- API Level: 4.2
- ZeppOS Version: 5.0
- deviceSource: 9765120, 9765121, 10158337
- designWidth: 390

### Essential Configuration (app.json)
```json
{
  "configVersion": "v3",
  "runtime": {
    "apiVersion": {
      "compatible": "4.0",
      "target": "4.0",
      "minVersion": "4.0"
    }
  },
  "targets": {
    "bip6": {
      "platforms": [
        { "name": "bip6", "deviceSource": 9765120 },
        { "name": "bip6-w", "deviceSource": 9765121 },
        { "name": "bip6-2", "deviceSource": 10158337 }
      ],
      "designWidth": 390
    }
  }
}
```

### Common Commands
```bash
zeus dev        # Development with auto-refresh
zeus preview    # Generate QR code for device
zeus build      # Build production package
zeus status     # Check connection status
```

### Essential Imports
```javascript
import { createWidget, widget, align, text_style } from '@zos/ui';
import { px } from '@zos/utils';
import { push, back } from '@zos/router';
import { localStorage } from '@zos/storage';
import { log as Logger } from '@zos/utils';
```

## Documentation Structure

```
Documentation/
├── README-DOCUMENTATION.md     # This file
├── zeppos-overview.md          # Introduction and overview
├── zeppos-app-json.md          # Configuration reference
├── zeppos-api-guide.md         # API reference
├── zeppos-debugging.md         # Debugging guide
├── zeppos-best-practices.md    # Patterns and practices
└── zeppos-quick-start.md       # Quick reference
```

## Contributing

When updating documentation:

1. Keep examples practical and tested
2. Include code snippets for clarity
3. Add logging examples for debugging
4. Update the checklist sections
5. Cross-reference related sections
6. Test examples in simulator

## Resources

### Official Documentation
- Main docs: https://docs.zepp.com/
- API Reference: https://docs.zepp.com/docs/reference/
- Device List: https://docs.zepp.com/docs/reference/related-resources/device-list/
- Design Guidelines: https://docs.zepp.com/docs/designs/

### Tools
- Zeus CLI: Command-line development tool
- ZeppOS Simulator: Cross-platform device emulator
- Zepp App: Mobile app for device management

### Community
- Official Forums: Check Zepp OS developer community
- GitHub: Sample projects and examples

## Version Information

- **Documentation Version**: 1.0
- **ZeppOS Version**: 5.0
- **API Level**: 4.0+
- **Target Device**: Amazfit Bip 6
- **Last Updated**: 2024

## License

This documentation is created for educational and development purposes. ZeppOS and related trademarks are property of their respective owners.

## Support

For issues with:
- **Documentation**: Report unclear or incorrect information
- **ZeppOS Platform**: Refer to official Zepp OS documentation
- **Development Tools**: Check Zeus CLI and Simulator documentation
- **Device Issues**: Contact Amazfit/Zepp support

## Changelog

### Version 1.0 (Initial Release)
- Complete ZeppOS 5.0 documentation
- Bip 6 specific configuration
- API reference and examples
- Debugging guide
- Best practices and patterns
- Quick start guide

---

**Note**: This documentation is designed to work with AI agents (like Kiro) that support steering files with automatic inclusion. Place all files in `.kiro/steering/` directory for automatic context loading.
