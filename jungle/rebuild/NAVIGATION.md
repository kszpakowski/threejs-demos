# Nawigacja i interakcje w Jungle

## Co widzi użytkownik

Aktywną strefę wyznacza wybrana kamera. Wybór celu przełącza strefę już na początku przelotu. Obrót i przybliżenie zachowują wybór. Widok detalu dziedziczy strefę swojej kamery.

| Strefa | Główne wejście | Pozostałe widoki |
| --- | --- | --- |
| Most i basen | Pool `#view-1` | `#view-2` do `#view-8` |
| Stacja | Station approach `#station-a` | `#station-b`, `#station-c` |
| Tarasy | Terraces `#terraces-a` | `#terraces-b`, `#terraces-c` |
| [Cenota](CENOTE.md) | Cenote `#cenote-a` | `#cenote-b`, `#cenote-c` |
| [Wrak](WRECK.md) | Canopy wreck `#wreck-a` | `#wreck-b`, `#wreck-c` |
| [Wnętrze stacji](INTERIOR.md) | Radio room `#interior-a` | `#interior-b`, `#interior-c` |

W aktywnej strefie widać wszystkie cele poza bieżącą kamerą. Każda pozostała strefa pokazuje dokładnie jedno wejście. Przykładowo po przejściu z Pool do Station approach widać lokalne cele Radio mast i Veranda, pinezki pozostałych stref oraz pierścienie anteny i drzwi. Powrót przez Pool przywraca pozostałe kamery mostu i przycisk jego testu.

| Znacznik | Wygląd | Działanie |
| --- | --- | --- |
| Lokalne ujęcie | Pełna biała kropka | Zmienia kamerę w bieżącej strefie |
| Inna lokalizacja | Gold landmark icon | Przenosi do głównego widoku innej strefy |
| Interakcja | Jasnozielony pierścień z ciemnym środkiem | Uruchamia akcję obiektu w aktywnej strefie |

Dots and action rings are 10 px wide. Each marker has a 44 × 44 px hit area. Po wejściu do strefy jej widok główny staje się lokalnym ujęciem. Tylko pinezki mają etykietę „Go to …”. Nazwa z `aria-label` pojawia się po najechaniu lub uzyskaniu fokusu klawiaturą. Strzałka wskazuje cel poza kadrem. **V** przełącza widoczność wszystkich znaczników. Podgląd referencji je ukrywa.

### Destination symbols

The 25 px gold discs use a 44 px hit area. A suspension bridge marks Pool, a house marks Station approach, a cascade marks Terraces, a cave marks Cenote, a plane marks Canopy wreck and a receiver marks Radio room. Local shots keep their white dots. The edge arrow remains separate from the symbol.

The marker layout projects landmarks before resolving overlaps. From the terraces, the plane points over the upper spillway. From elsewhere it points at the airframe. The bridge uses the center of the deck, the station uses the facade, and the radio room uses the threshold. During flight the green action rings hide and the destinations remain available for redirection.

## Dodawanie lokalizacji

1. W module układu terenu zdefiniuj kamery w formacie `[nazwa, pozycja, cel, pionoweFov, klucz]`. Używaj współrzędnych świata, stopni i unikalnych kluczy w formie `nazwa-a`, `nazwa-b`. Pierwsza kamera jest wejściem. Zobacz [stację](stationLayout.js) i [tarasy](terraceLayout.js).
2. Dopisz grupę do `zones` w [cameras.js](cameras.js). Zachowaj kolejność istniejących grup i kamer. Lista `shots` powstaje automatycznie. Kamery pomocnicze do inspekcji trzymaj poza nią. Sprawdź `shotCode` i `conceptPath` – nieznane klucze korzystają z oznaczeń i referencji stacji. Dodaj mapowanie nowej lokalizacji i kopiowanie jej obrazów w [vite.config.js](../../vite.config.js).
3. Użyj wspólnego wyboru `select` i odczytu adresu `openStudy` w [main.js](main.js). Sprawdź przebieg lotu w [travel.js](travel.js) w obu kierunkach. Skoryguj trasę, jeśli kamera przecina teren. Zachowaj obsługę skrótów 1–8, resetu i ograniczenia ruchu.
4. [viewer.js](viewer.js) tworzy przyciski kamer, filtruje strefy, rzutuje pozycje i rozsuwa cele. Zachowaj wspólne [style](viewer.css), marginesy ekranu i pozycjonowanie etykiet. Sprawdź, czy dodanie kolejnego wejścia pozostawia dostęp do wszystkich przycisków.

## Dodawanie interakcji

Dla obiektu z akcją dodaj w `nav` w [index.html](index.html) przycisk z `data-action`, `hidden`, krótkim `aria-label` i pustym `<b></b>`. Wzoruj się na `#load`. Powiąż akcję z obiektem w scenie. Skrót klawiaturowy może uzupełniać przycisk.

