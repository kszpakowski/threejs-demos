# Płynność przejazdów do cenoty

[Wdrożenie i porównanie przed i po](CENOTE-OPTIMIZATION.md)

[Interaktywny wykres 23 przejazdów](../../docs/cenote-profile.html) · [Trasa i klatki kontrolne](CENOTE.md) · [Profilowanie](profilePassage.mjs)

Najwolniejsze odcinki wspólnej trasy to basen przed jaskinią i wlot do tunelu. Każdy przejazd ze stacji lub tarasów przebiega przez Pool. Po pierwszym wykorzystaniu materiałów nadal występują długie przerwy. Warto osobno ograniczyć koszt oświetlenia na powierzchni i przygotować warianty shaderów przed pierwszą podróżą.

## Wyniki dla wersji 0afb7d5

Apple M1 Pro, Headless Chrome 144, ANGLE Metal. Produkcyjna kompilacja Vite z licznikami, 960 × 540 CSS, bufor 1440 × 810, jakość wysoka, gra w ruchu, widoczne znaczniki. Wejście przez pinezkę po załadowaniu map. Gotowość w pierwszej sesji po 5,30 s od nawigacji. Pierwsze wywołanie renderowania trwało 1,61 s w tym czasie. Budżet przy 30 kl./s wynosi 33,3 ms, przy 60 kl./s wynosi 16,7 ms.

W tabeli połączono odstępy między kolejnymi klatkami ruchu przy pełnej jakości bez wywołań `compileShader`. FPS to odwrotność średniego odstępu w sekundach. p95 to próg, którego nie przekroczyło 95% odstępów. Pierwsza klatka ruchu nastąpiła od kilku do kilkuset ms po kliknięciu. Wykres pokazuje to oczekiwanie oddzielnie. Pomiar rAF obejmuje pracę przeglądarki i oczekiwanie na kolejne odświeżenie. Nie mierzy bezpośrednio czasu GPU ani prezentacji na monitorze.

| Trasa | Przejazdy | Odstępy | FPS | Mediana ms | p95 ms | Maks. ms |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Pool → cenota | 4 | 205 | 9,5 | 47 | 385 | 635 |
| Cenota → Pool | 3 | 98 | 5,8 | 148 | 498 | 840 |
| Stacja → cenota | 2 | 131 | 9,0 | 66 | 295 | 334 |
| Cenota → stacja | 1 | 45 | 6,0 | 157 | 330 | 388 |
| Tarasy → cenota | 2 | 124 | 8,5 | 64 | 300 | 353 |
| Cenota → tarasy | 2 | 97 | 6,4 | 152 | 321 | 348 |

Seria obejmuje spowolnienia w próbach 10–11 i 22–23. W 22 przy Z = 12,6 m wystąpił odstęp 840 ms bez kompilacji, a samo wywołanie renderowania trwało około 4 ms. Przyczyna tej zmienności pozostaje otwarta. Przejazd do stacji bez kompilacji ma jedną próbę. Wyników nie należy przenosić bez pomiaru na Safari, wbudowaną przeglądarkę Codex lub inne urządzenia.

### Gdzie spada płynność

Podział według pozycji kamery na początku każdego odstępu. Granice odpowiadają warunkom odświeżania odbić w [main.js](main.js). Wartości w kolumnach obciążenia to mediany sum ze wszystkich przebiegów na klatkę. Trójkąty obejmują powtórne rysowanie tej samej siatki.

| Odcinek | Odstępy | Mediana ms | Wywołania rysowania | Trójkąty mln | Czyszczenia koloru poza ekranem |
| --- | ---: | ---: | ---: | ---: | ---: |
| Dojazd ze stacji lub tarasów, X > 0,001 | 68 | 175 | 502 | 16,4 | 6 |
| Pool do Z = −5 | 130 | 239 | 620 | 18,8 | 6 |
| Wlot, Z od −5 do −12 | 40 | 240 | 476 | 14,6 | 7 |
| Głębiej niż −12, w tym komora | 462 | 46 | 273 | 8,1 | 5 |

Przy wlocie oba lustra mogą pracować jednocześnie. Na tej samej trasie kierunek kamery zmienia widoczny zestaw obiektów. Na postoju z aktywną animacją mediana w Pool wynosiła 242 ms, w A 17 ms, przy stacji 133 ms i przy tarasach 162 ms. Po dotarciu do A w oknie 700 ms mediana wyniosła 25 ms. W każdej z 1246 klatek przejazdów odnotowano jedno czyszczenie koloru na ekranie. Po dotarciu do tarasów liczniki na końcach prób 06–23 utrzymywały się na poziomie 242 geometrii, 53 tekstur i 168 programów.

### Pierwsza wizyta

| Próba | Miejsce | Odstęp ms | Czas wywołania renderowania ms | Wywołania compileShader |
| --- | --- | ---: | ---: | ---: |
| 01 | Wlot przy Z = −6 | 785 | 782 | 28 |
| 02 | Wyjazd przy Z = −11 | 642 | 644 | 4 |
| 04 | W stronę stacji przy X = 12,4 | 1338 | 1335 | 26 |

Przy stacji zarejestrowano też 167 wywołań `bufferData` w tej klatce. Kompilacja i przygotowanie zasobów zbiegły się z przestojem. Licznik wywołań nie rozdziela czasu kompilacji, linkowania i przesyłania buforów.

## Izolacja kosztów

Próby 16–21 wyłączały po jednym efekcie na przejazd w każdą stronę. Mediany dla części nad Pool wyniosły 203 ms bez odbić, 230 ms bez AO i 217 ms bez mgły. Bez odbić liczba wywołań rysowania spadła do 462. Mgła nadal korzysta z głębi przy wyłączonym AO. Rozrzut powtórzeń pełnej jakości przewyższa część różnic między wariantami. Każdy efekt wymagałby większej liczby powtórzeń do ustalenia stabilnego zysku.

