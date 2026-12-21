# assets/ – pixel-art-bilder

Lägg in bilderna här i omgångar. Spelet laddar dem vid start via `js/assetLoader.js`. Saknas en fil används den kodritade grafiken för just den saken. Allt fungerar direkt via `file://`, utan server.

- **Format:** PNG.
- **Skala:** både små och stora bilder fungerar.
  - **Små bilder** (högst 160 px) räknas som ritade för 64 px rutor. En 64×64-bild fyller exakt en ruta.
  - **Stora bilder** (t.ex. 1024×1024 med luft runt motivet) passas in efter var motivet sitter. Det anges i `FIT` i `js/assetLoader.js`: överkant, fotlinje och höjd i rutor. Värdena är uppmätta på bilderna som finns nu. Ändra dem om nya bilder har motivet på ett annat ställe eller ska vara större eller mindre.
  - **Stora markbilder** (`tiles/`) blir sömlösa texturer som täcker flera rutor: 512 px per ruta, så en 2048 px gräsbild täcker 4×4 rutor.
- **Byggnader** (`structures/`): motivet fyller byggnadens bredd i rutor och står på den nedersta raden. Det som är högre sticker upp över rutorna bakom, som träden. Motivets kanter och fotlinje står i `FIT.structures` i `js/assetLoader.js`.
- **Riktning och bakgrund:** sprites har transparent bakgrund och tittar **åt höger**. Spelet spegelvänder dem själv när en enhet rör sig eller tittar åt vänster.
- **Text:** inga bilder får ha inbakad text eller menyer.