W `cameraPoints` przypisz przyciskowi grupę z `zones` i kotwicę `eye` w przestrzeni świata. Dodaj go do `markers` przed kamerami, bez pola `entry`. Wyprowadź położenie z geometrii obiektu. Most używa wysokości `deck(0)` z [layout.js](layout.js). Dla kolejnych akcji zachowaj wspólne filtrowanie i separację punktów.

W [main.js](main.js) podłącz kliknięcie i ewentualny skrót do tej samej funkcji. Określ zachowanie przy pauzie, ponownym uruchomieniu i resecie. Przykładowo `testBridge` uruchamia obciążenie i wznawia odtwarzanie. **F** pozostaje globalnym skrótem, a pierścień jest dostępny wyłącznie w strefie mostu.

## Odbiór

Strefa steruje listą celów. Wszystkie dostępne strefy współdzielą jedną `THREE.Scene`, układ współrzędnych i głębię widoku głównego. Można używać oddzielnych siatek, świateł lokalnych i przebiegów odbić. Zmiana celu zachowuje ciągłość przestrzeni. Cięcie, wygaszenie, teleport i podmiana sceny wymagają wyraźnej decyzji użytkownika.

- [ ] Na makiecie i po integracji sprawdź styk z boku. Usuń zaślepki, dopasuj krawędzie, poziom wody i podłoże. Zmierz prześwit dla oka i narożników bliskiej płaszczyzny na najciaśniejszym odcinku.
- [ ] Bez `?still` i z włączonym ruchem wybierz pinezkę i wróć. Zapisz klatki dojazdu, obu stron styku, przewężenia, odsłonięcia celu oraz powrotu. Sprawdź paralaksę, przenikanie, skoki światła, odbicia i niezmieniony widok kontrolny. Przekaż obie sekwencje do niezależnej recenzji również po poprawkach.
- [ ] Zmień cel w trakcie lotu i sprawdź powrót z widoku lokalnego. Dodaj test trasy do QA. Osobno sprawdź natychmiastowe ustawienie kamery przy starcie z adresu, resecie, `?still` i ograniczeniu ruchu.

Z katalogu głównego uruchom testy rozmieszczenia i przejść oraz kompilację.

```sh
node jungle/rebuild/checkViewer.mjs
node jungle/rebuild/checkTravel.mjs
node jungle/rebuild/checkPassage.mjs
npm run build -- --base ./
```

- [ ] Wejdź do nowej strefy kliknięciem ze starej, wybierz lokalny widok i wróć przez główne wejście starej strefy. Po każdym kroku sprawdź zestaw celów i akcji. Powtórz po bezpośrednim otwarciu adresu nowego widoku.
- [ ] Na komputerze i w wąskim widoku sprawdź etykiety, krawędzie, obrót, zmianę rozmiaru, dotyk i obsługę klawiatury. Sprawdź **V**, porównanie **Space**, reset **R** i poprawność referencji po zbudowaniu.
- [ ] Uruchom każdą dodaną akcję z jej punktu. Sprawdź efekt, pauzę, reset i ukrycie przycisku po opuszczeniu strefy.
- [ ] Rozszerz testy o nowe przypadki. [checkViewer](checkViewer.mjs) sprawdza widoczność i rozstaw, [checkTravel](checkTravel.mjs) obliczenia przejść, [checkTravelBrowser](checkTravelBrowser.mjs) sterowanie w przeglądarce, a [checkBridge](checkBridge.mjs) reakcję mostu. Przy kolejnych akcjach uzupełnij atrapę DOM w teście widoku. Dołącz testy do [qa.mjs](qa.mjs) i zapisz wynik przejścia przez interfejs.


## Akcje stacji, tarasów i wraku

| Widok kontrolny | Pierścień | Przebieg |
| --- | --- | --- |
| Cockpit | Test radio lamp | Kontrolka miga przez 6 s |
| Station approach | Rotate dish | Obrót czaszy z zacięciem i powrotem w 7 s |
| Veranda | Open door | Otwarcie, zamknięcie i drgania żaluzji w 5 s |
| Terraces | Surge upstream | Fala, poszerzenie przelewów i uspokojenie wody w 15 s |
| Travertine lip | Dislodge stone | Odbicie, uderzenie w wodę po 1,16 s, fale i osad. Kamień wraca po 6 s |

Podczas akcji można zmieniać kamerę. Wspólny zegar zatrzymuje się po **M**. Ponowne wybranie czynnej akcji wznawia odtwarzanie bez cofania ruchu. **R** zeruje wszystkie akcje. Tor kamienia i fala są proceduralne. Lustra wody przybliżają poziom każdej niecki w pobliżu przelewów.

Test `checkActions.mjs` przechodzi przez Station approach, Veranda, Pool, Terraces, Travertine lip oraz trzy widoki cenoty i powrót do Pool. W wąskim widoku sprawdza też Radio mast i Upper pool. Zapisuje zdjęcia ze znacznikami, fazy ruchu i wykaz kadrów w tymczasowym katalogu `actions` runnera QA.
