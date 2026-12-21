# Cenota 02

[Pomiary przejazdów przed optymalizacją i po niej](CENOTE-OPTIMIZATION.md) obejmują basen, stację i tarasy.

Z widoku Pool wybierz złotą pinezkę przy wlocie jaskini. Przejdź przez **Cenote → Hanging roots → Pebble beach**, po czym wybierz **Go to Pool**. Skrót 1 również wraca do basenu. W cenocie są dwie lokalne kropki, trzy wyjścia i cztery zielone pierścienie. Po wyjściu zostaje tylko pinezka wejściowa do cenoty.

| Kadr | Adres | Co sprawdzić |
| --- | --- | --- |
| [02A](../reference/study/extensions/02-cenota-a.png) | `#cenote-a` | Świetlik, korzenie i skały, kolumna po lewej, plaża po prawej |
| [02B](../reference/study/extensions/02-cenota-b.png) | `#cenote-b` | Kalcyt przy obiektywie, ryby, widok w stronę brzegu z wysokości 61 cm |
| [02C](../reference/study/extensions/02-cenota-c.png) | `#cenote-c` | Z plaży widać tunel po lewej i kolumnę po prawej |

## Podparcie głazów i korekta kadrów

[Porównanie trzech kadrów](reviews/cenote/support-comparison.jpg) pokazuje po lewej wersję ASMil2, po prawej cenote-check4. Chrome z Metal, 1254 × 1254, `?still&full`, po załadowaniu map. Zmieniono kadry A, B i C, zachowując adresy i położenie oka przy wejściu. Przy porównaniu widać łączny efekt zmian kamery i geometrii.

[Widok podwodny](reviews/cenote/support-underwater.jpg) powstał w dodatkowej pozycji lokalnej (2,2 m, −0,4 m, −1,24 m). Pod głazami są teraz zachodzące na siebie bryły wapienia sięgające poniżej dna na Y = −1,24 m. [Test](checkCenote.mjs) korzysta z przecięć promieni z gotowymi trójkątami. Dla każdego głazu bada środek i cztery punkty oddalone o 9 cm. Najmniejsza pionowa głębokość osadzenia w próbkach wyniosła odpowiednio 35, 29 i 15 cm po zaokrągleniu w dół. To kontrola piętnastu punktów, bez symulacji obciążeń. Test obejmuje również położenie podstawy wiązki w kwadratowych kadrach A i C.

Trzej autorzy zgłoszeń sprawdzali kolejne wersje w osobnych sesjach Chrome. Każdy oceniał inną część każdej referencji i swobodnie wybierał dodatkowe pozycje kamery.

1. W pierwszej wersji wróciły odbicia i zniknęły pnie nad wlotem tunelu. Odrzucono zbyt regularną podstawę z widocznym szwem i niedostatecznym podparciem najmniejszego głazu.
2. Osobne występy pod głazami, wyrównanie normalnych na szwie i dopasowanie korzeni do powierzchni kamieni usunęły szczelinę i pierścienie. W C brzeg sięga przez cały pierwszy plan.
3. Drobniejszy żwir, wznosząca się prawa część plaży i szerszy naciek zbliżyły kadry do referencji. Z dołu widać było zakończenia korzeni przy świetliku.
4. Przesunięto nasady w głąb sklepienia i zmniejszono liście przy otworze. W A naciek pozostaje odsunięty od lewej krawędzi. W B żwir za korzeniami jest mniej oddzielony od głazów niż w koncepcji. Wszyscy trzej recenzenci potwierdzili podparcie i brak nowych istotnych regresji w standardowych kadrach. Jeden nadal widział tępe końcówki z wysokości 7,1–7,2 m przy samym otworze.

