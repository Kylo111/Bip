---
inclusion: auto
---

# ZeppOS 5.0 - Quick Start Guide

## Agent Instructions

When the user asks you to create or modify ZeppOS apps:

1. **Always check app.json first** - Verify configuration is correct for Bip 6
2. **Use the existing project structure** - Don't create new folders unnecessarily
3. **Follow the patterns** in this documentation
4. **Add logging** to help with debugging
5. **Test incrementally** - User will run `zeus dev` to test

## Creating a New Page

### Step 1: Add page to app.json

```json
{
  "targets": {
    "bip6": {
      "module": {
        "page": {
          "pages": [
            "page/gt/index",
            "page/gt/new-page"  // Add new page here
          ]
        }
      }
    }
  }
}
```

### Step 2: Create page file

**page/gt/new-page.js**
```javascript
import { createWidget, widget, align } from '@zos/ui';
import { px } from '@zos/utils';
import { log as Logger } from '@zos/utils';

const logger = Logger.getLogger('new-page');

Page({
  state: {
    // Page state here
  },
  
  onInit(params) {
    logger.log('Page initialized with params:', params);
  },
  
  build() {
    logger.log('Building page...');
    this.buildUI();
  },
  
  buildUI() {
    // Title
    createWidget(widget.TEXT, {
      x: px(0),
      y: px(80),
      w: px(390),
      h: px(60),
      text: 'New Page',
      text_size: px(42),
      color: 0xffffff,
      align_h: align.CENTER_H,
      align_v: align.CENTER_V
    });
    
    // Back button
    createWidget(widget.BUTTON, {
      x: px(95),
      y: px(350),
      w: px(200),
      h: px(60),
      text: 'Back',
      text_size: px(24),
      radius: px(30),
      normal_color: 0x0086d9,
      press_color: 0x0077c0,
      click_func: () => {
        logger.log('Back button clicked');
        back();
      }
    });
  },
  
  onDestroy() {
    logger.log('Page destroyed');
  }
});
```

### Step 3: Navigate to page

```javascript
import { push } from '@zos/router';

// From another page
push({
  url: 'page/gt/new-page',
  params: {
    id: 123
  }
});
```

## Common UI Patterns

### Pattern: Simple Text Display

```javascript
Page({
  build() {
    createWidget(widget.TEXT, {
      x: px(20),
      y: px(100),
      w: px(350),
      h: px(50),
      text: 'Hello World',
      text_size: px(32),
      color: 0xffffff
    });
  }
});
```

### Pattern: Button with Action

```javascript
Page({
  state: {
    counter: 0,
    textWidget: null
  },
  
  build() {
    // Display counter
    this.state.textWidget = createWidget(widget.TEXT, {
      x: px(0),
      y: px(150),
      w: px(390),
      h: px(60),
      text: '0',
      text_size: px(48),
      color: 0xffffff,
      align_h: align.CENTER_H
    });
    
    // Increment button
    createWidget(widget.BUTTON, {
      x: px(95),
      y: px(250),
      w: px(200),
      h: px(60),
      text: 'Increment',
      radius: px(30),
      normal_color: 0x0086d9,
      press_color: 0x0077c0,
      click_func: () => {
        this.state.counter++;
        this.state.textWidget.setProperty(widget.PROP_MORE, {
          text: String(this.state.counter)
        });
      }
    });
  }
});
```

### Pattern: List of Items

```javascript
Page({
  state: {
    items: ['Apple', 'Banana', 'Cherry', 'Date', 'Elderberry']
  },
  
  build() {
    const list = createWidget(widget.SCROLL_LIST, {
      x: px(0),
      y: px(100),
      w: px(390),
      h: px(350),
      item_height: px(80),
      item_count: this.state.items.length,
      item_click_func: (list, index) => {
        console.log(`Clicked: ${this.state.items[index]}`);
      }
    });
    
    list.setProperty(widget.PROP_MORE, {
      item_config: (item, index) => {
        item.createWidget(widget.TEXT, {
          x: px(20),
          y: px(0),
          w: px(350),
          h: px(80),
          text: this.state.items[index],
          text_size: px(28),
          color: 0xffffff
        });
      }
    });
  }
});
```

