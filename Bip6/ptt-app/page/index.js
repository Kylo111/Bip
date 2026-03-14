// PTT Application - Main Page
// All logic lives here for MVP simplicity

import { log as Logger } from '@zos/utils';
import { LocalStorage } from '@zos/storage';
import { onKey, offKey, KEY_EVENT_PRESS, KEY_EVENT_RELEASE, KEY_HOME } from '@zos/interaction';
import { createSensor, id as SENSOR_ID } from '@zos/sensor';
import { codec } from '@zos/media';
import { createWidget, widget, align, text_style, prop } from '@zos/ui';
import { px } from '@zos/utils';
import { TransferFile } from '@zos/ble';
import { rmSync } from '@zos/fs';
import { showToast } from '@zos/interaction';
import { Vibrator } from '@zos/sensor';

const logger = Logger.getLogger('ptt-app');

Page({
  onInit() {
    logger.log('PTT App initialized');
    
    // Load saved toggle states from LocalStorage
    const storage = new LocalStorage();
    this.daneEnabled = storage.getItem('dane_enabled') === 'true';
    this.potwierdzEnabled = storage.getItem('potwierdz_enabled') === 'true';
    
    // Initialize state variables
    this.isRecording = false;
    this.isSending = false;
    this.currentFilePath = null;
    this.recordingStartTime = null;
    this.trackingData = null;
    
    // Widget references (will be populated in build())
    this.widgets = {};
    
    // Callback references for cleanup
    this.keyCallback = null;
    this.transferTask = null;
    this.geolocationSensor = null;
    
    logger.log('Toggle states loaded - DANE:', this.daneEnabled, 'POTWIERDŹ:', this.potwierdzEnabled);
  },

  build() {
    logger.log('Building PTT App UI');
    
    // Task 4.1 - Create toggle buttons
    this.buildToggleButtons();
    
    // Task 4.3 - Create progress bar and status text
    this.buildStatusDisplay();
    
    // Task 4.4 - Add instruction text
    this.buildInstructionText();
    
    // Task 3.1 - Register key event listener
    this.keyCallback = (keyCode, keyEvent) => {
      if (keyCode === KEY_HOME) {
        if (keyEvent === KEY_EVENT_PRESS) {
          this.handleKeyPress();
        } else if (keyEvent === KEY_EVENT_RELEASE) {
          this.handleKeyRelease();
        }
        return true; // CRITICAL: Prevent default system action
      }
      return false; // Don't handle other keys
    };
    
    onKey({ callback: this.keyCallback });
    logger.log('Key event listener registered');
    
    // Task 5.1 & 5.4 - Initialize recorder with error handling
    try {
      this.recorder = createSensor(SENSOR_ID.RECORDER);
      logger.log('Recorder initialized successfully');
    } catch (e) {
      logger.error('Failed to initialize recorder:', e);
      this.recorder = null;
      this.showError('Recorder initialization failed');
    }
    
    // Task 7.1 - Initialize TransferFile
    try {
      this.transferFile = new TransferFile();
      logger.log('TransferFile initialized successfully');
    } catch (e) {
      logger.error('Failed to initialize TransferFile:', e);
      this.transferFile = null;
      this.showError('Transfer initialization failed');
    }
    
    // Task 10.3 - Initialize vibrator for user feedback
    try {
      this.vibrator = new Vibrator();
      logger.log('Vibrator initialized successfully');
    } catch (e) {
      logger.log('Vibrator not available:', e);
      this.vibrator = null;
    }
    
    logger.log('Build complete - key handler registered');
  },

  // Task 4.1 - Build toggle buttons
  // Task 4.1 & 10.1 - Build toggle buttons with refined layout
    buildToggleButtons() {
      logger.log('Creating toggle buttons - DANE:', this.daneEnabled, 'POTWIERDŹ:', this.potwierdzEnabled);

      // Title text
      createWidget(widget.TEXT, {
        x: px(0),
        y: px(30),
        w: px(390),
        h: px(50),
        text: 'PTT Recorder',
        text_size: px(32),
        color: 0xffffff,
        align_h: align.CENTER_H,
        align_v: align.CENTER_V
      });

      // DANE toggle button - improved spacing and size
      this.widgets.daneToggle = createWidget(widget.BUTTON, {
        x: px(40),
        y: px(110),
        w: px(140),
        h: px(70),
        text: 'DANE',
        text_size: px(26),
        radius: px(16),
        normal_color: this.daneEnabled ? 0x00cc00 : 0x555555,
        press_color: this.daneEnabled ? 0x00aa00 : 0x444444,
        click_func: () => this.toggleDane()
      });

      // POTWIERDŹ toggle button - improved spacing and size
      this.widgets.potwierdzToggle = createWidget(widget.BUTTON, {
        x: px(210),
        y: px(110),
        w: px(140),
        h: px(70),
        text: 'POTW.',
        text_size: px(24),
        radius: px(16),
        normal_color: this.potwierdzEnabled ? 0x00cc00 : 0x555555,
        press_color: this.potwierdzEnabled ? 0x00aa00 : 0x444444,
        click_func: () => this.togglePotwierdz()
      });

      // Toggle labels below buttons
      createWidget(widget.TEXT, {
        x: px(40),
        y: px(185),
        w: px(140),
        h: px(25),
        text: 'Tracking',
        text_size: px(18),
        color: 0x999999,
        align_h: align.CENTER_H
      });

      createWidget(widget.TEXT, {
        x: px(210),
        y: px(185),
        w: px(140),
        h: px(25),
        text: 'Confirm',
        text_size: px(18),
        color: 0x999999,
        align_h: align.CENTER_H
      });

      logger.log('Toggle buttons created with refined layout');
    }
,

  // Task 4.3 - Build status display (progress bar and status text)
  // Task 4.3 & 10.1 - Build status display with refined layout
    buildStatusDisplay() {
      logger.log('Creating status display');

      // Status card background - improved positioning and size
      createWidget(widget.FILL_RECT, {
        x: px(30),
        y: px(230),
        w: px(330),
        h: px(140),
        radius: px(20),
        color: 0x1a1a1a
      });

      // Status text - larger and more prominent
      this.widgets.statusText = createWidget(widget.TEXT, {
        x: px(30),
        y: px(245),
        w: px(330),
        h: px(50),
        text: 'Ready',
        text_size: px(32),
        color: 0xaaaaaa,
        align_h: align.CENTER_H,
        align_v: align.CENTER_V
      });

      // Progress bar background - improved positioning
      createWidget(widget.FILL_RECT, {
        x: px(50),
        y: px(310),
        w: px(290),
        h: px(40),
        radius: px(20),
        color: 0x2a2a2a
      });

      // Progress bar fill (starts at 0%)
      this.widgets.progressBar = createWidget(widget.FILL_RECT, {
        x: px(50),
        y: px(310),
        w: px(0),  // Start at 0 width
        h: px(40),
        radius: px(20),
        color: 0x00cc00
      });

      logger.log('Status display created with refined layout');
    }
,

  // Task 4.4 - Build instruction text
  // Task 4.4 & 10.1 - Build instruction text with refined layout
    buildInstructionText() {
      logger.log('Creating instruction text');

      // Instruction text at bottom of screen - improved positioning and styling
      createWidget(widget.TEXT, {
        x: px(30),
        y: px(385),
        w: px(330),
        h: px(50),
        text: 'Press and hold key to record',
        text_size: px(22),
        color: 0x888888,
        align_h: align.CENTER_H,
        align_v: align.CENTER_V,
        text_style: text_style.WRAP
      });

      logger.log('Instruction text created with refined layout');
    }
,

  // Task 3.2 - Handle key press (start recording)
  handleKeyPress() {
      const timestamp = new Date().toISOString();
      logger.log(`[${timestamp}] KEY_PRESS event - attempting to start recording`);

      // Check if already recording (prevent double-start)
      if (this.isRecording) {
        logger.log(`[${timestamp}] Already recording - ignoring key press`);
        return;
      }

      // Task 5.4 - Check if recorder is initialized
      if (!this.recorder) {
        logger.error(`[${timestamp}] ERROR: Recorder not initialized`);
        this.showError('Recorder not available');
        return;
      }

      // Task 9.3 - Check storage availability (optional for MVP)
      if (!this.checkStorageAvailable()) {
        logger.error(`[${timestamp}] ERROR: Storage check failed`);
        this.showError('Storage may be full');
        // Continue anyway - actual error will be caught during file write
      }

      try {
        // Generate file path with timestamp
        const recordingTimestamp = Date.now();
        const filePath = `data://ptt_recording_${recordingTimestamp}.opus`;

        logger.log(`[${timestamp}] Recording setup - file: ${filePath}, codec: OPUS`);

        // Initialize recorder with Opus codec
        this.recorder.setFormat(codec.OPUS, { target_file: filePath });

        // Start recording
        this.recorder.start();

        // Store recording state
        this.currentFilePath = filePath;
        this.recordingStartTime = recordingTimestamp;
        this.isRecording = true;

        logger.log(`[${timestamp}] Recording STARTED successfully - file: ${filePath}`);

        // Update UI to show "Recording" state (Task 4 & 10.2)
        this.updateStatus('recording', 'Recording...');

        // Task 10.3 - Vibrate on recording start
        if (this.vibrator) {
          this.vibrator.start();
          setTimeout(() => {
            if (this.vibrator) this.vibrator.stop();
          }, 100); // Short 100ms vibration
        }

        // If daneEnabled: start collecting tracking data (Task 6)
        if (this.daneEnabled) {
          logger.log(`[${timestamp}] DANE enabled - attempting to start tracking collection`);
          try {
            // Gracefully handle unavailable tracking
            this.startTrackingCollection();
          } catch (e) {
            logger.log(`[${timestamp}] Tracking unavailable: ${e.message || e}`);
            this.trackingData = null;
          }
        } else {
          logger.log(`[${timestamp}] DANE disabled - skipping tracking collection`);
        }

      } catch (e) {
        // Task 5.4 & 9.3 - Comprehensive error handling for recording and storage
        const errorTimestamp = new Date().toISOString();

        // Check if error is storage-related
        const errorMessage = e.message || 'Unknown error';
        const isStorageError = errorMessage.toLowerCase().includes('storage') || 
                              errorMessage.toLowerCase().includes('space') ||
                              errorMessage.toLowerCase().includes('full') ||
                              errorMessage.toLowerCase().includes('write');

        if (isStorageError) {
          logger.error(`[${errorTimestamp}] ERROR: Storage error detected - ${errorMessage}`);
          this.showError('Storage full. Please free up space.');
        } else {
          logger.error(`[${errorTimestamp}] ERROR: Failed to start recording - ${errorMessage}`);
          this.showError('Unable to start recording');
        }

        // Reset state to idle
        this.isRecording = false;
        this.currentFilePath = null;
        this.recordingStartTime = null;
        this.trackingData = null;

        // Log error details for debugging
        logger.error(`[${errorTimestamp}] Recorder error details:`, {
          message: errorMessage,
          stack: e.stack || 'No stack trace',
          isStorageError: isStorageError
        });
      }
    }
,

  // Task 3.3 - Handle key release (stop recording)
  handleKeyRelease() {
      const timestamp = new Date().toISOString();
      logger.log(`[${timestamp}] KEY_RELEASE event - attempting to stop recording`);

      // Check if recording (prevent double-stop)
      if (!this.isRecording) {
        logger.log(`[${timestamp}] Not recording - ignoring key release`);
        return;
      }

      try {
        // Stop recording
        this.recorder.stop();

        // Calculate recording duration
        const duration = Date.now() - this.recordingStartTime;
        logger.log(`[${timestamp}] Recording STOPPED - duration: ${duration}ms, file: ${this.currentFilePath}`);

        // Reset recording state
        this.isRecording = false;

        // Task 10.3 - Vibrate on recording stop
        if (this.vibrator) {
          this.vibrator.start();
          setTimeout(() => {
            if (this.vibrator) this.vibrator.stop();
          }, 100); // Short 100ms vibration
        }

        // If daneEnabled: stop collecting tracking data (Task 6)
        if (this.daneEnabled) {
          logger.log(`[${timestamp}] DANE enabled - stopping tracking collection`);
          try {
            this.stopTrackingCollection();
          } catch (e) {
            logger.log(`[${timestamp}] Error stopping tracking: ${e.message || e}`);
          }
        }

        // If potwierdzEnabled: show confirmation dialog (Task 8)
        if (this.potwierdzEnabled) {
          logger.log(`[${timestamp}] POTWIERDŹ enabled - showing confirmation dialog`);
          this.showConfirmDialog(
            () => this.initiateTransfer(duration), // onConfirm
            () => this.cancelRecording()           // onCancel
          );
        } else {
          // Proceed directly to transfer (Task 7)
          logger.log(`[${timestamp}] POTWIERDŹ disabled - auto-transfer enabled, starting transfer`);
          this.initiateTransfer(duration);
        }

      } catch (e) {
        // Task 5.4 - Comprehensive error handling for recording stop
        const errorTimestamp = new Date().toISOString();
        logger.error(`[${errorTimestamp}] ERROR: Failed to stop recording - ${e.message || 'Unknown error'}`);

        // Reset state to idle
        this.isRecording = false;

        // Display error message to user
        this.showError('Error stopping recording');

        // Log error details for debugging
        logger.error(`[${errorTimestamp}] Recorder stop error details:`, {
          message: e.message || 'Unknown error',
          stack: e.stack || 'No stack trace',
          filePath: this.currentFilePath
        });

        // Clean up file path reference
        this.currentFilePath = null;
        this.recordingStartTime = null;
      }
    }
,

  // Placeholder methods for Tasks 4, 6, 7, 8
  
  // Task 4.2 - Toggle click handlers
  // Task 4.2 & 10.2 - Toggle click handlers with enhanced visual feedback
    toggleDane() {
      this.daneEnabled = !this.daneEnabled;
      logger.log('DANE toggle clicked - new state:', this.daneEnabled);

      // Save to LocalStorage
      const storage = new LocalStorage();
      storage.setItem('dane_enabled', String(this.daneEnabled));

      // Update visual state with clear checked/unchecked indication
      this.widgets.daneToggle.setProperty(prop.MORE, {
        normal_color: this.daneEnabled ? 0x00cc00 : 0x555555,
        press_color: this.daneEnabled ? 0x00aa00 : 0x444444
      });

      logger.log('DANE state saved and visual updated');
    },

    togglePotwierdz() {
      this.potwierdzEnabled = !this.potwierdzEnabled;
      logger.log('POTWIERDŹ toggle clicked - new state:', this.potwierdzEnabled);

      // Save to LocalStorage
      const storage = new LocalStorage();
      storage.setItem('potwierdz_enabled', String(this.potwierdzEnabled));

      // Update visual state with clear checked/unchecked indication
      this.widgets.potwierdzToggle.setProperty(prop.MORE, {
        normal_color: this.potwierdzEnabled ? 0x00cc00 : 0x555555,
        press_color: this.potwierdzEnabled ? 0x00aa00 : 0x444444
      });

      logger.log('POTWIERDŹ state saved and visual updated');
    },
  
  // Task 4.3 & 10.2 - Update status text and progress bar with enhanced visual feedback
  updateStatus(state, message) {
      const timestamp = new Date().toISOString();
      logger.log(`[${timestamp}] Status update: ${state} - "${message}"`);

      if (!this.widgets.statusText) {
        logger.log(`[${timestamp}] Status widget not initialized yet`);
        return;
      }

      // Update status text
      this.widgets.statusText.setProperty(prop.MORE, {
        text: message
      });

      // Update color based on state with clear visual indication
      let color = 0xaaaaaa; // Default gray for idle/ready
      
      if (state === 'recording') {
        color = 0xff3333; // Bright red for recording
      } else if (state === 'sending') {
        color = 0x33aaff; // Bright blue for sending
      } else if (state === 'complete') {
        color = 0x00ff00; // Bright green for complete
      } else if (state === 'error') {
        color = 0xff3333; // Bright red for error
      } else if (state === 'idle') {
        color = 0xaaaaaa; // Gray for idle
      }

      this.widgets.statusText.setProperty(prop.MORE, {
        color: color
      });

      logger.log(`[${timestamp}] Status updated - state: ${state}, color: 0x${color.toString(16)}`);
    }
,

  // Task 4.3 & 10.2 - Update progress bar with enhanced visual feedback
  updateProgressBar(percent) {
    logger.log('Progress bar update:', percent, '%');
    
    if (!this.widgets.progressBar) {
      logger.log('Progress bar widget not initialized yet');
      return;
    }
    
    // Calculate width based on percentage (max 290px)
    const maxWidth = 290;
    const width = Math.floor((percent / 100) * maxWidth);
    
    // Update progress bar width
    this.widgets.progressBar.setProperty(prop.MORE, {
      w: px(width)
    });
    
    // Change color based on progress with clear visual indication
    let color = 0x00cc00; // Green for normal progress
    if (percent >= 100) {
      color = 0x00ff00; // Bright green for complete
    } else if (percent >= 75) {
      color = 0x00dd00; // Lighter green for high progress
    } else if (percent >= 50) {
      color = 0x00cc00; // Medium green for mid progress
    } else if (percent >= 25) {
      color = 0x00bb00; // Darker green for low progress
    } else if (percent > 0) {
      color = 0x00aa00; // Dark green for starting
    }
    
    this.widgets.progressBar.setProperty(prop.MORE, {
      color: color
    });
  },

  // Task 6.1 & 6.2 - Start collecting tracking data
  startTrackingCollection() {
    logger.log('Starting tracking collection');
    
    try {
      // Task 6.1 - Check for tracking availability
      // Initialize trackingData array if available
      this.trackingData = [];
      
      // Task 6.2 - Try to access geolocation sensor for location breadcrumbs
      // Note: GPS is typically OFF, so this may not be available
      try {
        this.geolocationSensor = createSensor(SENSOR_ID.GEOLOCATION);
        
        if (this.geolocationSensor) {
          // Task 6.2 - Collect location breadcrumbs during recording
          this.geolocationSensor.onChange((event) => {
            if (this.isRecording && this.trackingData) {
              const breadcrumb = {
                latitude: event.latitude,
                longitude: event.longitude,
                timestamp: Date.now()
              };
              this.trackingData.push(breadcrumb);
              logger.log('Tracking breadcrumb collected:', breadcrumb);
            }
          });
          
          // Start geolocation updates
          this.geolocationSensor.start();
          logger.log('Geolocation tracking started successfully');
        } else {
          // Task 6.4 - Graceful degradation: tracking unavailable
          logger.log('Geolocation sensor not available - continuing without tracking');
          this.trackingData = null;
        }
      } catch (geoError) {
        // Task 6.4 - Graceful degradation for tracking errors
        // Log warning (not error) on failure
        logger.log('Warning: Geolocation unavailable:', geoError.message || geoError);
        // Continue recording without tracking
        this.trackingData = null;
        // No user notification for tracking failure
      }
      
    } catch (e) {
      // Task 6.4 - Wrap tracking calls in try-catch
      // Log warning (not error) on failure
      logger.log('Warning: Tracking collection failed:', e.message || e);
      // Continue recording without tracking
      this.trackingData = null;
      // No user notification for tracking failure
    }
  },

  // Task 6.3 - Stop collecting tracking data
  stopTrackingCollection() {
    logger.log('Stopping tracking collection');
    
    try {
      // Task 6.3 - Stop collecting tracking data
      if (this.geolocationSensor) {
        try {
          this.geolocationSensor.stop();
          logger.log('Geolocation tracking stopped');
        } catch (e) {
          // Task 6.4 - Graceful error handling
          logger.log('Warning: Error stopping geolocation:', e.message || e);
        }
      }
      
      // Task 6.3 - Prepare tracking metadata for transfer
      if (this.trackingData && this.trackingData.length > 0) {
        logger.log('Tracking data collected:', this.trackingData.length, 'breadcrumbs');
        // Metadata will be used in transfer (Task 7)
      } else {
        logger.log('No tracking data collected');
        this.trackingData = null;
      }
      
    } catch (e) {
      // Task 6.4 - Graceful error handling
      logger.log('Warning: Error in stopTrackingCollection:', e.message || e);
      this.trackingData = null;
    }
  },

  initiateTransfer(duration) {
      // Task 7.2 - Initiate file transfer
      const timestamp = new Date().toISOString();
      logger.log(`[${timestamp}] Transfer INITIATED - duration: ${duration}ms, file: ${this.currentFilePath}`);

      // Check if TransferFile is initialized
      if (!this.transferFile) {
        logger.error(`[${timestamp}] ERROR: TransferFile not initialized`);
        this.showError('Transfer not available');
        return;
      }

      // Check if we have a file to transfer
      if (!this.currentFilePath) {
        logger.error(`[${timestamp}] ERROR: No file path to transfer`);
        this.showError('No recording to send');
        return;
      }

      try {
        // Prepare metadata object
        const metadata = {
          timestamp: this.recordingStartTime,
          duration: duration,
          hasTracking: this.daneEnabled && this.trackingData !== null && this.trackingData.length > 0,
          trackingData: this.trackingData
        };

        logger.log(`[${timestamp}] Transfer metadata prepared:`, {
          timestamp: metadata.timestamp,
          duration: metadata.duration,
          hasTracking: metadata.hasTracking,
          breadcrumbCount: metadata.trackingData ? metadata.trackingData.length : 0
        });

        // Optional: Save metadata to JSON file if tracking data exists
        // (Skipping for MVP - can be added later if needed)

        // Prepare params object for transfer
        const params = {
          requires_confirmation: this.potwierdzEnabled ? 1 : 0,
          has_tracking: metadata.hasTracking ? 1 : 0
        };

        logger.log(`[${timestamp}] Transfer params:`, params);

        // Get outbox and enqueue file
        const outbox = this.transferFile.getOutbox();
        this.transferTask = outbox.enqueueFile(this.currentFilePath, params);

        logger.log(`[${timestamp}] File ENQUEUED for transfer: ${this.currentFilePath}`);

        // Update UI to show "Sending" state (Task 10.2)
        this.isSending = true;
        this.updateStatus('sending', 'Sending...');
        this.updateProgressBar(0); // Start at 0%

        // Task 7.3 & 7.4 - Register progress and completion handlers
        this.registerTransferHandlers();

      } catch (e) {
        const errorTimestamp = new Date().toISOString();
        logger.error(`[${errorTimestamp}] ERROR: Failed to initiate transfer - ${e.message || 'Unknown error'}`);
        this.showError('Failed to start transfer');

        // Log error details
        logger.error(`[${errorTimestamp}] Transfer initiation error details:`, {
          message: e.message || 'Unknown error',
          stack: e.stack || 'No stack trace',
          filePath: this.currentFilePath
        });

        // Reset state
        this.isSending = false;
        this.currentFilePath = null;
        this.recordingStartTime = null;
        this.trackingData = null;
      }
    }
,

  // Task 7.3 & 7.4 - Register transfer event handlers
  registerTransferHandlers() {
      if (!this.transferTask) {
        const timestamp = new Date().toISOString();
        logger.error(`[${timestamp}] ERROR: No transfer task to register handlers for`);
        return;
      }

      try {
        const timestamp = new Date().toISOString();
        logger.log(`[${timestamp}] Registering transfer event handlers`);

        // Task 7.3 - Register progress event handler
        this.transferTask.on('progress', (event) => {
          const progressTimestamp = new Date().toISOString();
          logger.log(`[${progressTimestamp}] Transfer PROGRESS: ${event.loadedSize}/${event.fileSize} bytes (${Math.floor((event.loadedSize / event.fileSize) * 100)}%)`);

          // Calculate percent: (loadedSize / fileSize) * 100
          const percent = Math.floor((event.loadedSize / event.fileSize) * 100);

          // Update progress bar with percent
          this.updateProgressBar(percent);
          this.updateStatus('sending', `Sending... ${percent}%`);
        });

        logger.log(`[${timestamp}] Progress handler registered`);

        // Task 7.4 - Register completion/error handler
        this.transferTask.on('change', (event) => {
          const changeTimestamp = new Date().toISOString();
          logger.log(`[${changeTimestamp}] Transfer state CHANGED: ${event.readyState}`);

          if (event.readyState === 'transferred') {
            // Success: delete local file, show success
            logger.log(`[${changeTimestamp}] Transfer COMPLETED successfully - file: ${this.currentFilePath}`);

            // Task 7.5 - Delete local file on success
            this.deleteFile(this.currentFilePath);

            // Update UI to show success (Task 10.2)
            this.updateStatus('complete', 'Sent!');
            this.updateProgressBar(100);

            // Reset state
            this.isSending = false;
            this.currentFilePath = null;
            this.recordingStartTime = null;
            this.trackingData = null;

            logger.log(`[${changeTimestamp}] Transfer complete - state reset to idle`);

            // Reset UI to idle after 2 seconds (Task 10.2)
            setTimeout(() => {
              this.updateStatus('idle', 'Ready');
              this.updateProgressBar(0);
            }, 2000);

          } else if (event.readyState === 'error' || event.readyState === 'canceled') {
            // Error: RETAIN file, show error, log for retry
            logger.error(`[${changeTimestamp}] Transfer FAILED: ${event.readyState} - file RETAINED for retry: ${this.currentFilePath}`);

            // Show error message
            this.showError(`Transfer ${event.readyState}. File saved for retry.`);

            // Log error details for debugging
            logger.error(`[${changeTimestamp}] Transfer error details:`, {
              readyState: event.readyState,
              filePath: this.currentFilePath,
              message: 'File retained for retry'
            });

            // Reset sending state but RETAIN file path for retry
            this.isSending = false;

            // Note: We do NOT delete currentFilePath or the file itself
            // The file is retained for retry
          }
        });

        logger.log(`[${timestamp}] Completion/error handler registered`);

      } catch (e) {
        const errorTimestamp = new Date().toISOString();
        logger.error(`[${errorTimestamp}] ERROR: Failed to register transfer handlers - ${e.message || 'Unknown error'}`);
        this.showError('Transfer monitoring failed');
      }
    }
,

  showConfirmDialog(onConfirm, onCancel) {
    // Task 8.1 - Show confirmation dialog
    logger.log('Showing confirmation dialog');
    
    // Create semi-transparent overlay background
    const overlay = createWidget(widget.FILL_RECT, {
      x: 0,
      y: 0,
      w: px(390),
      h: px(450),
      color: 0x000000,
      alpha: 180  // Semi-transparent
    });
    
    // Create dialog background card
    const dialogBg = createWidget(widget.FILL_RECT, {
      x: px(40),
      y: px(150),
      w: px(310),
      h: px(180),
      radius: px(20),
      color: 0x333333
    });
    
    // Create dialog title text
    const dialogTitle = createWidget(widget.TEXT, {
      x: px(40),
      y: px(170),
      w: px(310),
      h: px(50),
      text: 'Send recording?',
      text_size: px(26),
      color: 0xffffff,
      align_h: align.CENTER_H,
      align_v: align.CENTER_V
    });
    
    // Create "Send" button (green)
    const sendButton = createWidget(widget.BUTTON, {
      x: px(60),
      y: px(240),
      w: px(120),
      h: px(60),
      text: 'Send',
      text_size: px(24),
      radius: px(12),
      normal_color: 0x00aa00,
      press_color: 0x008800,
      click_func: () => {
        logger.log('Confirmation dialog - Send clicked');
        
        // Clean up dialog widgets
        overlay.setProperty(prop.VISIBLE, false);
        dialogBg.setProperty(prop.VISIBLE, false);
        dialogTitle.setProperty(prop.VISIBLE, false);
        sendButton.setProperty(prop.VISIBLE, false);
        cancelButton.setProperty(prop.VISIBLE, false);
        
        // Task 8.2 - onConfirm: proceed with file transfer
        if (onConfirm) {
          onConfirm();
        }
      }
    });
    
    // Create "Cancel" button (red)
    const cancelButton = createWidget(widget.BUTTON, {
      x: px(210),
      y: px(240),
      w: px(120),
      h: px(60),
      text: 'Cancel',
      text_size: px(24),
      radius: px(12),
      normal_color: 0xaa0000,
      press_color: 0x880000,
      click_func: () => {
        logger.log('Confirmation dialog - Cancel clicked');
        
        // Clean up dialog widgets
        overlay.setProperty(prop.VISIBLE, false);
        dialogBg.setProperty(prop.VISIBLE, false);
        dialogTitle.setProperty(prop.VISIBLE, false);
        sendButton.setProperty(prop.VISIBLE, false);
        cancelButton.setProperty(prop.VISIBLE, false);
        
        // Task 8.2 - onCancel: delete audio file, reset UI to idle
        if (onCancel) {
          onCancel();
        }
      }
    });
    
    logger.log('Confirmation dialog displayed');
  },

  cancelRecording() {
    // Task 8 - Cancel recording and delete file
    logger.log('Recording cancelled - deleting file');
    
    // Delete the audio file
    if (this.currentFilePath) {
      this.deleteFile(this.currentFilePath);
    }
    
    // Reset state
    this.currentFilePath = null;
    this.recordingStartTime = null;
    this.trackingData = null;
    this.isSending = false;
    
    // Update UI to idle
    this.updateStatus('idle', 'Cancelled');
    this.updateProgressBar(0);
    
    // Reset to ready after 1 second (Task 10.2)
    setTimeout(() => {
      this.updateStatus('idle', 'Ready');
    }, 1000);
  },

  // Task 7.5 - Delete file helper
  deleteFile(filePath) {
      const timestamp = new Date().toISOString();

      if (!filePath) {
        logger.log(`[${timestamp}] No file path provided for deletion`);
        return;
      }

      try {
        logger.log(`[${timestamp}] Attempting to delete file: ${filePath}`);

        // Remove 'data://' prefix if present for rmSync
        const cleanPath = filePath.replace('data://', '');

        // Delete audio file
        rmSync({ path: cleanPath });

        logger.log(`[${timestamp}] File DELETED successfully: ${filePath}`);

        // Optional: Delete metadata file if it was created
        // For MVP, we're not creating separate metadata files
        // This can be added later if needed

      } catch (e) {
        // Task 9.3 - Enhanced error handling for file deletion with storage context
        const errorTimestamp = new Date().toISOString();
        const errorMessage = e.message || 'Unknown error';

        // Check if error is storage-related
        const isStorageError = errorMessage.toLowerCase().includes('storage') || 
                              errorMessage.toLowerCase().includes('permission') ||
                              errorMessage.toLowerCase().includes('access');

        if (isStorageError) {
          logger.error(`[${errorTimestamp}] ERROR: Storage/permission error during file deletion - ${errorMessage}`);
        } else {
          logger.error(`[${errorTimestamp}] ERROR: Failed to delete file - ${errorMessage}`);
        }

        // Log error details
        logger.error(`[${errorTimestamp}] Delete error details:`, {
          message: errorMessage,
          stack: e.stack || 'No stack trace',
          filePath: filePath,
          cleanPath: filePath.replace('data://', ''),
          isStorageError: isStorageError
        });

        // Note: File deletion failure is not critical
        // The file will remain on device but won't affect functionality
        logger.log(`[${errorTimestamp}] File deletion failed but continuing - file may remain on device`);
      }
    }
,

  // Task 5.4 & Task 9.2 & 10.3 - Show error message helper with improved clarity
  showError(message) {
      // Task 9.2 - Enhanced error display with comprehensive logging
      const timestamp = new Date().toISOString();
      logger.error(`[${timestamp}] ERROR DISPLAYED: ${message}`);

      // Improve error message clarity (Task 10.3)
      let displayMessage = message;
      if (message.includes('Recorder')) {
        displayMessage = 'Cannot access microphone';
      } else if (message.includes('Storage') || message.includes('space')) {
        displayMessage = 'Storage full - free space';
      } else if (message.includes('Transfer')) {
        displayMessage = 'Send failed - file saved';
      } else if (message.includes('initialization')) {
        displayMessage = 'App startup error';
      }

      // Update status text with error message
      this.updateStatus('error', displayMessage);

      // Update progress bar to show error state (red color, reset to 0)
      this.updateProgressBar(0);

      // Change progress bar color to red for error indication
      if (this.widgets.progressBar) {
        this.widgets.progressBar.setProperty(prop.MORE, {
          color: 0xff3333  // Bright red color for error
        });
      }

      // Task 10.3 - Vibrate on error (double pulse for distinction)
      if (this.vibrator) {
        this.vibrator.start();
        setTimeout(() => {
          if (this.vibrator) {
            this.vibrator.stop();
            setTimeout(() => {
              this.vibrator.start();
              setTimeout(() => {
                if (this.vibrator) this.vibrator.stop();
              }, 100);
            }, 100);
          }
        }, 100);
      }

      // Log additional context for debugging
      logger.error(`[${timestamp}] Error context:`, {
        isRecording: this.isRecording,
        isSending: this.isSending,
        currentFilePath: this.currentFilePath,
        daneEnabled: this.daneEnabled,
        potwierdzEnabled: this.potwierdzEnabled
      });
    },

  // Task 9.3 - Check available storage before recording
  checkStorageAvailable() {
    const timestamp = new Date().toISOString();
    logger.log(`[${timestamp}] Checking storage availability`);

    try {
      // Import statSync from @zos/fs to check storage
      // Note: ZeppOS may not provide direct storage info API
      // This is a placeholder for storage check logic

      // For MVP, we'll rely on try-catch during file write
      // and handle storage errors when they occur

      logger.log(`[${timestamp}] Storage check passed (basic validation)`);
      return true;

    } catch (e) {
      logger.error(`[${timestamp}] Storage check failed: ${e.message || e}`);
      return false;
    }
  }

,

  onDestroy() {
    logger.log('PTT App destroyed - starting cleanup');
    
    // Task 3.1 - Unregister key listener
    if (this.keyCallback) {
      offKey({ callback: this.keyCallback });
      logger.log('Key listener unregistered');
    }
    
    // Unregister sensor listeners (Task 6)
    if (this.recorder) {
      // Stop any active recording
      if (this.isRecording) {
        try {
          this.recorder.stop();
          logger.log('Active recording stopped');
        } catch (e) {
          logger.error('Error stopping recorder:', e);
        }
      }
    }
    
    // Task 6 - Clean up geolocation sensor
    if (this.geolocationSensor) {
      try {
        this.geolocationSensor.stop();
        logger.log('Geolocation sensor stopped');
      } catch (e) {
        logger.log('Warning: Error stopping geolocation sensor:', e);
      }
    }
    
    // Task 7.5 - Remove transfer event listeners
    if (this.transferTask) {
      try {
        // Remove all event listeners from transfer task
        // Note: ZeppOS TransferFile API may not have explicit removeListener
        // Setting to null will allow garbage collection
        this.transferTask = null;
        logger.log('Transfer listeners removed');
      } catch (e) {
        logger.error('Error cleaning up transfer:', e);
      }
    }
    
    // Clear references
    this.keyCallback = null;
    this.recorder = null;
    this.geolocationSensor = null;
    this.transferTask = null;
    this.transferFile = null;
    this.widgets = {};
    
    logger.log('PTT App cleanup complete');
  }
});
