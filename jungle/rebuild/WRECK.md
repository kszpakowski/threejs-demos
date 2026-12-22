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
