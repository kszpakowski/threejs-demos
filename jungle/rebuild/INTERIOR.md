# 05 · Pokój radiowy

Z [werandy](index.html#station-c) wybierz **Go to Radio room**. Kamera ustawia się przed schodami, otwiera żółte drzwi i przechodzi przez próg. Wybierz **Receiver** lub **Field cot**. **Go to Station approach** prowadzi przez te same drzwi na polanę. Tak samo zaczyna się lot do innych stref. Spacja porównuje kadr z koncepcją, B pokazuje makietę, V ukrywa znaczniki, M zatrzymuje ruch, R przywraca wybrany widok i zeruje akcje.

| Widok | Wzorzec | Elementy interaktywne |
| --- | --- | --- |
| [Radio room](index.html#interior-a) | [05A](../reference/study/extensions/05-wnetrze-a.png) | Wentylator i zaznaczenia na mapie |
| [Receiver](index.html#interior-b) | [05B](../reference/study/extensions/05-wnetrze-b.png) | Obrót szpul, pokrętło i wychylenie wskazówek |
| [Field cot](index.html#interior-c) | [05C](../reference/study/extensions/05-wnetrze-c.png) | Obrót lameli i zmiana pasów światła |

Każdy z pięciu pierścieni jest dostępny we wszystkich trzech kadrach. Kliknięcie wznawia zegar i uruchamia pięciosekundową animację wizualną. Ponowne kliknięcie w jej trakcie nie przerywa ruchu. Scena nie odtwarza dźwięku.

## Układ i materiały

[Opis i pochodzenie grafik](../reference/study/extensions/05-wnetrze.json). Wspólna bryła stacji ma 7 × 5 m. Oś wejścia w lokalnym układzie stacji leży przy x = 0,24 m, z = 0. Zamiast dawnej zamkniętej wnęki za skrzydłem widać całe pomieszczenie. Zachodnie okno boczne pozostaje na miejscu. W ścianie od masztu pod kratką doszło drugie okno o wymiarach 2,36 × 1,26 m. Jest widoczne również z zewnątrz.

[Modele](stationInterior.js) mają wspólną podłogę na wysokości 0,74 m oraz blat na 1,52 m. [Podziałki i zapis w zeszycie](stationPaper.js) powstają proceduralnie. Mapa na ścianie korzysta z fragmentu grafiki 05A jako nadruku na tablicy. [Atlas powierzchni](assets/station-finishes.jpg) zawiera drewno, farbę, stal i tkaninę. [Pochodzenie atlasu](assets/prompts.md). [Materiał](roomFinish.js) dodaje przetarcia i lokalne przybliżenie oświetlenia z okna oraz lampy. Pasy światła nie odtwarzają pełnej symulacji przesłaniania przez wyposażenie. Napisy i sprzęt są interpretacją koncepcji.

## Porównanie wersji 7 i 8

| Koncepcja | [Wersja 7](reviews/interior/manifest.json) | [Wersja 8](reviews/interior-08/manifest.json) |
| --- | --- | --- |
| ![05A](../reference/study/extensions/05-wnetrze-a.png) | ![07 A](reviews/interior/a.jpg) | ![08 A](reviews/interior-08/a.jpg) |
| ![05B](../reference/study/extensions/05-wnetrze-b.png) | ![07 B](reviews/interior/b.jpg) | ![08 B](reviews/interior-08/b.jpg) |
| ![05C](../reference/study/extensions/05-wnetrze-c.png) | ![07 C](reviews/interior/c.jpg) | ![08 C](reviews/interior-08/c.jpg) |

W A pasy światła sięgają szafki i podłogi. W B bliższa kamera pokazuje wygięte kartki, podziałki, otwarty kubek, przewody lampy i mikrofonu. W C zmieniły się zarówno kamera, jak i otwór w ścianie. Koc ma ciągłą siatkę z fałdami i frędzlami. Odbicia na mokrych deskach są przybliżeniem zależnym od kierunku patrzenia.

## Kontrola wersji 8

| Kadr | Kwadrat | Szeroki | Znaczniki | Makieta |
| --- | --- | --- | --- | --- |
| A | [Próg](reviews/interior-08/a.jpg) | [Pokój](reviews/interior-08/wide-a.jpg) | [IA](reviews/interior-08/ui-a.jpg) | [A](reviews/interior-08/proxy-a.jpg) |
| B | [Odbiornik](reviews/interior-08/b.jpg) | [Blat](reviews/interior-08/wide-b.jpg) | [IB](reviews/interior-08/ui-b.jpg) | [B](reviews/interior-08/proxy-b.jpg) |
| C | [Łóżko](reviews/interior-08/c.jpg) | [Okno](reviews/interior-08/wide-c.jpg) | [IC](reviews/interior-08/ui-c.jpg) | [C](reviews/interior-08/proxy-c.jpg) |

- [Pozycje, czasy i pliki](reviews/interior-08/manifest.json). Chrome, kwadrat 640 × 640 i wersja 1080 × 670. Ruch kamery przy zatrzymanym zegarze świata. [Weranda](reviews/interior-08/veranda.jpg), [otwieranie](reviews/interior-08/in7.jpg), [wnętrze](reviews/interior-08/in10.jpg), [powrót](reviews/interior-08/out2.jpg), [polana](reviews/interior-08/outside.jpg), [obrót w stronę drzwi](reviews/interior-08/side.jpg) i [kontrola na moście](reviews/interior-08/bridge.jpg).
- [Pomiar](checkInterior.mjs) co 20 ms sprawdza oko i narożniki bliskiej płaszczyzny przy proporcjach 1920 × 850. W docelowym kadrze minimalny zapas w ościeżnicy wynosi 0,409 m po bokach i 0,821 m u góry. Test używa pełnej konstrukcji, ruchomych drzwi i makiety mebli. Obejmuje trzy pary kamer w obu kierunkach. Nie gwarantuje swobodnego chodzenia ani braku kolizji po dowolnym obrocie.
- Końcowe `JUNGLE_METAL=1 npm run qa` zakończyło się pomyślnie. Obejmuje kompilację, geometrię, przejazdy i pięć interakcji pokoju w Chrome. Pierwszą próbę przerwał test odstępu silnika wraku. Przy powtórzeniu przeszedł bez zmian w tej lokalizacji ze strony autora wnętrza. Vite ostrzega o rozmiarze pakietu.

### Recenzje wersji 1–7

Pierwszy przegląd w trzech zachodzących na siebie pasach obejmował wszystkie trzy obrazy. Poprawiono przenikanie liści, pozycje kamer, podparcie zastrzałów i styki koca z ramą. W kolejnych rundach dwaj recenzenci sprawdzali lewy i prawy obszar z zakładką na środku. W kwadracie A otwarte skrzydło widać w czasie przejazdu, a okno dopiero w szerszym ujęciu. Kadr C pokazuje mniejszy otwór okienny niż koncepcja.

**Fotorealizm.** Od wersji 4 jeden dodatkowy recenzent oceniał wiarygodność wszystkich widoków. W wersji 6 poprawiły się odbicia mikrofonu, krzywizna papieru, fotografie na mapie i osadzenie sprzętu na blacie. Wersja 7 usunęła przenikanie światła przez biurko, ograniczyła smugi na podłodze i odsłoniła głębszą roślinność za oknem. Do dalszej pracy pozostają powtarzalność fałd koca, kształt poduszki, połysk drewna i jasność okna. Część niezależnych prób w Chrome przekroczyła czas ładowania. W tych przypadkach recenzenci korzystali z zapisanych kadrów i pomiarów.

Na końcowej kompilacji ponownie przeszły [checkTravelBrowser](checkTravelBrowser.mjs) i [checkActions](checkActions.mjs), w tym zmiana celu w locie, ograniczenie ruchu, start z adresu, porównanie koncepcji, pauza, reset i pięć akcji pokoju. Recenzent lewego pasa potwierdził przy dodatkowym spojrzeniu od nadajnika ciągłość cienia za szufladami. Recenzent fotorealizmu ocenił klatki i sekwencje bez własnego renderu z powodu przekroczenia czasu oczekiwania na zasoby.

### Recenzja wersji 8

Trzech recenzentów porównało A, B i C z koncepcjami przed zmianami i ponownie po integracji. Dwie osoby objęły pasy 0–55% i 45–100% każdego obrazu. Jedna oceniła fotorealizm całego zestawu. Weryfikacja obejmowała też przejazdy w obu kierunkach. Lewy obszar sprawdzono w Chrome z dodatkowych pozycji przy magnetofonie i żaluzjach. Przy ponownej ocenie prawej części i fotorealizmu własne sesje recenzentów nie dostarczyły dodatkowych widoków przed upływem czasu. W tych dwóch raportach podstawą były zapisane kadry i geometria.

| ID i widok | Cel i zmiana | Wynik |
| --- | --- | --- |
| K1 · A | Pokazać wyposażenie od progu. Zmiana kierunku i pola widzenia. | Częściowo. W kwadracie widać poduszkę, większość okna widać dopiero w szerokim kadrze. Skrzydło drzwi widać podczas przejazdu. |
| K2 · B | Wypełnić dół kadru blatem i dziennikiem. Bliższe ustawienie kamery. | Częściowo. Podstawa lampy pozostaje poza kwadratem. |
| K3 · C | Zbliżyć szerokość okna do ok. 68% kadru. Poszerzenie otworu i nowy punkt obserwacji. | Osiągnięte. Około 71% zamiast 36%. Fragment biurka zniknął z kwadratu. |
| G1 · C | Oba zastrzały muszą dotykać nóg i ramy. W trakcie kontroli wykryto przesunięcia o 176 i 162 mm. | Naprawione. Osie końców pokrywają się z rurami. Dodano nity. |
| G2 · A | Zachować ciągłość przez otwarte drzwi. Sprawdzono pomiar oraz odpowiadające sobie ujęcia wejścia i powrotu. | Zachowana w badanych pozycjach. |

#### Fotorealizm

| ID i widok | Cel i zmiana | Wynik |
| --- | --- | --- |
| F1 · A/C | Rozróżnić farbę, płótno, rdzę i mokre drewno. Tekstury w skali powierzchni oraz odbicia pod oknem. | Poprawa. Nadal widać regularny rytm pasów światła. |
| F2 · A/B | Uczytelnić teren na mapie, podziałki i drobny osprzęt. Nadruk mapy, przewody i wymodelowany rant kubka. | Poprawa. Napój jest poniżej brzegu, a ołówek dotyka strony. Podstawa mikrofonu ma zbyt regularne smugi. W prawym dolnym rogu nadruku mapy został mały fragment uchwytu z 05A, widoczny za kloszem w szerokim B. |
| F3 · C | Pokazać prześwit między lamelami i jasną zieleń. Trzy sekcje jaśniejszych listew i zmienione kąty. | Częściowo. Widać grubość listew, ale ogród wciąż jest ciemniejszy niż w 05C. |
| F4 · C | Uzyskać ciągły zwis tkaniny i miękką poduszkę. Przebudowa siatki, szwu i frędzli. | Poprawa. Przy materacu poduszka ma sztywną krawędź. Miejscami między kocem i materacem zostaje kilka milimetrów luzu. |
