---
inclusion: auto
---

# ZeppOS 5.0 - Debugging Guide

## Development Workflow

### Standard Development Cycle

1. **Agent writes/modifies code**
2. **User runs**: `zeus dev`
3. **Simulator auto-refreshes** with changes
4. **User tests** functionality
5. **User reports issues** to agent
6. **Agent debugs and fixes**
7. **Repeat** until working

## Zeus CLI Commands

### Development Mode

```bash
# Start development with auto-refresh
cd hello-world
zeus dev
```

This command:
- Compiles the project
- Connects to simulator
- Watches for file changes
- Auto-refreshes on save

### Check Status

```bash
# View connection status
zeus status
```

Shows:
- Login status
- Simulator connection
- User information

### Bridge Mode

```bash
# Enable bridge mode for advanced debugging
zeus bridge
```

Bridge mode provides:
- Real-time device connection
- Screenshot capability
- Enhanced logging

### Preview on Real Device

```bash
# Generate QR code for device installation
zeus preview
```

Steps:
1. Select target device (bip6)
2. QR code appears in terminal
3. Open Zepp app → Developer Mode
4. Scan QR code
5. App installs on watch

### Build Production Package

```bash
# Build .zab installer
zeus build
```

Output: `dist/` directory contains `.zab` file

## Simulator Usage

### Opening Simulator

1. Launch ZeppOS Simulator
2. Click "Device Simulator" button
3. Select "Amazfit Bip 6" from dropdown
4. Device simulator window opens

### Simulator Controls

#### Physical Keys (Keyboard)
- **HOME**: Home key (fn + ← on Mac) - Go to app list/watchface
- **SHORTCUT**: End key (fn + → on Mac)
- **SELECT**: Enter
- **BACK**: Delete
- **UP/DOWN**: Arrow keys ↑↓
- **Digital Crown**: Mouse wheel

#### Simulator Windows
1. **Device Simulator**: Main watch display
2. **Console**: View logs and errors
3. **Settings App Simulator**: Test settings interface
4. **Side Service Logs**: Companion app logs

### Console Features

- **Real-time logs**: See all console.log() output
- **Filter by level**: Info, Warning, Error
- **Search logs**: Find specific messages
- **Clear console**: Reset log view

## Logging Best Practices

### Using Logger

```javascript
import { log as Logger } from '@zos/utils';

const logger = Logger.getLogger('page-name');

Page({
  build() {
    logger.log('Page build started');
    
    try {
      this.buildUI();
      logger.log('UI built successfully');
    } catch (error) {
      logger.error('Build failed:', error);
    }
  },
  
  handleClick() {
    logger.log('Button clicked');
  }
});
```

### Log Levels

```javascript
logger.log('Info message');      // General information
logger.debug('Debug message');   // Detailed debugging
logger.warn('Warning message');  // Potential issues
logger.error('Error message');   // Errors and exceptions
```

### Structured Logging

```javascript
// Log with context
logger.log('User action', {
  action: 'button_click',
  page: 'home',
  timestamp: Date.now()
});

// Log data structures
logger.log('Loaded data:', JSON.stringify(data));

// Log function entry/exit
function processData(data) {
  logger.log('processData: entry', data);
  
  const result = /* processing */;
  
  logger.log('processData: exit', result);
  return result;
}
```

## Common Issues and Solutions

### Issue 1: Simulator Not Connecting

**Symptoms:**
- `zeus dev` runs but simulator shows nothing
- "Waiting for connection" message

**Solutions:**
1. Check simulator is running
2. Verify "Device Simulator" is open (not just main window)
3. Restart simulator
4. Restart `zeus dev`
5. Check virtual network card (Windows/Mac)

### Issue 2: Page Not Displaying

**Symptoms:**
- Blank screen in simulator
- No errors in console