[Wjazd i powrót](reviews/cenote/support-passage.jpg) pokazują po 14 klatek co 400 ms. [Przejazdy lokalne](reviews/cenote/support-local.jpg) przedstawiają kolejno A → B, B → C i C → A, po osiem klatek co 250 ms. W obu arkuszach kadry czyta się wierszami. Użyto pinezek w działającym widoku 480 × 320 z `?full` i kontrolowanym zegarem. Trasa B ↔ C omija naciek i wiązkę. Próbki ruchu nie wykluczają kolizji podczas swobodnego obrotu.

## Przekrój i światło

[Układ](cenoteLayout.js) podaje pozycje w metrach, +Y do góry. Środek komory leży w (−11, 0, −27), promień u podstawy wynosi około 8,5 m. Tafla leży na Y = 0. [Sklepienie](cenote.js) łączy 93 punkty obrysu otworu z ostatnim rzędem 241 wierzchołków starej jaskini po deformacji. Na styku przy Z = −14 m łuk wznosi się nad wodę. Jaskinia, tunel i komora mają oddzielne siatki we wspólnej scenie.

[Lot](passage.js) z Pool do A trwa 5,6 s. Kamera przechodzi pod mostem, skręca za łukiem i odsłania korzenie. Wraca tą samą drogą. [Przejazdy](travel.js) z innych stref prowadzą przez Pool, a z B i C przez A. Start z adresu, reset, tryb still i ograniczenie ruchu ustawiają kadr natychmiast. Komora korzysta z lokalnych świateł i odbicia 640 × 640. Lustro przybliża kolor odległego brzegu poza zakresem swojej warstwy.

[Test przejścia](checkPassage.mjs) porównuje 241 punktów starego sklepienia i 93 punkty otworu komory z tunelem. W obu kierunkach co 20 ms sprawdza trzy powłoki i poziom wody. Przy 1920 × 810 minimalna odległość oka wyniosła 0,65 m, a zapas dla sfery obejmującej bliską płaszczyznę wyniósł 0,503 m. Pomiar nie obejmuje drobnych dekoracji ani swobodnego obrotu kamery.

## Interakcje

[Animacje](cenoteLife.js) używają wspólnego zegara. M zatrzymuje ruch, R przywraca stan początkowy, V ukrywa znaczniki, B pokazuje uproszczone bryły, Space porównuje ujęcie z koncepcją.

| Przycisk | Czas | Widok kontrolny |
| --- | --- | --- |
| Shake roots | 4 s | A, kołysanie i krople |
| Throw pebble | 6 s | C, łuk lotu, rozbryzg i kręgi od uderzenia |
| Startle fish | 5 s | B, rozproszenie ławicy i powrót |
| Disturb bats | 5 s | A, wylot spod świetlika i powrót |

## Kontrola przejazdu

Arkusze [Pool → A](reviews/cenote/passage-0.jpg) i [A → Pool](reviews/cenote/passage-1.jpg) pokazują po 16 klatek co 400 ms od kliknięcia, od lewej do prawej, wierszami. Zapis wykonano w Chrome z Metal przy 480 × 320, bez `?still`, z kontrolowanym zegarem. Ostatnie klatki pokazują zatrzymanie w celu.

Dwaj niezależni recenzenci oceniali geometrię oraz światło i wodę. W pierwszym przejeździe pnie przenikały przez sklepienie. Po podniesieniu podstaw drzew sprawdzono obrys łuku i prześwit. Porównanie powrotu z odbiciami i bez nich pozwoliło oddzielić jasną krawędź dna od błysku w lustrze basenu. Ograniczono przezroczystość w tunelu i udział odbicia zewnętrznego pod łukiem. Po wyrównaniu oświetlenia na styku obaj recenzenci potwierdzili zanik pionowej granicy na lewej ścianie. Test wczesnej klatki wykrył dodatkowy postój po resecie. Porównanie pozycji z tolerancją 1 µm usuwa ten zbędny etap.

## Weryfikacja i ograniczenia

