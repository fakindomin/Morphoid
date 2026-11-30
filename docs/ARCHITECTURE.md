# Architektura rdzenia (Etap 0)

```
src/core
├─ genome/   schema.ts  bloki i pola stwora, tabela genów DNA v2
│            codec.ts   serialize / parse / CRC-8 / N→2N / losowanie
│            v1.ts      czytnik starych kodów MPH + 26 hex
│            name.ts    imię stwora z kodu, nazwy plików
├─ catalog/  registry.ts  numery wariantów + kontrola registry.lock.json
├─ rig/      dimensions.ts  tabele krok → mm (PLACEHOLDERY do strojenia)
│            rig.ts         solveRig: FK + kotwica Y=0 + walidacja
├─ radial/   menu.ts    drzewo z schematu, layout pierścienia, automat stanów
└─ store.ts  genom + historia undo/redo, pochodne: kod, rig
```

## DNA v2 (geny)

Kod to lista genów rozdzielonych dwukropkami, zawsze w tej samej kolejności i zawsze wszystkie, więc każdy kod ma tę samą długość i dwa kody porównuje się znak po znaku:

```
MPH2:B01.33:L01.3:N01.3:H01:S02.3:E01.3:R00.0:W00.0:T01.3:U00:C00.0:O02:M01:Z00:V00:F01:D00:A00:G00:P00#CC
```

- Gen = litera części + **stały numer wariantu** (2 znaki hex) + cyfry rozmiaru 1–6 (tułów ma dwie: długość i pękatość; 0, gdy części nie ma).
- Numer wariantu to pozycja opcji w schemacie: pole z opcją „Brak” na początku (i paleta) liczy od 00, pozostałe od 01. Dlatego opcje **tylko się dopisuje**. Wariantu się nie usuwa, tylko oznacza `retired` (znika z menu i losowania, stare kody dalej go rysują).
- Litery (kolejność w kodzie): B tułów, L nogi, N szyja, H czaszka, S pysk, E uszy, R rogi, W skrzydła, T ogon, U końcówka ogona, C grzywa/czub/kolce, O oczy, M mina, Z zęby, V wąsy, F faktura, D deseń, A dodatek na ciało, G dodatek na głowę, P paleta, J budowa, Y plan ciała, Q podstawka. Nowa część = nowa litera na końcu; w starszych kodach brakujący gen ma wartość domyślną.
- `#CC` to CRC-8 (wielomian 0x07) z tekstu przed `#`. Suma jest „miękka”: `parse` zwraca `checksumOk`, a kod bez sumy też się wczyta.
- `parse(tekst, baza)` toleruje wielkość liter, spacje i tekst dookoła. Gen z nieznanym numerem trafia do `badGenes`, a ta część zachowuje wartość z `baza` (w studiu: obecny stwór), więc ręczna edycja zmienia tylko to, co nazywa.
- Stare kody `MPH` + 26 hex (format v1, 13 bajtów, CRC-4) czyta `genome/v1.ts` z zamrożonym układem bitów. Pole „liczba nóg” zostało usunięte.

### Budowa (gen J)

Jedna wartość przeskalowuje tułów i kończyny całego stwora (`dimensions.ts`, `BUILD`): 01 normalna, 02 patyk (chudy tułów, nogi 4,4 mm, dłuższe nogi i podeszwy), 03 umięśniona (garby barku i zadu w jednym obrysie, grubsze nogi z wybrzuszeniem uda), 04 kulista (wysoki, krótki tułów, krótkie nogi), 05 szkieletowa (jak patyk, żebra malowane kolorem c3). Szerokość nogi jest też szerokością podeszwy, więc walidacja podeszwy liczy `soleLength × legWidth`.

### Plan ciała (gen Y) i podstawka (gen Q)

