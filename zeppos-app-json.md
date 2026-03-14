---
inclusion: auto
---

# ZeppOS 5.0 - app.json Configuration Reference

## Overview

The `app.json` file in the project root provides global configuration for the entire mini-program. This is the most critical configuration file.

## Configuration Version

**IMPORTANT**: For ZeppOS 5.0 (API Level 4.0+), use `configVersion: "v3"`

```json
{
  "configVersion": "v3"
}
```

## Complete Structure

```json
{
  "configVersion": "v3",
  "app": { /* App metadata */ },
  "permissions": [ /* Required permissions */ ],
  "runtime": { /* Runtime configuration */ },
  "targets": { /* Device-specific config */ },
  "i18n": { /* Internationalization */ },
  "defaultLanguage": "en-US",
  "debug": false
}
```

## App Configuration

```json
{
  "app": {
    "appId": 28170,              // Unique app identifier
    "appName": "My App",         // App name
    "appType": "app",            // "app" or "watchface"
    "version": {
      "code": 1,                 // Integer version (increment each release)
      "name": "1.0.0"           // Semantic version (x.y.z)
    },
    "icon": "icon.png",          // Path to app icon
    "vender": "developer-name",  // Developer name
    "description": "App description"
  }
}
```

### App Type Values
- `"app"`: Mini Program application
- `"watchface"`: Watch face

## Permissions

List all required permissions. Common permissions for Bip 6:

```json
{
  "permissions": [
    "data:os.device.info",      // Device information
    "device:os.local_storage",  // Local storage access
    "data:user.hd.calorie",     // Calorie data
    "data:user.hd.step",        // Step count
    "data:user.hd.heart_rate",  // Heart rate
    "data:user.hd.sleep",       // Sleep data
    "data:user.hd.stress",      // Stress data
    "data:user.info",           // User profile
    "device:os.bg_service",     // Background service
    "device:os.alarm"           // Alarm access
  ]
}
```

## Runtime Configuration

```json
{
  "runtime": {
    "apiVersion": {
      "compatible": "4.0",  // Minimum compatible version
      "target": "4.0",      // Target SDK version
      "minVersion": "4.0"   // Minimum required version
    },
    "type": 0  // 0: QuickJS (.js), 1: C (.c), 2: Bytecode (.bin)
  }
}
```

## Targets Configuration (Bip 6)

The `targets` object defines device-specific configurations. The key name must match the subdirectory in `/assets`.

```json
{
  "targets": {
    "bip6": {
      "module": {
        "page": {
          "pages": [
            "page/gt/index",      // First page is entry point
            "page/gt/settings",
            "page/gt/details"
          ]
        },
        "app-side": {
          "path": "app-side/index"  // Optional: Side Service
        },
        "setting": {
          "path": "setting/index"   // Optional: Settings App
        },
        "app-widget": {
          "widgets": [
            {
              "path": "app-widget/index",
              "icon": "widget-icon.png",
              "name": "my-widget",
              "runtime": { "type": "js" }
            }
          ]
        },
        "secondary-widget": {
          "widgets": [
            {
              "path": "secondary-widget/index",
              "icon": "secondary-icon.png",
              "preview": "preview.png",
              "name": "my-secondary-widget",
              "runtime": { "type": "js" }
            }
          ]
        }
      },
      "platforms": [
        {
          "name": "bip6",
          "deviceSource": 9765120
        },
        {
          "name": "bip6-w",
          "deviceSource": 9765121
        },
        {
          "name": "bip6-2",
          "deviceSource": 10158337
        }
      ],
      "designWidth": 390  // Screen width for px() calculations
    }
  }
}
```

### Module Configuration Options

#### page (Required for apps)
```json
{
  "page": {
    "pages": [
      "page/gt/index"  // First page is the entry point
    ]
  }
}
```

#### app-side (Optional)
Side Service runs on companion phone app.
```json
{
  "app-side": {
    "path": "app-side/index"
  }
}
```

#### setting (Optional)
Settings interface in Zepp app.
```json
{
  "setting": {
    "path": "setting/index"
  }
}
```

#### app-widget (Optional)
Shortcut card widgets.
```json
{
  "app-widget": {
    "widgets": [
      {
        "path": "app-widget/index",
        "icon": "icon.png",
        "name": "widget-name",
        "runtime": { "type": "js" }
      }
    ]
  }
}
```

#### secondary-widget (Optional)
Secondary widgets (Bip 6 supports this).
```json
{
  "secondary-widget": {
    "widgets": [
      {
        "path": "secondary-widget/index",
        "icon": "icon.png",
        "preview": "preview.png",
        "name": "secondary-widget-name",
        "runtime": { "type": "js" }
      }
    ]
  }
}
```