W Chrome sprawdzono przejście od basenu przez A, B i C do basenu w uproszczonym i pełnym widoku, wejście bezpośrednio do B, odczyt referencji oraz przełączanie stref. [Test akcji](checkActions.mjs) zapisuje kadry ruchu, pauzy i interfejsu w katalogu tymczasowym QA. [Test widoku](checkViewer.mjs) sprawdza etykiety, rozstaw i krawędzie ekranu. [Test ruchu](checkTravelBrowser.mjs) sprawdza klatki pośrednie, widoczność płótna i kadry końcowe bez still.

W porównaniu z ilustracjami plaża w A zajmuje mniejszą część kadru, a roślinność nad otworem i kształty nacieków są uproszczone. Świetlik kończy się lokalną koroną liści i jasnym tłem. Brak trasy po powierzchni ponad otworem. Refleksy na dnie i fale po kamieniu są proceduralne. Weryfikacja obejmuje zaplanowane kamery i trasę, bez gwarancji kolizji przy dowolnym obrocie kamery.

Pełne `JUNGLE_METAL=1 npm run qa` zakończyło się kodem 0 w Chrome. Sprawdzono fazy czterech akcji i ich reset, widok przy szerokości 320 px oraz pierwotne osiem kamer. Dodatkowo obejrzano klatki po 670 ms na odcinkach A → B, B → C i C → A, sprawdzono zmianę rozmiaru, obrót oraz przełączanie odbić. W kadrze Pool złota pinezka znajduje się w ciemnym wlocie jaskini. Test mostu korzysta z kontrolowanego zegara i mierzy ugięcie po 4,3 s oraz stabilność po 300 ms pauzy.

## Trzy iteracje realizmu

Samokontrola w Chrome z Metal przy `?still`, czasie 0 i kwadratowym kadrze 800 × 800. Wszystkie cztery serie pochodzą z kamer w [cenoteLayout.js](cenoteLayout.js) bez zmian obiektywu. Poniżej są podglądy JPEG 600 × 600. Referencje to wcześniejsze wizualizacje koncepcyjne.

| Wersja | A · wlot | B · korzenie | C · powrót |
| --- | --- | --- | --- |
| Referencja | ![02A](../reference/study/extensions/02-cenota-a.png) | ![02B](../reference/study/extensions/02-cenota-b.png) | ![02C](../reference/study/extensions/02-cenota-c.png) |
| Początek | ![A](reviews/cenote/0-a.jpg) | ![B](reviews/cenote/0-b.jpg) | ![C](reviews/cenote/0-c.jpg) |
| 1 · Nacieki | ![A](reviews/cenote/1-a.jpg) | ![B](reviews/cenote/1-b.jpg) | ![C](reviews/cenote/1-c.jpg) |
| 2 · Roślinność | ![A](reviews/cenote/2-a.jpg) | ![B](reviews/cenote/2-b.jpg) | ![C](reviews/cenote/2-c.jpg) |
| 3 · Woda i światło | ![A](reviews/cenote/3-a.jpg) | ![B](reviews/cenote/3-b.jpg) | ![C](reviews/cenote/3-c.jpg) |

1. Nacieki w A i C tworzą nieregularne skupiska na sklepieniu. W B widać rozszerzoną podstawę draperii i pionowe żłobienia. Po tej zmianie strona od kamery pozostawała ciemna.
2. Korzenie zwężają się i rozchodzą u podstawy, a drobne liście rosną na gałęziach nad otworem. W B widać szerszy pas plaży. W C wiązka nadal jest bardziej zwarta i położona bliżej środka niż na ilustracji.
3. Światło przy kolumnie odsłoniło fakturę w B. Pod wodą widać kamienie, refleksy pod otworem i ciemniejsze obrzeża. W C można odczytać odbicie korzeni i linię brzegu. Kamienie przy korzeniach wciąż mają wyraźne płaskie ściany, a mokry kalcyt mniej drobnych refleksów niż w referencji.

Kadr kontrolny Pool po ostatniej zmianie różnił się od początkowego średnio o 0,205 poziomu na kanał RGB w skali 0–255. Nie zaobserwowano zmiany kompozycji. W przeglądarce Codex sprawdzono ujęcie B w ruchu z widocznymi znacznikami.

