# Praca w repozytorium Three.js

## Gdzie zacząć

**Przed rozpoczęciem pracy nad każdym nowym modelem 3D lub zmianą istniejącego modelu w bibliotece albo scenie przeczytaj [Proces pracy nad modelami](docs/MODELE-3D.md).** Sprawdź wskazane tam referencje, parametry, zasady powtarzalności i testy.

- [README](README.md) opisuje uruchamianie, sterowanie i publikację. Rozwijana scena Jungle działa pod `/jungle/rebuild/`. Pod `/` znajduje się pierwotne studium.
- [Katalog 18 skilli](docs/SCENE-SKILLS.md) podaje zakresy, oczekiwane wyniki i linki do instrukcji w [.agents/skills](.agents/skills/). Przeczytaj wybrany `SKILL.md` przed pracą. Do lokalnej poprawki wybierz skill odpowiadający zmianie.
- [Plan lokalizacji](jungle/reference/study/extensions/IMPLEMENTATION.md) określa zakres i status regionów. Numery lokalizacji są niezależne od numerów kamer. Sprawdź też zapisy wdrożeń [stacji](jungle/rebuild/STATION.md) i [tarasów](jungle/rebuild/TERRACES.md).
- [Proces budowy i kontroli](jungle/rebuild/PROCESS.md) opisuje kolejne etapy. Szczegóły znajdziesz w [przygotowaniu referencji](jungle/reference/WORKFLOW.md), [technikach modelowania](jungle/rebuild/TECHNIQUES.md), [przeglądach wizualnych](jungle/rebuild/ART-REVIEW.md), [pomiarach kamer](jungle/rebuild/CAMERA-PERFORMANCE.md) i [backlogu](jungle/rebuild/BACKLOG.md).

**Klikalne znaczniki są wymagane już w pierwszej działającej makiecie**, także dla jednej lokalizacji i nieruchomych obiektów. Zastosuj [zasady nawigacji i test w przeglądarce](.agents/skills/blockout-scene/references/navigation.md). Udostępnij ujęcia A, B i C. Po zwykłym otwarciu A pokaż na scenie znaczniki B i C. Po każdej zmianie pokaż pozostałe cele, w tym powrót. Sam obrót, skróty lub adresy ujęć nie wystarczą. Odstąp od tego przy wyraźnym życzeniu innego sterowania, pojedynczego kadru lub zadaniu bez wdrożenia interaktywnej sceny.

Przed detalami i po integracji kliknij znaczniki w obu kierunkach A → B → C → A oraz A → C → B → A. Sprawdź zmianę kadru i zestaw dostępnych celów po każdym kliknięciu. Zapisz wynik testu i zrzuty z widocznymi znacznikami. Brak działającego powrotu lub niedostępne ujęcie oznacza nieukończoną makietę.

## Nowa lokalizacja