**Debug Steps:**
```javascript
Page({
  onInit() {
    console.log('onInit called');  // Check if page loads
  },
  
  build() {
    console.log('build called');   // Check if build runs
    
    try {
      this.buildUI();
      console.log('buildUI completed');
    } catch (error) {
      console.error('buildUI error:', error);
    }
  },
  
  buildUI() {
    console.log('Creating widgets...');
    
    const widget = createWidget(widget.TEXT, {
      x: px(0),
      y: px(100),
      w: px(390),
      h: px(50),
      text: 'Test'
    });
    
    console.log('Widget created:', widget);
  }
});
```

### Issue 3: Widget Not Visible

**Common Causes:**
1. **Wrong coordinates**: Widget positioned off-screen
2. **Wrong dimensions**: Width/height too small
3. **Color mismatch**: Widget color same as background
4. **Z-order**: Widget behind another widget

**Debug:**
```javascript
// Test with high-contrast, centered widget
const testWidget = createWidget(widget.FILL_RECT, {
  x: px(50),
  y: px(50),
  w: px(290),
  h: px(350),
  color: 0xff0000  // Bright red - easy to see
});

console.log('Test widget created at:', {
  x: px(50),
  y: px(50),
  w: px(290),
  h: px(350)
});
```

### Issue 4: Click Not Working

**Debug Steps:**
```javascript
const button = createWidget(widget.BUTTON, {
  x: px(95),
  y: px(250),
  w: px(200),
  h: px(60),
  text: 'Click Me',
  click_func: () => {
    console.log('Button clicked!');  // Add logging
    
    try {
      this.handleClick();
    } catch (error) {
      console.error('Click handler error:', error);
    }
  }
});

console.log('Button created:', button);
```

### Issue 5: Data Not Persisting

**Debug Storage:**
```javascript
import { localStorage } from '@zos/storage';

// Save with logging
function saveData(key, value) {
  console.log('Saving:', key, value);
  
  try {
    localStorage.setItem(key, value);
    console.log('Saved successfully');
    
    // Verify
    const retrieved = localStorage.getItem(key);
    console.log('Retrieved:', retrieved);
    
    if (retrieved !== value) {
      console.error('Data mismatch!');
    }
  } catch (error) {
    console.error('Save error:', error);
  }
}

// Load with logging
function loadData(key) {
  console.log('Loading:', key);
  
  try {
    const value = localStorage.getItem(key);
    console.log('Loaded:', value);
    return value;
  } catch (error) {
    console.error('Load error:', error);
    return null;
  }
}
```

### Issue 6: Sensor Data Not Updating

**Debug Sensors:**
```javascript
import { HeartRate } from '@zos/sensor';

const heartRate = new HeartRate();

// Check if sensor is available
console.log('HeartRate sensor:', heartRate);

// Get current value
const current = heartRate.getCurrent();
console.log('Current heart rate:', current);

// Listen to changes with logging
heartRate.onChange((value) => {
  console.log('Heart rate changed:', value);
  console.log('Timestamp:', Date.now());
});

// Verify listener is registered
console.log('Listener registered');
```

### Issue 7: Navigation Not Working

**Debug Router:**
```javascript
import { push } from '@zos/router';

function navigateToPage() {
  console.log('Navigating to details page...');
  
  try {
    push({
      url: 'page/gt/details',
      params: {
        id: 123
      }
    });
    console.log('Navigation called');
  } catch (error) {
    console.error('Navigation error:', error);
  }
}

// In target page
Page({
  onInit(params) {
    console.log('Details page onInit');
    console.log('Received params:', params);
    
    if (!params || !params.id) {
      console.error('Missing params!');
    }
  }
});
```

## Performance Debugging

### Measure Execution Time

```javascript
function measureTime(label, fn) {
  const start = Date.now();
  
  const result = fn();
  
  const end = Date.now();
  console.log(`${label}: ${end - start}ms`);
  
  return result;
}

// Usage
Page({
  build() {
    measureTime('Build UI', () => {
      this.buildUI();
    });
    
    measureTime('Load Data', () => {
      this.loadData();
    });
  }
});
```

### Memory Usage

```javascript
// Log object sizes
function logObjectSize(label, obj) {
  const json = JSON.stringify(obj);
  const bytes = new Blob([json]).size;
  console.log(`${label} size: ${bytes} bytes`);
}

// Usage
const data = { /* large object */ };
logObjectSize('User data', data);
```