- 01 czworonóg, 02 dwunóg/ptak, 03 gąsienica, 04 owad (6 nóg), 05 ryba, 06 ośmiornica. Numery idą w kolejności wdrażania, nie według tabeli z propozycji.
- Gąsienica i ryba leżą na płaskim brzuchu (`onBelly`, spód tułowia ścięty przez stół o `BELLY_FLAT`). Gąsienica ma tułów z segmentów i krótkie nóżki wystające z boków. Owad ma trzy pary zgiętych nóg (kolano wyżej niż biodro, łuk co najmniej tak szeroki jak wysoki, żeby obrys się nie zawinął). Ryba ma płetwę ogonową leżącą dolną krawędzią na stole, płetwę grzbietową i piersiowe (sloty `finD`, `finP`), a szyję prawie zerową.
- Ośmiornica (06) stoi na ośmiu mackach leżących płasko na stole (slot `arms`): to płyty widziane z góry (`plane: 'xz'`, grubość `D.OCTOPUS.armMm`) wokół pierścienia pod płaszczem. Długość macek bierze się z długości nóg (gen L). Część połknięta w całości przez inną (uszy w dużym płaszczu) nie trafia do wydruku jako pusty element.
- Kosmiczne dodatki to nowe numery wariantów w istniejących genach oraz nowy gen `K` (czułki: brak, z kulką, pierzaste + długość), dopisany na końcu kodu. Oczy `O`: 04 wiele małych, 05 na szypułkach (szypułka 2,4 mm w grupie głowy, oko jako kula na czubku). Grzywa `C`: 04 kryształy na grzbiecie, 05 pióropusz na głowie. Ogon `T`: 04 pióra ptaka (trzy liście wachlarzem w górę). Deseń `D`: 03 świecące plamy (kropki w kolorze c3). Czułki drukują się razem z rogami (grupa „Rogi i czułki”).
- Kierunek elementu to ostatnia cyfra genu (po rozmiarach): uszy `E` (do góry, położone do tyłu, do przodu), rogi `R` (do góry, do przodu, do tyłu), ogon `T` (w górę, prosto do tyłu, stromo w górę), wąsy `V` (na boki, skośnie do przodu, skośnie do tyłu), czułki `K` (do przodu, prosto, do tyłu). 1 = pierwotny kierunek, 0 = brak części. Kod sprzed kierunków nie ma tej cyfry i czyta się jako pierwotny kierunek. Kierunek obraca gotowy kształt wokół jego nasady (`DIR_TURN` w shapes.ts), więc nie zmienia szkieletu; wąsy obracają wachlarz w płaszczyźnie poziomej (`WHISKER_TURN`). Kierunek, który kładzie element poniżej 45°, wymaga podpór i kontrola druku to zgłasza.
- Dwunóg stoi na tylnych nogach pod środkiem tułowia, tułów jest pochylony nosem w górę (`BIPED.tilt`), a szyja, ogon i nogi obracają się z powrotem o ten kąt, więc ich reguły druku (głowa poziomo, ogon ≥ 45°, nogi pionowo) się nie zmieniają. Nogi są dłuższe, a podeszwy 1,5× dłuższe. Przednie stopy nie są punktami styku.
- Podstawka (00 brak, 01 okrągła, 02 kamień) to płyta 4 mm pod stopami, zawsze drukowana osobno (grupa `stand`). Czopy idą z podstawki w górę, w stopy. Przy nogach drukowanych osobno podstawka łączy się z nogami.
- Audyt druku ostrzega (`BALANCE`), gdy środek ciężkości (pole z boku × grubość części) wypada poza podeszwy albo podstawkę (`print/balance.ts`). Dotyczy to głównie dwunogów.

### Części poziome

Część może leżeć w płaszczyźnie poziomej (`plane: 'xz'`): obrys w (x, z), wyciągnięcie wzdłuż y. Tak są zrobione wąsy (sterczą na boki z boku pyska) i podstawka. Pole SDF, malowanie, bake i podgląd 3D obsługują oba rodzaje. Elementy z samych płyt poziomych drukują się tak, jak leżą, a ich spód jest przycinany do płaskiej ściany.

### Rejestr wariantów

`core/catalog/registry.ts` wylicza z schematu wszystkie numery każdej litery. `registry.lock.json` zapisuje każdy wydany numer. Test `registry.test.ts` pada, gdy numer zniknie, zmieni znaczenie (klucz) albo ten sam wariant dostanie dwa numery. Po dodaniu wariantu: `npm run lock` i commit obu plików. Gdy dwie osoby dodadzą wariant naraz, git pokaże konflikt w pliku blokady.

### Imię stwora i pliki