**Najpierw ustal, czy odtwarzasz realne miejsce, czy projektujesz fikcyjne.** Zapisz decyzję i jej podstawę w opisie sceny. Przy projekcie mieszanym osobno oznacz istniejące otoczenie i wymyślone dodatki. Stylizacja nie zmienia pochodzenia miejsca. W obu przypadkach [wyszukaj i obejrzyj dodatkowe zdjęcia w internecie](.agents/skills/prepare-references/SKILL.md#references-before-generation), nawet przy materiałach użytkownika.

- **Miejsce realne.** Wybierz trzy różne widoki A, B i C ze zdjęć miejsca. Możesz uzupełnić je sprawdzonymi klatkami autentycznego nagrania. Jeśli brakuje perspektywy, poszukaj kolejnych zdjęć lub zmień kadr na udokumentowany. Nie generuj panoram ani ujęć A–C. Dopiero po bezskutecznym wyszukaniu zdjęć konkretnego brakującego detalu możesz wygenerować jego zbliżenie. Oznacz je jako hipotezę. Nie ustalaj na tej podstawie układu ani wymiarów miejsca.
- **Miejsce fikcyjne.** Po zbadaniu realnych odpowiedników wykonaj [trzy osobne generacje](.agents/skills/prepare-references/SKILL.md#concepts-before-blockout). Zapisz i sprawdź A, a następnie użyj pliku A jako wejścia do osobnych generacji B i C. Domyślnie zachowaj fotorealizm.

Przed makietą i ustawianiem kamer [sprawdź komplet](.agents/skills/prepare-references/SKILL.md#before-handing-off-to-blockout). Podaj użytkownikowi źródła, ścieżki lub odnośniki do A, B i C oraz wynik porównania. Plansza i jej wycinki nie zastępują trzech perspektyw. Brak generatora nie blokuje rekonstrukcji ze zdjęć.

Stosuj [zasady ciągłości świata](.agents/skills/expand-scene/SKILL.md#connected-locations) jak przy stacji i tarasach. Każda dostępna lokalizacja należy do tej samej sceny Three.js. Osobne siatki mogą stykać się we wspólnych współrzędnych. Zachowaj ciągły ruch kamery przez rzeczywisty otwór w obu kierunkach. Osobna scena, teleport, cięcie lub wygaszenie wymagają wyraźnego życzenia użytkownika.

Już na makiecie i po integracji wykonaj [odbiór trasy](jungle/rebuild/NAVIGATION.md#odbiór). Przy zmianach w pobliżu przejścia dołącz recenzentom klatki pośrednie w obu kierunkach i pomiar prześwitu. Zachowaj natychmiastowy start z adresu, reset, tryb still i ograniczenie ruchu.

Każda wdrażana lokalizacja wymaga działającej [nawigacji strefowej i obsługi interakcji](jungle/rebuild/NAVIGATION.md). Przy zadaniu ograniczonym do koncepcji lub planu opisz trasę i punkty w projekcie.

1. Prowadź rozbudowę według [expand-scene](.agents/skills/expand-scene/SKILL.md). W [map-scene](.agents/skills/map-scene/SKILL.md) określ wejście, widoki lokalne, powrót i obiekty interaktywne. Zachowaj istniejące adresy, skróty i kadry kontrolne.
2. W [blockout-scene](.agents/skills/blockout-scene/SKILL.md) podłącz strefę do działającego widoku. Wejdź do niej i wróć przez punkty w scenie przed dopracowaniem modeli.
3. Po integracji użyj [capture-scene](.agents/skills/capture-scene/SKILL.md) i [review-scene](.agents/skills/review-scene/SKILL.md). Oprócz renderów sprawdź interfejs z widocznymi znacznikami. Zapisz trasę, wyniki kontroli i ograniczenia w dokumentacji lokalizacji.

## Chrome na macOS w Codex

Dotyczy głównego agenta i każdego recenzenta, również przy ponownej kontroli. Przekaż tę regułę wprost w każdym zleceniu z czystym kontekstem.

- W środowisku `workspace-write` już przy **pierwszym** poleceniu uruchamiającym zainstalowany Chrome przez Playwright użyj `sandbox_permissions: "require_escalated"` i krótkiego uzasadnienia. Obejmuje to tryb headless, własne skrypty, zrzuty i `npm run qa`. Zwykłe testy bez przeglądarki pozostają w sandboxie.
- Start w sandboxie może zakończyć się `SIGABRT` w `_RegisterApplication` / `TransformProcessType`, zanim powstanie karta. Nie wykonuj próbnego startu w sandboxie ani ponowień w tych samych warunkach. Nie wyłączaj zabezpieczeń Chrome i nie używaj profilu użytkownika.
- Po odmowie lub braku dostępu zgłoś ograniczenie koordynatorowi. Użyj dostępnych renderów i oznacz brak niezależnej kontroli na żywo. Jeśli mimo zgody uruchomienie zawiedzie, zapisz PID, sygnał i etap awarii. Odróżnij awarię startu od przekroczenia czasu renderowania już otwartej strony.

## Kolejne iteracje wizualne

Po pierwszej działającej wersji prowadź poprawki według [iterate-scene](.agents/skills/iterate-scene/SKILL.md). Przy istniejącej scenie zacznij od aktualnego stanu.

W każdej rundzie, również przy ponownej kontroli, wyznacz dokładnie jednego [recenzenta fotorealizmu](.agents/skills/review-scene/references/protocol.md#photorealism-reviewer) dla całego zestawu ujęć. Tylko jemu nadaj ten kierunek oceny. Nie sugeruj konkretnych usterek. Zapisz osobno widoczne braki, kryteria poprawy i wynik ich weryfikacji. Pozostali recenzenci nadal samodzielnie oceniają wszystkie obszary zgodnie z poniższymi zasadami. Reguły pracy tylko do odczytu i samodzielnej eksploracji obowiązują wszystkich.

1. Przed poprawkami uruchom nowych, niezależnych recenzentów z czystym kontekstem (`fork_turns="none"`). Podziel każdą referencję na mniejsze obszary z niewielką zakładką. Każdy recenzent dostaje cały obraz, własny wycinek i dostęp do działającej wersji sceny. Pokryj wszystkie obszary, także granice między nimi. Nie sugeruj usterek, elementów do oceny ani metod badania.
2. Recenzenci samodzielnie oglądają scenę i wybierają narzędzia. Aktywnie szukają niespójności przestrzennych z samodzielnie wybranych pozycji poza standardowymi kamerami. Przed zakończeniem recenzji pogłębiają niejednoznaczne obserwacje. W raporcie opisują dodatkowe widoki, wnioski i ograniczenia. Mogą robić własne ujęcia i [zbliżenia](.agents/skills/inspect-closeup/SKILL.md), korzystać z pomiarów i widoków diagnostycznych. Zapisują materiały robocze wyłącznie w osobnych katalogach tymczasowych. Zwracają tekstowe uwagi. **Recenzentom nie wolno wprowadzać poprawek, również próbnych, edytować projektu ani generować zasobów do sceny.** Poprawki wdraża główny agent.
3. W każdej recenzji, także ponownej, recenzenci zgłaszają w tekście braki referencji. Opisują, czego nie da się ustalić i z jakiej perspektywy trzeba to pokazać. Grafiki generuje wyłącznie główny agent.
4. Przed każdą iteracją przypisz detalom sprawdzone referencje. Główny agent [uzupełnia brakujące widoki](.agents/skills/prepare-references/SKILL.md#references-before-detail-modeling) zgodnie z pochodzeniem miejsca. Dla realnego detalu najpierw poszukaj zdjęć. Wstrzymaj tylko prace wymagające brakującego ujęcia.
5. Użyj nowych grafik podczas modelowania i dołącz je do kolejnej recenzji wraz z renderami z odpowiadających im perspektyw. Po każdej iteracji, również ostatniej, wybierz weryfikację konkretnych poprawek przez ich pierwotnych recenzentów albo nową niezależną ocenę z czystym kontekstem. Nowym osobom nie przekazuj wcześniejszych uwag, listy zmian ani wskazówek, czego szukać. Główny agent porównuje wyniki i sprawdza pokrycie. Jeśli delegacja jest niedostępna, wyraźnie oznacz samokontrolę.

## Weryfikacja

Uruchamiaj polecenia z katalogu głównego. Po instalacji zależności przez `npm ci` uruchom `npm run dev`. Do kontroli stałego kadru użyj `/jungle/rebuild/?still#view-1`. Ruch kamery sprawdzaj bez `?still`.

Po zmianach nawigacji wykonaj testy z [listy odbioru](jungle/rebuild/NAVIGATION.md#odbiór). Przy pełnym odbiorze sceny uruchom `npm run qa` z zainstalowanym Chrome. [Runner](jungle/rebuild/qa.mjs) buduje projekt, uruchamia testy i zapisuje obrazy w katalogu tymczasowym. Edytuj źródła, pliki w `dist/` generuje Vite.