Osobna sesja w Pool z nieruchomą kamerą i działającą animacją obejmowała po 17 odstępów na wariant. Po każdej zmianie przywrócono ustawienia. Trzy przywrócone zrzuty po resecie były identyczne bajtowo z klatką bazową. Odczyt PNG zajmował 192–1557 ms poza pomiarem ruchu.

| Wyłączony element | Mediana przed / bez / po, ms | Wywołania bez elementu | Wniosek |
| --- | --- | ---: | --- |
| Siatki cenoty | 333 / 250 / 228 | 515 | Mniej geometrii, lecz w jaskini otwiera się jasna dziura. |
| Sześć świateł cenoty | 228 / 120 / 227 | 642 | Duża zmiana czasu przy stałej liczbie wywołań i 19,4 mln trójkątów. |
| Odbicia | 227 / 215 / 220 | 508 | Mniej geometrii, mała różnica czasu w tej próbie. |

W statycznym kadrze Pool bez źródeł światła zmieniło się 347 z 1 166 400 pikseli. Niezależny recenzent nie zauważył istotnej różnicy w tym ujęciu. Światła są potrzebne w komorze. Ukrycie całej grupy usunęłoby też część tunelu.

### Światła w ruchu

W osobnej sesji po jednej parze rozgrzewkowej na każdy wariant zarejestrowano po jednym przejeździe w obie strony przy ustawieniu oryginalnym, z wyłączonymi światłami komory i po ich przywróceniu. Do tego testu użyto źródeł cenoty z 0afb7d5. Wstępną serię na równolegle modyfikowanych plikach wyłączono z porównania.

| Fragment | Mediana ze światłami, ms | Mediana bez świateł, ms | Liczba odstępów ze światłami / bez |
| --- | ---: | ---: | ---: |
| Pool | 394 | 190 | 24 / 17 |
| Wlot | 319 | 92 | 7 / 13 |
| W głębi | 75 | 31 | 61 / 96 |

Wyniki łączą kierunki i są wrażliwe na zmianę obciążenia systemu. Na trasie Pool → A z oświetleniem mediana przed zmianą wynosiła 78 ms, a po przywróceniu 414 ms. Bez oświetlenia wyniosła 32 ms. W drodze powrotnej nawet bez świateł wystąpiła przerwa 1140 ms. To uzasadnia osobny eksperyment z zakresem świateł. Wyniki nie pozwalają obiecać konkretnego przyrostu FPS. Przy pierwszym przejeździe po wyłączeniu źródeł pojawił się nowy wariant shaderów i przerwa 1842 ms. Proste przełączanie widoczności świateł w czasie jazdy może wprowadzić kolejny zastój.

## Zalecana kolejność prac

1. **Ograniczyć obliczenia światła poza komorą.** Kamera widzi warstwy 0 i 3. W [cenote.js](cenote.js) pięć świateł punktowych i jeden reflektor dołącza do wspólnego widoku. Sprawdzić wariant ograniczający obliczenia dla materiałów zewnętrznych. Zachować światło przy wlocie, ciągłość głębi i odbić. Porównać obie strony zakrętu i kadr Pool.
2. **Przygotować programy i bufory przed pierwszą wizytą.** Sprawdzić kompilację i próbne rysowanie z kamerą główną, lustrami i stacją przed użyciem danej trasy. Mierzyć też czas do gotowości. Sprawdzić, czy pierwsza podróż przestaje uruchamiać kompilacje.
3. **Zmierzyć osobno oba lustra i głębię przy wlocie.** Ograniczać odległe grupy po sprawdzeniu linii widzenia w obu kierunkach. Zachować sklepienie, taflę i wylot. Pełne wyłączenie odbić, AO lub mgły nie zapewniło stabilnych 30 kl./s.
4. **Sprawdzić przestoje bez kompilacji** na docelowej przeglądarce przy kontrolowanym obciążeniu systemu. Porównać ślad GPU z harmonogramem CPU i powtórzyć warianty w przemiennej kolejności. Obserwować p95, maksimum i pierwszy przejazd osobno.

## Powtórzenie

Z katalogu głównego, przy zainstalowanych zależnościach i Chrome na macOS, uruchamiać kolejno. Każde polecenie wypisuje własny tymczasowy katalog z kompilacją i plikami JSON. Opcja `--pool` zapisuje też PNG po resecie. Zmiany diagnostyczne dotyczą wyłącznie tymczasowych kompilacji.

```sh
JUNGLE_METAL=1 node jungle/rebuild/profilePassage.mjs
JUNGLE_METAL=1 node jungle/rebuild/profilePassage.mjs --pool
JUNGLE_METAL=1 node jungle/rebuild/profilePassage.mjs --lights
```

W głównej serii 01–02 to pierwsza podróż i powrót. Próby 03–15 obejmują pozostałe strefy, w tym pierwszy dojazd do stacji w 04. Próby 16–21 wyłączają kolejno odbicia, AO i mgłę, a 22–23 kontrolują przywrócenie ustawień. W każdym pliku odejmij kolejne znaczniki `now` w obrębie `frames` i przypisz odstęp do pozycji wcześniejszej klatki. Nie łącz końca jednego przejazdu z początkiem kolejnego. Pola `idle` i `recovery` zawierają próbki przed kliknięciem i po zatrzymaniu. Różnica `end - start` mierzy czas spędzony w wywołaniu renderowania wraz z ewentualnym oczekiwaniem na sterownik.