## Iteracje 4–6 i niezależna ocena zbliżeń

Zachowano kamery A–C, czas 0, Chrome z Metal i rozdzielczość 800 × 800. Kadry w tabeli zmniejszono do 600 × 600. Wycinki B mają oryginalną rozdzielczość. Początek wycinka głazów to (300, 330), a kalcytu (0, 170) od lewego górnego rogu.

| Wersja | A · wlot | B · korzenie | C · powrót |
| --- | --- | --- | --- |
| 4 · Bryły | ![A](reviews/cenote/4-a.jpg) | ![B](reviews/cenote/4-b.jpg) | ![C](reviews/cenote/4-c.jpg) |
| 5 · Mapy | ![A](reviews/cenote/5-a.jpg) | ![B](reviews/cenote/5-b.jpg) | ![C](reviews/cenote/5-c.jpg) |
| 6 · Fałdy i kontakt | ![A](reviews/cenote/6-a.jpg) | ![B](reviews/cenote/6-b.jpg) | ![C](reviews/cenote/6-c.jpg) |

| Zbliżenie B | 4 | 5 | 6 |
| --- | --- | --- | --- |
| Głazy | ![4](reviews/cenote/rock4.png) | ![5](reviews/cenote/rock5.png) | ![6](reviews/cenote/rock6.png) |
| Kalcyt | ![4](reviews/cenote/calc4.png) | ![5](reviews/cenote/calc5.png) | ![6](reviews/cenote/calc6.png) |

Dwóch niezależnych recenzentów oceniło obrazy po iteracji 4, następnie powtórzyło kontrole po 5 i 6. Pierwszy oceniał głazy i styki korzeni, drugi nacieki i odbicia. Główny agent przygotował wszystkie obrazy, mapy i zmiany w kodzie. Do rozstrzygnięcia wątpliwości użyto neutralnego materiału, osobnego widoku z bocznym światłem i wyłączoną mapą wypukłości głazów oraz zbliżeń przy wodzie.

- **4.** [Trzy osobne głazy](cenoteStone.js) mają łącznie 78 624 trójkąty. Zachowano lżejsze instancje na obrzeżach. W B bryły początkowo zlewały się, a zagłębienia były zbyt ciemne. Na kalcycie dominowały poziome warstwy.
- **5.** Zmieniono położenie głazów i zwężono końce korzeni. Po wprowadzeniu dedykowanych map kalcyt odbijał światło wzdłuż krawędzi. Nadal brakowało wyraźnej linii wody przed najmniejszym kamieniem i drobniejszych fałd.
- **6.** Recenzenci potwierdzili odrębne obrysy trzech głazów, zanurzenie końców korzeni i pionowy kierunek smug. Kontrolny widok Pool nie wykazał widocznej regresji. Na przednim głazie pozostają równoległe bruzdy. Na kalcycie pozostały wyrównane końcówki żeber u stropu i mniej drobnych refleksów na froncie niż w referencji B.

### Mapy kalcytu

Uruchomienie `node jungle/rebuild/bakeCalcite.mjs` z katalogu głównego wymaga FFmpeg. [Generator](bakeCalcite.mjs) oblicza trzy bezszwowe obrazy 1024 × 1024 ze wspólnego pola proceduralnego. Ponowne uruchomienie lokalnie dało identyczne pliki. Nie użyto generatora obrazów AI. Wymiary oraz parametry optyczne są przybliżone.

| Plik | Przestrzeń i wykorzystanie |
| --- | --- |
| [calcite.png](assets/calcite.png) | Kolor sRGB bez kierunkowego oświetlenia |
| [calcite-normal.png](assets/calcite-normal.png) | Liniowe normalne styczne +Y dla skały i warstwy wody |
| [calcite-surface.png](assets/calcite-surface.png) | Dane liniowe. R odpowiada za lokalne zacienienie, G za szorstkość, B za maskę wilgoci w odbiciu |

