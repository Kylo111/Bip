---
inclusion: auto
---

# ZeppOS 5.0 - Best Practices and Patterns

## Project Structure Best Practices

### Recommended Folder Organization

```
project-root/
├── app.js                      # App entry point
├── app.json                    # Configuration
├── package.json                # Dependencies
├── assets/                     # Resources
│   └── bip6/                  # Device-specific
│       ├── icon.png           # App icon
│       ├── images/            # Image assets
│       └── fonts/             # Custom fonts
├── page/                       # Pages
│   ├── home/
│   │   ├── index.js           # Page logic
│   │   ├── index.layout.js    # UI structure
│   │   └── index.styles.js    # Style constants
│   ├── details/
│   │   ├── index.js
│   │   ├── index.layout.js
│   │   └── index.styles.js
│   └── i18n/                  # Translations
│       ├── en-US.po
│       └── zh-CN.po
├── utils/                      # Utilities
│   ├── constants.js           # App constants
│   ├── storage.js             # Storage helpers
│   ├── formatters.js          # Data formatters
│   └── validators.js          # Input validation
├── models/                     # Data models
│   ├── user.js
│   └── settings.js
└── services/                   # Business logic
    ├── data-service.js
    └── sensor-service.js
```

## Code Organization Patterns

### Pattern 1: Separation of Concerns

**page/home/index.js** - Logic only
```javascript
import { createWidget, widget } from '@zos/ui';
import { buildHomeUI } from './index.layout.js';
import DataService from '../../services/data-service.js';

Page({
  state: {
    dataService: null,
    data: null
  },
  
  onInit() {
    this.state.dataService = new DataService();
  },
  
  build() {
    this.loadData();
    buildHomeUI(this);
  },
  
  loadData() {
    this.state.data = this.state.dataService.getData();
  },
  
  handleRefresh() {
    this.loadData();
    this.updateUI();
  },
  
  onDestroy() {
    this.state.dataService.cleanup();
  }
});
```

**page/home/index.layout.js** - UI structure
```javascript
import { createWidget, widget } from '@zos/ui';
import { TITLE_STYLE, BUTTON_STYLE } from './index.styles.js';

export function buildHomeUI(page) {
  // Title
  const title = createWidget(widget.TEXT, TITLE_STYLE);
  
  // Refresh button
  const refreshButton = createWidget(widget.BUTTON, {
    ...BUTTON_STYLE,
    click_func: () => page.handleRefresh()
  });
  
  // Store references
  page.state.titleWidget = title;
  page.state.refreshButton = refreshButton;
}
```

**page/home/index.styles.js** - Style constants
```javascript
import { align, text_style } from '@zos/ui';
import { px } from '@zos/utils';

export const TITLE_STYLE = {
  x: px(0),
  y: px(80),
  w: px(390),
  h: px(60),
  text: 'Home',
  text_size: px(42),
  color: 0xffffff,
  align_h: align.CENTER_H,
  align_v: align.CENTER_V
};

export const BUTTON_STYLE = {
  x: px(95),
  y: px(350),
  w: px(200),
  h: px(60),
  text: 'Refresh',
  text_size: px(24),
  radius: px(30),
  normal_color: 0x0086d9,
  press_color: 0x0077c0
};
```

### Pattern 2: Reusable Services

**services/data-service.js**
```javascript
import { localStorage } from '@zos/storage';
import { log as Logger } from '@zos/utils';

const logger = Logger.getLogger('data-service');

export default class DataService {
  constructor() {
    this.cache = null;
  }
  
  getData() {
    if (this.cache) {
      return this.cache;
    }
    
    try {
      const stored = localStorage.getItem('app_data');
      this.cache = stored ? JSON.parse(stored) : this.getDefaultData();
      return this.cache;
    } catch (error) {
      logger.error('getData error:', error);
      return this.getDefaultData();
    }
  }
  
  saveData(data) {
    try {
      localStorage.setItem('app_data', JSON.stringify(data));
      this.cache = data;
      logger.log('Data saved successfully');
      return true;
    } catch (error) {
      logger.error('saveData error:', error);
      return false;
    }
  }
  
  getDefaultData() {
    return {
      initialized: false,
      settings: {}
    };
  }
  
  cleanup() {
    this.cache = null;
  }
}
```

