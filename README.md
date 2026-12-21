# Fates of Eldoria

Ett turordningsbaserat taktiskt rollspel i webbläsaren, byggt med enbart HTML5, CSS3 och Vanilla JavaScript. All grafik ritas programmatiskt på Canvas/SVG och allt ljud syntetiseras med Web Audio API, så inga bild- eller ljudfiler behövs.

Specifikation (båda gäller, tillägget kompletterar grunddokumentet):

- [docs/game_design_technical_specification.md](docs/game_design_technical_specification.md) – grunddokument
- [docs/sammanfattning_av_till_gg_uppdateringar.md](docs/sammanfattning_av_till_gg_uppdateringar.md) – tillägg
- [docs/designbeslut.md](docs/designbeslut.md) – hur krockar mellan dokumenten lösts, öppna frågor och byggordning
- [CHANGELOG.md](CHANGELOG.md) – ändringsloggen per version (nu 1.0.0)
- [docs/koncept/](docs/koncept/) – konceptbilder (endast referens för layout och stil, används inte av spelet; finns bara lokalt, ignoreras av git)

## Spela

**Öppna `index.html` i webbläsaren.** Det behövs ingen server, ingen installation och inget byggsteg.

Därför används inga ES-moduler och ingen `fetch()`, som webbläsare blockerar för lokala filer. Alla skript är vanliga `<script defer>` som delar namnrymden `window.FOE`, och språktexterna ligger i `locales/*.js`.

### Sparfil

Spelet sparas automatiskt i webbläsarens `localStorage` efter varje händelse, med en backup av förra sparningen. Det finns **fyra sparplatser**, så man kan ha fyra äventyr igång samtidigt. Varje äventyr har ett låst stridsläge (**Tactical** på rutnätet eller **Table** vid spelledarens bord) och en låst spelstil (Casual eller Classic), som visas som märken på platsen. Ett nytt äventyr skrivs aldrig över ett befintligt utan att man själv väljer den platsen och bekräftar. **Ladda äventyr** i huvudmenyn visar platserna. Under **Inställningar → Spara** kan äventyret exporteras som en `.json`-fil och importeras igen, t.ex. på en annan enhet. Det fungerar även när spelet öppnas som lokal fil.

### Installera som app (valfritt)

Webbläsare tillåter bara PWA-installation för sidor som ligger på en webbadress. Lägger man upp mappen på t.ex. GitHub Pages kopplar `main.js` automatiskt in `manifest.json` och `sw.js`. Då kan spelet installeras på hemskärmen och fungerar offline. När spelet öppnas som lokal fil hoppas detta över, eftersom spelet då redan körs helt lokalt.

### Utvecklarverktyg

Öppna konsolen (F12) och skriv `foe.help()`. `foe.help('goto')` visar ett kommando med exempel och alla giltiga värden. Alla kommandon tar både id och namn (svenska eller engelska), och stora bokstäver, mellanslag och bindestreck spelar ingen roll: `foe.goto('Irondeep Caves')`, `foe.recruit('Lyra')`, `foe.time('natt')`. Början av ett namn räcker om den bara passar en sak; annars listas träffarna, och vid stavfel föreslås närmaste namn. Verktyget ändrar äventyret som är laddat, sparar och ritar om skärmen. Exempel:

```js
foe.win()                    // vinn striden direkt (foe.lose() förlorar)
foe.combat()                 // växla stridsläge (Tactical ⇄ Table), även mitt i en strid
foe.unlock()                 // öppna alla regioner och städer (foe.unlock('peaks') / 'dravkhar'), foe.lock() stänger
foe.roll(20)                 // nästa d20 visar 20 (foe.roll(20, 1) köar flera, foe.roll(null) tömmer)
foe.kill('rowan')            // fäll en hjälte eller fiende i striden, foe.kill('enemies') alla fiender
foe.fate(3)                  // Ödets Tärning-laddningar i striden
foe.mode()                   // växla Casual ⇄ Classic, foe.revive() väcker dem som dött i Classic
foe.repair()                 // laga alla vapen
foe.skipPrologue()           // prologen klar, världskartan öppnas
foe.goto('irondeep')         // res direkt (id eller namn), foe.town() = Oakhaven
foe.camp()                   // öppna lägret
foe.tavernGame('liars')      // krogspel här och nu: 'hilo', 'liars', 'fey', 'cups'
foe.level(10)                // aktiva truppen till nivå 10 ('all' eller ett id som andra argument)
foe.recruit()                // rekrytera alla hjältar, eller foe.recruit('lyra')
foe.gold(5000)               // guld
foe.item('steel_sword', 2)   // föremål eller material, foe.mats(20) ger alla material
foe.support('aldric', 'rowan', 45)  // band och samtal vid elden
foe.time('night'); foe.weather('rain'); foe.pass(4)
```

