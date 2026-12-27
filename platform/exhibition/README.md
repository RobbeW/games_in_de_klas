# Tentoonstelling · P9

[Maak een klasarcade](index.html) van projectbestanden (.gik). Je krijgt één zip die zonder internet werkt.

1. Voeg de projecten toe. Oefen met de bestanden in `../lessons/voorbeelden/`.
2. Vul per game een makersnaam en een korte uitleg in.
3. Speel de game en lees alles wat openbaar wordt. Vink daarna de game aan. Wijzig je nog iets, dan verdwijnt het vinkje.
4. Download, pak de hele map uit en open `index.html`.

## Afspraken

- Enkel aangevinkte games gaan mee. `GikRelease.make` bepaalt welke velden openbaar worden.
- De waarschuwing herkent onder meer mailadressen. Ze herkent geen namen. Lees dus zelf.
- “Toon ook de versie zonder hulp” zet beide versies van een vergeleken project in de arcade.
- De builder zet niets online. Een openbare website vraagt toestemming.

`bundle.js` bevat de klasarcade als tekst. Na een wijziging in `../arcade/`, `../runtime/` of `../contracts/`: `node platform/exhibition/build.cjs`. Een test merkt een verouderde bundel. De browsertesten staan in `../lessons/browser.cjs`.
