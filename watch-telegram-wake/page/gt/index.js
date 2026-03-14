import { createWidget, widget, align, event } from '@zos/ui'
import { Vibrator } from '@zos/sensor'
import { HeartRate } from '@zos/sensor'
import { Step } from '@zos/sensor'
import { Battery } from '@zos/sensor'
import { Sleep } from '@zos/sensor'
import { exit } from '@zos/router'

Page({
  build() {
    createWidget(widget.FILL_RECT, {
      x: 0, y: 0, w: 390, h: 450, color: 0x111111
    })

    createWidget(widget.TEXT, {
      x: 0, y: 60, w: 390, h: 50,
      text: 'Telegram Wake',
      text_size: 32,
      color: 0xFFFFFF,
      align_h: align.CENTER_H
    })

    const btn = createWidget(widget.BUTTON, {
      x: 45, y: 150, w: 300, h: 180,
      text: 'TAP',
      text_size: 48,
      color: 0xFFFFFF,
      normal_color: 0x00AAFF,
      press_color: 0x0088CC,
      radius: 25
    })
    
    btn.addEventListener(event.CLICK_DOWN, () => {
      const vibrator = new Vibrator()
      vibrator.start()
      
      createWidget(widget.FILL_RECT, {
        x: 0, y: 0, w: 390, h: 450, color: 0x000000
      })
      
      createWidget(widget.TEXT, {
        x: 0, y: 200, w: 390, h: 50,
        text: 'Sending...',
        text_size: 32,
        color: 0x00AAFF,
        align_h: align.CENTER_H
      })
      
      this.collectAndSendData()
    })
  },

  collectAndSendData() {
    try {
      const heartRate = new HeartRate()
      const step = new Step()
      const battery = new Battery()
      const sleep = new Sleep()

      const hrLast = heartRate.getLast() || 0
      const stepsCurrent = step.current || 0
      const stepsTarget = step.target || 8000
      const batteryLevel = battery.current || 0
      
      let sleepScore = 0
      try {
        sleepScore = sleep.getInfo().score || 0
      } catch (e) {
        sleepScore = 0
      }

      const payload = {
        event_id: Date.now().toString() + '-' + Math.random().toString(36).substr(2, 9),
        timestamp: new Date().toISOString(),
        source_device: 'bip6',
        device_source: 9765120,
        type: 'health_snapshot',
        data: {
          heart_rate: { last: hrLast, resting: 0 },
          steps: { current: stepsCurrent, target: stepsTarget },
          battery: batteryLevel,
          sleep_score: sleepScore
        }
      }

      console.log('PAYLOAD:', JSON.stringify(payload))
      
      setTimeout(() => {
        const v = new Vibrator()
        v.start()
        setTimeout(() => exit(), 300)
      }, 500)
      
    } catch (error) {
      console.log('ERROR:', error.message)
      exit()
    }
  },
  
  onReady() {},
  onShow() {},
  onHide() {},
  onDestroy() {}
})
