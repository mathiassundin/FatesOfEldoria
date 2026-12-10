# assets/ – pixel-art-bilder

Lägg in bilderna här i omgångar. Spelet laddar dem vid start via `js/assetLoader.js`. Saknas en fil används den kodritade grafiken för just den saken. Allt fungerar direkt via `file://`, utan server.

- **Format:** PNG.
- **Skala:** både små och stora bilder fungerar.
  - **Små bilder** (högst 160 px) räknas som ritade för 64 px rutor. En 64×64-bild fyller exakt en ruta.
  - **Stora bilder** (t.ex. 1024×1024 med luft runt motivet) passas in efter var motivet sitter. Det anges i `FIT` i `js/assetLoader.js`: överkant, fotlinje och höjd i rutor. Värdena är uppmätta på bilderna som finns nu. Ändra dem om nya bilder har motivet på ett annat ställe eller ska vara större eller mindre.
  - **Stora markbilder** (`tiles/`) blir sömlösa texturer som täcker flera rutor: 512 px per ruta, så en 2048 px gräsbild täcker 4×4 rutor.
- **Byggnader** (`structures/`) fyller sin bredd i rutor (3 rutor för `ruin_arch`). Höjden följer bildens proportioner.
- **Riktning och bakgrund:** sprites har transparent bakgrund och tittar **åt höger**. Spelet spegelvänder dem själv när en enhet rör sig eller tittar åt vänster.
- **Text:** inga bilder får ha inbakad text eller menyer.

| Mapp | Filnamn | Storlek | Används till |
|---|---|---|---|
| `heroes/` | `<id>_sprite.png` | 64×64 eller stor (1024×1024) | Strids-sprite i 3/4-vy. Används även i tavernan och vid lägerelden. |
| `heroes/` | `<id>_portrait.png` | kvadratisk, t.ex. 128×128 eller 1024×1024 | Dialoger, truppen och stridsprognosen. Ansiktsutsnittet tas ur den övre mitten. |
| `enemies/` | `<enemyId>_sprite.png` | ca 64×64 | Fiender på slagfältet. |
| `bosses/` | `<bossId>_sprite.png` | större, t.ex. 96×96 | Bossar. Om filen saknas här provas `enemies/`. |
| `tiles/` | `grass`, `grass_flowers`, `road`, `sand`, `snow`, `water`, `dungeon_floor`, `dungeon_wall` | 64×64 | Basmarken under allt annat. `grass_flowers` blandas in bland `grass`. |
| `props/` | `tree_oak`, `tree_pine`, `tree_dead`, `forest_cluster`, `bush_rock`, `pillar_broken`, `statue_moss` | 64×64 eller 64×96 | Ritas ovanpå marken med foten i rutans nederkant. |
| `structures/` | `ruin_arch` (3×2), `ruin_fort` (3×3), `camp_tent` (2×2) | 64 px per ruta | Byggnader och ruiner över flera rutor. |
| `scenes/` | `worldmap_eldoria`, `bg_oakhaven`, `bg_tavern_wood`, `bg_tavern_stone`, `bg_tavern_desert`, `bg_forge`, `bg_camp`, `bg_minigame_table` | fritt, gärna 16:9 | Textfria bakgrunder bakom menyerna. |

**Hjältarnas id:**
aldric, rowan, elowen, thrainor, isolde, pip, morwen, garrick, brynja, faelar, zara, vespera, durnik, lyra, caelum, soren, aurelia, kaelen, mirella, malakor, talia, bram, seraphina, orin, nyx

**Fiender och bossar just nu:**
- Fiender i `enemies/`: bandit, sellsword, poacher, cutpurse, hedge_mage.
- Boss i `bosses/`: varn.

**Byggnadernas rutor:**
- Vilka rutor under en byggnad som är mur, öppning eller fri mark står i `js/data/terrain.js` under `STRUCTURES`.
- I `ruin_arch` är vänster och höger kolumn murar (går inte att passera). Mittkolumnen är valvet, som ger DEF +1 och Avoid +20.
- Ändra strängarna där om din bild har väggarna på andra ställen.

**Felsökning:**
- Skriv `FOE.assets.report()` i webbläsarens konsol för att se vilka bilder som hittades.
- Saknade filer visas som "Failed to load resource" i konsolen. Det är ofarligt och försvinner när filen finns.
