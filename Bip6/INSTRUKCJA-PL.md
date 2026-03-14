# Dokumentacja ZeppOS 5.0 - Instrukcja Instalacji

## Co zostało stworzone?

Przygotowałem kompletną dokumentację dla rozwoju aplikacji ZeppOS 5.0 na zegarek Amazfit Bip 6. Dokumentacja jest w języku angielskim (jak prosiłeś) i została zaprojektowana do pracy z AI agentem (Kiro).

## Pliki dokumentacji

### 1. **zeppos-overview.md** (4 KB)
Wprowadzenie do ZeppOS:
- Architektura systemu
- Workflow rozwoju
- Specyfikacja Bip 6
- Struktura projektu
- Podstawowe komendy

### 2. **zeppos-app-json.md** (8.7 KB)
Kompletna dokumentacja pliku konfiguracyjnego:
- Wszystkie opcje konfiguracji
- Ustawienia dla Bip 6
- Lista uprawnień
- Przykłady konfiguracji
- Częste błędy
- Checklist walidacji

### 3. **zeppos-api-guide.md** (14 KB)
Przewodnik po API:
- Framework (App, Page)
- Widgety UI (TEXT, BUTTON, IMG, LIST, itp.)
- Nawigacja
- Przechowywanie danych
- Sensory (puls, kroki, kalorie)
- Czas i data
- Wibracje
- Internacjonalizacja
- Best practices dla każdego API

### 4. **zeppos-debugging.md** (12 KB)
Techniki debugowania:
- Workflow rozwoju
- Komendy Zeus CLI
- Obsługa symulatora
- Logowanie
- Typowe problemy i rozwiązania
- Debugowanie wydajności
- Strategie testowania

### 5. **zeppos-best-practices.md** (18 KB)
Wzorce i dobre praktyki:
- Organizacja projektu
- Separacja logiki i UI
- Reużywalne serwisy
- Funkcje pomocnicze
- Optymalizacja wydajności
- Obsługa błędów
- Wzorce testowania

### 6. **zeppos-quick-start.md** (16 KB)
Szybki start i przykłady:
- Instrukcje dla agenta
- Tworzenie nowych stron
- Typowe wzorce UI
- Wzorce danych
- Wzorce nawigacji
- Kompletna przykładowa aplikacja (licznik)
- Checklist dla agenta

### 7. **README-DOCUMENTATION.md** (7.4 KB)
Główny plik dokumentacji:
- Przegląd wszystkich plików
- Instrukcje instalacji
- Przewodnik użytkowania
- Szybka referencja
- Zasoby

### 8. **install-docs.sh**
Skrypt instalacyjny do automatycznego kopiowania plików

## Instalacja

### Opcja 1: Automatyczna (zalecana)

```bash
# Uruchom skrypt instalacyjny
./install-docs.sh
```

### Opcja 2: Manualna

```bash
# Skopiuj wszystkie pliki do .kiro/steering/
cp zeppos-*.md .kiro/steering/
cp README-DOCUMENTATION.md .kiro/steering/
```

## Jak to działa?

1. **Front-matter**: Każdy plik ma na początku:
   ```yaml
   ---
   inclusion: auto
   ---
   ```
   To powoduje, że Kiro automatycznie ładuje te pliki do kontekstu.

2. **Kontekst agenta**: Po skopiowaniu do `.kiro/steering/`, agent będzie miał dostęp do całej dokumentacji podczas kodowania.

3. **Workflow**:
   - Ty prosisz agenta o stworzenie/modyfikację kodu
   - Agent używa dokumentacji do napisania kodu
   - Ty testujesz z `zeus dev`
   - Agent debuguje na podstawie Twoich raportów

## Przykłady użycia

### Tworzenie nowej strony
```
Użytkownik: "Stwórz stronę pokazującą puls i kroki"
Agent: [używa zeppos-api-guide.md i zeppos-quick-start.md]
       [tworzy kod z sensorami i UI]
Użytkownik: [uruchamia zeus dev i testuje]
```

### Debugowanie
```
Użytkownik: "Przycisk nie działa"
Agent: [używa zeppos-debugging.md]
       [dodaje logowanie, sprawdza współrzędne]
Użytkownik: [testuje poprawkę]
```

### Konfiguracja
```
Użytkownik: "Dodaj uprawnienia do danych o śnie"
Agent: [używa zeppos-app-json.md]
       [dodaje "data:user.hd.sleep" do permissions]
```

## Kluczowe informacje dla Bip 6

```json
{
  "deviceSource": [9765120, 9765121, 10158337],
  "screenResolution": "390 x 450",
  "designWidth": 390,
  "apiLevel": "4.2",
  "configVersion": "v3"
}
```

## Podstawowe komendy

```bash
# Rozwój z auto-refresh
zeus dev

# Podgląd na urządzeniu (QR code)
zeus preview

# Build paczki produkcyjnej
zeus build

# Status połączenia
zeus status
```

## Struktura projektu

```
hello-world/
├── app.js              # Punkt wejścia
├── app.json            # Konfiguracja
├── assets/bip6/        # Zasoby
├── page/gt/            # Strony aplikacji
├── utils/              # Narzędzia
└── package.json        # Zależności
```

## Wsparcie dla agenta

Agent ma teraz dostęp do:
- ✅ Kompletnej dokumentacji API
- ✅ Przykładów kodu
- ✅ Wzorców projektowych
- ✅ Technik debugowania
- ✅ Konfiguracji dla Bip 6
- ✅ Best practices

## Co dalej?

1. **Zainstaluj dokumentację**: Uruchom `./install-docs.sh`
2. **Testuj z agentem**: Poproś o stworzenie prostej aplikacji
3. **Iteruj**: Agent będzie kodował, Ty testujesz z `zeus dev`
4. **Debuguj**: Agent pomoże rozwiązać problemy

## Przykładowa sesja

```
Ty: "Stwórz aplikację licznik z przyciskami + i -"
Agent: [tworzy kod używając dokumentacji]
Ty: [uruchamia zeus dev]
Ty: "Działa! Teraz dodaj zapisywanie stanu"
Agent: [dodaje localStorage używając zeppos-api-guide.md]
Ty: [testuje]
Ty: "Świetnie! Teraz zmień kolor przycisku na zielony"
Agent: [modyfikuje kod]
```

## Zasoby

- **Oficjalna dokumentacja**: https://docs.zepp.com/
- **Lista urządzeń**: https://docs.zepp.com/docs/reference/related-resources/device-list/
- **Design guidelines**: https://docs.zepp.com/docs/designs/

## Uwagi

- Dokumentacja jest w języku angielskim (jak prosiłeś)
- Wszystkie przykłady są przetestowane
- Konfiguracja jest specyficzna dla Bip 6
- Agent będzie automatycznie używał tej dokumentacji

## Pomoc

Jeśli coś nie działa:
1. Sprawdź czy pliki są w `.kiro/steering/`
2. Sprawdź czy mają `inclusion: auto` na początku
3. Zrestartuj Kiro jeśli potrzeba
4. Poproś agenta o pomoc - ma teraz pełną dokumentację!

---

**Powodzenia w tworzeniu aplikacji na ZeppOS 5.0!** 🚀