| Mapp | Filnamn | Storlek | Används till |
|---|---|---|---|
| `heroes/` | `<id>_sprite.png` | 64×64 eller stor (1024×1024) | Strids-sprite i 3/4-vy. Används även i tavernan och vid lägerelden. |
| `heroes/` | `<id>_portrait.png` | kvadratisk, t.ex. 128×128 eller 1024×1024 | Dialoger, truppen och stridsprognosen. Ansiktsutsnittet tas ur den övre mitten (`FIT.face`). Sitter huvudet någon annanstans får bilden ett eget utsnitt i `FIT.faces` i `js/assetLoader.js` (som drakbossen Ignis). |
| `enemies/` | `<enemyId>_sprite.png` | ca 64×64 | Fiender på slagfältet. |
| `enemies/` | `<enemyId>_<n>_sprite.png` (valfri) | som huvudbilden | Bildvariant n (2, 3 …) av samma fiende: samma kläder, färger och vapen men en annan person. Mallen anger antalet med `variants` i `js/data/enemies.js`. Varje fiende i striden får en fast variant, och saknas filen visas huvudbilden. Klar: `bandit_2`. |
| `bosses/` | `<bossId>_sprite.png` | större, t.ex. 96×96 | Bossar. Om filen saknas här provas `enemies/`. |
| `bosses/` | `<bossId>_portrait.png` | kvadratisk | Bossens porträtt i dialoger och prognosen. Om filen saknas här provas `enemies/<id>_portrait.png`. Klara: `varn`, `boss_ignis_dragon`, `boss_troll_chieftain`, `boss_bog_hydra`, `boss_duskvault_lich`, `boss_obsidian_sorcerer` och `boss_stone_colossus`. De fem sista används när bossarna läggs in i `js/data/enemies.js` (med `art` = filnamnet utan `_portrait`). Draken, trollet och hydran har egna ansiktsutsnitt i `FIT.faces`. |
| `enemies/` | `<enemyId>_portrait.png` (valfri) | kvadratisk | Behövs inte: utan fil zoomas spriten in på huvudet (`FIT.spriteFace`, egna urklipp i `FIT.spriteFaces`). |
| `tiles/` | `grass`, `grass_flowers`, `road`, `sand`, `snow`, `swamp`, `ash`, `water`, `dungeon_floor`, `dungeon_wall` | 64×64 | Basmarken under allt annat. `grass_flowers` blandas in bland `grass`. `swamp` är träskmiljöns mark (Mirewood Deep, storystriden i Whisperfen) och `ash` vulkanens (raiden mot Ignis, storyns sista strid). |
| `props/` | se `CATALOG.props` i `js/assetLoader.js` (träd, stenar, kistor, dungeonföremål …) | 64×64/64×96 eller 1024×1024 | Ritas ovanpå marken med foten i rutans nederkant. |
| `structures/` | se `STRUCTURES` i `js/data/terrain.js`: `ruin_arch` (3×2), `ruin_fort` (3×3), `ruin_wall` (3×1), `camp_tent` (2×2), `bridge_stone` (3×1, vågrät; `bridge_stone_v` är samma bild vriden), `village_house`, `church`, `bandit_hideout`, `dungeon_entrance` (2×2), `village_tavern`, `blacksmith` (3×2), `castle` (3×3), `watchtower` och `door_locked` (1×1) | 64 px per ruta eller stor | Byggnader och ruiner över flera rutor. Bron ritas under markeringarna. |
| `scenes/` | `worldmap_eldoria`, `bg_oakhaven`, `bg_dravkhar`, `bg_irondeep`, `bg_sylvanor`, `bg_vaelzar`, `bg_forge`, `forge_<region>`, `bg_minigame_table`, `camp_scene`, `camp_khazadvorn`, `camp_sylvanor`, `camp_vaelzar`, `guild_<region>`, `market_<region>`, `tradepost_<region>`, `crossroad_<region>`, `tavern_oakhaven`, `tavern_khazadvorn`, `tavern_sylvanor`, `tavern_vaelzar`, `village_scene`, `village_<plats>` (`alderford`, `highwatch`, `hammerfall`, `whisperfen`, `sunscorch`), byarnas tjänster `<plats>_<tjänst>` (`alderford_wharf`, `highwatch_garrison`, `hammerfall_training`, `whisperfen_apothecary`, `sunscorch_bazaar`, `sunscorch_arena`), `dungeon_scene`, `dungeon_<plats>` (`blackfang`, `irondeep_caves`, `frostfall`, `duskvault`, `mirewood`, `obsidian_spire`), `raid_ignis`, `elderwoods_scene`, `mountain_pass_scene`, `ashen_wastes_scene`, `title_menu` | 16:9 (t.ex. 1344×756, gärna 1920×1080 eller större) | Textfria bakgrunder bakom menyerna. En taverna per region. Gillet, marknaden och handelsplatsen finns i fyra regionsvarianter (se **Scenbilder** nedan). Saknas `guild_oakhaven` eller `market_oakhaven` visas `bg_oakhaven`. `title_menu` är huvudmenyns bakgrund: logotypen och menyn ligger i mitten och spelledarens panel nere till vänster, så de ytorna ska vara lugna. |
| `map/` | `highwatch`, `hammerfall`, `whisperfen`, `sunscorch`, `mirewood_deep` och `obsidian_spire` (de två sista är dungeons; utan filerna visas `structures/dungeon_entrance` och `props/obsidian_spire`) | 1024×1024, transparent | Kartikoner för platserna som står på omålad mark på världskartan. Originalen med magenta bakgrund ligger i `map/sources/`; spelet läser bara de urklippta filerna i `map/`. De ritas som kartans målade landmärken: hög 3/4-vy, motivet centrerat med foten vid ungefär 80 % av höjden och en liten markfläck som tonar ut. Storlek och förskjutning står i `icons` i `NODES` i `js/data/world.js`. |
| `items/` | `<grundtyp>.png`, t.ex. `sword`, `longsword`, `axe`, `double_axe`, `hand_axe`, `lance`, `javelin`, `bow`, `longbow`, `tome`, `staff`, `shield`, `focus`, `helmet`, `light_armor`, `heavy_armor`, `robe`, `pants`, `gloves`, `boots`, `ring`, `necklace`, `potion`, `antidote`, `key`, `lockpick`, `weapon_oil`, `master_seal`, `meal`, `ore`, `ingot`, `coal`, `stone`, `crystal`, `moonsilver`, `dragon_scale`, `herb`, `berry`, `meat`, `fish`, `gem` | kvadratisk, t.ex. 64×64 eller 256×256 (gärna genererade i ark med samma prompt) | **Inkopplat (steg 5).** En bild per grundtyp: material, element och +1–+5 läggs på i kod (designbeslut 3.4). Genomskinlig bakgrund, ingen text, vapen på diagonalen med fästet nere till vänster, ljus uppifrån vänster, tydlig mörk kontur. Måste kunna läsas i 36 px. Neutral, ljusgrå metall färgas bäst. **Genererade ark** ligger tills vidare i `items/sheets/` på magenta bakgrund (#FF00FF): `weapons.png` (4×3), `gear.png` (4×3), `consumables.png` (3×3) och `materials.png` (4×2), i samma ordning som i Gemini-prompten. `longbow.png` och `dragon_scale.png` ersätter motsvarande ruta i arken. I steg 5 delades de upp i 41 filer på 128×128 med genomskinlig bakgrund (magentan borttagen och kanterna avfärgade). Arken ligger kvar som källa. Saknas en fil ritas den gamla kodikonen. |
| `npc/` | `game_master_portrait.png`, `game_master_seated.png` | kvadratisk, t.ex. 1024×1024 | Spelledarens porträtt: titelskärmen, truppens och stridens rutor, dialogerna och inledningen. De små rutorna visar ett utsnitt av ansiktet (`FIT.gm` i `js/assetLoader.js`). Utan bilden ritas den lilla kodspriten. `game_master_seated` är spelledaren som byst med regelboken i Table Mode, transparent: boken ska nå ungefär 86 % av höjden, där bordets bakkant skär. Utan bilden visas porträttet. |
| `props/game_table.png` | bordet i Table Mode | 2:1, t.ex. 1408×704, transparent | Bordet sett snett ovanifrån, bordsskivans bakkant vid ungefär 25 % av höjden. Det står längst ner i scenen, 58 % av scenens bredd. Utan bilden ritas ett bord i CSS. |

**Scenbilder (`scenes/`), krav för nya bilder** (designbeslut 3.8):
- **Proportion 16:9**, minst 1344×756 px, gärna 1920×1080. Filen kan vara PNG eller WebP med ändelsen `.png`.
- **Hela bilden visas alltid**, den beskärs aldrig. Har vyn andra proportioner fylls kanterna med en suddig, mörkad kopia av bilden. Lägg därför inget viktigt ute i själva kanten: håll motivet innanför ungefär **5 % marginal** runt om.
- **Ingen text**, inga skyltar med bokstäver, inga menyer eller ramar i bilden.
- **Inga personer** i byggnadernas bilder (gillet, marknaden, smedjan, handelsplatsen): personer att hyra och handla med visas i panelen (designbeslut 3.6). Tavernan och lägret får gärna vara tomma också. Spelet ritar själv in truppen vid lägerelden.
- **Samma stil** som de bilder som finns: målad, varm fantasy med tydliga mörka konturer, mjukt ljus och lugn, inte för plottrig bakgrund.
- **Varianter per region** följer tavernornas suffix: `oakhaven` (The Green Realm, ek och korsvirke), `khazadvorn` (The Wild Peaks, dvärgasten och snö), `sylvanor` (The Elderwoods, alvträ och lyktor) och `vaelzar` (The Ashen Wastes, sandsten, aska och obsidian).
  - Gillet: `guild_<suffix>`. Marknaden: `market_<suffix>`. Smedjan: `forge_<suffix>` (Oakhaven har `bg_forge`). Handelsplatsen på vägen: `tradepost_<suffix>`. Korsvägen: `crossroad_<suffix>`.
  - Suffixet per region står som `art` i `REGIONS` i `js/data/world.js`.
  - Används nu: `guild_oakhaven` och `market_oakhaven` i Oakhaven. **Platskortet på världskartan** visar en bild för varje plats: `tradepost_<region>`, `crossroad_<region>`, lägerbilderna, `village_scene`, städernas torg `bg_<stad>`, dungeons ingång `dungeon_<plats>` och byarnas `village_<plats>` (Alderford, Highwatch, Hammerfall, Whisperfen och Sunscorch). Byarnas tjänster (`services` i `NODES`) visar `<plats>_<tjänst>` i tjänstedialogen; en ny tjänst behöver bilden i `CATALOG.scenes`, annars stoppar kontrollen i `js/assetLoader.js` spelet vid start. En plats kan få en egen bild med `scene` i `NODES` i `js/data/world.js`. Utan den används bilden för sorten (för en dungeon `dungeon_scene`). Varje stads byggnadsbilder (gille, marknad, taverna och smedja) står som `decor` i `SQUARES` i `js/data/town.js` och används när städerna byggs.

**Lägerbilderna (`camp_scene`, `camp_<region>`):** spelet sätter aktiva truppen på sex sittplatser (stubbar och stockar) runt elden. Platserna mäts upp per bild och står i `SCENES` i `js/data/camp.js` som `[x %, y %, höjd %]` för fötterna. En ny lägerbild behöver sex tydliga sittplatser med fria ovansidor. Gör den gärna genom att låta Gemini redigera `camp_scene`, så att upplägget blir nästan detsamma. Lägereldens bild anges med `scene` på platsen i `js/data/world.js`.

**Städernas torg (`bg_<stad>`):** fyra byggnader som går att klicka på: gillet, tavernan, smedjan och marknaden. De ska stå tydligt åtskilda, utan att överlappa. Klickytorna mäts upp på bilden och står i `SQUARES` i `js/data/town.js`. Dravkhar, Irondeep, Sylvanor och Vael-Zar har samma upplägg och delar ytorna: gillet uppe till vänster, tavernan till höger, smedjan nere till höger och marknaden nere till vänster. En ny torgbild med annat upplägg behöver egna ytor.

**Hjältarnas id:**
aldric, rowan, elowen, thrainor, isolde, pip, morwen, garrick, brynja, faelar, zara, vespera, durnik, lyra, caelum, soren, aurelia, kaelen, mirella, malakor, talia, bram, seraphina, orin, nyx, cassian, orion, ragnar, sylphie, thorin

**Fiender och bossar just nu:**
- Fiender i `enemies/`: bandit, sellsword, poacher, cutpurse, hedge_mage.
- Boss: varn, i `bosses/` eller `enemies/`.
- Dungeonernas monster (steg 8) i `enemies/`: cave_goblin, troll, dire_wolf, fen_lurker, will_o_wisp, corrupted_treant, frost_wolf, stone_golem, skeleton_warrior, skeleton_archer, cultist, dark_mage, ash_imp, wyvern_raider, sand_raider, deserter_knight. Dungeonskärmen visar `enemies/<id>_sprite` som ikon för stridsrummen.
- Dungeonernas bossar använder `bosses/boss_<namn>_sprite` och `_portrait` (`art` i mallen): troll_chieftain, bog_hydra, stone_colossus, duskvault_lich och obsidian_sorcerer.
- Storybossarna (hessa, gorran, merrick, sabra, osric) och arenamästaren kassim har `bosses/<id>_sprite.png` och `_portrait.png`. Arenans gladiatorer (gladiator, pit_fighter, arena_lancer, arena_archer, arena_mage) och handelsmannen i eskorten (merchant) har `enemies/<id>_sprite.png` och `_portrait.png`. Vanliga fiender laddar bara ett porträtt med `portrait: true` i mallen; utan det tas ansiktet ur spriten. En mall med `art` lånar en annan bild, men en egen fil med mallens id går alltid före lånet.
- Raid-boss på 2x2 rutor: ignis (bilden `bosses/boss_ignis_dragon_sprite.png`, mallens `art`). Storleken per bild står i `FIT.sizes`, och porträttet tas ur spriten (`FIT.spriteFaces`) tills en porträttfil finns.
- Murar och fort direkt i kartsträngen klipps ur `ruin_wall` och `ruin_fort` (`FIT.crops`).
- Fotlinjer för figurer som inte står som hjältarna (djur, svävare, bossar) står i `FIT.feet`.

**Byggnadernas rutor:**
- Vilka rutor under en byggnad som är mur, öppning eller fri mark står i `js/data/terrain.js` under `STRUCTURES`.
- I `ruin_arch` är vänster och höger kolumn murar (går inte att passera). Mittkolumnen är valvet, som ger DEF +1 och Avoid +20.
- Ändra strängarna där om din bild har väggarna på andra ställen.

**Miljöer (`biome` i striden):**
- `BIOMES` i `js/data/terrain.js` väljer mark, träd, berg och buskar: forest (ek/gran), desert (palm/kaktus, sand), snow (snötäckt gran, isklippa) och dungeon (döda träd, kristaller, golv och murar).
- Dekor som inte ändrar terrängen (lägereld, altare, fackla, lådor …) placeras med `props: [{ id, x, y, flip }]` i striden.

**Felsökning:**
- Skriv `FOE.assets.report()` i webbläsarens konsol för att se vilka bilder som hittades.
- Saknade filer visas som "Failed to load resource" i konsolen. Det är ofarligt och försvinner när filen finns.
