---
inclusion: auto
---

# ZeppOS 5.0 - API Guide and Best Practices

## Core Framework APIs

### App Registration (app.js)

```javascript
import { log as Logger } from "@zos/utils";

const logger = Logger.getLogger("my-app");

App({
  globalData: {
    // Shared data across pages
    userName: "User",
    settings: {}
  },
  
  onCreate() {
    logger.log("App onCreate");
    // Initialize app-level resources
  },
  
  onDestroy() {
    logger.log("App onDestroy");
    // Cleanup resources
  }
});

// Access app instance from any page
const app = getApp();
console.log(app._options.globalData.userName);
```

### Page Registration

```javascript
import { createWidget, widget, align, text_style } from '@zos/ui';
import { px } from '@zos/utils';
import { push } from '@zos/router';

Page({
  state: {
    counter: 0,
    textWidget: null
  },
  
  onInit() {
    // Called when page is initialized
    console.log("Page onInit");
  },
  
  build() {
    // Build UI here
    this.buildUI();
  },
  
  onDestroy() {
    // Cleanup when page is destroyed
    console.log("Page onDestroy");
  },
  
  buildUI() {
    // Create text widget
    this.state.textWidget = createWidget(widget.TEXT, {
      x: px(0),
      y: px(100),
      w: px(390),
      h: px(100),
      text: 'Hello ZeppOS',
      text_size: px(36),
      color: 0xffffff,
      align_h: align.CENTER_H,
      align_v: align.CENTER_V
    });
    
    // Create button
    createWidget(widget.BUTTON, {
      x: px(95),
      y: px(250),
      w: px(200),
      h: px(60),
      text: 'Click Me',
      radius: px(30),
      normal_color: 0x0086d9,
      press_color: 0x0077c0,
      click_func: () => {
        this.handleClick();
      }
    });
  },
  
  handleClick() {
    this.state.counter++;
    this.state.textWidget.setProperty(widget.PROP_MORE, {
      text: `Clicked ${this.state.counter} times`
    });
  }
});

// Get current page instance
const page = getCurrentPage();
```

## UI Widgets

### Common Widget Properties

All widgets support these base properties:
- `x`: X coordinate (absolute)
- `y`: Y coordinate (absolute)
- `w`: Width
- `h`: Height

### TEXT Widget

```javascript
import { createWidget, widget, align, text_style } from '@zos/ui';
import { px } from '@zos/utils';

const textWidget = createWidget(widget.TEXT, {
  x: px(0),
  y: px(100),
  w: px(390),
  h: px(100),
  text: 'Hello World',
  text_size: px(36),
  color: 0xffffff,
  align_h: align.CENTER_H,      // LEFT, CENTER_H, RIGHT
  align_v: align.CENTER_V,      // TOP, CENTER_V, BOTTOM
  text_style: text_style.WRAP   // NONE, ELLIPSIS, WRAP
});

// Update text
textWidget.setProperty(widget.PROP_MORE, {
  text: 'Updated Text'
});
```

### BUTTON Widget

```javascript
const button = createWidget(widget.BUTTON, {
  x: px(95),
  y: px(250),
  w: px(200),
  h: px(60),
  text: 'Click Me',
  text_size: px(24),
  radius: px(30),
  normal_color: 0x0086d9,
  press_color: 0x0077c0,
  click_func: () => {
    console.log('Button clicked');
  }
});
```

### IMG Widget

```javascript
const image = createWidget(widget.IMG, {
  x: px(145),
  y: px(100),
  w: px(100),
  h: px(100),
  src: 'icon.png',
  auto_scale: true  // Auto-scale to fit dimensions
});

// Change image
image.setProperty(widget.PROP_MORE, {
  src: 'new-icon.png'
});
```

### FILL_RECT Widget

```javascript
const rect = createWidget(widget.FILL_RECT, {
  x: px(50),
  y: px(50),
  w: px(290),
  h: px(200),
  radius: px(20),
  color: 0x333333
});
```

### CIRCLE Widget

```javascript
const circle = createWidget(widget.CIRCLE, {
  center_x: px(195),
  center_y: px(225),
  radius: px(80),
  color: 0xff0000,
  alpha: 200  // 0-255
});
```

### ARC Widget (Progress Circle)

```javascript
const arc = createWidget(widget.ARC, {
  x: px(95),
  y: px(125),
  w: px(200),
  h: px(200),
  start_angle: 0,
  end_angle: 270,  // 0-360
  color: 0x00ff00,
  line_width: px(10)
});

// Update progress
arc.setProperty(widget.PROP_MORE, {
  end_angle: 180
});
```

### SCROLL_LIST Widget

```javascript
import { createWidget, widget } from '@zos/ui';
import { px } from '@zos/utils';

const scrollList = createWidget(widget.SCROLL_LIST, {
  x: px(0),
  y: px(100),
  w: px(390),
  h: px(350),
  item_height: px(80),
  item_count: 10,
  item_click_func: (list, index) => {
    console.log(`Item ${index} clicked`);
  },
  item_enable_horizon_drag: false,
  item_drag_max_distance: px(50)
});

// Set item content
scrollList.setProperty(widget.PROP_MORE, {
  item_config: (item, index) => {
    const text = item.createWidget(widget.TEXT, {
      x: px(20),
      y: px(0),
      w: px(350),
      h: px(80),
      text: `Item ${index}`,
      text_size: px(24),
      color: 0xffffff
    });
  }
});
```

