# PTT App dla Amazfit Bip 6

Aplikacja Push-To-Talk (PTT) dla zegarka Amazfit Bip 6.

## Funkcje

- **Nagrywanie audio**: Naciśnij i przytrzymaj fizyczny przycisk, aby nagrywać
- **Przesyłanie**: Po zwolnieniu przycisku nagranie jest automatycznie wysyłane do aplikacji Zepp
- **DANE**: Opcjonalne dołączanie danych GPS do nagrania
- **POTWIERDŹ**: Opcjonalne żądanie potwierdzenia odbioru

## Instalacja

### Wymagania
- Zepp OS CLI (zeus-cli)
- ZeppPlayer (emulator)

### Kroki

1. Zbuduj projekt:
```bash
./deploy.sh
```

2. Załaduj do emulatora ZeppPlayer:
   - Otwórz ZeppPlayer
   - Wybierz urządzenie: **Amazfit Bip 6**
   - Kliknij "Install App" lub przeciągnij i upuść plik
   - Wybierz plik: `dist/1000001-PTT_App-1.0.0-*.zab`
   - Zainstaluj i uruchom aplikację

Alternatywnie, użyj QR code:
```bash
zeus preview
```
Zeskanuj kod QR aplikacją Zepp na telefonie.

## Użycie

1. **Włącz opcje** (opcjonalnie):
   - Kliknij "DANE" aby włączyć śledzenie GPS
   - Kliknij "POTWIERDŹ" aby wymagać potwierdzenia

2. **Nagrywaj**:
   - Naciśnij i przytrzymaj fizyczny przycisk zegarka
   - Status zmieni się na "Recording..."
   - Mów do zegarka

3. **Wyślij**:
   - Zwolnij przycisk
   - Nagranie zostanie automatycznie wysłane
   - Status pokaże postęp przesyłania

## Struktura projektu

```
.
├── app.json              # Konfiguracja aplikacji
├── page/
│   └── index.js          # Główna logika aplikacji
├── deploy.sh             # Skrypt budowania i wdrażania
├── package.json          # Metadane projektu
└── README.md             # Ten plik
```

## Uprawnienia

Aplikacja wymaga następujących uprawnień:
- `device:os.device.info` - Informacje o urządzeniu
- `device:hardware.recorder` - Nagrywanie audio
- `data:user.hd.step` - Dane kroków
- `data:user.hd.heart_rate` - Tętno
- `device:os.geolocation` - GPS
- `device:os.fs` - System plików

## Uwagi

- Aplikacja wymaga działającej Side Service na telefonie do odbierania plików
- Integracja z Android/Side Service jest poza zakresem tej implementacji
- Aplikacja implementuje logikę wysyłania (`TransferFile`)