`creatureName(kod)` losuje imię z sylab (ziarno = FNV-1a kodu), więc ten sam kod zawsze daje to samo imię. Własne imię użytkownika jest zapisywane lokalnie (`morphoid.names`), nie w DNA. Pliki: `Morphoid <Imię>.stl / .3mf / .zip`. Kod DNA jest w `Metadata/dna.txt` i w opisie 3MF oraz w `dna.txt` w ZIP. Nagłówek STL (80 bajtów, ASCII) ma imię, skrót kodu `#xxxxxx` i nazwę części.

- **Postać kanoniczna:** typ „Brak” zeruje pozostałe pola bloku, więc jeden fenotyp = jeden kod.

## Reguła N→2N

Pole `step` ma 6 wartości (2N). Klasa 2D (N=3) to `floor(step/2)`. Wybór klasy w 2D zachowuje obecny krok, jeśli leży już w tej klasie (idempotentnie), w przeciwnym razie przechodzi na pierwszy krok klasy. Dzięki temu zmiana suwaka 3D i wybór w 2D nigdy się nie „kłócą".

## Rig

- Węzły: `torso → {shoulderF, hipB → stopy×4, neckBase → head → {muzzle, hornRoot, earRoot}, crestRoot, wingRoot, tailBase → tailTip}`.
- `solveRig` liczy FK, a potem **przesuwa całość tak, by najniższy węzeł `contact` leżał na Y=0**. To uogólnia regułę podłoża: zadziała też, gdy przednie i tylne nogi dostaną różne długości.
- `validateRig` zwraca stabilne identyfikatory naruszeń: `GROUND_NOT_ANCHORED`, `BELOW_BED:<węzeł>`, `SOLE_TOO_SMALL`. Testy sprawdzają je wyczerpująco (1296 kombinacji nóg/pękatości/stóp/szyi/ogona) i na 3000 losowych genomach.
- Stopy mają obowiązkową płaską podeszwę (`FOOT_SOLE`, min. 60 mm²). Dotyczy to też „Pazurów", które w makiecie miały tylko punkty styku.
- Dwie nogi „przednia/tylna" w menu edytują ten sam parametr (jeden blok L), jak w makiecie. Rozdzielenie wymaga nowego pola w schemacie.

## Menu kołowe

Automat `reduceMenu(state, event) → { state, effects }`. Zdarzenia: `open`, `pick{id, angle}`, `back{angle}`, `close`. Efekty: `commit{ops}` i `revert`. Warstwa UI mapuje je na `store.applyOps` oraz `store.undo`.

- Wejście do podmenu: WSTECZ pojawia się pod kursorem i cofa o poziom.
- Wybór liścia: zatwierdza zmianę, pierścień pokazuje tylko WSTECZ pod kursorem, a jego kliknięcie **cofa wybór** (`revert`) i wraca na poziom liścia.
- Ujednolica to dwa różne zachowania z makiet (landing vs studio 2D).

## Konwencje kodu

- **Importy z rdzenia:** katalogi z `index.ts` (`core/genome`, `core/rig`, `core/print`, `core/radial`) importujemy przez ten
  plik, nigdy przez ich pliki wewnętrzne; `core/art` i `core/bake` importujemy plik po pliku. Nie ma zbiorczego `core/index.ts`.
- **Poza spoczynkowa:** wszystko, co drukujemy, pieczemy, audytujemy albo rzutujemy, bierze stwora z `core/art/rest.ts`
  (`restPose`, `restPaths`, `restGeometry`, `restParts`), a nie składa `targetPose(...)` + `buildPaths(...)` samodzielnie.
- **Kolory hex:** `rgb`, `toHex`, `mix` z `core/palette.ts`; wektory 3D: `V3`, `dot`, `cross`, `norm`, `add` z `core/vec.ts`.
- **Stan UI poza Reactem** (`bakeStore`, `previewStore`, `viewOptions`): `externalStore` z `ui/externalStore.ts`;
  błędy z workerów jako tekst przez `ui/errorText.ts`.
- **Skrypty deweloperskie** (`scripts/`): wspólne pomocniki w `scripts/lib.ts`, opis „co robi + jak uruchomić” na górze
  każdego pliku, lista w `scripts/README.md`. `npm run typecheck` sprawdza też skrypty; nieużywane zmienne i importy są błędem.
- **Język:** kod i komentarze po angielsku, wszystko, co widzi użytkownik, po polsku („Pysk”, nigdy „twarz”).
