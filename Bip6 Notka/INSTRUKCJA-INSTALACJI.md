# Instrukcja Instalacji Nowej Wersji

## ⚠️ KRYTYCZNE: Jak zainstalować nową wersję aplikacji

### Problem
Zeus preview **NIE ZAWSZE** instaluje nową wersję jeśli stara aplikacja jest już na zegarku. Może używać cache'owanej wersji.

### ✅ PRAWIDŁOWA PROCEDURA

#### Krok 1: Usuń starą aplikację z zegarka
1. Na zegarku przejdź do listy aplikacji
2. Znajdź aplikację "PTT"
3. Długie naciśnięcie → "Odinstaluj" / "Uninstall"
4. Potwierdź usunięcie

#### Krok 2: Wyczyść cache na telefonie (opcjonalnie, ale zalecane)
1. Otwórz aplikację Zepp na telefonie
2. Przejdź do Profil → Ustawienia
3. Znajdź "Wyczyść cache" lub "Clear cache"
4. Potwierdź

#### Krok 3: Zbuduj aplikację od nowa
```bash
cd ptt-app
rm -rf dist/
npm run build
```

#### Krok 4: Wygeneruj nowy QR kod
```bash
npm run preview
```

#### Krok 5: Zeskanuj QR kod
1. Otwórz aplikację Zepp na telefonie
2. Przejdź do zakładki "Profil"
3. Kliknij "Narzędzia deweloperskie" / "Developer Tools"
4. Wybierz "Skanuj QR kod" / "Scan QR code"
5. Zeskanuj kod z terminala

#### Krok 6: Zainstaluj aplikację
1. Aplikacja Zepp pokaże szczegóły aplikacji
2. Kliknij "Zainstaluj" / "Install"
3. Poczekaj na zakończenie instalacji (może potrwać 30-60 sekund)
4. Zegarek pokaże powiadomienie o zakończeniu instalacji

#### Krok 7: Uruchom aplikację
1. Na zegarku przejdź do listy aplikacji
2. Znajdź "PTT" (powinna być na końcu listy)
3. Kliknij aby uruchomić

### 🔍 Jak sprawdzić czy to nowa wersja?

#### Metoda 1: Sprawdź logi
Po uruchomieniu aplikacji, sprawdź logi w terminalu:
```bash
# W osobnym terminalu:
zeus preview --device-log
```

Powinieneś zobaczyć:
```
[timestamp] SoundRecorder initialized successfully
[timestamp] Key event listener registered for LOWER button (KEY_DOWN)
```

Jeśli widzisz:
```
[timestamp] Recorder initialized successfully  # ← STARA WERSJA (bez "Sound")
```
To znaczy że stara wersja jest nadal zainstalowana!

#### Metoda 2: Sprawdź zachowanie przycisku
1. Uruchom aplikację
2. Naciśnij i przytrzymaj przycisk dolny przez 3 sekundy
3. **NOWA WERSJA**: Brak menu reboot/power, aplikacja nagrywa
4. **STARA WERSJA**: Pojawia się menu reboot/power

#### Metoda 3: Sprawdź komunikat o mikrofonie
1. Uruchom aplikację
2. Naciśnij przycisk dolny
3. **NOWA WERSJA**: Brak komunikatu "brak dostępu do mikrofonu"
4. **STARA WERSJA**: Komunikat "Cannot access microphone"

### 🐛 Jeśli nadal widzisz starą wersję

#### Rozwiązanie 1: Restart zegarka
1. Przytrzymaj górny przycisk przez 12 sekund
2. Wybierz "Restart" / "Reboot"
3. Poczekaj na restart (30-60 sekund)
4. Zainstaluj aplikację ponownie (Krok 4-7)

#### Rozwiązanie 2: Zmień numer wersji
Edytuj `ptt-app/app.json`:
```json
"version": {
  "code": 2,        // ← Zwiększ z 1 na 2
  "name": "1.0.1"   // ← Zmień z 1.0.0 na 1.0.1
}
```

Następnie:
```bash
rm -rf dist/
npm run build
npm run preview
```

#### Rozwiązanie 3: Zmień appId (ostateczność)
Edytuj `ptt-app/app.json`:
```json
"appId": 28172,  // ← Zmień z 28171 na 28172
```

To stworzy całkowicie nową aplikację (stara i nowa będą współistnieć).

### 📊 Checklist przed testem

- [ ] Stara aplikacja usunięta z zegarka
- [ ] Katalog `dist/` wyczyszczony
- [ ] `npm run build` wykonany pomyślnie
- [ ] Nowy QR kod wygenerowany
- [ ] Aplikacja zainstalowana przez Zepp
- [ ] Zegarek pokazał powiadomienie o instalacji
- [ ] Aplikacja uruchomiona z listy aplikacji
- [ ] Logi pokazują "SoundRecorder initialized"
- [ ] Przycisk dolny nie pokazuje menu reboot/power

### 🎯 Oczekiwane zachowanie nowej wersji

#### Przy starcie aplikacji:
```
[timestamp] PTT App initialized - debug mode enabled
[timestamp] Building PTT App UI
[timestamp] SoundRecorder initialized successfully  ← WAŻNE!
[timestamp] TransferFile initialized successfully
[timestamp] Vibrator initialized successfully
[timestamp] Key event listener registered for LOWER button (KEY_DOWN)  ← WAŻNE!
```

#### Przy naciśnięciu przycisku dolnego:
```
[timestamp] Key event received - keyCode: 2, keyEvent: 0
[timestamp] LOWER button PRESSED - starting recording  ← WAŻNE!
[timestamp] Recording setup - file: data://download/ptt_recording_XXX.opus
[timestamp] Recorder initialized with options: {sampleRate: 16000, channels: 1, fileFormat: 'opus'}
[timestamp] Recording STARTED successfully
```

#### Przy puszczeniu przycisku:
```
[timestamp] Key event received - keyCode: 2, keyEvent: 1
[timestamp] LOWER button RELEASED - stopping recording  ← WAŻNE!
[timestamp] Recording STOPPED - duration: XXXms
[timestamp] Auto-transfer enabled, starting transfer
```

### 🔧 Debugowanie w czasie rzeczywistym

Jeśli chcesz widzieć logi na żywo podczas testowania:

#### Terminal 1 (preview):
```bash
cd ptt-app
npm run preview
```

#### Terminal 2 (logi):
```bash
cd ptt-app
zeus preview --device-log
```

Teraz każda akcja na zegarku będzie widoczna w Terminal 2.

---

**Następny krok**: Wykonaj procedurę instalacji i przetestuj aplikację ponownie.
