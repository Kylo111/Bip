import { createWidget, widget, align, text_style, event } from '@zos/ui'
import { Recorder } from '@zos/media'
import { Geolocation } from '@zos/sensor'
import { TransferFile } from '@zos/ble'
import { onKey, offKey, KEY_EVENT_CLICK } from '@zos/interaction'
import { log as Logger } from '@zos/utils'
import { rmSync, writeFileSync, O_WRONLY, O_CREAT, O_TRUNC } from '@zos/fs'

const logger = Logger.getLogger('ptt-app')

// App states
const STATE_IDLE = 'IDLE'
const STATE_RECORDING = 'RECORDING'
const STATE_SENDING = 'SENDING'

// File paths
const AUDIO_FILE = 'data://audio_recording.pcm'
const META_FILE = 'data://meta.json'

Page({
  state: {
    currentState: STATE_IDLE,
    isDataEnabled: false,
    isConfirmEnabled: false,
    recorder: null,
    geolocation: null,
    gpsData: [],
    transferTask: null,
    keyCallback: null,
    geoCallback: null
  },

  build() {
    logger.log('Building PTT App')
    
    // Initialize recorder
    this.state.recorder = new Recorder()

    // Initialize geolocation
    this.state.geolocation = new Geolocation()

    // UI Layout - Title
    createWidget(widget.TEXT, {
      x: 0,
      y: 20,
      w: 194,
      h: 40,
      text: 'PTT App',
      text_size: 24,
      color: 0xffffff,
      align_h: align.CENTER_H
    })

    // DANE Toggle Button
    this.daneButton = createWidget(widget.BUTTON, {
      x: 20,
      y: 80,
      w: 154,
      h: 50,
      text: 'DANE',
      normal_color: 0x333333,
      press_color: 0x555555,
      radius: 8,
      click_func: () => {
        this.state.isDataEnabled = !this.state.isDataEnabled
        logger.log(`DANE toggled: ${this.state.isDataEnabled}`)
        this.updateButtonState(this.daneButton, this.state.isDataEnabled)
      }
    })

    // POTWIERDŹ Toggle Button
    this.confirmButton = createWidget(widget.BUTTON, {
      x: 20,
      y: 150,
      w: 154,
      h: 50,
      text: 'POTWIERDŹ',
      normal_color: 0x333333,
      press_color: 0x555555,
      radius: 8,
      click_func: () => {
        this.state.isConfirmEnabled = !this.state.isConfirmEnabled
        logger.log(`POTWIERDŹ toggled: ${this.state.isConfirmEnabled}`)
        this.updateButtonState(this.confirmButton, this.state.isConfirmEnabled)
      }
    })

    // Status Text
    this.statusText = createWidget(widget.TEXT, {
      x: 0,
      y: 220,
      w: 194,
      h: 40,
      text: 'Ready',
      text_size: 20,
      color: 0x00ff00,
      align_h: align.CENTER_H
    })

    // Progress Bar Background
    createWidget(widget.FILL_RECT, {
      x: 20,
      y: 270,
      w: 154,
      h: 20,
      color: 0x333333,
      radius: 4
    })

    // Progress Bar Fill
    this.progressBar = createWidget(widget.FILL_RECT, {
      x: 20,
      y: 270,
      w: 0,
      h: 20,
      color: 0x00ff00,
      radius: 4
    })

    // Register key event handler
    this.state.keyCallback = (keyEvent) => {
      return this.handleKeyEvent(keyEvent)
    }
    onKey({
      callback: this.state.keyCallback
    })

    logger.log('PTT App built successfully')
  },

  updateButtonState(button, isActive) {
    button.setProperty(widget.PROP_MORE, {
      normal_color: isActive ? 0x00aa00 : 0x333333,
      press_color: isActive ? 0x00cc00 : 0x555555
    })
  },

  updateStatus(text, color = 0xffffff) {
    this.statusText.setProperty(widget.PROP_TEXT, text)
    this.statusText.setProperty(widget.PROP_COLOR, color)
  },

  updateProgress(percent) {
    const width = Math.floor(154 * percent / 100)
    this.progressBar.setProperty(widget.PROP_W, width)
  },

  handleKeyEvent(keyEvent) {
    logger.log(`Key event: ${keyEvent}`)

    if (keyEvent === KEY_EVENT_CLICK) {
      // Key pressed
      if (this.state.currentState === STATE_IDLE) {
        this.startRecording()
      }
    } else {
      // Key released
      if (this.state.currentState === STATE_RECORDING) {
        this.stopRecording()
      }
    }

    // Return true to prevent default system action
    return true
  },

  startRecording() {
    logger.log('Starting recording')
    this.state.currentState = STATE_RECORDING
    this.updateStatus('Recording...', 0xff0000)
    this.updateProgress(0)

    // Clear previous GPS data
    this.state.gpsData = []

    // Start GPS if DANE is enabled
    if (this.state.isDataEnabled) {
      logger.log('Starting GPS tracking')
      this.state.geoCallback = (data) => {
        const gpsPoint = {
          lat: data.latitude,
          lon: data.longitude,
          time: Date.now()
        }
        this.state.gpsData.push(gpsPoint)
        logger.log(`GPS point: ${JSON.stringify(gpsPoint)}`)
      }
      
      this.state.geolocation.start()
      this.state.geolocation.onChange(this.state.geoCallback)
    }

    // Start audio recording
    try {
      this.state.recorder.start({
        sampleRate: 16000,
        channels: 1,
        sampleFormat: 16
      })
      logger.log('Recorder started')
    } catch (error) {
      logger.error(`Failed to start recorder: ${error}`)
      this.updateStatus('Error!', 0xff0000)
      this.state.currentState = STATE_IDLE
    }
  },

  stopRecording() {
    logger.log('Stopping recording')
    
    // Stop GPS
    if (this.state.isDataEnabled && this.state.geolocation) {
      this.state.geolocation.stop()
      if (this.state.geoCallback) {
        this.state.geolocation.offChange(this.state.geoCallback)
      }
      logger.log(`GPS tracking stopped. Collected ${this.state.gpsData.length} points`)
    }

    // Stop audio recording
    try {
      const audioFile = this.state.recorder.stop()
      logger.log(`Recording stopped. File: ${audioFile}`)
      
      this.state.currentState = STATE_SENDING
      this.updateStatus('Sending...', 0xffaa00)
      
      // Send the file
      this.sendRecording(audioFile)
    } catch (error) {
      logger.error(`Failed to stop recorder: ${error}`)
      this.updateStatus('Error!', 0xff0000)
      this.state.currentState = STATE_IDLE
    }
  },

  sendRecording(audioFile) {
    logger.log('Preparing to send recording')

    // Prepare metadata
    const metadata = {
      timestamp: Date.now(),
      hasData: this.state.isDataEnabled,
      requiresConfirmation: this.state.isConfirmEnabled,
      gpsData: this.state.gpsData
    }

    // Write metadata to file
    try {
      const metaContent = JSON.stringify(metadata)
      const fd = writeFileSync({
        path: META_FILE,
        data: metaContent,
        options: {
          encoding: 'utf8'
        }
      })
      logger.log('Metadata file created')
    } catch (error) {
      logger.error(`Failed to write metadata: ${error}`)
    }

    // Transfer file via BLE
    try {
      const transferFile = new TransferFile()
      const outbox = transferFile.getOutbox()
      
      this.state.transferTask = outbox.enqueueFile(audioFile, {
        params: {
          hasData: this.state.isDataEnabled,
          requiresConfirmation: this.state.isConfirmEnabled
        }
      })

      // Monitor progress
      this.state.transferTask.on('progress', (data) => {
        const percent = Math.floor((data.transferred / data.fileSize) * 100)
        logger.log(`Transfer progress: ${percent}%`)
        this.updateProgress(percent)
      })

      // Monitor completion/error
      this.state.transferTask.on('change', () => {
        const readyState = this.state.transferTask.readyState
        logger.log(`Transfer state changed: ${readyState}`)

        if (readyState === 'transferred') {
          logger.log('Transfer completed successfully')
          this.updateStatus('Sent!', 0x00ff00)
          this.updateProgress(100)
          
          // Cleanup files
          try {
            rmSync({ path: audioFile })
            rmSync({ path: META_FILE })
            logger.log('Files cleaned up')
          } catch (error) {
            logger.error(`Cleanup error: ${error}`)
          }

          // Reset state after delay
          setTimeout(() => {
            this.state.currentState = STATE_IDLE
            this.updateStatus('Ready', 0x00ff00)
            this.updateProgress(0)
          }, 2000)
        } else if (readyState === 'error' || readyState === 'canceled') {
          logger.error('Transfer failed')
          this.updateStatus('Failed!', 0xff0000)
          
          // Cleanup and reset
          try {
            rmSync({ path: audioFile })
            rmSync({ path: META_FILE })
          } catch (error) {
            logger.error(`Cleanup error: ${error}`)
          }

          setTimeout(() => {
            this.state.currentState = STATE_IDLE
            this.updateStatus('Ready', 0x00ff00)
            this.updateProgress(0)
          }, 2000)
        }
      })

    } catch (error) {
      logger.error(`Transfer error: ${error}`)
      this.updateStatus('Error!', 0xff0000)
      this.state.currentState = STATE_IDLE
    }
  },

  onDestroy() {
    logger.log('Destroying PTT App')

    // Unregister key event
    if (this.state.keyCallback) {
      offKey({
        callback: this.state.keyCallback
      })
    }

    // Stop GPS if active
    if (this.state.geolocation) {
      this.state.geolocation.stop()
      if (this.state.geoCallback) {
        this.state.geolocation.offChange(this.state.geoCallback)
      }
    }

    // Stop recorder if active
    if (this.state.recorder && this.state.currentState === STATE_RECORDING) {
      try {
        this.state.recorder.stop()
      } catch (error) {
        logger.error(`Error stopping recorder: ${error}`)
      }
    }

    logger.log('PTT App destroyed')
  }
})
