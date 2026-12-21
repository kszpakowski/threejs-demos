# Cenota 02

Z widoku Pool wybierz złotą pinezkę przy wlocie jaskini. Przejdź przez **Cenote → Hanging roots → Pebble beach**, po czym wybierz **Go to Pool**. Skrót 1 również wraca do basenu. W cenocie są dwie lokalne kropki, trzy wyjścia i cztery zielone pierścienie. Po wyjściu zostaje tylko pinezka wejściowa do cenoty.

| Kadr | Adres | Co sprawdzić |
| --- | --- | --- |
| [02A](../reference/study/extensions/02-cenota-a.png) | `#cenote-a` | Świetlik, korzenie i skały, kolumna po lewej, plaża po prawej |
| [02B](../reference/study/extensions/02-cenota-b.png) | `#cenote-b` | Kalcyt przy obiektywie, ryby, widok w stronę brzegu z wysokości 61 cm |
| [02C](../reference/study/extensions/02-cenota-c.png) | `#cenote-c` | Z plaży widać tunel po lewej i kolumnę po prawej |

## Przekrój i światło

[Układ](cenoteLayout.js) podaje pozycje w metrach, +Y do góry. Środek komory leży w (−11, 0, −27), promień u podstawy wynosi około 8,5 m. Tafla leży na Y = 0. [Sklepienie](cenote.js) łączy 93 punkty obrysu otworu z ostatnim rzędem 241 wierzchołków starej jaskini po deformacji. Najwyższy z nich leży około 43 cm pod taflą.

Widz zmienia scenę przez krótkie rozjaśnienie po cięciu w ciemności. W trybie still i przy ograniczeniu ruchu przejście jest natychmiastowe. Pod wodą nie ma sterowanej kamery. Lokalny lot między B i C omija kolumnę i korzenie. Strefa ma osobną taflę, dno, odbicie planarne 640 × 640 i lokalne światła. Nie poszerza map cieni ani obszaru odbitego światła na powierzchni. Używa istniejących tekstur skał, żwiru i kory oraz własnego ziarna 712.

## Interakcje

[Animacje](cenoteLife.js) używają wspólnego zegara. M zatrzymuje ruch, R przywraca stan początkowy, V ukrywa znaczniki, B pokazuje uproszczone bryły, Space porównuje ujęcie z koncepcją.

| Przycisk | Czas | Widok kontrolny |
| --- | --- | --- |
| Shake roots | 4 s | A, kołysanie i krople |
| Throw pebble | 6 s | C, łuk lotu, rozbryzg i kręgi od uderzenia |
| Startle fish | 5 s | B, rozproszenie ławicy i powrót |
| Disturb bats | 5 s | A, wylot spod świetlika i powrót |

## Samokontrola i ograniczenia

W Chrome sprawdzono przejście od basenu przez A, B i C do basenu w uproszczonym i pełnym widoku, wejście bezpośrednio do B, odczyt referencji oraz przełączanie stref. [Test akcji](checkActions.mjs) zapisuje kadry ruchu, pauzy i interfejsu w katalogu tymczasowym QA. [Test widoku](checkViewer.mjs) sprawdza etykiety, rozstaw i krawędzie ekranu. [Test ruchu](checkTravelBrowser.mjs) sprawdza docelowe kadry po przejściu bez still.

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
