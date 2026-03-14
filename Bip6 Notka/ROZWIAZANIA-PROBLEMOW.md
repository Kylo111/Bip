# Rozwiązania Problemów - PTT App

## Problemy Zdiagnozowane

### 1. Brak dostępu do mikrofonu ❌
**Przyczyna**: 
- Nieprawidłowe API - używano `createSensor(SENSOR_ID.RECORDER)` zamiast `SoundRecorder`
- Brak uprawnienia `device:os.bg_service` w `app.json`
- Nieprawidłowa metoda inicjalizacji nagrywania

**Rozwiązanie**:
```javascript
// PRZED (błędne):
import { createSensor, id as SENSOR_ID } from '@zos/sensor';
this.recorder = createSensor(SENSOR_ID.RECORDER);
this.recorder.setFormat(codec.OPUS, { target_file: filePath });
this.recorder.start();

// PO (prawidłowe):
import { SoundRecorder } from '@zos/media';
this.recorder = new SoundRecorder();
this.recorder.init({
  sampleRate: 16000,
  channels: 1,
  fileFormat: 'opus'
});
this.recorder.start(filePath);
```

**Dodane uprawnienie w app.json**:
```json
"permissions": [
  "device:os.bg_service",  // ← NOWE
  "device:hardware.recorder",
  // ... pozostałe
]
```

### 2. Przycisk dolny nie działa ❌
**Przyczyna**:
- Używano `KEY_SHORTCUT = 0x02` (niestandardowa stała)
- Callback nie zwracał `true` konsekwentnie dla wszystkich zdarzeń
- Brak importu stałych `KEY_DOWN` i `KEY_UP`

**Rozwiązanie**:
```javascript
// PRZED (błędne):
import { onKey, offKey, KEY_EVENT_PRESS, KEY_EVENT_RELEASE } from '@zos/interaction';
const KEY_SHORTCUT = 0x02;  // ← Niestandardowa stała

if (keyCode === KEY_SHORTCUT) {
  // ...
  return true;
}
return false;

// PO (prawidłowe):
import { onKey, offKey, KEY_EVENT_PRESS, KEY_EVENT_RELEASE, KEY_DOWN, KEY_UP } from '@zos/interaction';

if (keyCode === KEY_DOWN) {  // ← Oficjalna stała z API
  if (keyEvent === KEY_EVENT_PRESS) {
    this.handleKeyPress();
    return true;  // ← Blokuje domyślną akcję
  } else if (keyEvent === KEY_EVENT_RELEASE) {
    this.handleKeyRelease();
    return true;  // ← Blokuje domyślną akcję
  }
}
return false;  // ← Inne przyciski działają normalnie
```

## Dodatkowe Pomysły na Testy

### Test 1: Weryfikacja przechwytywania przycisku
**Cel**: Upewnić się, że przycisk dolny jest prawidłowo przechwytywany

**Kroki**:
1. Uruchom aplikację
2. Naciśnij krótko przycisk dolny
3. **Oczekiwany rezultat**: 
   - Tekst "Button: PRESSED" zmienia kolor na zielony
   - Wibracja (krótka)
   - Brak menu systemowego

4. Przytrzymaj przycisk dolny przez 3 sekundy
5. **Oczekiwany rezultat**:
   - Tekst "Recording: RECORDING" zmienia kolor na czerwony
   - Status "Recording..."
   - **BRAK menu reboot/power** (to oznacza sukces!)

### Test 2: Weryfikacja dostępu do mikrofonu
**Cel**: Sprawdzić czy SoundRecorder działa prawidłowo

**Kroki**:
1. Uruchom aplikację
2. Sprawdź logi w konsoli deweloperskiej:
   ```
   [timestamp] SoundRecorder initialized successfully
   ```
