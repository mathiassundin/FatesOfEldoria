# Fates of Eldoria

Ett turordningsbaserat taktiskt rollspel i webbläsaren, byggt med enbart HTML5, CSS3 och Vanilla JavaScript. All grafik ritas programmatiskt på Canvas/SVG och allt ljud syntetiseras med Web Audio API, så inga bild- eller ljudfiler behövs.

Specifikation (båda gäller, tillägget kompletterar grunddokumentet):

- [docs/game_design_technical_specification.md](docs/game_design_technical_specification.md) – grunddokument
- [docs/sammanfattning_av_till_gg_uppdateringar.md](docs/sammanfattning_av_till_gg_uppdateringar.md) – tillägg
- [docs/designbeslut.md](docs/designbeslut.md) – hur krockar mellan dokumenten lösts, öppna frågor och byggordning
- [docs/koncept/](docs/koncept/) – konceptbilder (endast referens för layout och stil, används inte av spelet; finns bara lokalt, ignoreras av git)

## Spela

**Öppna `index.html` i webbläsaren.** Det behövs ingen server, ingen installation och inget byggsteg.

Därför används inga ES-moduler och ingen `fetch()`, som webbläsare blockerar för lokala filer. Alla skript är vanliga `<script defer>` som delar namnrymden `window.FOE`, och språktexterna ligger i `locales/*.js`.

### Installera som app (valfritt)

Webbläsare tillåter bara PWA-installation för sidor som ligger på en webbadress. Lägger man upp mappen på t.ex. GitHub Pages kopplar `main.js` automatiskt in `manifest.json` och `sw.js`. Då kan spelet installeras på hemskärmen och fungerar offline. När spelet öppnas som lokal fil hoppas detta över, eftersom spelet då redan körs helt lokalt.

## Struktur

```
index.html            Semantiska landmärken, aria-live-regioner, inställningsdialog
manifest.json, sw.js  PWA (används endast när spelet ligger på en webbadress)
css/main.css          Tema-variabler, högkontrast, minska rörelse, komponenter
css/responsive.css    Mobile-first: porträtt, landskap, desktop
js/main.js            Uppstart, inställningar, titelskärm, PWA-registrering
js/i18n.js            sv/en med automatisk detektering (språk → tidszon)
js/storage.js         localStorage med validering av inställningar
js/audio.js           Syntade ljudeffekter + chiptune-sequencer
js/renderer.js        Pixel-art-motor: sprites som teckenmatriser, titelscen
js/dice.js            D20 (krypto-slump), resetabell, tärningsanimation
locales/sv.js, en.js  Alla texter ("Fates of Eldoria" översätts aldrig)
icons/*.svg           Pixel-art-ikoner som SVG-rektanglar
```

**Nya skriptfiler** behöver läggas till på två ställen: som `<script defer>` i `index.html` (i beroendeordning, `main.js` sist) och i `PRECACHE` i `sw.js`. Höj `CACHE_VERSION` i `sw.js` och `APP_VERSION` i `js/main.js` vid varje release.

## Status

- [x] **Steg 1 – Grund & vision:** teknisk grund, pixel-art-motor, ljudmotor, i18n, PWA, responsiv layout, WCAG-bas, titelskärm med spelledare och D20
- [ ] Världskarta & Pen-and-Paper-läge (sektion 4)
- [ ] Stridssystem (sektion 5)
- [ ] Progression, roster & crafting (sektion 6)
- [ ] Dungeons, raids & sidouppdrag (sektion 7)
- [ ] Spelguide/Codex (sektion 8.2)
- [ ] Sparfiler: auto-save, export/import (sektion 9)
