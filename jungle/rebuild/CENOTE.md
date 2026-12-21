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
