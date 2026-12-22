# Modele proceduralne w Three.js

Biblioteka [@jungle/three-assets](../packages/three-assets/README.md) działa bez DOM i bez połączenia z siecią. [Katalog](../catalog/) odpowiada za podgląd, zapis wariantów i eksport. Kod sceny decyduje o położeniu, oświetleniu i liczbie kopii.

## 1. Od zdjęcia do parametrów

1. Zidentyfikuj gatunek, skalę i etap wzrostu. Obejrzyj pokrój z kilku stron, spód liścia, połączenie z pędem, podstawę i detal w bocznym świetle. Zapisz linki i zakres obserwacji w [referencjach](../packages/three-assets/REFERENCES.md). Oznacz analogie i hipotezy. Sprawdź licencję przed włączeniem pikseli do paczki.
2. Rozdziel cechy widoczne na sylwetce od cech powierzchni. Przykładowo Cocos70 i Cocos79 wyznaczają położenie owoców pod koroną. Trachycarpus służy wyłącznie jako przykład włókien. U helikonii rozróżnij czerwone podsadki i drobne kwiaty, u paproci zwinięte młode liście. Porównaj Musa31 z ułożeniem pięter owoców.
3. W [index.js](../packages/three-assets/index.js) dodaj identyfikator, paletę i zakresy w kolejności [domyślna, minimum, maksimum, krok]. Wybierz co najmniej jedną cechę charakterystyczną dla modelu. Dodaj nazwy, jednostki i wyszukiwanie w [main.js katalogu](../catalog/main.js). Sprawdź wartość zero, krańce, minimalną długość przy maksymalnym rozłożeniu i kilka seedów.

## 2. Geometria i materiały