**services/sensor-service.js**
```javascript
import { HeartRate, Step, Calorie } from '@zos/sensor';
import { log as Logger } from '@zos/utils';

const logger = Logger.getLogger('sensor-service');

export default class SensorService {
  constructor() {
    this.heartRate = new HeartRate();
    this.step = new Step();
    this.calorie = new Calorie();
    this.listeners = [];
  }
  
  getHealthData() {
    try {
      return {
        heartRate: this.heartRate.getCurrent(),
        steps: this.step.getCurrent(),
        calories: this.calorie.getCurrent(),
        timestamp: Date.now()
      };
    } catch (error) {
      logger.error('getHealthData error:', error);
      return null;
    }
  }
  
  startMonitoring(callback) {
    const listener = (value) => {
      callback({
        heartRate: value,
        steps: this.step.getCurrent(),
        calories: this.calorie.getCurrent()
      });
    };
    
    this.heartRate.onChange(listener);
    this.listeners.push(listener);
  }
  
  stopMonitoring() {
    this.heartRate.offChange();
    this.listeners = [];
  }
  
  cleanup() {
    this.stopMonitoring();
  }
}
```

### Pattern 3: Utility Functions

**utils/constants.js**
```javascript
export const COLORS = {
  PRIMARY: 0x0086d9,
  PRIMARY_DARK: 0x0077c0,
  SECONDARY: 0x00d986,
  BACKGROUND: 0x000000,
  TEXT: 0xffffff,
  TEXT_SECONDARY: 0xcccccc,
  ERROR: 0xff0000,
  SUCCESS: 0x00ff00,
  WARNING: 0xffaa00
};

export const SCREEN = {
  WIDTH: 390,
  HEIGHT: 450,
  CENTER_X: 195,
  CENTER_Y: 225
};

export const STORAGE_KEYS = {
  USER_DATA: 'user_data',
  SETTINGS: 'settings',
  CACHE: 'cache'
};
```

**utils/formatters.js**
```javascript
export function formatTime(timestamp) {
  const date = new Date(timestamp);
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}

export function formatDate(timestamp) {
  const date = new Date(timestamp);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatNumber(num, decimals = 0) {
  return Number(num).toFixed(decimals);
}

export function formatDistance(meters) {
  if (meters < 1000) {
    return `${meters}m`;
  }
  return `${(meters / 1000).toFixed(1)}km`;
}
```

**utils/storage.js**
```javascript
import { localStorage } from '@zos/storage';
import { log as Logger } from '@zos/utils';

const logger = Logger.getLogger('storage-utils');

export function saveJSON(key, data) {
  try {
    const json = JSON.stringify(data);
    localStorage.setItem(key, json);
    return true;
  } catch (error) {
    logger.error('saveJSON error:', error);
    return false;
  }
}

export function loadJSON(key, defaultValue = null) {
  try {
    const json = localStorage.getItem(key);
    return json ? JSON.parse(json) : defaultValue;
  } catch (error) {
    logger.error('loadJSON error:', error);
    return defaultValue;
  }
}

export function removeItem(key) {
  try {
    localStorage.removeItem(key);
    return true;
  } catch (error) {
    logger.error('removeItem error:', error);
    return false;
  }
}

export function clearAll() {
  try {
    localStorage.clear();
    return true;
  } catch (error) {
    logger.error('clearAll error:', error);
    return false;
  }
}
```

## UI Best Practices

### Responsive Design with px()

```javascript
import { px } from '@zos/utils';
import { SCREEN } from '../utils/constants.js';

// Always use px() for dimensions
export const RESPONSIVE_STYLES = {
  // Full width
  fullWidth: {
    x: px(0),
    w: px(SCREEN.WIDTH)
  },
  
  // Centered horizontally
  centered: {
    x: px(SCREEN.WIDTH / 2 - 100),  // Center 200px wide element
    w: px(200)
  },
  
  // With margins
  withMargins: {
    x: px(20),
    w: px(SCREEN.WIDTH - 40)  // 20px margins on each side
  },
  
  // Percentage-based
  halfWidth: {
    x: px(0),
    w: px(SCREEN.WIDTH / 2)
  }
};
```

### Widget Reusability

