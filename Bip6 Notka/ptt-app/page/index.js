import { createWidget, widget, prop, align, text_style } from '@zos/ui'
import { Recorder } from '@zos/media'
import { getDeviceInfo } from '@zos/device'
import { onKey, KEY_EVENT_CLICK, KEY_EVENT_LONG_PRESS } from '@zos/interaction'

// Zmienna do przechowywania logów na ekranie
let logContent = "START DIAGNOSTYKI...\n"
let logWidget = null

function addLog(msg) {
  console.log(`[DIAG]: ${msg}`)
  logContent += `> ${msg}\n`
  if (logWidget) {
    logWidget.setProperty(prop.TEXT, logContent)
  }
}

Page({
  build() {
    // 1. UI - Tworzymy pole tekstowe do wyświetlania wyników
    logWidget = createWidget(widget.TEXT, {
      x: 10,
      y: 40,
      w: 300,
      h: 400,
      text_style: text_style.WRAP,
      text_size: 14,
      color: 0xffffff,
      text: logContent
    })

    // 2. Test informacji o urządzeniu
    this.testDevice()

    // 3. Test Mikrofonu
    this.testMicrophone()

    // 4. Test Przycisków (Nasłuch)
    this.setupButtonListener()
    
    addLog("--- Naciśnij przycisk teraz ---")
  },

  testDevice() {
    try {
      const info = getDeviceInfo()
      addLog(`Model: ${info.modelName}`)
      addLog(`API Level: ${info.apiLevel}`)
      addLog(`Src: ${info.deviceSource}`)
    } catch (e) {
      addLog(`ERR Device: ${e.message}`)
    }
  },

  testMicrophone() {
    addLog("--- Test MIKROFONU ---")
    try {
      // Próba instancjonowania obiektu Recorder
      const recorder = new Recorder()
      addLog("Recorder: Obiekt utworzony")

      // Próba rozpoczęcia nagrywania (dummy)
      recorder.on('start', () => {
        addLog("SUKCES: Nagrywanie ruszyło!")
        // Zatrzymujemy od razu, bo to tylko test
        setTimeout(() => recorder.stop(), 1000)
      })

      recorder.on('error', (e) => {
        addLog(`ERR Rec Event: ${JSON.stringify(e)}`)
      })

      // Właściwa próba startu
      recorder.start({
        format: 'opus', // Standardowy format Zepp
        sampleRate: 16000
      })
      addLog("Recorder: Wywołano start()...")

    } catch (e) {
      // To jest najważniejszy moment - tu złapiemy brak sprzętu/uprawnień
      addLog(`CRITICAL ERR: ${e.message}`)
      addLog(`Code: ${e.code || 'brak'}`)
    }
  },

  setupButtonListener() {
    addLog("--- Test INPUTU ---")
    try {
      onKey({
        callback: (key, keyEvent) => {
          let eventName = "Nieznane"
          if (keyEvent === KEY_EVENT_CLICK) eventName = "CLICK"
          if (keyEvent === KEY_EVENT_LONG_PRESS) eventName = "LONG"
          
          addLog(`KEY: Kod=${key}, Akcja=${eventName}`)
          
          // Próbujemy zablokować propagację do systemu
          return true
        }
      })
      addLog("Listener klawiszy aktywny.")
    } catch (e) {
      addLog(`ERR Button: ${e.message}`)
    }
  }
})
