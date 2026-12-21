# Przejazdy przez jaskinię po optymalizacji

Punktem odniesienia jest ponowny pomiar na `837ea56`, z tą samą geometrią i materiałami co wersja poddana optymalizacji. [Wcześniejsza diagnoza](CENOTE-PERFORMANCE.md) i jej wykres opisują starszą wersję `0afb7d5`.

## Co zmieniło się w renderowaniu

- [Oświetlenie](localLighting.js) pomija pięć świateł punktowych i reflektor cenoty w shaderach materiałów zewnętrznych. Sklepienie, teren nad świetlikiem i drewno przecinające jaskinię zachowują pełne oświetlenie. Sześć źródeł pozostaje aktywnych. Wybór materiału nie zależy od położenia kamery. Nowe światła punktowe lub reflektory na powierzchni będą wymagać zmiany tego podziału.
- [Przygotowanie przejazdów](main.js) rysuje pod ekranem ładowania sześć widoków z cieniami, głębią i lustrami. Potem przywraca harmonogram odświeżania i ustawia widok z adresu. Tryb `?still` pomija tę pracę.
- [Grupowanie obiektów](cenote.js) pozwala pominąć wyposażenie komory daleko przed mostem. Z wnętrza można pominąć zewnętrzne grupy, kiedy cały kadr jest skierowany za połączenie z tunelem. Obie części świata pozostają w tej samej scenie i w pamięci. Sklepienie, połączenie, woda oraz dno pozostają widoczne.
- [Lustro rzeki](../reflections.js) uwzględnia granicę tafli w tunelu i kierunek widzenia. Odbicie wraca po obrocie w stronę wylotu. Rozdzielczość, gęstość siatek, ścieżka kamery, AO, mgła i ustawienia jakości pozostały bez zmian.

## Wyniki przed zmianami i po nich

Wjazdy do cenoty zyskały najwięcej, zwłaszcza w głębi jaskini. Nadal nie uzyskujemy stabilnych 30 kl./s. W 17 przejazdach liczba odstępów dłuższych niż 100 ms wyniosła 457 z 1219 przed zmianą i 459 z 1537 po niej. Ich udział spadł z 37,5% do 29,9%, ale liczba pozostała podobna.

| Przejazdy | Liczba | kl./s | Mediana ms | p95 ms | Maksimum ms |
| --- | ---: | ---: | ---: | ---: | ---: |
| Wszystkie w pełnej jakości | 17 | 11,2 → 14,1 | 41,5 → 24,7 | 237 → 232 | 837 → 584 |
| Pierwsze wjazdy | 3 | 13,4 → 17,2 | 33,5 → 17,4 | 233 → 189 | 837 → 584 |
| Pierwsze wyjazdy | 3 | 8,4 → 7,3 | 120,8 → 136,7 | 244 → 277 | 647 → 371 |
| Ponowne wjazdy | 6 | 13,9 → 21,1 | 33,4 → 16,7 | 235 → 191 | 283 → 571 |
| Ponowne wyjazdy | 5 | 8,6 → 8,6 | 117,5 → 107,3 | 248 → 249 | 301 → 318 |

| Kierunek | Pierwszy przejazd, kl./s | Pierwszy p95 ms | Powtórki, kl./s | Powtórki p95 ms |
| --- | ---: | ---: | ---: | ---: |
| Pool → cenota | 15,0 → 17,2 | 230 → 175 | 14,0 → 19,9 | 242 → 218 |
| Cenota → Pool | 9,2 → 8,0 | 210 → 269 | 8,8 → 8,9 | 250 → 239 |
| Stacja → cenota | 13,2 → 17,2 | 233 → 177 | 14,1 → 23,5 | 226 → 184 |
| Cenota → stacja | 8,3 → 7,4 | 255 → 277 | 8,7 → 9,3 | 217 → 249 |
| Tarasy → cenota | 12,3 → 17,1 | 233 → 220 | 13,4 → 22,2 | 214 → 186 |
| Cenota → tarasy | 7,9 → 6,6 | 244 → 318 | 8,1 → 7,4 | 245 → 291 |

**Koszt uruchomienia.** Gotowość po 5,37 → 5,85 s. Do pierwszej widocznej klatki zarejestrowano 262 → 324 wywołania `compileShader`. W ruchu liczby wywołań `compileShader`, `bufferData`, `texImage2D` i `texSubImage2D` spadły odpowiednio z 66, 189, 3 i 7 do zera. Maksymalne oczekiwanie od kliknięcia do początku rysowania wzrosło z 253 do 294 ms. Przed kliknięciem odnotowano 34,1 → 33,4 kl./s, po dojeździe 40,0 → 42,7 kl./s.

