# Wrak samolotu w koronach drzew

Z [Upper pool](index.html#terraces-c) wybierz **Go to Canopy wreck**. Kamera przechodzi pod pniem nad górną kaskadą, wznosi się nad brzeg i odsłania samolot oparty na konarach. **Cargo bay** prowadzi do rozerwanego tyłu. **Cockpit** przeprowadza kamerę między fotelami. **Go to Terraces** cofa ją przez otwarty kadłub i nad wodospad. Zielony pierścień **Test radio lamp** uruchamia sześciusekundowy test kontrolki. M zatrzymuje zegar, R zeruje akcję, V ukrywa znaczniki, B pokazuje makietę, a Spacja otwiera koncepcję.

| Widok | Koncepcja | Three.js | Znaczniki |
| --- | --- | --- | --- |
| [WA](index.html#wreck-a) | [Wrak](../reference/study/extensions/wreck-a.png) | [Brzeg](reviews/wreck/wreck-a.jpg) | [WA](reviews/wreck/wreck-a-ui.jpg) |
| [WB](index.html#wreck-b) | [Ładownia](../reference/study/extensions/wreck-b.png) | [Próg](reviews/wreck/wreck-b.jpg) | [WB](reviews/wreck/wreck-b-ui.jpg) |
| [WC](index.html#wreck-c) | [Kokpit](../reference/study/extensions/wreck-c.png) | [Tablica](reviews/wreck/wreck-c.jpg) | [WC](reviews/wreck/wreck-c-ui.jpg) |

[Wrak przed zmianami i po nich](reviews/wreck/exterior.jpg) · [Obecny render i referencja](reviews/wreck/reference-match.jpg) · [Trzy dodatkowe kąty](reviews/wreck/angles.jpg)

[Porównanie A–C](reviews/wreck/comparison.jpg) pokazuje od góry wersję wyjściową, aktualną i koncepcje. Ustawienia pogody i rozmiar obrazu są takie same. Zmieniły się także pozycje kamer. [Kolejne etapy modelowania](reviews/wreck/stages.jpg) przedstawiają kadry A z wersji photo4, photo5 i photo7.

## Projekt i ograniczenia

Pierwsza makieta i szczegółowy model wyprzedziły przygotowanie koncepcji. Wersję grafik opartą na renderach odrzucono. W zestawie finalnym A powstało z opisu, a B i C z A. [Prompty i zależności](../reference/study/extensions/wreck.json) dokumentują tę kolejność. Przy kolejnych lokalizacjach komplet grafik powstaje przed makietą.

Kadłub o średnicy 2,68 m jest przechylony o około 18°. Zgodnie z obrazem A skrzydło znajduje się poniżej okien, mimo odmiennego założenia w tekście promptu. WA pokazuje śmigło, gondolę, otwory okienne i podparcie kadłuba. Światło między liśćmi oraz cienie słupków na podłodze są przybliżone w [materiale wraku](wreckSurface.js). Ślady korozji i porosty zależą od położenia na powierzchni. [Las](wreckForest.js) zachowuje światło dzienne także na dnie wąwozu, gdzie wcześniej sięgało zaciemnienie przejścia jaskiniowego.

W WB widać urwane przewody, żebra, deski, rozsypane liście i pasy skrzyń. W WC [przyrządy](../../packages/three-assets/wreckInstruments.js) mają drukowane skale i osobne wskazówki. Tarcze są statyczne, a test kontrolki radia działa bez dźwięku. W kabinie ograniczono położenie oka przy ręcznym obrocie. Przy patrzeniu w bok oparcie może częściowo przesłonić tablicę. Wrak jest nieruchomy.

## Ocena fotorealizmu

W każdej rundzie jeden recenzent oceniał fotograficzną wiarygodność całości. Poniżej są jego kryteria i wyniki powtórnych oględzin. Pełne A, B i C oraz oba wycinki oceniano w kontekście lotu i z dodatkowych punktów. Korektę wersji photo5 zweryfikowano na photo7. Odrzucono wariant roboczy photo6, ponieważ korony drzew wchodziły w strefę cenoty.

| ID i widok | Widoczny problem i kryterium | Zmiana | Wynik |
| --- | --- | --- | --- |
| F1 A | Wrak wyglądał na zawieszony. Z kadru głównego powinno być widać rozwidlenie przed burtą i oparcie pod skrzydłem. | Dodano pień, podporę, liany i paprocie w punktach styku. | Poprawa. Widać obciążony konar, choć część styku ginie w liściach. |
| F2 A/B | Pełny obły koniec skrzydła i falisty rant. Powinno być widać cienkie warstwy oraz konstrukcję wewnątrz. | [Profile skrzydeł, dźwigary, żebra i silniki](../../packages/three-assets/wreckWing.js), porwana blacha i przewody. | Poprawa. Z góry widać drugie skrzydło, w zbliżeniu część przewodów pozostaje kanciasta. |
| F3 A–C | Płaskie tło i jednolite światło. Pożądane są odległe, mniej kontrastowe plany i czytelna krawędź kaskady. | Zmieniono zasięg mgły, układ pni, próg i pasma wody, zróżnicowano oświetlenie materiałów. | Częściowo. Zniknęła pionowa granica zbocza. Brakuje mgły wodnej, a odległe liście są ostre. |
| F4 B | Fotele stały na bryłach, skrzynie się nakładały. Potrzebny prześwit pod siedzeniami i widoczne mocowania. | Ramy, klamry, szyny, ściółka i zmiana rozstawu skrzyń. | Główne kryteria spełnione. W zbliżeniu pasy i liście są powtarzalne. |
| F5 C | Podobne tarcze i trójkątne resztki szkła. Potrzebne różne skale, przetarcia i nieregularne refleksy. | Zróżnicowane podziałki, odbicie zależne od kąta widzenia, nity, osad i podział odłamków. | Częściowo. Szkło przy słupkach wciąż ma podobne trójkątne krawędzie. |

Materiał wykorzystuje istniejące mapy calcite, trail i wood oraz objętościowy szum. W shaderze wspólny wzór odprysków zmienia barwę, relief i chropowatość. Nie wygenerowano dodatkowych map. Próby z szarym materiałem i dwoma kierunkami słońca oddzieliły obrys od światłocienia. Po przywróceniu materiału wyniki trzech kamer były identyczne z pierwotnymi obrazami tej samej sesji.

## Kontrola regionalna i kompozycja

Niezależnie od specjalisty dwoje recenzentów prowadziło ocenę lewej części L (0–53,75% szerokości, wraz ze wspólną krawędzią) i prawej R (46,25–100%), na całej wysokości każdej referencji. Pierwszą ocenę przeprowadzono bez wcześniejszego kontekstu. Ci sami recenzenci wracali do swoich obserwacji w Chrome z Metal. Oglądali m.in. oba silniki od nosa, styk pod kadłubem, widok znad ogona, fotele i boczne szyby.

- L i R potwierdzili poprawę sylwetki. Przy 640 × 640 nos jest blisko celu (610, 216). Piasta znajduje się około 37 px w lewo i 20 px poniżej punktu (517, 300) z koncepcji. Środek urwanej końcówki wypada około 45 px w lewo i 21 px poniżej (250, 405). Jej nierówny obrys daje około 15 px niepewności. Dolna łopata jest słabiej widoczna na tle gałęzi niż w [ujęciu skośnym](reviews/wreck/nose.jpg).
- L potwierdził usunięcie nasad skrzydeł z kabiny. Końce profili trafiają między okładzinę i poszycie. Po spojrzeniu w górę wciąż widać dwa drobne zielone fragmenty sufitu. R potwierdził ciągłość progu kaskady. Dolną część wody zakrywa zieleń.
- W WA ograniczono kąt obrotu kamery do otwartego sektora. Powtórzone [przeciągnięcie w prawo](reviews/wreck/drag75.jpg), [w lewo](reviews/wreck/drag-45.jpg) i [dłuższy obrót](reviews/wreck/drag-96.jpg) zachowują widoczność wraku. Nie sprawdzono każdej kombinacji obrotu i zoomu. Podczas lotu do B pień na krótko przesłania środek widoku.

## Odbiór

Wszystkie grupy należą do jednej sceny. [Układ](wreckLayout.js) definiuje kamery i wspólną transformację. [Trasa](travel.js) korzysta z punktów po obu stronach pnia i w osi kadłuba. Zachowano kamery kontrolne rzeki i tarasów, a zmiany w głębi [kadru Pool](reviews/wreck/view-1.jpg) i nad [górnym basenem](reviews/wreck/terraces-c.jpg) wynikają z otwarcia grzbietu i dodatkowej roślinności.

Zapis Chrome ANGLE Metal, sucho, południe. Statyczne widoki 640 × 640 z parametrem still. Przeloty 540 × 390 przy zatrzymanym zegarze otoczenia i aktywnym ruchu kamery. Liczby w nazwach oznaczają milisekundy od wyboru celu.

- Od [pnia](reviews/wreck/wreck-a1000.jpg) przez [próg](reviews/wreck/wreck-a1200.jpg), [kaskadę](reviews/wreck/wreck-a1400.jpg) i [brzeg](reviews/wreck/wreck-a1600.jpg) do [pierwszego widoku](reviews/wreck/wreck-a2000.jpg) i [odsłonięcia silnika](reviews/wreck/wreck-a2400.jpg). Dalej [wzdłuż burty](reviews/wreck/wreck-b800.jpg) do [otworu](reviews/wreck/wreck-b1400.jpg) i [wnętrza](reviews/wreck/wreck-c800.jpg).
- Powrót z kabiny przez [ładownię](reviews/wreck/terraces-a800.jpg), [próg kadłuba](reviews/wreck/terraces-a1200.jpg), [konar](reviews/wreck/terraces-a1800.jpg), [brzeg](reviews/wreck/terraces-a2000.jpg), [podejście](reviews/wreck/terraces-a2200.jpg), [kaskadę](reviews/wreck/terraces-a2400.jpg) i [basen](reviews/wreck/terraces-a2600.jpg).
- [checkWreck](checkWreck.mjs) próbkuje oko i narożniki bliskiej płaszczyzny co 10 ms w proporcjach 1920 × 850. Najmniejszy zmierzony odstęp od pnia, progów, terenu, kadłuba, konarów i lian wyniósł 0,190 m. Minimalny promieniowy odstęp wierzchołków drewna od osłon silników wyniósł 0,323 m. Pomiar nie obejmuje ruchomych liści ani dowolnego ręcznego obrotu kamery. Osobna próba dla 36 kierunków obrotu sprawdza utrzymanie oka w kabinie i zachowanie wektora patrzenia.
- [Parametry renderów](reviews/wreck/frames.json) obejmują położenia kamer, trasę i ziarna generatorów. Testy checkViewer, checkTravel, checkTravelBrowser i checkActions obejmują strefy, przekierowanie lotu, ograniczenie ruchu, reset, dotyk, porównanie obrazów i działanie kontrolki.

## Canopy waterfall review

The [comparison manifest](reviews/wreck/comparison.json) covers the waterfall and the subsequent lighting and vegetation pass. Follow the [viewer instructions](../../docs/SCENE-QUALITY.md#build-an-interactive-comparison) to inspect the matched revisions offline.

The [pool audit](POOL-BASELINE-AUDIT.md) at d84d889 identified apparently disconnected white arcs below the engine. The [exterior concept](../reference/study/extensions/wreck-a.png) shows an irregular stream emerging from a dark shelf and descending into mist. [B](../reference/study/extensions/wreck-b.png) and [C](../reference/study/extensions/wreck-c.png) establish the cabin views. Neither shows the watercourse.

| View | Original | Revised |
| --- | --- | --- |
| Canopy wreck | [WA](reviews/wreck/flow/before-wa.jpg) | [WA](reviews/wreck/flow/after-wa.jpg) |
| Downward diagnostic | [High](reviews/wreck/flow/before-high.jpg) | [High](reviews/wreck/flow/after-high.jpg) |
| Water clock | | [0.45 s](reviews/wreck/flow/after-motion1.jpg) · [0.90 s](reviews/wreck/flow/after-motion2.jpg) |
| Controls | | [Cargo bay](reviews/wreck/flow/after-wreck-b.jpg) · [Cockpit](reviews/wreck/flow/after-wreck-c.jpg) · [Pool](reviews/wreck/flow/after-view-1.jpg) |

Chrome with ANGLE Metal, 960 × 540, still mode, clear noon, forest seed 341. The high camera uses eye (21, 14, −30), target (8, 5, −39) and 34° vertical FOV. It is a diagnostic pose outside the saved views. Motion samples advance the water clock at that pose.

1. Added a staggered rock shelf, reduced shallow reflections and broke up the strands. Reviewers still saw the upper flow disappear behind rock.
2. Fitted the upstream sheet to the shelf, preserved the lower splash coordinates and reduced low crown sizes by distance to the pool. Independent checks confirmed a continuous drop but found a bright spray patch.
3. Spread the same 450 particles over a wider area and lowered mist opacity. Both regional reviewers (left and right 55%) confirmed the improvement in motion. No visible regression in the cargo bay or cockpit.

**Photorealism review.** The specialist accepted the cascade at normal viewing distance. The elevated position (21.95, 13.68, −31.66) toward the WA target exposed the original separation. Lower and lateral positions confirmed the revised continuity. A small dark edge remains behind the spray from above and a few strand tips look sharp close up. The concept conceals the impact shelf. A side reference would resolve its shape. An underside diagnostic from (12, 6, −29) confirmed the supporting fork, though the branch still obscures part of the valley in WA. The aircraft and supporting tree are unchanged.

**Checks.** [Wreck checks](checkWreck.mjs) cover the installed water head, alignment with the original lower sheet and camera clearances. Minimum sampled eye and near-corner clearance was 0.110 m. Both marker sequences A → B → C → A and A → C → B → A reached the expected views and exposed both other destinations in still mode. WA was also inspected in playback, at 18:00 and 23:56, in noon rain and after restoring clear noon. The wing underside remains difficult to distinguish at night.

## Wing, flight deck and vegetation

The baseline for this pass already includes the revised waterfall. Each pair uses the same camera, seed and clock in Chrome with Metal at 960 × 540. The [exterior](../reference/study/extensions/wreck-a.png) guides the hanging growth and the [cockpit](../reference/study/extensions/wreck-c.png) guides the balance between glazing, controls and foliage. Night exposure is an artistic choice. The references only establish the daylight appearance.

| View | Before | After |
| --- | --- | --- |
| Overlook, 23:56 | [Wing in shade](reviews/wreck/light/before-wreck-a-1436.jpg) | [Wing and engine](reviews/wreck/light/after-wreck-a-1436.jpg) |
| Cockpit, 23:56 | [Original panel](reviews/wreck/light/before-wreck-c-1436.jpg) | [Revised panel](reviews/wreck/light/after-wreck-c-1436.jpg) |
| Overlook, noon | [Support branch](reviews/wreck/light/before-wreck-a-720.jpg) | [Hanging growth](reviews/wreck/light/after-wreck-a-720.jpg) |
| Cockpit, noon | [Original panes](reviews/wreck/light/before-wreck-c-720.jpg) | [Revised panes](reviews/wreck/light/after-wreck-c-720.jpg) |

- **Wing.** [Aircraft shading](wreckSurface.js) uses the sky tint, surface orientation and grazing angle to lift exposed metal in low light. The engine and wing separate from the forest without changing the shared exposure. The [browser test](checkActions.mjs) samples two patches in the central square at 23:56 and requires at least five brightness levels of separation.
- **Cockpit.** Local window fill brings out the instrument rims while the overhead lining stays shaded. The radio indicator retains its own response. The first glazing pass made the foliage visible but lost the broken perimeter. The [second pass](wreck.js) uses facet normals to pick out the cut edges. The [historic interior](../../catalog/review/canopy-0.25/3/wreck-c-detail.jpg) and [exterior](../../catalog/review/canopy-0.25/3/wreck-c-exterior.jpg) establish the previous glazing coverage.
- **Vegetation.** Five hanging clusters start at sampled bark vertices on the starboard support. Additional fronds sit on the tapered wing and instrument shelf. [Planting](wreckForest.js) runs after the original scatter so it preserves existing placements. It reuses the foliage and wood batches.

### Verification

At 23:56 the wing patch rose from 38.3 to 51.4 while the neighboring forest changed from 38.4 to 38.6. The panel rose from 12.9 to 17.4 and the overhead lining fell from 38.1 to 30.2. The pool control stayed at 24.3. These are mean Rec. 709 weighted RGB values on a 0–255 scale from JPEG captures. Rectangles in pixels from the top left (x, y, width, height) were (381, 311, 68, 26), (440, 365, 55, 30), (334, 241, 284, 68), (595, 25, 156, 59) and (340, 330, 340, 120), respectively.

The independent regional reviews overlapped across the center. Both confirmed better night separation and clearer controls. The right reviewer still found the upper fracture difficult to see against foliage. The lower propeller blade overlaps the support from WA. The cargo aisle remained open. Review included clear noon, sunset, night, rain and restored noon. Both marker loops reached all three destinations and exposed both alternatives at each stop.

**Photorealism review.** The specialist confirmed that the clearer glass retains a visible broken edge without a night glow. The decisive cockpit eyes were (0.16, 0.71, −1.55) and (0.16, 0.25, −1.4) in airframe coordinates with the WC target and 73° FOV. The exterior eye (23.5, 11.9, −27.9) in world coordinates with the WA target and 38.8° FOV confirmed growth on the support. Fine lines can still read as cracks in a single pane. A real oblique close-up from outside would help establish shard thickness. The supplied concept does not show the reverse face.

## Engine sequence

Open [Cockpit](index.html#wreck-c). Follow the labelled green marker to power the electronics, start the engines and pull the throttle. The camera travels back to the lookout before the plane drops. M pauses the scene clock. R restores the plane at the current view. Selecting another view also resets the sequence. Return to Cockpit to replay.

The propellers accelerate separately. After the camera reaches the lookout, the wing cradle folds first and the other supports give way in sequence. Airframe vegetation follows the plane. The two interior markers track the descent and become downward arrows for returning to the restored aircraft. Taking over the camera during the automatic exit cancels the drop. The fall is scripted and ends below the lookout. No ground impact is simulated.

Local Chrome checks at 640 × 480 covered the cockpit controls, exit, descent, reset, return to Cockpit and interrupted exit. The first run left greenery and markers suspended and the wing crossed the stationary support. The revised run cleared the visible support and carried the greenery and markers down. The exposed branch end still looks blunt. The concepts do not show the underside during release or a landing site.

Run `node jungle/rebuild/wreckSequence.test.mjs` for repeated runs, reduced motion, irregular sampling and the wing clearance regression. From 1.80 to 3.75 seconds after arrival, samples every 50 ms gave a minimum wing-to-cradle vertex distance of 0.78 m. This checks the previously observed crossing. It does not establish continuous clearance against all vegetation.

## Walking access

Choose **Walk** from **Canopy wreck** to start above the last spill. The **Cargo bay** and **Cockpit** views start inside. From the upper terrace, climb under the arch and turn toward the branch at the crest. Look down slightly to find the crossing. Follow the fallen trunk and turn right into the torn tail. The tilted deck leads between the crates to the flight deck. Turn around and follow the same trunk to return.

The approach uses the same curve as the rendered trunk. The last bend meets the sill below the open rear frames. The aisle follows the aircraft transform. The [exterior](../reference/study/extensions/wreck-a.png), [cargo](../reference/study/extensions/wreck-b.png) and [cockpit](../reference/study/extensions/wreck-c.png) establish the openings and interior. The side profile of the crossing and the climb from the last spill are inferred.

In `checkRiverWalkBrowser.mjs`, frames 12–15 cover the ledge, trunk, cargo and cockpit. Frames 16–19 cover the return. The standing eye reached (10.94, 12.04, −35.46) in the cockpit. Independent side and reverse views confirmed that the branch meets the torn floor. The crest remains easier to read when looking slightly down. The orbit camera checks remain separate from the walking controller.