Skriver man fel id föreslår verktyget det närmaste (`foe.goto('oakhavn')` → *Menade du: oakhaven?*).

## Struktur

```
index.html              Semantiska landmärken, aria-live-regioner, dialoger
manifest.json, sw.js    PWA (används endast när spelet ligger på en webbadress)
css/main.css            Trä/pergament-tema, högkontrast, minska rörelse, komponenter
css/responsive.css      Mobile-first: porträtt, landskap, desktop
css/battle.css          Stridsskärmen, stridsprognos, dialogscener
css/world.css           Världskartan, resetärningen och händelsedialogen
css/town.css            Oakhaven: torget, byggnaderna, butiksrader, apoteket och tavernan
css/camp.css            Lägret: reserven, träningsmätaren, grytan och samtalen (bygger på town.css)
css/tavern.css          Spelbordet: kort, tärningar och bägare på krogbordet
css/dungeon.css         Dungeonskärmen: rummen, gångarna och bytet (bygger på world.css)
css/table.css           Table Mode: scenen, bordet, spelledaren, fienderna, truppens kort och handlingsraden
js/main.js              Uppstart, skärmar, inställningar, sparfil, PWA-registrering
js/dev.js               Utvecklarverktyg i konsolen (F12): foe.help()
js/i18n.js              en/sv: engelska som standard, svenska under Inställningar
js/storage.js           localStorage: inställningar, fyra sparplatser med autosave + backup, export/import
js/audio.js             Syntade ljudeffekter, röst-bleeps, chiptune-sequencer (huvudtema, platsspår, stridsspår, jinglar)
js/assetLoader.js       Laddar PNG-bilder ur assets/ med tyst reserv till kodgrafiken
js/renderer.js          Pixel-art-motor: sprites, titelscen, ikoner, scenbakgrunder (SceneStage)
js/portraits.js         Målade porträtt (128x128, 3/4-vy) och helfigurer (40x56) med utrustning
js/dice.js              D20 (krypto-slump), resetabell, tärningsanimation
js/narrative.js         Markerar hjältarnas namn i berättar- och dialogtext (textnoder, ingen HTML)
js/recipeBook.js        Receptboken i apoteket och lägret: alla recept, bär har/behöver, brygg direkt
js/game.js              gameState: enheter, stats, XP, uppgradering, utrustning, skills
js/partyScreen.js       Truppskärmen: hjältar, stats, utrustning, förråd, skills
js/battle.js            Stridsmotorn: rutnät, rörelse, prognos, anfall, Ödets Tärning, XP, faser
js/battleAI.js          Fiendens och de allierades AI (aggressiv, vakt, boss, helare, tjuv)
js/battleRenderer.js    Ritar kartan, enheterna och markeringarna på canvas
js/battleScreen.js      Stridsskärmen: markör, menyer, prognos, scener, tillgängligt rutnät
js/tableBattle.js       Table Mode: platser, initiativ, D20 mot AC, utfall, försvar, flykt och fiendernas val
js/tableScreen.js       Table Mode: bordet, korten, handlingsraden, prognosen och tärningsslagen
js/storyIntro.js        Inledningen före prologen: scenbild, rubrik och text per sida
js/world.js             Världskartans regler: resor, resetärning, tid och väder, händelser, bakhåll
js/worldScreen.js       Världskartan: platser, panel, resa, tärning och händelsedialog
js/town.js              Städernas regler: köp, sälj, smide, uppgradering, lagning, bryggning, drycker, rekrytering
js/townScreen.js        Städerna: torget, smedjan, marknaden med apoteket, tavernan och gillet
js/camp.js              Lägrets regler: trupprotation, träning, ärenden, visor, matlagning, Support Lite och samtal
js/campScreen.js        Lägret: truppen och reserven, visor, mat, bryggning och samtal vid elden
js/tavernGames.js       Krogspelens regler: insatser och tak, Hi-Lo, Liar's Dice, Fey Dice och Bägarspelet
js/tavernGameScreen.js  Spelbordet: dialogen med bordet, korten, tärningarna och bägarna
js/dungeon.js           Dungeonernas regler: våningar och rum, dörrar, fällor, byte, flykt, rumsstrider, bossar och belöningar
js/dungeonScreen.js     Dungeonskärmen: rummen över platsens bild, panelen, dialogerna och vägen till striderna
js/story.js             Storyns regler: nästa storystrid, kapitel, spärrade regioner och öppnade städer
js/bounty.js            Sidouppdragens regler: dagens uppdrag på tavlorna, ta och överge, uppdragsstriderna
js/bountyBoard.js       Anslagstavlan: uppdragskorten i gillet och i garnisonen i Highwatch
js/services.js          Byarnas tjänster: kajen, träningen, apoteket, basaren, arenan och resproviantet
js/serviceScreen.js     Panelen i byarnas tjänstedialog (butiker, träning och arenans ranker)
js/chronicle.js         Bestiariet och Ödets krönika: mötta fiender och prestationer (gäller alla äventyr), notisen
js/codex.js             Spelguiden: dialog med flikar, sök och triangeltabeller, bestiariet och krönikan
js/data/classes.js      Klasser i Tier 1/2, stat-tak, nivåer
js/data/items.js        Vapen, sköldar, rustningar, nio utrustningsplatser, smycken, förbrukningsvaror, material, recept, bryggningar
js/data/skills.js       Signatur-skills och utbytbara skills
js/data/roster.js       De 30 hjältarna (GDD:ns 25 + 5 tillägg)
js/data/terrain.js      Terräng och rutornas elementeffekter
js/data/enemies.js      Fiendemallar (bl.a. Varn), dungeonernas monster och bossar med förmågor
js/data/battles.js      Kartor och upplägg för striderna (prologen) och kontrollen av en strid
js/data/story.js        De fem sigillen: storystriderna, storyns fiender och bossar, regionspärrarna
js/data/bounties.js     Sidouppdragen: tavlorna, sorterna, belöningarna och de efterlystas namn
js/data/services.js     Byarnas tjänster: sortiment, priser, arenans ranker och gladiatorerna
js/data/table.js        Table Mode: träffbonus, AC, kritiska slag, snudd- och starka träffar, flykt och scenbilderna
js/data/world.js        Världskartans platser, regioner och vägar
js/data/dungeons.js     Dungeons och raiden: våningar, monster, bossar, belöningar, rummens regler och Paragon
js/data/town.js         Städernas byggnader och torg, sortiment, tavernans drycker, rykten och dryckernas effekter
js/data/camp.js         Lägret: visor, måltider, ärenden, träning, Support Lite och samtalens mallar
js/data/tavernGames.js  Krogspelen: städer, motspelare, insatser, tak och odds
js/data/assetsBundle.js Valfritt: bilder som data-URI (window.ASSET_BUNDLE)
assets/                 Pixel-art-bilder (PNG) – se assets/README.md
locales/sv.js, en.js    Gränssnittstexter ("Fates of Eldoria" översätts aldrig)
locales/data.*.js       Namn och beskrivningar för klasser, föremål, skills, hjältar, terräng och fiender
locales/story.*.js      Inledningen, stridernas namn och dialogscener
icons/*.svg             Pixel-art-ikoner som SVG-rektanglar
```