```javascript
// utils/widget-factory.js
import { createWidget, widget, align } from '@zos/ui';
import { px } from '@zos/utils';
import { COLORS } from './constants.js';

export function createTitle(text, y = 80) {
  return createWidget(widget.TEXT, {
    x: px(0),
    y: px(y),
    w: px(390),
    h: px(60),
    text: text,
    text_size: px(42),
    color: COLORS.TEXT,
    align_h: align.CENTER_H,
    align_v: align.CENTER_V
  });
}

export function createButton(text, y, onClick) {
  return createWidget(widget.BUTTON, {
    x: px(95),
    y: px(y),
    w: px(200),
    h: px(60),
    text: text,
    text_size: px(24),
    radius: px(30),
    normal_color: COLORS.PRIMARY,
    press_color: COLORS.PRIMARY_DARK,
    click_func: onClick
  });
}

export function createCard(y, height) {
  return createWidget(widget.FILL_RECT, {
    x: px(20),
    y: px(y),
    w: px(350),
    h: px(height),
    radius: px(12),
    color: 0x222222
  });
}

// Usage in page
import { createTitle, createButton, createCard } from '../../utils/widget-factory.js';

Page({
  build() {
    createTitle('My App', 80);
    createCard(150, 200);
    createButton('Start', 380, () => this.handleStart());
  }
});
```

### Layout Helpers

```javascript
// utils/layout.js
import { px } from '@zos/utils';
import { SCREEN } from './constants.js';

export function centerX(width) {
  return px((SCREEN.WIDTH - width) / 2);
}

export function centerY(height) {
  return px((SCREEN.HEIGHT - height) / 2);
}

export function stackVertical(startY, itemHeight, gap, index) {
  return px(startY + (itemHeight + gap) * index);
}

export function gridPosition(row, col, itemWidth, itemHeight, gap) {
  return {
    x: px(col * (itemWidth + gap)),
    y: px(row * (itemHeight + gap))
  };
}

// Usage
import { centerX, centerY, stackVertical } from '../../utils/layout.js';

Page({
  build() {
    // Center a 200x100 element
    createWidget(widget.FILL_RECT, {
      x: centerX(200),
      y: centerY(100),
      w: px(200),
      h: px(100)
    });
    
    // Stack items vertically
    for (let i = 0; i < 5; i++) {
      createWidget(widget.TEXT, {
        x: px(20),
        y: stackVertical(100, 60, 10, i),
        w: px(350),
        h: px(60),
        text: `Item ${i + 1}`
      });
    }
  }
});
```

## Performance Optimization

### Widget Caching

```javascript
Page({
  state: {
    widgets: {}
  },
  
  build() {
    // Create widgets once
    this.state.widgets.title = createWidget(widget.TEXT, {
      x: px(0),
      y: px(100),
      w: px(390),
      h: px(50),
      text: 'Initial'
    });
    
    this.state.widgets.counter = createWidget(widget.TEXT, {
      x: px(0),
      y: px(200),
      w: px(390),
      h: px(50),
      text: '0'
    });
  },
  
  updateTitle(newTitle) {
    // Update existing widget (fast)
    this.state.widgets.title.setProperty(widget.PROP_MORE, {
      text: newTitle
    });
  },
  
  incrementCounter() {
    const current = parseInt(this.state.widgets.counter.getProperty(widget.PROP_TEXT));
    this.state.widgets.counter.setProperty(widget.PROP_MORE, {
      text: String(current + 1)
    });
  }
});
```

### Lazy Loading

```javascript
Page({
  state: {
    dataLoaded: false,
    data: null
  },
  
  build() {
    this.showLoadingUI();
    
    // Load data asynchronously
    setTimeout(() => {
      this.loadData();
      this.showMainUI();
    }, 100);
  },
  
  showLoadingUI() {
    createWidget(widget.TEXT, {
      x: px(0),
      y: px(200),
      w: px(390),
      h: px(50),
      text: 'Loading...',
      align_h: align.CENTER_H
    });
  },
  
  loadData() {
    // Load heavy data here
    this.state.data = /* ... */;
    this.state.dataLoaded = true;
  },
  
  showMainUI() {
    // Build main UI after data is loaded
  }
});
```

### Debouncing

```javascript
// utils/debounce.js
export function debounce(func, delay) {
  let timeoutId = null;
  
  return function(...args) {
    if (timeoutId) {
      clearTimeout(timeoutId);
    }
    
    timeoutId = setTimeout(() => {
      func.apply(this, args);
    }, delay);
  };
}

// Usage
import { debounce } from '../../utils/debounce.js';

Page({
  state: {
    debouncedSearch: null
  },
  
  build() {
    this.state.debouncedSearch = debounce((query) => {
      this.performSearch(query);
    }, 300);
    
    // User input triggers debounced search
    this.state.debouncedSearch('query');
  },
  
  performSearch(query) {
    console.log('Searching for:', query);
  }
});
```

## Error Handling Patterns

### Try-Catch Wrapper

