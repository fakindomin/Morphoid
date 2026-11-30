# Skrypty deweloperskie

Uruchamiane przez `npx vite-node scripts/<nazwa>.ts` (tsx liczy bake ok. 3 razy wolniej i zafałszowuje czasy).
Wspólne pomocniki: `lib.ts` (argumenty, kod DNA z czytelnym błędem, raport druku). Opis argumentów jest na górze każdego pliku.

| Skrypt | Do czego |
| --- | --- |
| `audit.ts` (`npm run audit -- [N] [whole\|modular]`) | audyt druku domyślnego i N losowych stworków: ile czerwonych/żółtych/zielonych i jakie problemy |
| `matrix.ts` | które warianty elementów w których rozmiarach potrzebują podpór |
| `find.ts [część]` | szuka losowych stworków z błędem druku na danej części |
| `debug-svg.ts [DNA] [out.svg] [whole\|modular]` | rzut boczny brył z zaznaczonymi problemami druku |
| `bake-bench.ts` | czas bake i rozmiar siatki w każdej jakości |
| `solid-audit.ts [N] [seed]` | szczelność, powłoki i otwory przelotowe po bake (Całość i Moduły) |
| `solid-corr.ts [N] [rows.json]` | które wartości genów idą w parze z dodatkowymi powłokami / otworami korpusu |
| `solid-why.ts <rows.json> [shells\|holes]` | który slot, gdy go usunąć, naprawia korpus (dane z `solid-corr.ts`) |
| `solid-diag.ts <DNA> [część]` | powłoki i genus każdej upieczonej części jednego stworka |
| `snapshot.ts <out.json> [full]` (`npm run snapshot -- …`) | odcisk wszystkiego, co robi studio (DNA, szkic 2D, części 3D, raporty, STL/ZIP/3MF): przed i po refaktorze pliki muszą być identyczne |
| `lock-registry.ts` (`npm run lock`) | zapisuje `registry.lock.json` po dodaniu wariantu |
| `bambu-config.py` | buduje `src/core/bake/bambu/<drukarka>.json` z profili Bambu Studio (opis w pliku) |