### Pattern: Image Display

```javascript
Page({
  build() {
    createWidget(widget.IMG, {
      x: px(145),
      y: px(150),
      w: px(100),
      h: px(100),
      src: 'icon.png',
      auto_scale: true
    });
  }
});
```

### Pattern: Progress Circle

```javascript
Page({
  state: {
    progress: 0,
    arcWidget: null
  },
  
  build() {
    // Background circle
    createWidget(widget.CIRCLE, {
      center_x: px(195),
      center_y: px(225),
      radius: px(100),
      color: 0x333333,
      alpha: 100
    });
    
    // Progress arc
    this.state.arcWidget = createWidget(widget.ARC, {
      x: px(95),
      y: px(125),
      w: px(200),
      h: px(200),
      start_angle: 0,
      end_angle: 0,
      color: 0x00ff00,
      line_width: px(12)
    });
    
    // Update button
    createWidget(widget.BUTTON, {
      x: px(95),
      y: px(350),
      w: px(200),
      h: px(60),
      text: 'Add 10%',
      radius: px(30),
      normal_color: 0x0086d9,
      click_func: () => {
        this.state.progress = Math.min(100, this.state.progress + 10);
        const angle = (this.state.progress / 100) * 360;
        this.state.arcWidget.setProperty(widget.PROP_MORE, {
          end_angle: angle
        });
      }
    });
  }
});
```

### Pattern: Card Layout

```javascript
Page({
  build() {
    // Card background
    createWidget(widget.FILL_RECT, {
      x: px(20),
      y: px(100),
      w: px(350),
      h: px(200),
      radius: px(16),
      color: 0x222222
    });
    
    // Card title
    createWidget(widget.TEXT, {
      x: px(40),
      y: px(120),
      w: px(310),
      h: px(40),
      text: 'Card Title',
      text_size: px(32),
      color: 0xffffff
    });
    
    // Card content
    createWidget(widget.TEXT, {
      x: px(40),
      y: px(170),
      w: px(310),
      h: px(100),
      text: 'Card content goes here',
      text_size: px(24),
      color: 0xcccccc,
      text_style: text_style.WRAP
    });
  }
});
```

## Data Patterns

### Pattern: Save and Load Data

```javascript
import { localStorage } from '@zos/storage';

Page({
  state: {
    data: null
  },
  
  build() {
    this.loadData();
    this.buildUI();
  },
  
  loadData() {
    try {
      const stored = localStorage.getItem('my_data');
      this.state.data = stored ? JSON.parse(stored) : this.getDefaultData();
    } catch (error) {
      console.error('Load error:', error);
      this.state.data = this.getDefaultData();
    }
  },
  
  saveData() {
    try {
      localStorage.setItem('my_data', JSON.stringify(this.state.data));
      console.log('Data saved');
    } catch (error) {
      console.error('Save error:', error);
    }
  },
  
  getDefaultData() {
    return {
      counter: 0,
      settings: {}
    };
  },
  
  onDestroy() {
    this.saveData();
  }
});
```

### Pattern: Sensor Data Display

```javascript
import { HeartRate, Step } from '@zos/sensor';

Page({
  state: {
    heartRate: null,
    step: null,
    hrWidget: null,
    stepWidget: null
  },
  
  build() {
    this.state.heartRate = new HeartRate();
    this.state.step = new Step();
    
    this.buildUI();
    this.startMonitoring();
  },
  
  buildUI() {
    // Heart rate display
    this.state.hrWidget = createWidget(widget.TEXT, {
      x: px(0),
      y: px(150),
      w: px(390),
      h: px(60),
      text: 'HR: --',
      text_size: px(36),
      color: 0xff0000,
      align_h: align.CENTER_H
    });
    
    // Step count display
    this.state.stepWidget = createWidget(widget.TEXT, {
      x: px(0),
      y: px(220),
      w: px(390),
      h: px(60),
      text: 'Steps: --',
      text_size: px(36),
      color: 0x00ff00,
      align_h: align.CENTER_H
    });
  },
  
  startMonitoring() {
    // Initial values
    this.updateDisplay();
    
    // Listen to heart rate changes
    this.state.heartRate.onChange((value) => {
      this.updateDisplay();
    });
  },
  
  updateDisplay() {
    const hr = this.state.heartRate.getCurrent();
    const steps = this.state.step.getCurrent();
    
    this.state.hrWidget.setProperty(widget.PROP_MORE, {
      text: `HR: ${hr}`
    });
    
    this.state.stepWidget.setProperty(widget.PROP_MORE, {
      text: `Steps: ${steps}`
    });
  },
  
  onDestroy() {
    this.state.heartRate.offChange();
  }
});
```