```javascript
// utils/error-handler.js
import { log as Logger } from '@zos/utils';

const logger = Logger.getLogger('error-handler');

export function tryCatch(fn, fallback = null, context = 'operation') {
  try {
    return fn();
  } catch (error) {
    logger.error(`${context} error:`, error);
    return fallback;
  }
}

export function asyncTryCatch(fn, fallback = null, context = 'async operation') {
  return Promise.resolve()
    .then(fn)
    .catch(error => {
      logger.error(`${context} error:`, error);
      return fallback;
    });
}

// Usage
import { tryCatch } from '../../utils/error-handler.js';

Page({
  build() {
    const data = tryCatch(
      () => JSON.parse(localStorage.getItem('data')),
      { default: true },
      'Parse stored data'
    );
  }
});
```

### Graceful Degradation

```javascript
Page({
  build() {
    // Try to load user data
    const userData = this.loadUserData();
    
    if (userData) {
      this.buildPersonalizedUI(userData);
    } else {
      // Fallback to default UI
      this.buildDefaultUI();
    }
  },
  
  loadUserData() {
    try {
      const stored = localStorage.getItem('user');
      return stored ? JSON.parse(stored) : null;
    } catch (error) {
      console.error('Failed to load user data:', error);
      return null;
    }
  },
  
  buildPersonalizedUI(userData) {
    // Build UI with user data
  },
  
  buildDefaultUI() {
    // Build generic UI
  }
});
```

## Testing Patterns

### Testable Code Structure

```javascript
// models/calculator.js - Pure functions (testable with Jest)
export function calculateBMI(weight, height) {
  if (height === 0) return 0;
  return weight / (height * height);
}

export function calculateCalories(steps, weight) {
  const caloriesPerStep = 0.04;
  return steps * caloriesPerStep * (weight / 70);
}

// page/health/index.js - UI code (test in simulator)
import { calculateBMI, calculateCalories } from '../../models/calculator.js';

Page({
  build() {
    const bmi = calculateBMI(70, 1.75);
    const calories = calculateCalories(5000, 70);
    
    this.displayResults(bmi, calories);
  }
});
```

### Mock Data for Development

```javascript
// utils/mock-data.js
export const MOCK_USER = {
  name: 'Test User',
  age: 30,
  weight: 70,
  height: 175
};

export const MOCK_HEALTH_DATA = {
  steps: 5000,
  heartRate: 72,
  calories: 250,
  distance: 3500
};

// Use in development
const USE_MOCK_DATA = true;

Page({
  build() {
    const data = USE_MOCK_DATA 
      ? MOCK_HEALTH_DATA 
      : this.loadRealData();
    
    this.displayData(data);
  }
});
```

## Documentation Best Practices

### Code Comments

```javascript
/**
 * Calculates user's daily calorie goal based on activity level
 * @param {number} weight - User weight in kg
 * @param {number} height - User height in cm
 * @param {number} age - User age in years
 * @param {string} activityLevel - 'low', 'medium', 'high'
 * @returns {number} Daily calorie goal
 */
export function calculateCalorieGoal(weight, height, age, activityLevel) {
  // Base metabolic rate (Harris-Benedict equation)
  const bmr = 10 * weight + 6.25 * height - 5 * age + 5;
  
  // Activity multipliers
  const multipliers = {
    low: 1.2,
    medium: 1.55,
    high: 1.9
  };
  
  return Math.round(bmr * (multipliers[activityLevel] || 1.2));
}
```

### README Structure

```markdown
# My ZeppOS App

## Description
Brief description of what the app does.

## Features
- Feature 1
- Feature 2
- Feature 3

## Development

### Prerequisites
- Node.js >= 14.0.0
- Zeus CLI
- ZeppOS Simulator

### Setup
```bash
npm install
zeus dev
```

### Project Structure
```
project-root/
├── app.js
├── app.json
├── page/
└── utils/
```

### Testing
Run `zeus dev` and test in simulator.

## License
MIT
```

## Summary Checklist

### Code Organization
- [ ] Separate logic, UI, and styles
- [ ] Use services for business logic
- [ ] Create utility functions for common tasks
- [ ] Keep files under 300 lines

### Performance
- [ ] Cache widget references
- [ ] Use px() for all dimensions
- [ ] Lazy load heavy data
- [ ] Debounce frequent operations

### Error Handling
- [ ] Wrap risky operations in try-catch
- [ ] Provide fallback values
- [ ] Log errors with context
- [ ] Test error scenarios

### Testing
- [ ] Write testable pure functions
- [ ] Test in simulator regularly
- [ ] Use mock data during development
- [ ] Test on real device before release

### Documentation
- [ ] Comment complex logic
- [ ] Document public functions
- [ ] Keep README updated
- [ ] Add inline examples