- Metry, oś Y w górę, punkt osadzenia w początku układu. Motyl obraca się wokół tułowia. Najpierw odtwórz oś pędu, potem profil i rozgałęzienia. W [Fractals to Forests](https://tympanus.net/codrops/2025/01/27/fractals-to-forests-creating-realistic-3d-trees-with-three-js/) zobacz interpolację środka i promienia między przekrojami oraz interpolację orientacji kwaternionami. Wykorzystuj wspólną oś do osadzania organów. Przy rozbudowanych, skręconych konarach warto także interpolować orientację przez slerp.
- [plants.js](../packages/three-assets/plants.js) składa model, [organs.js](../packages/three-assets/organs.js) prowadzi zwężające się rurki po krzywych. Chowaj pierwszy pierścień w pędzie, sprawdzaj wolne końce od spodu. Dodawaj przekroje tam, gdzie zmieniają kontur lub cień. W [fronds.js](../packages/three-assets/fronds.js) blaszka obraca się wokół nerwu, a listki i oś mają osobne pasma indeksów.
- [maps.js](../packages/three-assets/maps.js) wspólnie oblicza kolor sRGB, maskę alfa, wysokość, normalne i liniowe ORM. R przechowuje przybliżone zacienienie wnęk, G szorstkość, B metaliczność równą zero. Otwory, żyłki i mikrorysy oszczędzają wierzchołki. Zobacz [MeshStandardMaterial](https://threejs.org/docs/#api/en/materials/MeshStandardMaterial) i [źródła faktur Jungle](../jungle/rebuild/assets/prompts.md). Dwa kafle luminancji odtwarza polecenie `node catalog/bakeDetail.mjs` z FFmpeg.
- Stosuj maski alfa dla drobnych wycięć i grup liści w dali. Sprawdź oba kierunki światła i cień. [leafLight.js](../packages/three-assets/leafLight.js) przybliża prześwit w WebGL. [GLB](https://threejs.org/docs/#examples/en/exporters/GLTFExporter) zachowuje standardowe PBR, kolor wierzchołków, maski i dane wariantu w extras. Własny kod shadera pozostaje w JS.
- Scalaj wyłącznie statyczne fragmenty o zgodnych mapach i ustawieniach materiału. Mierz koszt po scaleniu. Dla lasu używaj uproszczonych profili Jungle lub [InstancedMesh](https://threejs.org/docs/#api/en/objects/InstancedMesh) na każdą zgodną parę geometrii i materiału. Zwolnij zasoby przez disposeModel po usunięciu ostatniej współdzielącej je kopii.

## 3. Powtarzalna kompozycja

W katalogu wpisz seed od 0 do 4294967295 lub wybierz **Losuj**. **Zapisz** utrwala wariant w localStorage dla danego adresu serwera i wersji biblioteki. Adres w pasku przeglądarki zawiera kompletny wariant. Przekaż go razem z wersją aplikacji lub użyj przycisku kopiowania kodu. Domyślny seed wynosi 42.

```js
import { createModel, modelPreset, generatorVersion } from '@jungle/three-assets'

const item = {
  preset: modelPreset('heliconia', { seed: 217, blooms: 5, length: 0.8 }),
  position: [1, 0, 2], yaw: 0.6
}
const saved = JSON.stringify(item)
const { preset, position, yaw } = JSON.parse(saved)
if (preset.version !== generatorVersion) throw Error('Sprawdź wersję generatora')
const plant = createModel(preset.id, preset.options)
plant.position.fromArray(position)
plant.rotation.y = yaw
scene.add(plant)
```

W scenie zapisuj pełne ustawienia z `group.userData.preset` i transformację osobno. Przypnij wersje biblioteki oraz Three.js w pliku blokady. Seed wybiera wariant w ramach algorytmu. Po zmianie geometrii porównaj zapisane ujęcia i podnieś wersję. Do archiwizacji niezmiennej siatki zachowaj GLB. [variation.js](../packages/three-assets/variation.js) korzysta z seeda, indeksu organu i kanału cechy. Zachowuj istniejące kanały i unikaj globalnego Math.random w generatorze.

## 4. Weryfikacja i wdrożenie

1. Wykonaj `node catalog/checkModels.mjs`. Sprawdza liczby wierzchołków, kontakt z gruntem, wartości skrajne, odtworzenie geometrii, stabilność liści przy zmianach liczebności organów, odległość blaszek od osi helikonii oraz przebieg czułków względem skrzydeł. Przy zwiększaniu budżetu podaj, jaki detal wymaga siatki.
2. Uruchom `npm run dev`, następnie `BASE_URL=http://127.0.0.1:5173/ node catalog/check.mjs` z portem wskazanym przez Vite. Przestrzegaj [zasad Chrome na macOS](../AGENTS.md). Sprawdź zapis i przywracanie seeda, eksport, widok mobilny i skalę obiektu. Wykonaj produkcyjny build `npm run build -- --base ./`.
3. Przed każdą poprawką i po niej porównaj całość, tył, niski skos i zbliżenie badanego połączenia. Zachowaj seed i kadr. Stosuj [procedurę iteracji](../.agents/skills/iterate-scene/SKILL.md) i zasady niezależnych recenzji z AGENTS.md. Zapisuj braki, kryteria i wynik osobno w [dzienniku](../packages/three-assets/REVIEW.md). Zrzuty kontrolne są w [catalog/review](../catalog/review/).
4. Przykład wdrożenia zawiera [catalogPlants.js](../jungle/rebuild/catalogPlants.js). Stałe identyfikatory i seedy utrzymują układ niezależnie od kolejności nasadzeń. Pobierz punkt z trójkąta podłoża, dodaj cień kontaktowy, włącz model przed obliczaniem światła. Sprawdź wejścia na most w `/jungle/rebuild/?still#view-4` i `#view-5`, również z przeciwnej strony i w ruchu. Sprawdź odstęp od lin przez `node jungle/rebuild/checkCatalogPlants.mjs`. Przy pełnym odbiorze uruchom `npm run qa`.
5. Do przeniesienia generatora wykonaj `npm pack ./packages/three-assets`. W innym projekcie zainstaluj archiwum i jedną zgodną wersję Three.js. Podczas aktualizacji odtwórz wcześniej zapisane obiekty przed wymianą wersji w kompozycji.

## 5. Roślinność Jungle

Wersja 0.5 udostępnia 20 modeli. Nowe formy z [understory.js](../packages/three-assets/understory.js) odtwarzają grupy obiektów obecne w scenie. Tam, gdzie Jungle używa materiału powierzchniowego lub instancji pojedynczych liści, katalog tworzy osobny model do oglądania z bliska. Nazwy odnoszą się do pokroju. Zdjęcia z [zestawu porównawczego](../packages/three-assets/REFERENCES.md#jungle-studies-for-05) służą jako analogie, bez przypisywania fikcyjnej lokalizacji oznaczeń gatunkowych.

| ID | Odpowiednik w scenie | Osadzenie i kontrola |
| --- | --- | --- |
| `forest`, `shrub` | [Las i krzewy](../jungle/rebuild/forest.js), [korony](../jungle/rebuild/crowns.js) | Podstawa na ziemi. Sprawdź gałęzie i kłosy, rozstaw oraz obrys pod światło. |
| `vine`, `roots` | [Pnącza jaskini](../jungle/rebuild/cavePlants.js), [zwisy cenoty](../jungle/rebuild/cenoteLife.js) | Umieść początek na górnej krawędzi. Model rośnie w dół. Zostaw interakcje i animację korzeni w scenie. |
| `groundRoot`, `fallen`, `litter` | [Korzenie i opadłe liście](../jungle/rebuild/trailDetails.js), [ściółka](../jungle/rebuild/banks.js) | Wypoziomuj względem ziemi. Na nierównym terenie próbkuj powierzchnię wzdłuż całej osi. |
| `epiphyte`, `shelf` | [Narośla na pniach](../jungle/rebuild/trailDetails.js) | Podstawę rozety lub tylną część wachlarza wsuń w korę. Huba jest grzybem. |
| `moss` | [Pokrycie skał](../jungle/rebuild/karst.js) | Do bliskich ujęć użyj poduszek. Na dużych powierzchniach zachowaj istniejący shader. |

### Palmy

[Las](../jungle/rebuild/forest.js) używa seedów 181–184, [tarasy](../jungle/rebuild/terraceBanks.js) seeda 2081. Każde z pięciu drzew powstaje przez `createModel('palm', options)` w [catalogPlants.js](../jungle/rebuild/catalogPlants.js). Nie mają kokosów. Współrzędne, osadzenie w skale i [ruch liści](../jungle/rebuild/wind.js) należą do sceny. Odtworzenie samego presetu nie przenosi tych modyfikacji. Nie usuwaj pobrań z poprzedniego strumienia losowego bez porównania rozmieszczenia pozostałych roślin. Suchy liść dopasowany do ścieżki pozostaje osobną geometrią w Jungle.

### Co sprawdzać przy zbliżeniu

- Porównaj [kiść](../catalog/review/broad-focus.jpg) z Musa70, odstępy między piętrami i ciemne zakończenia. Profil owocu ma gęstsze pierścienie przy końcu. Nierówności skórki, barwę i połysk tworzą mapy.
- Obejrzyj [nasadę korony](../catalog/review/palm-focus.jpg) i [suchy liść](../catalog/review/fallen-focus.jpg). Stopień uszkodzenia reguluje ubytki, długość i zagięcia. Zmiana liczby kokosów powinna zostawić ten sam układ liści.
- [Puchowiec](../catalog/review/ceiba-focus.jpg) łączy przestrzenne grupy siedmiu listków z maskowanymi płatami. Atlas zawiera drobne gałązki i zgodne kanały PBR. Kontroluj światło pod małym kątem oraz prześwity od dołu.
- Przy mchu sprawdź wspólne pozycje wierzchołków biegunów i szwów. Przy rozgałęzionych korzeniach zbadaj końce wszystkich odgałęzień. Testy są w [checkModels.mjs](../catalog/checkModels.mjs).

Katalog odczytuje także ustawienia 0.4.0 i pozostawia poprzedni zapis. Po zmianie wersji geometria powstaje według nowych reguł. Zachowaj starszy GLB lub paczkę, jeśli kompozycja wymaga dokładnie poprzedniej siatki.
