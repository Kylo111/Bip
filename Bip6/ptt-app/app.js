// PTT Application - App Lifecycle
// Minimal app.js for ZeppOS

import { log as Logger } from '@zos/utils';

const logger = Logger.getLogger('ptt-app');

App({
  globalData: {
    appName: 'PTT'
  },

  onCreate(options) {
    logger.log('PTT App onCreate - app started');
    logger.log('Launch options:', options);
  },

  onDestroy(options) {
    logger.log('PTT App onDestroy - app stopped');
  }
});