**Pozostałe spowolnienia.** Niezależny przegląd śladów potwierdził wzrost p95 w obu wyjazdach na tarasy i na stację. W obu wyjazdach na tarasy łącznie p95 w głębi (Z poniżej −12 m, X ≤ 0) wzrósł ze 183 do 318 ms. W próbie 12 skoki zbiegły się z obrotem i odsłonięciem doliny. W próbie 09 przy basenie pojawił się pojedynczy odstęp 571 ms bez kompilacji. Przyczyny tych opóźnień wymagają pomiaru GPU. Na wszystkich trasach w głębi mediana liczby wywołań rysowania na klatkę spadła z 255 do 154, a liczby trójkątów z 7,70 do 3,46 mln. Przy basenie odpowiednio z 601 do 529 i z 18,51 do 17,94 mln. Liczniki sumują przebiegi renderowania.

## Obraz i ciągłość

Porównano 68 par obrazów 720 × 480, w tym 28 próbek co 200 ms w każdą stronę, Pool, dojazdy do stacji i tarasów oraz A–C. Wszystkie pozycje kamery były zgodne z tolerancją 0,00001 m. W 43 parach RGB było identyczne, w tym w zbliżeniu B i widoku z plaży C. Największa średnia bezwzględna różnica kanału w kadrze wyniosła 0,0052 w skali 0–255. W A różnice koncentrują się przy roślinności nad świetlikiem. Kontrola próbek nie wyklucza zmian między nimi ani przy swobodnym obrocie kamery.

W tych samych 28 pozycjach na zatrzymanym zegarze średnia liczba rysowanych trójkątów na wjeździe spadła o 14,2%, na wyjeździe o 2,8%. Przejście z A do B wymaga odtworzenia widoczności i cieni. W pojedynczej próbce B koszt wzrósł z 8,72 do 12,94 mln trójkątów. W C pozostał na poziomie 10,48 mln.

W niezależnej kontroli lewej i prawej części kadru wykryto wcześniejsze zanikanie korzeni przed mostem. Skorygowano próg widoczności. Po sprawdzeniu promieni kamery przy lewym otworze w C zachowano też światło jaskini na pniach przesłaniających nacieki.

Pełne `npm run qa` zakończyło się powodzeniem, w tym testy łączeń, przejazdów w obie strony bez wygaszenia, odbić po odwróceniu kamery, interakcji, pauzy i resetu. Niezależna kontrola z dodatkowych kątów potwierdziła detal nad lewym otworem w C. Wykryła też ograniczenie swobodnej orbity. W widoku C przeciągnięcie od środka o 20 px w prawo i 4 px w dół przy 720 × 480 zasłania obiektyw skałą. Powtórzenie w obu kompilacjach z `?full&still#cenote-c` dało identyczne pozycje i identyczne pliki PNG. Ten problem istniał przed optymalizacją.

## Metoda

Dwie kolejne sesje produkcyjnej kompilacji Vite, każda w nowym procesie Headless Chrome 144 na Apple M1 Pro z ANGLE Metal. Okno 960 × 540 CSS, bufor 1440 × 810, profil wysokiej jakości, animacja i znaczniki włączone. W obu sesjach kliknięto te same pinezki po załadowaniu map. Spośród 23 przejazdów 17 miało pełne ustawienia, a 6 izolowało po kolei odbicia, AO i mgłę. Te ostatnie pominięto w podsumowaniu.

Próby 01, 02, 04–07 obejmują pierwsze przejazdy w każdym kierunku. Powtórki to 03, 08–15 i 22–23. FPS liczymy z liczby odstępów i sumy ich czasów, bez przerw między trasami. p95 oznacza próg dla 95% odstępów. Mierzymy znaczniki requestAnimationFrame w ruchu. Czas od kliknięcia do pierwszego wywołania funkcji rysującej liczymy osobno. Wyniki zależą od obciążenia komputera. Brakuje bezpośredniego pomiaru czasu GPU i prezentacji na monitorze. Pojedyncze przejazdy stacji i tarasów mają dużą niepewność.

## Powtórzenie testu

Uruchom [profilowanie](profilePassage.mjs) w obu wersjach z tym samym skryptem. Każde uruchomienie wypisuje katalog tymczasowy z plikami JSON i kompilacją. Podstaw ścieżki pod PRZED i PO. Uruchomienia powinny odbywać się kolejno bez równoległego obciążenia GPU.

```sh
JUNGLE_METAL=1 node jungle/rebuild/profilePassage.mjs
node jungle/rebuild/comparePassage.mjs PRZED PO
JUNGLE_METAL=1 node jungle/rebuild/capturePassage.mjs PRZED
JUNGLE_METAL=1 node jungle/rebuild/capturePassage.mjs PO KATALOG_KADRÓW_PRZED
JUNGLE_METAL=1 npm run qa
```

[Porównanie](comparePassage.mjs) sprawdza urządzenie, ustawienia, kolejność, zakończenie ruchu, pozycje końcowe i pojedyncze czyszczenie bufora ekranu w każdej klatce przejazdu. [Zapis obrazów](capturePassage.mjs) korzysta z kontrolowanego zegara i stałego ziarna losowego. Odczyt pikseli odbywa się w osobnym przebiegu. Liczniki WebGL w pierwszej próbce po uruchomieniu obejmują także przygotowanie pod ekranem ładowania.
