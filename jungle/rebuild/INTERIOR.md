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

## East window, cot and receiver

This pass addresses [audit section 5](POOL-BASELINE-AUDIT.md#5--station-interior--a-b-c). Use the [comparison skill](../../.agents/skills/compare-scene/SKILL.md) with the [14-view manifest](reviews/interior-light/comparison.json). The first three pairs compare the first pass with the final lighting. The remaining eleven compare the original room with the finished pass. Rebuild the portable viewer from the repository root with a fresh output filename.

```sh
node .agents/skills/compare-scene/scripts/build.mjs jungle/rebuild/reviews/interior-light/comparison.json /tmp/room-review.html
node .agents/skills/compare-scene/scripts/check.mjs /tmp/room-review.html
```

### Findings and changes

- [05C](../reference/study/extensions/05-wnetrze-c.png) shows several depths of foliage between the slats. In the baseline the pillow and locker caught direct stripes while the opening looked shut. Preserve the moving slats and the existing shadows. The revised exterior blades transmit light according to their orientation, ribs, shared sky and sun. Shorter vines leave gaps, and folds gather where the blanket turns over the near rail.
- In [05A](../reference/study/extensions/05-wnetrze-a.png) the floor highlights break up below the cot. A low view confirmed a broad reflection in the baseline. The reflected ray now samples the shutter spacing and mullions at the wall. A small grazing highlight separates the upper chair loops from the desk at night.
- In [05B](../reference/study/extensions/05-wnetrze-b.png) the cup handle and writing are visible. A reverse view confirmed that the installed handle was hidden by the cup. The larger cup turns about its foot, and the contact shading follows its new radius. The log has heavier ink and stained corners. Darker reflections retain the microphone grille and base detail. See the [cup study](../../docs/ASSET-REVIEW-0.14.md) and [bedding study](../../docs/ASSET-REVIEW-0.17.md).

### Matched captures

Baseline `a856056` and the working revision used Chrome Metal, 960 × 540, still mode, room seed 5021, unchanged exposure and hidden controls. Wait for material readiness. Select clear noon, 18:00, 23:56, rainy noon and clear noon again. Restored noon matched each original noon JPEG within its run for A, B, C and Pool. Pool images across builds differ slightly at pixel level.

Mean display luma uses 0.2126 R + 0.7152 G + 0.0722 B on decoded JPEG channels from 0 to 255. Rectangles start at the upper left and exclude the last coordinate. These values describe these frames only.

| Area and pixel rectangle | Noon | 18:00 | 23:56 | Rain at noon |
| --- | --- | --- | --- | --- |
| C opening (395,130)–(717,277) | 52.0 → 71.6 | 31.3 → 33.7 | 22.3 → 23.2 | 48.9 → 53.4 |
| C boards (369,479)–(590,538) | 80.2 → 64.2 | 44.1 → 35.0 | 27.3 → 21.3 | 62.0 → 50.3 |
| A chair (327,309)–(392,349) | 44.1 → 44.7 | 24.3 → 26.8 | 13.5 → 17.6 | 34.5 → 37.1 |
| Pool (340,330)–(680,450) | 74.7 → 74.7 | 36.7 → 36.7 | 22.3 → 22.3 | 76.9 → 76.9 |

Diagnostic cameras use station-local metres and vertical field of view. They do not change public camera limits.

| View | Eye | Target | FOV |
| --- | --- | --- | --- |
| Floor | 0.85, 1.08, −1.27 | 2.7, 0.95, −3 | 51° |
| Desk | −0.7, 1.91, −3.65 | −0.13, 1.55, −4.11 | 49° |
| Sill | 2.11, 1.78, −1.97 | 3.6, 2.25, −3 | 57° |

### First pass review

Two reviewers repeated overlapping left and right inspections and off-axis pans. Both confirmed better leaf separation, legible mug handles and less glare. The locker still hides the desk corner in C. The tuning dial overlaps the log from above in projection. No new physical obstruction was found.

The photorealism reviewer repeated nine off-axis poses and added three night views. The elevated desk view showed darker microphone reflections. Looking across the cot confirmed distinct leaf layers and gathered fabric. The low room view still shows an abrupt edge on the sun bands. The pillow loses detail in direct light, vine clusters remain evenly distributed and the chair feet fade into shadow. Night contrast and exterior planting distances are inferred because the references lack night and reverse views.

### Final lighting recheck

The pillow now receives a softer direct beam while keeping the diffuse sky fill. Foliage shadows use two scales in the same window plane as the slats. A wider penumbra softens distant edges without moving the projected slats. Reflected light on the chair legs fades over the last 6.5 cm above the floor.

The following diagnostic pairs use the same coordinates and luma convention as above. P95 is the 95th percentile of pixel brightness.

| Pair | Eye → target in metres | FOV | Sample rectangle | P95, first → final |
| --- | --- | --- | --- | --- |
| [Pillow at noon](reviews/interior-light/after-pillow.jpg) | (1.85, 1.66, −3.15) → (2.94, 1.31, −3.85) | 25° | (340,222)–(595,307) | 254.1 → 213.6 |
| [Floor at noon](reviews/interior-light/after-bands.jpg) | (0.38, 1.69, −1.23) → (1.55, 1.09, −3.74) | 55° | (150,366)–(554,420) | 121.1 → 84.0 |
| [Chair at 23:56](reviews/interior-light/after-legs.jpg) | (0.21, 1.68, −1.3) → (−0.3, 1.07, −3.45) | 32° | (380,310)–(550,402) | 12.5 → 26.1 |

Both regional reviewers confirmed texture through the pillow highlights, broken floor shadows and four readable feet in close-up. The rear feet remain faint at room scale. The photorealism reviewer independently repeated three angles per subject and confirmed these changes. The floor light is softer than in 05A. The references only establish daytime contrast.

### Verification

Clicked [A](reviews/interior-light/route-3interior-a.jpg) → [B](reviews/interior-light/route-1interior-b.jpg) → [C](reviews/interior-light/route-2interior-c.jpg) → A → C → B → A. Each destination showed both other interior markers. Checked [open shutters](reviews/interior-light/route-open.jpg) and [reset](reviews/interior-light/route-reset.jpg). Minimum tested furniture clearance stayed at 0.16 m. Catalog model checks passed. The offline viewer passed all 14 views at desktop and mobile widths.

Full production QA passed with `JUNGLE_METAL=1 npm run qa`, including travel, actions, weather and reset checks.

## Natural night lighting

The [13-view comparison](reviews/interior-light/night/comparison.json) uses `96fabee` as its baseline. Build it with the [offline viewer](../../.agents/skills/compare-scene/SKILL.md). The earlier chair measurements above describe the previous pass. This review supersedes its target of keeping every foot visible.

### Findings and lighting choices

- At 23:56 the [previous chair](reviews/interior-light/night/before-legs-1436.jpg) had a silvery rim on both sides. The added color did not depend on the wood or the direction to the window. The [revised chair](reviews/interior-light/night/after-legs-1436.jpg) uses the wood color and the surface normal facing the sill. The reflection fades below the seat. The feet can merge into the floor.
- In B the microphone reflected a bright room even in darkness. Its reflected bands now follow sky brightness, and the lamp contributes less uniform fill on metal.
- In A and C the opening looked dim beside the projected sunlight. A depth-tested plane just inside the east shutters adds a soft glow near the slat gaps. It follows shutter travel and viewing angle. Sunlight also adds a small diffuse contribution to the boards by the cot. The two **Glow only** pairs isolate the plane in the revised scene.
- The glow approximates bloom locally with one transparent mesh. Clear moonlight follows the inverse solar cycle and fades out in rain. This is an artistic assumption about a moonlit night. The daylight references establish neither lunar phase nor night exposure.

### Review and checks

The same 960 × 540 Chrome Metal setup, seed, camera positions and luma formula as above apply. The chair close-up uses the earlier 32° diagnostic pose. Capture clear noon, 18:00, 23:56, rainy 23:56, rainy noon and restored noon. Each original noon image matched its restored frame within its run.

| Area | Rectangle | Mean before → after | P95 before → after |
| --- | --- | --- | --- |
| Chair legs at 23:56 | (380,310)–(550,402) | 9.8 → 7.1 | 26.1 → 12.6 |
| B microphone at 23:56 | (650,224)–(714,302) | 70.8 → 51.4 | 128.1 → 89.1 |
| C opening at 23:56 | (395,130)–(717,277) | 23.2 → 26.0 | 37.2 → 40.7 |
| C opening at noon | (395,130)–(717,277) | 71.6 → 84.1 | 144.9 → 156.6 |
| Pool at noon | (340,330)–(680,450) | 74.7 → 74.7 | 138.7 → 138.6 |

Both regional reviewers verified the softer chair and intact sunlight across the furniture. The photorealism reviewer repeated seven daylight angles and three night angles. The chair reads as dark wood against the desk. The exterior foliage remains denser than in 05C, cot supports remain dark, and the grille still looks pale from a low oblique angle. A nighttime doorway reference and a reverse view through the shutters would clarify the intended contrast.

Both marker loops reached A, B and C with the other destinations visible at each stop. All 13 comparisons passed offline desktop and mobile checks.

## Fifty years of abandonment

The baseline is `c2e47a9`. Views 05A and 05C guide the timber wear, window runoff and damp floor. View 05B guides the desk wear. A [photograph of an abandoned room](https://unsplash.com/photos/a-room-that-has-debris-in-it-zktMk7fJ8S0) shows debris and moss collecting on wet boards near windows. The station retains its intact walking surface. The discarded tins, torn records and dried residue are fictional details.

The room shares the forest moss texture. Staining follows lower walls, roof leaks and the east sill. An independent seed (50137) places floor litter and desk fragments in the installed room. The standalone catalog mug retains its original contents.

Independent reviews flagged excessive parallel streaking and paired cans in the first pass. The second pass broke up the wet areas, moved one tin upright against the west wall and reduced the gray dust over the desk grain. The photorealism reviewer repeated ten angles including low floor views. Papers and leaves still look thin at grazing angles. A reverse sill photograph and a ground-level litter reference would help verify the details.

Checked A, B and C in Chrome Metal at 960 × 540 at noon, dusk, night, rainy noon and restored noon. Restored frames matched the original noon images. The furniture clearance test passed at 0.16 m. Both marker loops passed in Chrome.