## Navigation Patterns

### Pattern: Multi-Page App

**page/gt/index.js** (Home)
```javascript
import { push } from '@zos/router';

Page({
  build() {
    createWidget(widget.TEXT, {
      x: px(0),
      y: px(80),
      w: px(390),
      h: px(60),
      text: 'Home',
      text_size: px(42),
      color: 0xffffff,
      align_h: align.CENTER_H
    });
    
    createWidget(widget.BUTTON, {
      x: px(95),
      y: px(200),
      w: px(200),
      h: px(60),
      text: 'Go to Details',
      radius: px(30),
      normal_color: 0x0086d9,
      click_func: () => {
        push({
          url: 'page/gt/details',
          params: { id: 123, name: 'Test' }
        });
      }
    });
  }
});
```

**page/gt/details.js** (Details)
```javascript
import { back } from '@zos/router';

Page({
  state: {
    params: null
  },
  
  onInit(params) {
    this.state.params = params;
    console.log('Received params:', params);
  },
  
  build() {
    createWidget(widget.TEXT, {
      x: px(0),
      y: px(80),
      w: px(390),
      h: px(60),
      text: 'Details',
      text_size: px(42),
      color: 0xffffff,
      align_h: align.CENTER_H
    });
    
    createWidget(widget.TEXT, {
      x: px(20),
      y: px(160),
      w: px(350),
      h: px(100),
      text: `ID: ${this.state.params.id}\nName: ${this.state.params.name}`,
      text_size: px(24),
      color: 0xcccccc,
      text_style: text_style.WRAP
    });
    
    createWidget(widget.BUTTON, {
      x: px(95),
      y: px(350),
      w: px(200),
      h: px(60),
      text: 'Back',
      radius: px(30),
      normal_color: 0x666666,
      click_func: () => {
        back();
      }
    });
  }
});
```

## Debugging Patterns

### Pattern: Debug Logging

```javascript
import { log as Logger } from '@zos/utils';

const logger = Logger.getLogger('my-page');

Page({
  build() {
    logger.log('=== BUILD START ===');
    
    try {
      logger.log('Loading data...');
      this.loadData();
      
      logger.log('Building UI...');
      this.buildUI();
      
      logger.log('=== BUILD COMPLETE ===');
    } catch (error) {
      logger.error('Build failed:', error);
    }
  },
  
  handleClick() {
    logger.log('Button clicked at', Date.now());
  }
});
```

### Pattern: Error Boundary

```javascript
Page({
  build() {
    try {
      this.buildUI();
    } catch (error) {
      console.error('UI build error:', error);
      this.showErrorUI(error);
    }
  },
  
  showErrorUI(error) {
    createWidget(widget.TEXT, {
      x: px(20),
      y: px(200),
      w: px(350),
      h: px(100),
      text: `Error: ${error.message}`,
      text_size: px(20),
      color: 0xff0000,
      text_style: text_style.WRAP
    });
  }
});
```

## Complete Example App

### Simple Counter App

**app.json**
```json
{
  "configVersion": "v3",
  "app": {
    "appId": 28170,
    "appName": "Counter",
    "appType": "app",
    "version": {
      "code": 1,
      "name": "1.0.0"
    },
    "icon": "icon.png",
    "vender": "MyCompany",
    "description": "Simple counter app"
  },
  "permissions": [
    "device:os.local_storage"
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
            "page/gt/index"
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
      "appName": "Counter"
    }
  },
  "defaultLanguage": "en-US"
}
```

