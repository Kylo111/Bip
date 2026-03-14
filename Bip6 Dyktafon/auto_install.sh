#!/bin/bash

echo "=== Automatyczna instalacja przez Zeus Bridge ==="
echo ""

# Uruchom zeus bridge w tle i przekieruj do pliku
zeus bridge > /tmp/zeus_bridge.log 2>&1 &
BRIDGE_PID=$!

echo "Zeus Bridge uruchomiony (PID: $BRIDGE_PID)"
sleep 3

# Wyślij komendy do zeus bridge
echo "Wysyłanie komend do Zeus Bridge..."

# Użyj expect lub alternatywnie nc/telnet jeśli zeus bridge ma API
# Najprostsze rozwiązanie: użyj zeus dev bezpośrednio

kill $BRIDGE_PID 2>/dev/null

echo ""
echo "Próba bezpośredniej instalacji przez zeus dev..."
echo ""

# Zeus dev automatycznie połączy się i zainstaluje
timeout 30 zeus dev &
DEV_PID=$!

sleep 10

echo ""
echo "Sprawdzanie statusu..."
ps aux | grep zeus | grep -v grep

echo ""
echo "Jeśli instalacja się powiodła, aplikacja powinna być widoczna w ZeppPlayer"
echo "Otwórz: http://127.0.0.1:3195"
