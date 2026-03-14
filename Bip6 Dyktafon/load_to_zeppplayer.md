# Instrukcje załadowania aplikacji do ZeppPlayer

## Krok po kroku:

1. **Otwórz ZeppPlayer w przeglądarce:**
   ```
   http://127.0.0.1:3195
   ```

2. **W interfejsie ZeppPlayer:**
   - Kliknij przycisk "Select project folder" (lub podobny)
   - Wybierz folder projektu: `/home/kysio/Desktop/Bip6 Dyktafon`

3. **Wybierz urządzenie:**
   - W rozwijanym menu "Device model" wybierz: **Amazfit Bip 6**
   - Jeśli nie ma na liście, spróbuj: **390x450 Square** lub **Bip 5**

4. **Załaduj aplikację:**
   - Kliknij przycisk "Load" lub "Run"

## Alternatywna metoda - przez zeus dev:

Jeśli ZeppPlayer nie pokazuje menu, użyj oficjalnego symulatora:

```bash
# Pobierz oficjalny symulator Zepp OS
# https://docs.zepp.com/docs/guides/tools/simulator/

# Lub użyj zeus preview do wygenerowania QR code:
zeus preview
```

Następnie zeskanuj kod QR aplikacją Zepp na telefonie z podłączonym zegarkiem.

## Struktura projektu (dla referencji):

```
.
├── app.js              # Główny plik aplikacji
├── app.json            # Konfiguracja
├── page/
│   └── index.js        # Logika strony
├── assets/
│   └── 390x450-bip6/   # Zasoby dla Bip 6
│       └── icon.png
└── dist/               # Zbudowane pliki (.zab)
```

## Troubleshooting:

**Problem:** Menu są puste w ZeppPlayer
**Rozwiązanie:** 
1. Odśwież stronę (F5)
2. Zrestartuj ZeppPlayer: `killall zeppplayer && zeppplayer &`
3. Sprawdź czy folder projektu zawiera `app.json`

**Problem:** Nie mogę wybrać urządzenia
**Rozwiązanie:**
- ZeppPlayer może nie wspierać wszystkich urządzeń
- Spróbuj wybrać podobne urządzenie (Bip 5, GTS 4)
- Użyj oficjalnego symulatora Zepp OS zamiast ZeppPlayer