**Nya skriptfiler** behöver läggas till på två ställen: som `<script defer>` i `index.html` (i beroendeordning, `main.js` sist) och i `PRECACHE` i `sw.js`. Höj `CACHE_VERSION` i `sw.js` och `APP_VERSION` i `js/main.js` vid varje release.

## Status

- [x] **Steg 1 – Grund & vision:** teknisk grund, pixel-art-motor, ljudmotor, i18n, PWA, responsiv layout, WCAG-bas, titelskärm med spelledare och D20
- [x] **Steg 2 – Speldata & tema:** 25 hjältar, klasser i Tier 1/2, vapen, vapenranker, skills, föremål och recept, truppskärm med utrustning och skills, sparfil med autosave och export/import, trä- och pergamenttema
- [x] **Steg 3 – Stridsmotor & prolog:** rutnätsstrid med faser, vapen- och magitriangel, tre attackval, Ödets Tärning, elementresonans, stridsprognos, Danger Zone, fiende-AI, Battle Prep och sparning mitt i strid. Ett nytt äventyr börjar med en inledning i text och bild. Prologen har tre strider: man börjar med bara Aldric, Rowan ansluter i den första, och Elowen räddas, rövas bort och befrias i banditlägret i den tredje. Spelledaren ger korta tips om striden när något blir aktuellt (går att stänga av)
- [x] **Bildstöd:** `js/assetLoader.js` laddar riktiga pixel-art-bilder ur `assets/` (hjältar, fiender, bossar, mark, föremål, byggnader och scener). Byggnader (även bro, mur och hus), fristående murar och fort, berg, kistor, träd per miljö, dekor och bossporträtt är inkopplade. Fem extra hjältar (Cassian, Orion, Ragnar, Sylphie, Thorin) och raid-bossen Ignis på 2x2 rutor finns i datan. Saknas en bild används kodgrafiken. Se `assets/README.md`
- [x] **Steg 4 – Världskarta & Pen-and-Paper-läge:** den målade kartan över Eldoria med 29 platser (32 sedan steg 8) i fyra regioner. Truppen reser etapp för etapp, och varje etapp slår resetärningen (D20): bakhåll, händelser med DC-slag, lugna resor och lyckokast. Bakhåll blir strider på slumpade terrängkartor. Dag/natt-cykel (natten ger −2 på tärningen), väder per region, vila vid lägereldar och spelledarens kommentarer. Fungerar i alla fönsterstorlekar (kartan panoreras på smala skärmar)
- [x] **Steg 5 – Oakhaven:** en målad stadsvy med fyra byggnader. **Smedjan** smider, uppgraderar till +5 och lagar vapen. **Marknaden** köper och säljer, och dess **apotek** brygger drycker av bär och örter med en receptbok. **Tavernan** har drycker inför nästa strid, rykten och fyra nya hjältar att hyra varje dygn. **Gillet** har uppdragstavlan, rykten och övernattning. Nio utrustningsplatser (hjälm, byxor, handskar och skor har tillkommit) och en bild per föremålstyp, färgad efter material och med +N-glöd för uppgraderade vapen
- [x] **Steg 6 – Lägret:** slå läger vid lägereldarna (eller i gillet i Oakhaven). **Trupprotation** mellan aktiva truppen och reserven, och reserven **tränar** (XP och lägerskills), **vilar** (band) eller går på **ärenden** (örter, jakt, fiske, malm, handel). **Visor** ger hela truppen en förstärkning i tre strider, **matlagning** av kött eller fisk inför nästa strid och **enkel bryggning** utan avgift. **Support Lite:** hjältar som slåss nära varandra knyter band (rank C, B och A) med bonusar i strid och delad Ödets Tärning på A, och de pratar vid elden när de når en ny rank
- [x] **Steg 7 – Krogspel:** ett spelbord i tavernan med rättvisa odds (ingen husfördel), en maxinsats som växer med truppens nivå och 10 rundor per spel och dygn. **Hi-Lo** i Oakhaven: gissa högre eller lägre och ta hem potten i tid. **Liar's Dice** (Dravkhar, Irondeep): tärningsbluff mot dvärgen Borgrim om guld eller järnmalm. **Fey Dice** (Sylvanor): tärningspoker med två omslag om guld eller örter, och femtal ger en runsten. **Bägarspelet** (Vael-Zar, Sunscorch): hitta tärningen, och Ödets Tärning kan avslöja fusket en gång per dygn (Pip ger +3). De tre sista öppnar när städerna låses upp, och kan provas med `foe.tavernGame()`
- [x] **Skador och vila:** skadorna följer med mellan striderna. Vila vid lägerelden är gratis och läker 25 % per vila, upp till 75 %. Reserven läker 25 % per vunnen strid (vilande ända till full HP). I gillet kostar en natt 25 G (upp till 75 %) eller 150 G med fältskärens vård (full HP). HP syns som staplar i truppraden på kartan och i Battle Prep
- [x] **Steg 8 – Dungeons, raid & Paragon:** fem dungeons rum för rum (Irondeep Caves, Mirewood Deep, Frostfall Ruins, Duskvault och Obsidian Spire) och raiden mot draken **Ignis**. Varje våning är en karta med strider, kistor, fällor, låsta dörrar (dyrka eller bryt upp med DC-slag) och altare, och vid trappan kan truppen slå läger. Bytet blir ert när ni går ut, och flyr ni förlorar ni det. Modifierare (Rik, Elit, Mörk, Lugn), monster med förmågor (regeneration, svaghet, runsköld, åkallan, gift, eldandedräkt) och sex bossar som ger en **unik skill** första gången. Efter storyn skalar dungeonerna med truppen. **Paragon** på nivå 40: varje full mätare ger +1 i en stat, och den första öppnar **Slot C**. Testa med `foe.dungeon()`, `foe.boss()` och `foe.paragon()`
- [x] **Steg 9 – Story, sidouppdrag & spelguide:** **De fem sigillen** i fem kapitel med 15 handgjorda strider, scener och fem bossar, och Lyra, Brynja, Isolde, Vespera och Morwen ansluter längs vägen. Nya mål: **håll stånd** och **eskort**. Regionerna öppnas i takt med storyn (The Wild Peaks i kapitel 2, The Ashen Wastes i kapitel 4), och **Sylvanor, Dravkhar, Irondeep och Vael-Zar** öppnar som städer med egna torg och krogspel. En uppdragsruta på kartan visar nästa mål. **Sidouppdrag** på anslagstavlorna i Oakhavens gille och Highwatchs garnison: tre nya varje dygn (rensa läger, efterlyst, håll stånd, eskort), efter truppens nivå. **Spelguiden** är en egen dialog med flikar och sök, och den nås från huvudmenyn, toppraden, stridsmenyn och inställningarna. Testa med `foe.story()` och `foe.bounty()`
- [x] **Steg 10 – Byarnas tjänster:** **Flodkajen** i Alderford säljer kött, fisk och bär billigare, har dagens fångst till halva priset och resproviant som ger +1 på resetärningen i fem etapper. **Övningsplatsen** i Hammerfall ger vapen-EXP mot guld, ett pass per hjälte och dygn. **Mirellas apotek** i Whisperfen säljer färdiga brygder och sällsynta bär. **Basaren** i Sunscorch har sex nya varor varje dygn, bland annat Sun Spear och Shadow Reach. **Arenan** i Sunscorch har fem ranker med högst tre hjältar, en strid per dygn och mästaren Kassim, som vaktar de bevingade stövlarna. Ingen dör i arenan, inte ens i Classic. Testa med `foe.service('arena')`
- [x] **Steg 11 – Table Mode:** **fyra sparplatser** och ett nytt äventyr i två steg: stridsläge (**Tactical** eller **Table**) och sedan Casual eller Classic, låsta per äventyr. Vid bordet sitter truppen som porträttkort framför spelledaren och fienderna står i platsens scen. Varje runda slår alla initiativ, och anfall avgörs med **D20 mot AC**: en 1:a missar alltid, en 20:a (eller vapnets kritiska område) ger dubbel skada, och slaget avgör snuddträff, träff eller stark träff. Handlingarna är Anfall, Färdigheter, Föremål, Försvar, **Skydda** (ställ dig framför en kamrat) och Fly (i Classic dör redan fallna hjältar om truppen flyr). Elowen gömmer sig första rundan i prologen, bossar väntar tills någon anfaller dem och i prologen gör fienderna halv skada. Världen utanför striderna är densamma. Testa med `foe.combat('table')`
- [x] **Musik:** huvudtemat (lägerelden) går kvar på titelskärmen och i lägret. **Världskartan** (vandringstema), **byarna** (lugnt bytema), **krogen** och krogspelen (krogvisa i 6/8) och **dungeonerna** (dovt och glest) har egna spår, och truppskärmen behåller spåret som går. Striderna har fyra egna chiptune-spår, alla skrivna i koden som huvudtemat: **storystrid** (heroisk, e-moll), **bakhåll** (bakhåll och sidouppdrag, snabbt och nervigt), **dungeonstrid** (mörk d-moll) och **boss** (när en boss är med). Seger och nederlag får en kort jingel som alltid spelar klart; sedan tonar platsens spår in. Spåren tonar mellan varandra. Under Inställningar → Ljud & musik väljer man **Musikval: Varierad** eller **Bara huvudtemat** (som förut, utan jinglar).
- [x] **Ljud, läsbarhet och strid:** lägre standardvolym (musik 20, effekter 35), och vid varje start frågar en ruta **Ljud på / Ljud av** (Esc stänger den inte, förra valet är förvalt). Hjältarnas namn **markeras** i berättar- och dialogtext. I Tactical visar **hotförhandsvisningen** vilka fiender som når rutan nästa tur, innan man bekräftar (lila ramar på fienderna, text i ordermenyn och terrängkortet). Turordningen och bordet visar varje hjältes **Ödets Tärning** (◆ redo, ◇ använd), Den laddas om inför varje strid, och en **Ödesdryck** som hjälten bär laddar den igen mitt i striden (bryggs i Oakhaven, och städerna säljer 3 per vecka). Nya försvarsdrycker: **Barkdryck** (+2 DEF, även i lägret), **Järnbarksdryck** (+3 DEF, +2 RES), **Stenhud** (+5 DEF men −10 Avoid, Irondeep) och **Runvatten** (+4 RES, Sylvanor), och dryckernas bonusar syns nu på korten. Varje stad brygger standarddrycker och en egen **specialitet**, och **receptboken** i apoteket och lägret visar alla recept med hur många bär som behövs. Avslutar man turen med hjältar kvar **markeras de** på kartan och i trupplistan, och frågan visar deras namn i guldgult. Svarar man Nej ligger markeringen kvar tills de agerat, och den närmaste väljs. Segerrutan har **Stridens höjdpunkter**: antal turer, MVP och signaturdrag. **Band** får två nya källor (båda träffar samma fiende samma runda, och Skydda vid bordet), och Truppen i lägret och gillet visar en **bandvy** per hjälte med rank, poäng till nästa rank och bonusarna.
- [x] **0.11 – Hjältarnas uppdrag och stavarna:** de sju hjältar som saknade väg in har egna uppdrag med scener: **Aurelia** (allierad i Vael-Zar), **Thrainor** (allierad i Sunscorch), **Zara** (arenans mästarrang), **Malakor** (Duskvault), **Mirella** (hennes stora brygd i apoteket, från kapitel 4), **Soren** (särskild affisch i Highwatch, från kapitel 4) och **Nyx** (hemlig). Äldre sparfiler får de hjältar vars strider redan är klarade. **Restore** botar gift och bedövning, **Rescue** drar en kamrat i skydd och **Warp** flyttar en kamrat till en vald ruta (vid bordet: agerar direkt efter).
- [x] **0.12 – Byte:** ädelstenar i bossbelöningar, dungeonkistor och på den naturliga 20:an; **lokala varor** i Dravkhar, Irondeep, Sylvanor och Vael-Zar; Holy Ray, Bolt Storm och Plåtrustning på basaren; dungeonkistornas drycker följer nivån och kan gömma sällsynt utrustning. Alla föremål går nu att få tag på.
- [x] **0.13 – Avslutning och krönika:** **epilog** efter sista striden och **eftertexter** (även från huvudmenyn). Spelguiden har ett **bestiarium** som fylls när truppen möter fiender och **Ödets krönika** med 19 prestationer och en notis när de låses upp. Båda gäller alla äventyr.
- [x] **1.0.0:** balanspass över hela storykurvan i båda stridslägena, versionsnummer och [ändringslogg](CHANGELOG.md).
- [x] **Speltest efter 1.0.0:** **Blackfang Hollow** är en liten dungeon med Varn som boss. Den öppnar efter kapitel 1:s första strid och är låst med en tydlig förklaring innan dess. Vakter går till anfall när truppen kommer inom räckhåll och väcker sina grannar, och bossar kliver fram upp till två rutor. En gäst som faller drar sig tillbaka och ansluter ändå. En hjälte som dött i Classic kommer aldrig tillbaka och har inga repliker. Butiken visar värdena tydligt, jämför varje vara med det hjältarna bär (+/−) och varnar när ingen kan använda den. Stridstipsen och spelguiden är kortare.
