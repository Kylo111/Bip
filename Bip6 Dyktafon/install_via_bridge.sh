#!/bin/bash

echo "=== Instalacja aplikacji PTT przez Zeus Bridge ==="
echo ""
echo "Ten skrypt zainstaluje aplikację automatycznie do ZeppPlayer"
echo ""

# Sprawdź czy ZeppPlayer działa
if ! curl -s http://127.0.0.1:3195 > /dev/null 2>&1; then
    echo "❌ ZeppPlayer nie działa!"
    echo "Uruchamiam ZeppPlayer..."
    zeppplayer > /tmp/zeppplayer.log 2>&1 &
    sleep 3
fi

echo "✅ ZeppPlayer działa na http://127.0.0.1:3195"
echo ""
echo "Uruchamiam Zeus Bridge..."
echo ""
echo "INSTRUKCJE:"
echo "1. Poczekaj aż Zeus Bridge się uruchomi"
echo "2. Wpisz: connect"
echo "3. Wybierz urządzenie z listy (użyj strzałek i Enter)"
echo "4. Wpisz: install"
echo "5. Aplikacja zostanie zainstalowana!"
echo "6. Wpisz: exit aby wyjść"
echo ""
echo "Uruchamiam Zeus Bridge za 3 sekundy..."
sleep 3

# Uruchom zeus bridge interaktywnie
zeus bridge
