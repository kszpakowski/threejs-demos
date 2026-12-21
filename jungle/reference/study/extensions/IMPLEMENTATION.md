# Jungle · Cztery rozszerzenia wąwozu

**Project status** — [Location 01](../../../rebuild/index.html#terraces-a) and [location 04](../../../rebuild/index.html#station-a) are implemented. See the [terrace trial](../../../rebuild/TERRACES.md) and [station trial](../../../rebuild/STATION.md) for evidence and remaining differences. [Location 02](../../../rebuild/CENOTE.md) is implemented with three views and four actions. Location 03 is deferred. Location IDs and numbered cameras are independent.

[Galeria](index.html) · [Prompty i obrazy wejściowe](prompts.json) · [Opis projektu](../../../../README.md) · [Proces tworzenia referencji](../../WORKFLOW.md)

## Jak czytać kadry

Otwórz trzy PNG wybranego miejsca przed modelowaniem. A wyznacza bryłę i położenie obiektów. B i C dopowiadają przesłonięcia, powierzchnie i szczegóły. Obrazy są generowanymi wizualizacjami. Różnice perspektywy i detali rozstrzygaj w jednej wspólnej geometrii. Położenia nowych kamer, odległości i wymiary są propozycjami do dopasowania w uproszczonym modelu.

Pracuj w [jungle/rebuild](../../../rebuild/main.js) pod adresem `/jungle/rebuild/?still#view-1`. Zobacz [kamery](../../../rebuild/cameras.js). Jednostką jest metr, Y oznacza wysokość, lustro głównego basenu leży na Y = 0. Z kamery Pool patrzymy w kierunku −Z. Po lewej jest zachód (−X) i wlot jaskini, po prawej wschód (+X) i wodospad. Most rozciąga się wzdłuż X. Zachowaj rozproszone światło, zgaszone zielenie, naturalne proporcje roślin i ciemne mokre skały.

## 01 · Tarasy nad wodospadem

**Połączenie.** [Obecny widok 02](../crossing/supplied/frame-02.png). W [cascade.js](../../../rebuild/cascade.js) początek mainChannel ma środek (6.45, 5.63, −9.6) i szerokość 1.30 m. To odpływ nowego odcinka. Poprowadź teren dalej ku −Z. Dopasuj nachylenie dna i prędkość wody na styku. Górne zbiorniki wymagają własnych poziomów wody ponad głównym basenem.

**Układ od źródła.** Jasny pień leży skośnie nad podwójną kaskadą rozdzieloną ciemną skałą. Woda spada około 1,5 m do górnego oczka, następnie trzema strugami przez niski porowaty próg do dolnego basenu o szerokości około 6 m. Odpływ po kamieniach zasila obecny wodospad. Po prawej w A korzenie obejmują ochrowy głaz. Inspiracja geologiczna i roślinna pochodzi z [Copalitilla w Oaxaca](https://oaxacatraveltips.com/huatulco-waterfalls-magicas-de-copalita/).

| Ujęcie | Ustawienie kamery | Co musi być widoczne |
|---|---|---|
| [01A · Układ tarasów](01-tarasy-a.png) | Przy odpływie dolnego basenu, pod prąd, lekko w dół | Kamienista płycizna, dwa poziomy, trzy przelewy, pień w tle |
| [01B · Próg](01-tarasy-b.png) | Lewy brzeg z A, około 25 cm nad wodą, w prawo wzdłuż progu | Piana w miejscach uderzeń, faktura martwicy, głaz pod korzeniami |
| [01C · Górny basen](01-tarasy-c.png) | Wyżej na prawym brzegu przy korzeniach, skosem w dół | Górna niecka, dno, pień, rozdzielona struga i krawędź odpływu |

**Odbiór.** Prześledź nurt od pnia aż do głównego basenu. Sprawdź z boku brak szczelin, nakładających się tafli i piany płynącej pod prąd. Z głównego mostu nowy teren powinien domykać górę istniejącej kaskady.

## 02 · Cenota za zalanym zakrętem

**Połączenie.** Z [basenu](../crossing/supplied/frame-01.png) kamera płynie nad wodą przez istniejący łuk. [Sklepienie](../../../rebuild/cave.js) za zakrętem zostawia prześwit nad taflą. [Tunel](../../../rebuild/cenote.js) łączy jego ostatni przekrój z otworem komory. Zachowaj wspólną scenę i [ciągłą trasę](../../../rebuild/passage.js) w obu kierunkach.

**Układ.** Zacznij od komory szerokiej na około 16 m z wodą na poziomie głównego basenu. Pojedynczy otwór w sklepieniu nad trzema jasnymi skałami. Długie korzenie łączą otwór ze skałami. Rdzawa draperia kalcytowa po lewej w A, łuk żwirowej plaży po prawej. Zapewnij teren i roślinność ponad otworem. Sprawdź przecięcia ze szlakiem i skarpą. Inspiracje z Jukatanu obejmują [Samulá](https://sds.yucatan.gob.mx/cenotes-grutas/cenote-samula-valladolid-yucatan.php) i [X’Kekén](https://www.yucatan.gob.mx/index.php/?p=xkeken).

| Ujęcie | Ustawienie kamery | Co musi być widoczne |
|---|---|---|
| [02A · Wejście](02-cenota-a.png) | Nisko na końcu tunelu w stronę światła | Ciemny łuk u góry, pełna wysokość korzeni i plaża po prawej |
| [02B · Korzenie](02-cenota-b.png) | Przy nacieku po lewej, około 60 cm nad taflą, w poprzek ku plaży | Mokry kalcyt blisko obiektywu, trzy skały i refleksy na dnie |
| [02C · Powrót](02-cenota-c.png) | Z plaży, około 1,6 m nad gruntem, ku wejściu | Tunel po lewej, kolumna po prawej, świetlik nad korzeniami |

**Odbiór.** Obejdź kamerą korzenie. Sprawdź zmianę stron kolumny oraz zgodność światła z otworem. Z widoku Pool wlot pozostaje ciemny. Zachowaj lokalny kontrast jaskini bez zmiany ekspozycji całej dżungli.

## 04 · Opuszczona stacja łączności

**Połączenie.** Z [widoku 05](../crossing/supplied/frame-05.png) przejdź przez most ku +X i wejdź po schodach. Przedłuż wschodnią stronę side = +1 w [banks.js](../../../rebuild/banks.js) zgodnie z pathY i pathZ z [layout.js](../../../rebuild/layout.js). Przy d około 17 m oś szlaku dochodzi w przybliżeniu do (23, 9.9, 6.3). Za zakrętem wyrównaj polanę około 30 m od końca mostu. Dopasuj [zbocze tła](../../../rebuild/highlands.js). Bryła powinna pojawić się dopiero po zakręcie.

**Układ.** Autorska stacja hydrologiczno-radiowa z lat 70. inspirowana [The Flame z Lost](https://www.flickr.com/photos/jetpacmagazine/4619089941). Zacznij od budynku około 7 × 5 m na betonowych podporach. Poziome szarozielone deski, rdzewiejący dwuspadowy dach z blachy falistej, trzy stopnie na werandę. Patrząc od ścieżki, czasza po lewej, maszt po prawej. Żółte drzwi pomiędzy oknami żaluzjowymi, skrzynia pod lewym oknem, przewód na prawo od drzwi. Wnętrze pozostaje poza zakresem tych kadrów.

| Ujęcie | Ustawienie kamery | Co musi być widoczne |
|---|---|---|
| [04A · Podejście](04-stacja-a.png) | Ostatnie stopnie ścieżki, lekko z lewej | Cała fasada, lewy szczyt, maszt, czasza, słupek z liną |
| [04B · Od masztu](04-stacja-b.png) | Przy betonowej podstawie po prawej, w lewo ku werandzie | Prawa ściana, kratka, skrzynka przyłączeniowa i prowadzenie kabli |
| [04C · Weranda](04-stacja-c.png) | Na podeście przy drzwiach, wzdłuż fasady w lewo | Odpryski farby, gałka, zwój przewodu, skrzynia, zużycie desek |

**Odbiór.** Ustal rozstaw słupów i okien według 04A, ponieważ w pozostałych obrazach nieznacznie się zmienia. Sprawdź podparcie schodów i konstrukcji na zboczu, ciągłość przewodów i przejście od ostatniego stopnia do drzwi.

## Wrak samolotu w koronach drzew

Z górnego basenu pod pniem na krawędź doliny. [A](wreck-a.png) pokazuje podparcie kadłuba między drzewami, [B](wreck-b.png) wejście przez rozerwaną ładownię, [C](wreck-c.png) przechył kabiny. [Wdrożenie i ograniczenia](../../../rebuild/WRECK.md).

## 05 · Wnętrze stacji

Z werandy przez żółte drzwi. [05A](05-wnetrze-a.png) ustala wyposażenie, [05B](05-wnetrze-b.png) pokazuje odbiornik i magnetofon, [05C](05-wnetrze-c.png) łóżko i żaluzje. [Opis koncepcji](05-wnetrze.json) · [Wdrożenie i ograniczenia](../../../rebuild/INTERIOR.md).

## Weryfikacja każdej implementacji

1. Zapisz stan bazowy kamer 01–08. Zbuduj najpierw uproszczone bryły i połączenie z pierwotnym terenem. W tej samej scenie przejdź kamerą w obie strony, obejrzyj styk z boku i wykonaj [odbiór trasy](../../../rebuild/NAVIGATION.md#odbiór) przed detalami i po integracji.
2. Już w uproszczonej scenie wdroż [nawigację strefową](../../../rebuild/NAVIGATION.md). Zarejestruj główne wejście i lokalne punkty. Przejdź do nowej strefy, zmień widok i wróć przez punkty w scenie. Sprawdź zmianę widocznych celów oraz działanie dostępnych interakcji przy obiektach.
3. Dodaj osobne identyfikatory widoków, np. terraces-a, cenote-b, station-c. Zachowaj skróty 1–8 i dotychczasowe referencje. Sprawdź obsługę adresów, nawigacji i porównania w [main.js](../../../rebuild/main.js). Obecny [skrypt przechwytywania](../../../rebuild/inspect.mjs) obsługuje numerowane kamery i zdefiniowane detale. Nowe widoki wymagają osobnej obsługi.
4. Porównaj rendery A–C z PNG w kwadracie i sprawdź szerszy ekran. Obejrzyj krawędzie podczas ruchu, odbicia, cienie i zasłanianie dalszego planu. Sprawdź pauzę, reset i koszt renderowania przed i po zmianie w tych samych warunkach.
5. Uruchom `npm run build`, sprawdź dostępność nowych referencji po zbudowaniu i ponownie porównaj osiem pierwotnych widoków. Zapisz obrazy kontrolne oraz różnice względem koncepcji. Zaktualizuj stan danej lokacji na początku tego dokumentu.
