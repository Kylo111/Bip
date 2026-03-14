#!/bin/bash

echo "=== Instalacja PTT App do emulatora ==="
echo ""

# Sprawdź czy ZeppPlayer działa
if ! curl -s http://127.0.0.1:3195 > /dev/null 2>&1; then
    echo "❌ ZeppPlayer nie działa!"
    echo ""
    echo "Uruchom ZeppPlayer:"
    echo "  zeppplayer &"
    echo ""
    echo "Następnie otwórz w przeglądarce: http://127.0.0.1:3195"
    exit 1
fi

echo "✅ ZeppPlayer działa"
echo ""
echo "Metoda 1: Ręczna instalacja przez UI"
echo "======================================"
echo "1. Otwórz w przeglądarce: http://127.0.0.1:3195"
echo "2. Kliknij 'Select project folder'"
echo "3. Wybierz folder: $(pwd)"
echo "4. Wybierz urządzenie: Amazfit Bip 6"
echo "5. Kliknij 'Load' lub 'Run'"
echo ""
echo "Metoda 2: Zeus Bridge (automatyczna)"
echo "======================================"
echo "Uruchom w osobnym terminalu:"
echo "  zeus bridge"
echo ""
echo "Następnie w konsoli Zeus Bridge:"
echo "  connect http://127.0.0.1:3195"
echo "  install"
echo ""
echo "Metoda 3: QR Code (prawdziwy zegarek)"
echo "======================================"
echo "  zeus preview"
echo ""
echo "Zeskanuj kod aplikacją Zepp na telefonie"
echo ""
