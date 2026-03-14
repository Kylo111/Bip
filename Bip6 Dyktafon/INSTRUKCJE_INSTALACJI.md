# Instrukcje instalacji aplikacji PTT na Amazfit Bip 6

## ✅ Aplikacja została zbudowana pomyślnie!

Plik: `dist/1000001-PTT_App-1.0.0-*.zab`

---

## Metoda 1: ZeppPlayer (Emulator webowy) - ZALECANA

### Krok 1: Uruchom ZeppPlayer
```bash
zeppplayer
```

### Krok 2: Otwórz w przeglądarce
```
http://127.0.0.1:3195
```

### Krok 3: Załaduj projekt
1. W interfejsie ZeppPlayer kliknij **"Select project folder"**
2. Wybierz folder: **`/home/kysio/Desktop/Bip6 Dyktafon`**
3. W menu "Device model" wybierz: **Amazfit Bip 6** (lub podobny: Bip 5, GTS 4)
4. Kliknij **"Load"** lub **"Run"**

**Uwaga:** Jeśli menu są puste, odśwież stronę (F5) lub zrestartuj ZeppPlayer:
```bash
killall zeppplayer
zeppplayer &
```

---

## Metoda 2: Zeus Bridge (Tryb deweloperski)

### Krok 1: Uruchom Zeus Bridge
```bash
zeus bridge
```

### Krok 2: Połącz się z emulatorem
W konsoli Zeus Bridge wpisz:
```
connect http://127.0.0.1:3195
```

### Krok 3: Zainstaluj aplikację
```
install
```

Aplikacja zostanie automatycznie zbudowana i zainstalowana w emulatorze.

---

## Metoda 3: Instalacja na prawdziwym zegarku (QR Code)

### Krok 1: Wygeneruj QR Code
```bash
zeus preview
```

### Krok 2: Zeskanuj kod
1. Otwórz aplikację **Zepp** na telefonie
2. Przejdź do: **Profil → [Twój zegarek] → Tryb deweloperski**
3. Zeskanuj wyświetlony kod QR
4. Aplikacja zostanie zainstalowana na zegarku

**Uwaga:** Musisz być zalogowany na to samo konto w aplikacji Zepp i na platformie deweloperskiej.

---

## Testowanie aplikacji

### Funkcje do przetestowania:

1. **Przyciski toggle:**
   - Kliknij "DANE" → powinien zmienić kolor na zielony
   - Kliknij "POTWIERDŹ" → powinien zmienić kolor na zielony

2. **Nagrywanie PTT:**
   - Naciśnij i przytrzymaj fizyczny przycisk zegarka
   - Status powinien pokazać "Recording..." (czerwony)
   - Zwolnij przycisk
   - Status zmieni się na "Sending..." (pomarańczowy)
   - Po zakończeniu: "Sent!" (zielony)

3. **GPS (gdy DANE włączone):**
   - Włącz "DANE"
   - Naciśnij przycisk do nagrywania
   - Aplikacja zbiera dane GPS podczas nagrywania

### Logi debugowania:

Sprawdź logi w konsoli ZeppPlayer lub w pliku `dev.log`:
```bash
tail -f dev.log
```

---

## Rozwiązywanie problemów

### Problem: ZeppPlayer nie pokazuje menu urządzeń
**Rozwiązanie:**
1. Odśwież stronę przeglądarki (F5)
2. Zrestartuj ZeppPlayer
3. Sprawdź czy `app.json` istnieje w folderze projektu

### Problem: "connect simulator failed"
**Rozwiązanie:**
1. Sprawdź czy ZeppPlayer działa: `ps aux | grep zeppplayer`
2. Sprawdź czy port 3195 jest otwarty: `curl http://127.0.0.1:3195`
3. Zrestartuj ZeppPlayer

### Problem: Aplikacja się nie instaluje
**Rozwiązanie:**
1. Zbuduj projekt ponownie: `./deploy.sh`
2. Sprawdź błędy w konsoli
3. Upewnij się że wszystkie pliki są na miejscu

### Problem: Nie mogę wybrać folderu w ZeppPlayer
**Rozwiązanie:**
- ZeppPlayer może mieć ograniczenia w dostępie do systemu plików
- Użyj metody 2 (Zeus Bridge) lub metody 3 (QR Code)

---

## Struktura projektu

```
.
├── app.js                    # Główny plik aplikacji
├── app.json                  # Konfiguracja aplikacji
├── page/
│   └── index.js              # Logika interfejsu PTT
├── assets/
│   └── 390x450-bip6/
│       └── icon.png          # Ikona aplikacji
├── dist/
│   └── *.zab                 # Zbudowana aplikacja
├── deploy.sh                 # Skrypt budowania
└── INSTRUKCJE_INSTALACJI.md  # Ten plik
```

---

## Dodatkowe zasoby

- [Dokumentacja Zepp OS](https://docs.zepp.com/)
- [Zeus CLI](https://docs.zepp.com/docs/guides/tools/cli/)
- [ZeppPlayer GitHub](https://github.com/melianmiko/ZeppPlayer)