**page/gt/index.js**
```javascript
import { createWidget, widget, align } from '@zos/ui';
import { px } from '@zos/utils';
import { localStorage } from '@zos/storage';
import { log as Logger } from '@zos/utils';

const logger = Logger.getLogger('counter');

Page({
  state: {
    counter: 0,
    counterWidget: null
  },
  
  onInit() {
    logger.log('Counter app initialized');
    this.loadCounter();
  },
  
  build() {
    logger.log('Building UI...');
    this.buildUI();
  },
  
  buildUI() {
    // Title
    createWidget(widget.TEXT, {
      x: px(0),
      y: px(80),
      w: px(390),
      h: px(60),
      text: 'Counter App',
      text_size: px(42),
      color: 0xffffff,
      align_h: align.CENTER_H,
      align_v: align.CENTER_V
    });
    
    // Counter display
    this.state.counterWidget = createWidget(widget.TEXT, {
      x: px(0),
      y: px(180),
      w: px(390),
      h: px(80),
      text: String(this.state.counter),
      text_size: px(72),
      color: 0x00ff00,
      align_h: align.CENTER_H,
      align_v: align.CENTER_V
    });
    
    // Increment button
    createWidget(widget.BUTTON, {
      x: px(50),
      y: px(300),
      w: px(130),
      h: px(60),
      text: '+',
      text_size: px(36),
      radius: px(30),
      normal_color: 0x0086d9,
      press_color: 0x0077c0,
      click_func: () => this.increment()
    });
    
    // Decrement button
    createWidget(widget.BUTTON, {
      x: px(210),
      y: px(300),
      w: px(130),
      h: px(60),
      text: '-',
      text_size: px(36),
      radius: px(30),
      normal_color: 0xd90000,
      press_color: 0xc00000,
      click_func: () => this.decrement()
    });
    
    // Reset button
    createWidget(widget.BUTTON, {
      x: px(95),
      y: px(380),
      w: px(200),
      h: px(50),
      text: 'Reset',
      text_size: px(24),
      radius: px(25),
      normal_color: 0x666666,
      press_color: 0x555555,
      click_func: () => this.reset()
    });
  },
  
  loadCounter() {
    try {
      const stored = localStorage.getItem('counter');
      this.state.counter = stored ? parseInt(stored) : 0;
      logger.log('Loaded counter:', this.state.counter);
    } catch (error) {
      logger.error('Load error:', error);
      this.state.counter = 0;
    }
  },
  
  saveCounter() {
    try {
      localStorage.setItem('counter', String(this.state.counter));
      logger.log('Saved counter:', this.state.counter);
    } catch (error) {
      logger.error('Save error:', error);
    }
  },
  
  updateDisplay() {
    this.state.counterWidget.setProperty(widget.PROP_MORE, {
      text: String(this.state.counter)
    });
  },
  
  increment() {
    this.state.counter++;
    logger.log('Incremented to:', this.state.counter);
    this.updateDisplay();
    this.saveCounter();
  },
  
  decrement() {
    this.state.counter--;
    logger.log('Decremented to:', this.state.counter);
    this.updateDisplay();
    this.saveCounter();
  },
  
  reset() {
    this.state.counter = 0;
    logger.log('Reset counter');
    this.updateDisplay();
    this.saveCounter();
  },
  
  onDestroy() {
    logger.log('Counter app destroyed');
    this.saveCounter();
  }
});
```

## Testing Workflow

1. **User runs**: `zeus dev`
2. **Simulator opens** with the app
3. **User tests** functionality
4. **User reports** what they see
5. **Agent fixes** issues
6. **Repeat** until working

## Common User Feedback

- "Nothing shows up" → Check coordinates and colors
- "Button doesn't work" → Add logging to click handler
- "Data doesn't save" → Check localStorage calls
- "App crashes" → Check console for errors
- "Wrong layout" → Verify px() values for Bip 6 (390x450)

## Agent Checklist

When creating/modifying code:
- [ ] Use `configVersion: "v3"` in app.json
- [ ] Include all 3 Bip 6 deviceSource values
- [ ] Set `designWidth: 390`
- [ ] Use `px()` for all dimensions
- [ ] Add logging for debugging
- [ ] Handle errors with try-catch
- [ ] Save data in onDestroy
- [ ] Test coordinates (0-390 width, 0-450 height)
- [ ] Use proper imports from @zos/*
- [ ] Follow existing project structure