## Navigation

### Router API

```javascript
import { push, back, replace, home } from '@zos/router';

// Navigate to another page
push({
  url: 'page/gt/details',
  params: {
    id: 123,
    name: 'Test'
  }
});

// Go back
back();

// Replace current page
replace({
  url: 'page/gt/home'
});

// Go to home (watchface)
home();

// Get params in target page
Page({
  onInit(params) {
    console.log(params.id);    // 123
    console.log(params.name);  // 'Test'
  }
});
```

## Data Storage

### Local Storage

```javascript
import { localStorage } from '@zos/storage';

// Save data
localStorage.setItem('key', 'value');
localStorage.setItem('counter', '42');

// Read data
const value = localStorage.getItem('key');
const counter = parseInt(localStorage.getItem('counter'));

// Remove data
localStorage.removeItem('key');

// Clear all
localStorage.clear();
```

### File System

```javascript
import { openSync, O_RDWR, O_CREAT, writeSync, readSync, closeSync } from '@zos/fs';

// Write file
const fd = openSync({
  path: 'data.txt',
  flag: O_RDWR | O_CREAT
});

const buffer = new ArrayBuffer(32);
const view = new Uint8Array(buffer);
const text = 'Hello ZeppOS';
for (let i = 0; i < text.length; i++) {
  view[i] = text.charCodeAt(i);
}

writeSync({
  fd: fd,
  data: buffer,
  length: text.length
});

closeSync({ fd: fd });

// Read file
const fdRead = openSync({
  path: 'data.txt',
  flag: O_RDWR
});

const readBuffer = new ArrayBuffer(32);
const bytesRead = readSync({
  fd: fdRead,
  buffer: readBuffer,
  length: 32
});

closeSync({ fd: fdRead });
```

## Sensors and Health Data

### Heart Rate

```javascript
import { HeartRate } from '@zos/sensor';

const heartRate = new HeartRate();

// Get current heart rate
const current = heartRate.getCurrent();
console.log(`Heart rate: ${current}`);

// Get today's data
const today = heartRate.getToday();
console.log(`Max: ${today.max}, Min: ${today.min}`);

// Listen to changes
heartRate.onChange((value) => {
  console.log(`Heart rate changed: ${value}`);
});

// Stop listening
heartRate.offChange();
```

### Step Count

```javascript
import { Step } from '@zos/sensor';

const step = new Step();

// Get current steps
const current = step.getCurrent();
console.log(`Steps: ${current}`);

// Get target
const target = step.getTarget();
console.log(`Target: ${target}`);

// Listen to changes
step.onChange((value) => {
  console.log(`Steps: ${value}`);
});
```

### Calories

```javascript
import { Calorie } from '@zos/sensor';

const calorie = new Calorie();

// Get current calories
const current = calorie.getCurrent();
console.log(`Calories: ${current}`);
```

### Battery

```javascript
import { Battery } from '@zos/sensor';

const battery = new Battery();

// Get battery level (0-100)
const level = battery.getCurrent();
console.log(`Battery: ${level}%`);
```

## Time and Date

```javascript
import { Time } from '@zos/sensor';

const time = new Time();

// Get current time
const currentTime = time.getTime();
console.log(`Timestamp: ${currentTime}`);

// Format time
const year = time.getYear();
const month = time.getMonth();  // 1-12
const day = time.getDay();
const hour = time.getHour();
const minute = time.getMinute();
const second = time.getSecond();

console.log(`${year}-${month}-${day} ${hour}:${minute}:${second}`);

// Get week day (1=Monday, 7=Sunday)
const weekDay = time.getWeek();
```

## Device Information

```javascript
import { getDeviceInfo } from '@zos/device';

const deviceInfo = getDeviceInfo();

console.log(`Width: ${deviceInfo.width}`);
console.log(`Height: ${deviceInfo.height}`);
console.log(`Screen shape: ${deviceInfo.screenShape}`);  // SQUARE, ROUND
console.log(`Device name: ${deviceInfo.deviceName}`);
```

## Vibration

```javascript
import { vibrate, VIBRATE_SCENE } from '@zos/interaction';

// Short vibration
vibrate({
  mode: VIBRATE_SCENE.SHORT
});

// Long vibration
vibrate({
  mode: VIBRATE_SCENE.LONG
});

// Custom duration (ms)
vibrate({
  mode: VIBRATE_SCENE.DURATION,
  duration: 500
});
```

## Internationalization

### Using i18n in Code

```javascript
import { getText } from '@zos/i18n';

// Get translated text
const appName = getText('appName');
const greeting = getText('greeting');
```

### Translation Files (page/i18n/en-US.po)

```
msgid "greeting"
msgstr "Hello"

msgid "welcome"
msgstr "Welcome to ZeppOS"

msgid "button_start"
msgstr "Start"
```