#### watchface (Required for watchfaces)
```json
{
  "watchface": {
    "path": "watchface/index",
    "main": 1,        // Display on home (0: none, 1: yes)
    "editable": 1,    // Editable (0: no, 1: yes)
    "lockscreen": 0,  // Lock screen (0: none)
    "photoscreen": 0  // Photo watchface (0: no)
  }
}
```

## Platforms Configuration

For Bip 6, always include all three deviceSource values:

```json
{
  "platforms": [
    {
      "name": "bip6",
      "deviceSource": 9765120  // Mainland China version
    },
    {
      "name": "bip6-w",
      "deviceSource": 9765121  // International version
    },
    {
      "name": "bip6-2",
      "deviceSource": 10158337  // Alternative version
    }
  ]
}
```

### Platform Properties
- `name`: Device description (developer-defined)
- `deviceSource`: Device identifier (required)
- `st`: Screen shape - "s" (square), "r" (round), "b" (band)
- `sr`: Screen resolution - format "w{width}" (e.g., "w390")

## Design Width

The `designWidth` is used by the `px()` function for responsive sizing:

```json
{
  "designWidth": 390  // Bip 6 screen width
}
```

Usage in code:
```javascript
import { px } from '@zos/utils'

// If design is 390px wide and screen is 390px:
// px(100) returns 100

// If design is 390px wide and screen is 480px:
// px(100) returns 123 (scaled proportionally)
```

## Internationalization (i18n)

```json
{
  "i18n": {
    "en-US": {
      "appName": "My App"
    },
    "zh-CN": {
      "appName": "我的应用"
    },
    "es-ES": {
      "appName": "Mi Aplicación"
    }
  },
  "defaultLanguage": "en-US"
}
```

### Common Language Codes
- `en-US`: English (US)
- `zh-CN`: Chinese (Simplified)
- `zh-TW`: Chinese (Traditional)
- `es-ES`: Spanish
- `fr-FR`: French
- `de-DE`: German
- `ja-JP`: Japanese
- `ko-KR`: Korean
- `pt-BR`: Portuguese (Brazil)
- `ru-RU`: Russian

## Debug Mode

```json
{
  "debug": true  // Enable debugging (false for production)
}
```

## Complete Bip 6 Example

```json
{
  "configVersion": "v3",
  "app": {
    "appId": 28170,
    "appName": "Fitness Tracker",
    "appType": "app",
    "version": {
      "code": 1,
      "name": "1.0.0"
    },
    "icon": "icon.png",
    "vender": "MyCompany",
    "description": "Track your fitness goals"
  },
  "permissions": [
    "data:os.device.info",
    "device:os.local_storage",
    "data:user.hd.calorie",
    "data:user.hd.step"
  ],
  "runtime": {
    "apiVersion": {
      "compatible": "4.0",
      "target": "4.0",
      "minVersion": "4.0"
    }
  },
  "targets": {
    "bip6": {
      "module": {
        "page": {
          "pages": [
            "page/gt/index",
            "page/gt/stats"
          ]
        }
      },
      "platforms": [
        {
          "name": "bip6",
          "deviceSource": 9765120
        },
        {
          "name": "bip6-w",
          "deviceSource": 9765121
        },
        {
          "name": "bip6-2",
          "deviceSource": 10158337
        }
      ],
      "designWidth": 390
    }
  },
  "i18n": {
    "en-US": {
      "appName": "Fitness Tracker"
    },
    "zh-CN": {
      "appName": "健身追踪器"
    }
  },
  "defaultLanguage": "en-US"
}
```

## Common Mistakes to Avoid

1. **Wrong configVersion**: Use "v3" for ZeppOS 5.0, not "v2"
2. **Missing deviceSource**: Include all three Bip 6 deviceSource values
3. **Wrong designWidth**: Use 390 for Bip 6 (not 480)
4. **Missing permissions**: Declare all required permissions
5. **Wrong page paths**: Ensure paths match actual file locations
6. **Assets folder mismatch**: Target key must match assets subdirectory name

## Validation Checklist

- [ ] configVersion is "v3"
- [ ] appId is unique
- [ ] version.code increments with each release
- [ ] All required permissions are listed
- [ ] apiVersion matches ZeppOS 5.0 (4.0)
- [ ] All three Bip 6 deviceSource values included
- [ ] designWidth is 390
- [ ] First page in pages array is entry point
- [ ] Page paths match actual file structure
- [ ] Assets folder name matches target key
- [ ] defaultLanguage is set
- [ ] i18n includes at least en-US
