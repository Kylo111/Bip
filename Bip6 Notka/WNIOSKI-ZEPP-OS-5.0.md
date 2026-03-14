# Kluczowe Wnioski z Analizy Zepp OS 5.0 dla Projektu

## Podsumowanie Wykonawcze

Raport potwierdza pełną wykonalność zaawansowanych aplikacji na Zepp OS 5.0 (API Level 4.2). Ograniczenia widoczne w aplikacjach fabrycznych wynikają z decyzji projektowych producenta, nie z barier technicznych platformy.

## 1. Dostęp do Przycisków Fizycznych

### Możliwości
- **API onKey** umożliwia pełne przechwytywanie przycisków fizycznych
- Zwrócenie `true` w callbacku blokuje domyślne akcje systemowe (np. Zepp Flow)
- Możliwe jest nadpisanie długiego naciśnięcia górnego przycisku

### Rekomendacje
- **Preferuj przycisk dolny (KEY_DOWN)** - bezpieczniejszy dla UX
- Górny przycisk można przechwycić, ale użytkownik może być zdezorientowany brakiem wyjścia
- Tylko jeden słuchacz może być aktywny jednocześnie

### Hierarchia zdarzeń
1. Warstwa sprzętowa
2. Kernel Zepp OS
3. Filtr skrótów systemowych (12s restart - nieprzechwytywalny)
4. **Callback aplikacji (onKey)** ← tutaj możesz przejąć kontrolę
5. Domyślna akcja systemowa

## 2. Automatyczna Synchronizacja Notatek Głosowych

### Architektura rozwiązania

**Zegarek (Device App)**
- Nagrywanie: `SoundRecorder` (@zos/media) → format Opus
- Transfer: `TransferFile API` → automatyczne kolejkowanie

**Telefon (Side Service)**
- Odbiór: zdarzenie `onReceivedFile`
- Przetwarzanie: transkrypcja, konwersja formatu
- Wysyłka: `Fetch API` → chmura/serwer

### Kluczowe API

```javascript
// Moduły wymagane
@zos/media          // SoundRecorder
@zos/interaction    // onKey
TransferFile API    // enqueueFile, onReceivedFile
```

### Zalety TransferFile
- Transfer w tle (działa nawet po zamknięciu aplikacji)
- Automatyczne sumy kontrolne i retransmisja
- Systemowe zarządzanie kolejką
- Wznowienie po przerwaniu połączenia BT

## 3. Nowości w Zepp OS 5.0

### AI i Lokalizacja
- **Zepp Flow 2.0** - pełne wsparcie języka polskiego
- Rozumienie intencji, nie tylko komend
- Transkrypcja głosowa PL (modele Whisper/OpenAI)
- AI Notification Assistant

### Dostępność
- **Magnifier (Lupa)** - 2x klik dolnego przycisku
- Skalowalne czcionki systemowe
- Klawiatura QWERTY z polskimi znakami (ą, ć, ę, ł, ń, ó, ś, ź, ż)

### Zdrowie i Sport
- **BioCharge 2.0** - zaawansowany monitoring energii
- Jet Lag Manager - inteligentne zarządzanie zmianą stref
- Nowe metryki: oscylacja pionowa, czas kontaktu z podłożem
- Morning Report z integracją AI

### Personalizacja
- Editable Backgrounds - wymienne tła tarcz
- Tag Expressions - dynamiczne dane bez JS
- Wyższa rozdzielczość (480×480 na nowych modelach)

### API Level 4.2
- Seek API - przewijanie nagrań audio
- Ulepszone zarządzanie pamięcią Side Service
- Stabilniejszy transfer plików przez BLE
- Rozszerzone dane czujników

## 4. Wykonalność Aplikacji "Voice Memo Sync"

### ✅ Potwierdzone możliwości

| Funkcja | Status | Technologia |
|---------|--------|-------------|
| Obsługa przycisków fizycznych | **TAK** | onKey API |
| Nagrywanie audio | **TAK** | SoundRecorder |
| Automatyczna synchronizacja | **TAK** | TransferFile + Side Service |
| Praca w tle | **TAK** | Long Service (bg_service) |
| Wysyłka do chmury | **TAK** | Side Service + Fetch API |
| Transkrypcja PL | **TAK** | Zepp Flow 2.0 |