### Translation Files (page/i18n/zh-CN.po)

```
msgid "greeting"
msgstr "你好"

msgid "welcome"
msgstr "欢迎使用 ZeppOS"

msgid "button_start"
msgstr "开始"
```

## Logging

```javascript
import { log as Logger } from '@zos/utils';

const logger = Logger.getLogger('my-page');

logger.log('Info message');
logger.error('Error message');
logger.warn('Warning message');
logger.debug('Debug message');
```

## Best Practices

### 1. Separate Logic and UI

**page.js** (Logic)
```javascript
import { createWidget, widget } from '@zos/ui';
import { TEXT_STYLE, BUTTON_STYLE } from './page.styles.js';
import DataManager from './data-manager.js';

Page({
  state: {
    dataManager: null
  },
  
  build() {
    this.state.dataManager = new DataManager();
    this.buildUI();
  },
  
  buildUI() {
    createWidget(widget.TEXT, TEXT_STYLE);
    createWidget(widget.BUTTON, BUTTON_STYLE);
  }
});
```

**page.styles.js** (Styles)
```javascript
import { align, text_style } from '@zos/ui';
import { px } from '@zos/utils';

export const TEXT_STYLE = {
  x: px(0),
  y: px(100),
  w: px(390),
  h: px(100),
  text: 'Hello',
  text_size: px(36),
  color: 0xffffff,
  align_h: align.CENTER_H
};

export const BUTTON_STYLE = {
  x: px(95),
  y: px(250),
  w: px(200),
  h: px(60),
  text: 'Click',
  radius: px(30),
  normal_color: 0x0086d9
};
```

**data-manager.js** (Business Logic)
```javascript
export default class DataManager {
  constructor() {
    this.data = [];
  }
  
  loadData() {
    // Load data logic
  }
  
  saveData() {
    // Save data logic
  }
}
```

### 2. Use px() for Responsive Design

```javascript
import { px } from '@zos/utils';

// Always use px() for dimensions
const widget = createWidget(widget.TEXT, {
  x: px(50),      // ✓ Good
  y: px(100),     // ✓ Good
  w: px(290),     // ✓ Good
  h: px(80)       // ✓ Good
});

// Don't use hardcoded values
const badWidget = createWidget(widget.TEXT, {
  x: 50,          // ✗ Bad
  y: 100          // ✗ Bad
});
```

### 3. Clean Up Resources

```javascript
Page({
  state: {
    sensor: null,
    timer: null
  },
  
  build() {
    this.state.sensor = new HeartRate();
    this.state.sensor.onChange((value) => {
      console.log(value);
    });
    
    this.state.timer = setInterval(() => {
      // Do something
    }, 1000);
  },
  
  onDestroy() {
    // Clean up sensor
    if (this.state.sensor) {
      this.state.sensor.offChange();
    }
    
    // Clear timer
    if (this.state.timer) {
      clearInterval(this.state.timer);
    }
  }
});
```

### 4. Error Handling

```javascript
import { log as Logger } from '@zos/utils';

const logger = Logger.getLogger('my-page');

Page({
  build() {
    try {
      this.loadData();
      this.buildUI();
    } catch (error) {
      logger.error('Build error:', error);
      this.showErrorUI();
    }
  },
  
  loadData() {
    try {
      const data = localStorage.getItem('data');
      return JSON.parse(data);
    } catch (error) {
      logger.error('Load data error:', error);
      return null;
    }
  }
});
```

### 5. Performance Optimization

```javascript
// Cache widget references
Page({
  state: {
    textWidget: null,
    counter: 0
  },
  
  build() {
    // Create once, update many times
    this.state.textWidget = createWidget(widget.TEXT, {
      x: px(0),
      y: px(100),
      w: px(390),
      h: px(50),
      text: '0'
    });
  },
  
  updateCounter() {
    this.state.counter++;
    // Update existing widget (fast)
    this.state.textWidget.setProperty(widget.PROP_MORE, {
      text: String(this.state.counter)
    });
    // Don't create new widget each time (slow)
  }
});
```

## Common Patterns

### Loading Screen

```javascript
Page({
  state: {
    loading: true
  },
  
  build() {
    this.showLoading();
    this.loadData().then(() => {
      this.state.loading = false;
      this.buildUI();
    });
  },
  
  showLoading() {
    createWidget(widget.TEXT, {
      x: px(0),
      y: px(200),
      w: px(390),
      h: px(50),
      text: 'Loading...',
      text_size: px(24),
      color: 0xffffff,
      align_h: align.CENTER_H
    });
  },
  
  async loadData() {
    // Simulate async data loading
    return new Promise(resolve => {
      setTimeout(resolve, 1000);
    });
  }
});
```

### List with Click Handler

```javascript
Page({
  state: {
    items: ['Item 1', 'Item 2', 'Item 3']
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
        this.handleItemClick(index);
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
          text_size: px(24),
          color: 0xffffff
        });
      }
    });
  },
  
  handleItemClick(index) {
    push({
      url: 'page/gt/details',
      params: { index }
    });
  }
});
```