3. Naciśnij i przytrzymaj przycisk dolny
4. **Oczekiwany rezultat w logach**:
   ```
   [timestamp] Recording setup - file: data://download/ptt_recording_XXX.opus
   [timestamp] Recorder initialized with options: {sampleRate: 16000, channels: 1, fileFormat: 'opus'}
   [timestamp] Recording STARTED successfully
   ```
5. **Jeśli błąd**: Sprawdź czy w logach jest:
   ```
   ERROR: Failed to initialize SoundRecorder
   ```
   → To oznacza problem z uprawnieniami

### Test 3: Weryfikacja zapisu pliku
**Cel**: Upewnić się, że plik audio jest zapisywany

**Kroki**:
1. Nagraj 5-sekundową notatkę głosową
2. Sprawdź logi:
   ```
   [timestamp] Recording STOPPED - duration: 5000ms, file: data://download/ptt_recording_XXX.opus
   ```
3. Użyj narzędzia deweloperskiego do sprawdzenia systemu plików:
   ```bash
   # W Zeus CLI:
   zeus preview --device-log
   ```
4. **Oczekiwany rezultat**: Plik `.opus` w katalogu `data://download/`

### Test 4: Weryfikacja transferu pliku
**Cel**: Sprawdzić czy TransferFile działa

**Kroki**:
1. Nagraj notatkę głosową
2. Sprawdź logi transferu:
   ```
   [timestamp] Transfer INITIATED
   [timestamp] File ENQUEUED for transfer
   [timestamp] Transfer PROGRESS: X/Y bytes (Z%)
   [timestamp] Transfer COMPLETED successfully
   ```
3. **Oczekiwany rezultat**: 
   - Pasek postępu rośnie od 0% do 100%
   - Status zmienia się: "Sending..." → "Sent!"
   - Plik jest usuwany z zegarka po sukcesie

## Dodatkowe Pomysły na Ulepszenia

### Pomysł 1: Alternatywny przycisk (górny)
Jeśli dolny przycisk nadal nie działa, spróbuj górnego:

```javascript
if (keyCode === KEY_UP) {  // Górny przycisk
  // ... ta sama logika
  return true;
}
```

**Uwaga**: Użytkownik może być zdezorientowany brakiem wyjścia do Zepp Flow

### Pomysł 2: Fallback na przycisk ekranowy
Dodaj duży przycisk na ekranie jako backup:

```javascript
// W buildToggleButtons():
this.widgets.recordButton = createWidget(widget.BUTTON, {
  x: px(95),
  y: px(200),
  w: px(200),
  h: px(200),
  radius: px(100),
  normal_color: 0xff3333,
  press_color: 0xcc0000,
  text: 'HOLD',
  text_size: px(40),
  color: 0xffffff,
  click_func: () => {
    // Symuluj naciśnięcie przycisku
    this.handleKeyPress();
  }
});
```

### Pomysł 3: Diagnostyka w czasie rzeczywistym
Dodaj ekran diagnostyczny pokazujący:
- Status uprawnień
- Dostępność SoundRecorder
- Ostatnie zdarzenia klawiszy
- Stan połączenia BLE

```javascript
buildDiagnostics() {
  this.widgets.diagnostics = createWidget(widget.TEXT, {
    x: px(30),
    y: px(400),
    w: px(330),
    h: px(100),
    text: `Recorder: ${this.recorder ? 'OK' : 'FAIL'}\n` +
          `Transfer: ${this.transferFile ? 'OK' : 'FAIL'}\n` +
          `Last key: ${this.lastKeyCode || 'none'}`,
    text_size: px(16),
    color: 0x888888,
    text_style: text_style.WRAP
  });
}
```

### Pomysł 4: Tryb debugowania z logami na ekranie
Wyświetlaj ostatnie 5 logów bezpośrednio na zegarku:

```javascript
logToScreen(message) {
  if (!this.screenLogs) this.screenLogs = [];
  this.screenLogs.push(message);
  if (this.screenLogs.length > 5) this.screenLogs.shift();
  
  if (this.widgets.debugLog) {
    this.widgets.debugLog.setProperty(prop.MORE, {
      text: this.screenLogs.join('\n')
    });
  }
}
```