## Testing Strategies

### Unit Testing Pure Functions

```javascript
// utils/calculator.js
export function add(a, b) {
  return a + b;
}

export function multiply(a, b) {
  return a * b;
}

// Can be tested with Jest without simulator
// test/calculator.test.js
import { add, multiply } from '../utils/calculator';

test('add function', () => {
  expect(add(2, 3)).toBe(5);
});
```

### Integration Testing in Simulator

1. Run `zeus dev`
2. Manually test each feature
3. Check console for errors
4. Verify UI updates
5. Test navigation flow
6. Test data persistence

### Testing Checklist

- [ ] App launches successfully
- [ ] All pages load without errors
- [ ] Buttons respond to clicks
- [ ] Navigation works correctly
- [ ] Data saves and loads
- [ ] Sensors provide data
- [ ] UI updates properly
- [ ] No console errors
- [ ] Performance is acceptable
- [ ] Works on real device

## Debugging Workflow Example

### Problem: Button click not working

**Step 1: Add logging**
```javascript
const button = createWidget(widget.BUTTON, {
  x: px(95),
  y: px(250),
  w: px(200),
  h: px(60),
  text: 'Click Me',
  click_func: () => {
    console.log('=== BUTTON CLICKED ===');
  }
});
console.log('Button created:', button);
```

**Step 2: Run `zeus dev`**
- Save file
- Check simulator console
- Click button in simulator

**Step 3: Verify**
- If "Button created" appears → Button was created
- If "BUTTON CLICKED" appears → Click handler works
- If nothing appears → Check page is loading

**Step 4: Fix issues**
- No "Button created" → Check build() is called
- No "BUTTON CLICKED" → Check button position/size
- Error in console → Fix the error

**Step 5: Test again**
- Verify fix works
- Remove debug logging
- Test other scenarios

## Advanced Debugging

### Inspect Widget Properties

```javascript
const widget = createWidget(widget.TEXT, {
  x: px(0),
  y: px(100),
  w: px(390),
  h: px(50),
  text: 'Hello'
});

// Log all properties
console.log('Widget properties:', {
  x: px(0),
  y: px(100),
  w: px(390),
  h: px(50),
  text: 'Hello'
});

// Get property
const text = widget.getProperty(widget.PROP_TEXT);
console.log('Current text:', text);
```

### Debug State Changes

```javascript
Page({
  state: {
    counter: 0
  },
  
  setState(newState) {
    console.log('State before:', JSON.stringify(this.state));
    
    Object.assign(this.state, newState);
    
    console.log('State after:', JSON.stringify(this.state));
  },
  
  increment() {
    this.setState({ counter: this.state.counter + 1 });
  }
});
```

### Conditional Debugging

```javascript
const DEBUG = true;  // Toggle debugging

function debug(...args) {
  if (DEBUG) {
    console.log('[DEBUG]', ...args);
  }
}

Page({
  build() {
    debug('Building page...');
    this.buildUI();
    debug('Page built');
  }
});
```

## Error Messages Reference

### Common Error Messages

1. **"Cannot read property of undefined"**
   - Accessing property on null/undefined object
   - Check object exists before accessing

2. **"Widget not found"**
   - Invalid widget type
   - Check import statement

3. **"Invalid coordinates"**
   - Negative or NaN coordinates
   - Verify px() calculations

4. **"Permission denied"**
   - Missing permission in app.json
   - Add required permission

5. **"Page not found"**
   - Wrong page path in router
   - Check path matches app.json

## Best Practices Summary

1. **Always use logging** during development
2. **Test incrementally** - don't write everything at once
3. **Use simulator console** - it's your best friend
4. **Check coordinates** - most UI issues are positioning
5. **Verify permissions** - add to app.json first
6. **Clean up resources** - prevent memory leaks
7. **Handle errors** - use try/catch blocks
8. **Test on real device** - simulator isn't perfect
9. **Read console output** - errors tell you what's wrong
10. **Ask for help** - describe what you see in console