UV powtarzają się 12 razy na obwodzie i 5 razy na wysokości 10,6 m. Odbicie świetlika i światła od wody na kalcycie przybliżają dwa kierunki w shaderze. Kamienie korzystają nadal z istniejącej tekstury krasowej, własnej geometrii i barw wierzchołków.

## Kolejne cztery iteracje wyglądu po 0afb7d5

[Porównanie A, B i C](reviews/cenote/appearance.jpg) pokazuje stan początkowy po lewej i wynik po prawej. [Przejazd](reviews/cenote/appearance-passage.jpg) pokazuje wjazd w dwóch górnych wierszach i powrót w dwóch dolnych, co 700 ms od wyboru pinezki. Chrome 144, ANGLE Metal, 1280 × 720, `?full`, po załadowaniu map. Kadry statyczne po R i 20 ms kontrolowanego zegara, bez zmiany zapisanych kamer. Zbliżenia kontrolne obejmowały prostokąt 640 × 400 od (320, 240). Ziarno komory 712, od roślin świetlika 5281. Zmieniło się też rozmieszczenie kamieni na dnie.

Dwie niezależne recenzje przed zmianami i po każdym etapie obejmowały geometrię i ciągłość trasy (F) oraz materiały i światło (L). Punktem odniesienia były 02A–C. Pomocnicze zbliżenie wygenerowane wbudowanym ImageGen posłużyło do oceny wilgoci i światła. Scena korzysta z istniejących map.

1. Rozszerzenie nacieku i dodanie korzeni poprawiło podparcie. Jasne kaustyki urywały się na styku dna z plażą (L01). Odrzucono okap z osobnych bloków (F1).
2. Wspólny ruchomy wzór na kamieniach, dnie i zanurzonej plaży usunął ostrą granicę. Odrzucono szeroką półkę przecinającą żebra.
3. Cofnięcie górnych fałd w ścianę ukryło końce żeber w obu kierunkach. W B boczne korzenie miały zbyt ostre załamania (F2).
4. Zwężono i wygładzono końce korzeni. Drobniejsza próbka szorstkości w poprzek żeber rozbiła długie refleksy (L02). Dwie końcówki na prawym głazie nadal wyglądają dość tępo w B. Profil kalcytu jest gładszy niż w koncepcji. W pozycji spoczynkowej osie 17 z 20 głównych korzeni przecinają trójkąty głazów w ostatniej ćwiartce krzywej. Pozostałe trzy schodzą do wody. Test przejścia ponownie wykazał 0,65 m dla oka i 0,528 m dla obiektywu.

Próbka wydajności na Apple M1 Pro, 960 × 540 CSS, bufor 1440 × 810, jakość wysoka. W pierwszej klatce Pool liczba wywołań rysowania wzrosła z 642 do 643, liczba tekstur pozostała równa 43. Przy drugim wjeździe mediana odstępów między klatkami wyniosła 47 ms, p95 248 ms. W drodze powrotnej odpowiednio 133 i 274 ms. Wyniki są zmienne, a pierwszy wjazd nadal może się zacinać.

Po przełączeniu B i ponownym włączeniu detali kadr A był identyczny bajtowo z pierwotnym obrazem tej samej wersji. Uproszczony filar w trybie makiety pozostaje wyższy od widocznego nacieku. Kadr kontrolny Pool wygląda spójnie, choć piksele różnią się między wersjami.

Polecenie do pomocniczego studium ImageGen

> Use case: photorealistic-natural. A single square photographic material study for a Three.js cenote. At water level in a limestone sinkhole, oblique close-up of intertwined wet aerial roots branching and wrapping pale eroded mossy limestone rocks at the edge of transparent deep emerald water, suspended fine rootlets, dappled sun from a narrow opening overhead, vivid refracted turquoise caustics over individual submerged pebbles, dark wet contact lines. Natural exposure, no people, no text.