### Wymagania implementacyjne

**app.json**
```json
{
  "permissions": [
    "device:os.bg_service"
  ]
}
```

**Uprawnienia telefonu**
- Android: wyłącz optymalizację baterii dla Zepp
- iOS: aplikacja Zepp w przełączniku zadań

## 5. Porównanie: Fabryczna vs. Deweloperska Aplikacja

| Aspekt | Aplikacja Fabryczna | Możliwa Aplikacja Deweloperska |
|--------|---------------------|--------------------------------|
| Wyzwalanie | Przycisk ekranowy | Redefiniowalny przycisk fizyczny |
| Przechowywanie | Lokalna pamięć | Chmura/serwer zewnętrzny |
| Synchronizacja | Ręczna (klik "Pobierz") | **Automatyczna (Push w tle)** |
| Transkrypcja | Brak/ograniczona | Pełna PL (Zepp Flow 2.0) |
| Praca z ekranem | Wymaga włączonego | Działa przy AOD/zablokowanym |

## 6. Rekomendacje Projektowe

### Architektura
1. **Nagrywanie**: SoundRecorder → plik Opus w `data://`
2. **Transfer**: `enqueueFile()` → systemowa kolejka BLE
3. **Odbiór**: Side Service → `onReceivedFile`
4. **Przetwarzanie**: konwersja Opus→MP3, transkrypcja
5. **Wysyłka**: Fetch API → Firebase/Dropbox/własny serwer

### UX
- Użyj **dolnego przycisku** jako głównego skrótu
- Zapewnij wizualny feedback podczas transferu
- Implementuj graceful degradation przy braku połączenia

### Optymalizacja
- Konwersję formatu wykonuj na telefonie (Side Service)
- Wykorzystaj Zepp Flow 2.0 do transkrypcji
- Monitoruj stan baterii i dostosuj jakość nagrania

### Bezpieczeństwo
- Szyfruj dane przed wysyłką z Side Service
- Przechowuj credentials w bezpiecznej pamięci
- Implementuj retry logic z exponential backoff

## 7. Ograniczenia i Wyzwania

### Techniczne
- Tylko jeden słuchacz onKey jednocześnie
- 12-sekundowe naciśnięcie → restart (nieprzechwytywalny)
- Format Opus wymaga konwersji dla niektórych serwisów
- Side Service zależy od uprawnień systemowych telefonu

### Energetyczne
- Nagrywanie + transfer BLE → wyższe zużycie baterii
- Long Service wymaga jawnej zgody użytkownika
- Fabryczne aplikacje są konserwatywne z powodu optymalizacji

### Platformowe
- Android 15: nowe restrykcje dostępu do powiadomień
- iOS: bardziej restrykcyjny dla procesów w tle
- BLE Classic vs. BLE 5.0 - różnice w stabilności

## 8. Wnioski Końcowe

### Dla tego projektu (ptt-app)

Zepp OS 5.0 dostarcza **wszystkich niezbędnych narzędzi** do stworzenia aplikacji PTT (Push-To-Talk) z:
- Obsługą przycisków fizycznych (onKey)
- Nagrywaniem audio (SoundRecorder)
- Automatyczną synchronizacją (TransferFile + Side Service)
- Wsparciem języka polskiego (Zepp Flow 2.0)

### Kluczowe przesłanie

> **Bariery widoczne w aplikacjach fabrycznych to decyzje projektowe producenta (optymalizacja baterii), nie ograniczenia techniczne platformy.**

Deweloper trzeci może stworzyć znacznie bardziej zaawansowane rozwiązanie, akceptując wyższe zużycie energii w zamian za lepszy UX i automatyzację.

### Następne kroki

1. ✅ Potwierdzenie wykonalności (ten dokument)
2. 🔄 Implementacja prototypu z onKey
3. 🔄 Integracja SoundRecorder
4. 🔄 Konfiguracja TransferFile + Side Service
5. 🔄 Testy synchronizacji w tle
6. 🔄 Optymalizacja zużycia baterii

---

**Data analizy**: Luty 2026  
**Wersja systemu**: Zepp OS 5.0 (API Level 4.2)  
**Urządzenia docelowe**: Amazfit Balance 2, T-Rex 3 Pro, Bip 6, Active 2, Active Max