### Pomysł 5: Test wszystkich przycisków
Stwórz tryb testowy, który wyświetla kody wszystkich naciśniętych przycisków:

```javascript
// W keyCallback:
this.keyCallback = (keyCode, keyEvent) => {
  // Wyświetl kod przycisku na ekranie
  if (this.widgets.debugText) {
    this.widgets.debugText.setProperty(prop.MORE, {
      text: `Key: ${keyCode}, Event: ${keyEvent}`
    });
  }
  
  logger.log('RAW KEY EVENT:', { keyCode, keyEvent });
  
  // ... reszta logiki
};
```

## Checklist przed następnym testem

- [ ] Przebuduj aplikację: `npm run build`
- [ ] Zainstaluj na zegarku: `zeus preview`
- [ ] Sprawdź logi w konsoli deweloperskiej
- [ ] Przetestuj przycisk dolny (krótkie i długie naciśnięcie)
- [ ] Sprawdź czy menu reboot/power NIE pojawia się
- [ ] Przetestuj nagrywanie (5 sekund)
- [ ] Sprawdź czy plik jest tworzony
- [ ] Przetestuj transfer (jeśli telefon połączony)

## Oczekiwane zachowanie po poprawkach

### Przycisk dolny:
- ✅ Krótkie naciśnięcie: Wibracja, brak reakcji systemowej
- ✅ Długie naciśnięcie: Nagrywanie, brak menu reboot/power
- ✅ Puszczenie: Stop nagrywania, automatyczny transfer

### Mikrofon:
- ✅ Brak komunikatu "brak dostępu do mikrofonu"
- ✅ Plik `.opus` tworzony w `data://download/`
- ✅ Logi pokazują "Recording STARTED successfully"

### Transfer:
- ✅ Automatyczne kolejkowanie po nagraniu
- ✅ Pasek postępu 0% → 100%
- ✅ Plik usuwany po sukcesie
- ✅ Plik zachowany przy błędzie (do retry)

## Jeśli problemy nadal występują

### Problem: Nadal "brak dostępu do mikrofonu"
**Możliwe przyczyny**:
1. Uprawnienia nie zostały zaakceptowane przez użytkownika
2. Zegarek wymaga restartu po zmianie uprawnień
3. API Level 4.0 nie wspiera `SoundRecorder` (mało prawdopodobne)

**Rozwiązanie**:
- Zrestartuj zegarek
- Odinstaluj i zainstaluj aplikację ponownie
- Sprawdź w ustawieniach zegarka czy aplikacja ma dostęp do mikrofonu

### Problem: Przycisk nadal pokazuje menu reboot/power
**Możliwe przyczyny**:
1. Callback nie zwraca `true` prawidłowo
2. Zepp OS 5.0 ma inną hierarchię zdarzeń
3. Długie naciśnięcie (>12s) jest nieprzechwytywalny

**Rozwiązanie**:
- Sprawdź czy naciśnięcie jest krótsze niż 12 sekund
- Dodaj logi w callback przed `return true`
- Spróbuj górnego przycisku (`KEY_UP`)
- Użyj przycisku ekranowego jako fallback

### Problem: Transfer nie działa
**Możliwe przyczyny**:
1. Telefon nie jest połączony przez BLE
2. Aplikacja Zepp na telefonie nie ma uprawnień
3. Side Service nie jest skonfigurowany

**Rozwiązanie**:
- Sprawdź połączenie BLE w ustawieniach zegarka
- Wyłącz optymalizację baterii dla aplikacji Zepp (Android)
- Dodaj Side Service (wymaga dodatkowej konfiguracji)

---

**Następny krok**: Przebuduj aplikację i przetestuj ponownie z nowymi poprawkami.
