# Fates of Eldoria – Designbeslut

Det här dokumentet reder ut de punkter där specifikationerna krockar eller är otydliga. Både [grunddokumentet](game_design_technical_specification.md) och [tillägget](sammanfattning_av_till_gg_uppdateringar.md) gäller. Vid krock väger tillägget tyngst, med de justeringar som anges nedan.

[Konceptbilderna](koncept/) visar layout, stämning och konkreta värden. Där en bild är mer specifik än texten används bildens värde. Bildtext som är uppenbart förvrängd (t.ex. "Aldr rusty Knight", "Rich Page Satus") räknas inte som spec.

Ändras ett beslut uppdateras det här, så att koden och dokumenten säger samma sak.

---

## 1. Regelbeslut

| # | Område | Grunddokument | Tillägg | **Beslut** |
|---|---|---|---|---|
| 1 | Pilbågens räckvidd | 2 rutor | 2–3 rutor | **2–4 rutor** (ändrat från 2–3: bågskyttar ska nå 3 rutor även på natten). **Longbow** når 2–7. Bågar kan fortfarande inte motattackera på 1 ruta utan skill (t.ex. *Close Counter*). |
| 2 | Antal enheter i strid | 4–8 beroende på kartstorlek | Max 5–6 aktiva i truppen | **Upp till 6 i strid.** Kartan kan begränsa till färre. Övriga hjältar är kvar i Lägret och kan roteras in under Battle Prep. |
| 3 | Räckviddsavdrag för bågar | – | Natt −1 och regn −1 | **Avdragen kan staplas, men maxräckvidden går aldrig under 3.** En vanlig båge når alltså 2–4 på dagen och 2–3 på natten eller i regn. En longbow når 7 på dagen, 6 på natten eller i regn och 5 vid både och. |
| 4 | Utrustningsplatser | Vapen, Rustning, Ring, Halsband + 3 förbrukningsplatser | Vapen, Sköld/Fokus, Rustning, Ring, Halsband | **9 utrustningsplatser** (Vapen, Sköld/Fokus, Hjälm, Rustning, Byxor, Handskar, Skor, Ring, Halsband) **+ 3 förbrukningsplatser.** Ändrat från 5: hjälm, byxor, handskar och skor får egna platser i karaktärsvyn. De ger små bonusar (se 3.4), så att en fullt utrustad hjälte inte blir dubbelt så stark. Införs i steg 5, när marknaden och smedjan har föremål till dem. Fram till dess finns 5 platser i koden. |
| 5 | Klassuppgradering | Från Level 10 med Master Seal | Tier 1 = Level 1–20, Tier 2 = Level 21–40 | **Klassbyte är möjligt från Level 10.** Vid Level 20 slutar karaktären få XP tills den uppgraderats. Uppgraderingen sker till Tier 2 och nivån fortsätter uppåt till max 40. Paragon/Prestige-reset kan göras vid Level 40. Veteraner rekryteras direkt i Tier 2. |
| 6 | Passiva skills | En personlig skill per karaktär | 1 låst signatur-skill + 2 utbytbara (Slot A/B) | **Den personliga skillen i grunddokumentets roster blir den låsta signatur-skillen.** Slot A och B fylls med skills som låses upp via Lägerträning, klassbyte, element och dungeon-bossar. |
| 7 | "+10 % Fate Dice Crit" (en bägare öl) | Crit endast på en naturlig 20:a | Bonusen är inte definierad | **Crit-intervallet utökas till 18–20** i nästa strid, alltså +10 % på en D20. |
| 8 | Varaktighet för lägereldsvisor | – | "2–3 speldygn / strider" | **Buffen varar i 3 strider eller 3 hela speldygn (12 tidssteg), det som inträffar först.** Värdet kommer från konceptbild 18. |
| 9 | Var spelguiden nås | Huvudmenyn och under strid | Inställningsmenyn | **Från alla tre ställena.** |

## 2. Frågor

Rader med ✅ är beslutade. Övriga gäller som standardval tills något annat bestäms.

| # | Fråga | Standardval |
|---|---|---|
| 10 | Ska namn översättas i den svenska versionen? | ✅ **Beslutat: inga namn översätts.** Ett namn är ett namn. Det gäller orter, städer, regioner, dungeons och karaktärer, och de ser likadana ut i båda språken. *Ekö* används inte. **Karaktärernas epitet är också fasta och står på engelska i båda språken**, till en början. Det som översätts är klasser, skills, föremål och allmänna kartetiketter ("Lägereld" / "Campfire", "Korsväg" / "Crossroads"). Se avsnitt 2.1. |
| 11 | *Khazad-Vorn* och *Loth-Aethel* lånar ord direkt från Tolkien. | ✅ **Beslutat:** de ersätts med egna namn i en korsning av Tolkien- och Fire Emblem-stil. Se avsnitt 2.1. |
| 12 | Effekten av en naturlig 20:a på Ödets Tärning: grunddokumentet säger **3x skada + extra drag**, konceptbild 14 säger **+50 % skada + garanterad dubbelattack** | **Bildens version**, eftersom 3x skada plus ett extra drag blir för avgörande vid högre nivåer. Vanliga crits från Crit % ger fortfarande 3x skada. |
| 13 | XP per level: grunddokumentet säger **100 XP**, konceptbilderna visar **720 / 1000** | **100 XP per level**, som i grunddokumentet. Siffrorna i bilderna ses som illustration. |
| 14 | *Sylas* finns i lägret (bild 11) men inte i rostern | ✅ **Beslutat:** Sylas var bara utfyllnad i bilden och tas **inte** med i rostern. |
| 15 | Konceptbilderna är delvis isometriska: Oakhaven (2), dungeon (4) och regnstriden (15). Andra strider är rakt ovanifrån (5, 8). | ✅ **Beslutat:** strider och dungeons ritas **rakt ovanifrån med lätt 3/4-perspektiv**, som bild 5 och 8. Oakhaven blir en illustrerad stadsvy med klickbara byggnader, inte en karta man går omkring på. Isometrisk grafik kan komma senare utan att reglerna ändras. |
| 16 | Startgrupp: grunddokumentet listar Aldric, Rowan och Elowen som startkaraktärer | ✅ **Beslutat:** spelet börjar med **bara Aldric**, och de andra två ansluter under prologen så att alla tre är med tidigt. Ett nytt äventyr börjar med en **inledning** på fem sidor med scenbild och text (Eldoria och sigillen, oron, Oakhaven och gillet, brevet, spelledaren) innan första striden. Sedan följer prologen i **tre strider**. I den första dyker **Rowan** upp som allierad på tur 2 och ansluter efter segern. I den andra undsätter truppen **Elowen**, men efter segern rövar en banditryttare bort henne. I den tredje strider truppen i banditlägret Blackfang Hollow för att befria henne, och efter segern ansluter hon. Resten av storyn kommer i steg 9. |
| 17 | Startspråk: grunddokumentet och tilläggen vill att svenska enheter startar på svenska | ✅ **Beslutat:** spelet startar alltid på **engelska**. Svenska finns kvar fullt ut och väljs under Inställningar → Språk. Valet sparas. |

### 2.1 Namnregister

Varje plats har **ett** namn som används i båda språken. Namnen nedan ersätter dem i spec-filerna och konceptbilderna.

**Nya namn** (en korsning av Tolkien- och Fire Emblem-stil, inte direkta lån):

| Ersätter | Nytt namn | Region | Betydelse i spelets värld |
|---|---|---|---|
| Khazad-Vorn | **Dravkhar** | The Wild Peaks | Dvärgiska *drav* (städ) + *khar* (djup): "Det djupa städet". Dvärgarnas bergsfäste och hemort för Liar's Dice. Alternativ: *Gorvundal*, *Thurnovar*. |
| Loth-Aethel | **Lirethiel** | The Elderwoods | Alviska *lir* (sång) + *ethiel* (stjärnljus): "Stjärnsångens glänta". Alvisk lundstad i skogarnas hjärta. Alternativ: *Aelwyndra*, *Thalanor*. |

**Platser som bara hade svenska namn** i bilderna har fått ett namn i samma stil som *Irondeep* och *Highwatch*:

| Tidigare | Namn |
|---|---|
| Järngrottorna | **Irondeep Caves** (står redan i bild 4) |
| Skuggkryptan | **Duskvault** |
| Uråldriga Ruiner | **Frostfall Ruins** |

**Regioner** använder specens engelska namn: *The Green Realm*, *The Wild Peaks*, *The Elderwoods* och *The Ashen Wastes*.

**Karaktärernas epitet** står på engelska i båda språken. I grunddokumentet står de på svenska.

| # | Karaktär | Epitet | | # | Karaktär | Epitet |
|---|---|---|---|---|---|---|
| 1 | Aldric | The Rusty Knight | | 14 | Lyra | The Mossbearer |
| 2 | Rowan | The Wind Whisperer | | 15 | Caelum | The Lightning Rod |
| 3 | Elowen | The Starsinger | | 16 | Soren | Shadowstep |
| 4 | Thrainor | The Smith's Wrath | | 17 | Aurelia | The Sunblade |
| 5 | Isolde | The Dusk Rider | | 18 | Kaelen | The Frost Spear |
| 6 | Pip | The Dice Thief | | 19 | Mirella | The Bog Witch |
| 7 | Morwen | The Ash Witch | | 20 | Malakor | The Repentant |
| 8 | Garrick | The Iron Wall | | 21 | Talia | The Coinflinger |
| 9 | Brynja | The Shieldmaiden | | 22 | Bram | The Barrel Roller |
| 10 | Faelar | The Stormweaver | | 23 | Seraphina | The Phoenix Feather |
| 11 | Zara | The Desert Rose | | 24 | Orin | Stoneheart |
| 12 | Vespera | Nightwing | | 25 | Nyx | Starfall |
| 13 | Durnik | The Runesmith | | | | |

**Tillägg utöver GDD:ns 25** (gjorda efter bilderna i `assets/heroes/`, rekryteras i tavernan):

| # | Karaktär | Epitet | Klass | Element | Sällsynthet |
|---|---|---|---|---|---|
| 26 | Cassian | The Silver Oath | Paladin (nv 21) | Ljus | Guld |
| 27 | Orion | The Frostarrow | Krypskytt (nv 21) | Vatten | Silver |
| 28 | Ragnar | The Emberborn | Yxkämpe (nv 5) | Eld | Brons |
| 29 | Sylphie | The Leafdancer | Bågskytt (nv 3) | Vind | Brons |
| 30 | Thorin | The Anvil Guard | General (nv 21) | Jord | Silver |

## 3. Hämtat från konceptbilderna

Detaljer som finns i bilderna men inte i texten. De gäller som spec.

| Område | Detalj | Bild |
|---|---|---|
| Signatur-skills | **Aldric:** *Sista Försvaret* (+3 DEF vid HP < 30 %). **Rowan:** *Falköga* (+10 % Hit). **Pip:** *Tärningstjuv*. Tillägget nämner samma tre namn, så de **ersätter** grunddokumentets *Sköldmur*, *Medvind* och *Falskspelare*. De tre gamla blir utbytbara skills som kan låsas upp. Övriga karaktärer behåller grunddokumentets skills. | 1, 7, 10, 12 |
| Utbytbara skills | *Järnhud* (+2 DEF), *Element-resonans* (+15 % skada på upplysta rutor), *Tärningsfokus* (+5 % på Ödets Tärning), *Livskraft* (+5 max HP), *Motståndskraft* (+2 RES), *Snabba fötter* (+1 Move på gräs), *Vantage* (motattackerar först vid HP < 50 %), *Ljussköld* (+15 % Avoid mot mörkermagi), *Riddarens Stolthet* (låses upp vid Lv 20), *Guds Vilja* (kräver Master Seal). Flikar: Klass, Läger, Element och Alla. | 12 |
| Stats | HP, STR/MAG, SKILL, SPD, LUCK, DEF, RES och **MOVE**. Visas tillsammans med härledda värden: Crit % och Avoid %. | 1, 7 |
| Vapenbehärskning | **Ranker per vapentyp** (t.ex. Svärd B, Lans C) som höjs genom användning. | 7 |
| Attackval | **Standardslag** (1x skada, normal träff). **Sköldstöt** (0,7x skada, −15 % träff, motståndaren blir bedövad 1 runda). **Elementhugg** (1,4x skada, triggar element-resonans och kostar 1 Ödets Tärning). | 8 |
| Stridsgränssnitt | Rubrik med fas och tur ("PLAYER PHASE – TUR 3"), panel med terränginfo, porträtt i turordning, stridsprognos med pil för vapentriangeln och knapp för Ödets Tärning. | 5, 8 |
| Väder | Regn ger **+25 % skada för både Vind/Åska och Vatten**, −25 % för Eld och −1 räckvidd för bågar. **Vattenpölar** kostar +1 i förflyttning. | 15 |
| Väghändelser | Ett bakhåll (1–4) ger tre val: **Slåss** (+loot), **Förhandla** (DC 12, misslyckas det blir det bakhåll) och **Smyg förbi** (DC 15, tjuvar som Pip får +3). Andra händelser använder också DC-slag med bonusar från karaktärerna. | 17 |
| Dungeons | Våningsräknare ("Våning 2/4"), DC-slag för låsta och dolda dörrar, truppens HP-staplar, snabbplatser för föremål och **Retreat**-knapp. | 4 |
| Världskarta | Pergamentkarta med streckade rutter, lägereldar, ?-noder och dungeons med nivåspann (t.ex. *Irondeep Caves Lv 1–4*). Nya platser: *Duskvault* och *Frostfall Ruins*. Huvuduppdraget syns i nedre vänstra hörnet. Längst ner finns truppens porträtt, och dag/natt-indikatorn sitter i ett hörn. | 3, 6 |
| Oakhaven | Stadsvy med fyra klickbara byggnader: Gillet, Smedjan, Tavernan och Marknaden. Rubriken visar bara "Oakhaven", inte "(Ekö)". | 2 |
| Smedjan | Recept med material (t.ex. *Eldsvärd* = Järntacka + 2 Glödande kol + Eldsten + 250 G). Visar saknade material. Uppgradering +1 ger t.ex. +5 % Crit och kostar guld + malm. Materialförrådet visas som ett rutnät. | 16 |
| Tavernan | Rekryteringspanel med stats och personlig skill. Pris efter sällsynthet, t.ex. 150 G. | 10, 13 |
| Lägret | Aktiv trupp (max 6), bänkade hjältar med förloppsmätare för träning, expeditioner med "X strider kvar" och lägerreaktioner (t.ex. "+10 Support med Lyra"). | 11, 18 |
| Krogspel | **Hi-Lo** med kortlek (ess = 1, kung = 13), vinstsvit och möjlighet att ta hem vinsten. **Liar's Dice:** insats i guld + malm. **Fey Dice:** 5 tärningar där man väljer vilka man behåller, med begränsat antal omslag. **Bägarspelet:** 3 bägare, och Ödets Tärning kan slås för att avslöja fusk. | 19–22 |
| Inställningar | Flikar: Ljud & Musik, Grafik, Spelguide, Språk och Spara. Reglage för **röst-bleeps** och **tärningsljud**. Knappar för Spara & Stäng, Exportera, Importera och Tillbaka. | 9 |

## 3.1 Beslut tagna i steg 2 (speldata)

Specen lämnar de här punkterna öppna. Värdena finns i `js/data/` och `js/game.js`.

| Område | Beslut |
|---|---|
| Klass i rostern | Klassen i grunddokumentets roster är karaktärens **identitetsklass**. Nybörjare börjar i motsvarande Tier 1-klass och veteraner i Tier 2. **Aldric** börjar som **Riddare (Cavalier)** på Level 1 och kan uppgraderas till Paladin eller Holy Knight. |
| Uppgradering | Kräver Level 10 och Master Seal. Nivån sätts till **21**, alltså första nivån i Tier 2. Klassens promo-bonus läggs på stats, och nya vapentyper börjar på rank E. XP slutar ticka vid Level 20 tills karaktären uppgraderats. |
| Stat-tak | Tier 1: HP 60, övriga 25. Tier 2: HP 80, övriga 40. LCK har taket 30 i båda. En nivå som inte höjer någon stat ger +1 i den stat som har högst tillväxt, för att undvika tomma nivåer. |
| Härledda värden | **Attack** = STR (eller MAG för magi) + vapnets Mt. **Hit** = vapnets Hit + 2×SKL + LCK/2. **Crit** = vapnets Crit + SKL/2. **Avoid** = 2×SPD + LCK. **Läkning** (stavar) = stavens värde + MAG/2. Terräng, triangel och motståndarens värden läggs på i stridsmotorn (steg 3). |
| Vapenranker | E → D → C → B → A → S vid 0 / 30 / 70 / 120 / 180 / 250 vapen-EXP. Ett vapen kan bara utrustas om ranken räcker. |
| Sköld, fokus, rustning | **Sköldar** kräver en klass med närstridsvapen (svärd, lans eller yxa). **Fokus** kräver magi eller stav. **Tunga rustningar** kräver en närstridsklass. |
| Förråd (Convoy) | 200 platser. Förbrukningsvaror staplas till 99, material till 999 och räknas inte mot platserna. |
| Smide | Uppgradering +1 till +5 ger +1 Mt och +5 Crit per nivå och kostar 100 G × nivån plus malm. +4 och +5 kräver även **Månsilver** (*Moonsilver*, specens *mithril*). |
| Signatur-skills | **Tärningstjuv (Pip):** stjäl 1 laddning av Ödets Tärning när han besegrar en fiende och får +3 på DC-slag för att smyga och dyrka lås. |
| Utbytbara skills | **Riddarens Stolthet** (låses upp vid Level 20): +2 skada och +2 DEF vid full HP. **Guds Vilja** (låses upp vid uppgradering): överlever ett dödligt slag med 1 HP en gång per strid. **Element-skills** låses upp vid Level 5 för hjältar med det elementet. |
| Rekrytering | Pris efter sällsynthet: Brons 150 G, Silver 400 G och Guld 900 G. Startkassan är 500 G. Spelet börjar med **bara Aldric**. Rowan och Elowen ansluter genom prologen (fråga 16) och har `recruit: 'story'` i rostern, så de kan inte köpas på tavernan. |
| Startutrustning | Varje hjälte börjar **bara** med sitt vapen, sin sköld eller sitt fokus (om hjälten har en) och **en läkedryck**. Ingen rustning, ring eller halsband. Förrådskistan börjar med 2 läkedrycker och inga material. Resten köps, smids eller hittas. |
| Karaktärsvyn | Följer konceptbild 7 (Utrustning: stort porträtt med namnplatta, helfigur och stats till vänster) och 12 (Färdigheter: kompakt kort med porträtt, EXP, figur och HP/STR/DEF/SPD samt aktiva skills till vänster, tillgängliga skills till höger). Första klicket på ett föremål eller en skill väljer och visar info, andra klicket eller **Utrusta** utrustar. **Ta av/Avaktivera** tömmer vald plats. **Återställ** ångrar allt sedan vyn öppnades. |
| Sparfil | Spelets tillstånd (`gameState`) är ren JSON. Autosave sparas i `localStorage` med en backup av förra sparningen. Exporterade filer har formatet `fates-of-eldoria-save`, version 2 sedan steg 3, och valideras innan de laddas. Äldre versioner migreras och nyare avvisas. |
| Inställningar | Ändringar syns direkt. **Spara & stäng** behåller dem, medan **Tillbaka** och Esc ångrar allt som ändrats sedan dialogen öppnades. |
| Sparplatser | Tre sparplatser (`foe.save.slot1`–`3`, var och en med en reservkopia). **Nytt äventyr** väljer plats: förvald är första tomma, och en upptagen plats skrivs bara över efter bekräftelse. **Ladda äventyr** listar platserna med läge, dag, hjältar, guld, nästa strid och tid för sparningen, och där kan en plats raderas. Fortsätt laddar platsen som spelades senast (`foe.save.active`). Import går till en tom plats, eller ersätter den som spelas efter bekräftelse om alla är fulla. En gammal enkel sparfil flyttas till plats 1. |
| Titelskärmen | Inga figurer vid lägerelden. En målad bakgrund (`scenes/title_menu.png`, 16:9) ersätter den kodritade scenen när den finns. Bilden fyller alltid hela höjden och beskärs högst till 2:1. På ultrabreda skärmar fortsätter bilden ut i sidorna som en spegling av sin egen kant. Vid skarven syns ingen övergång, och utåt tonar speglingen mjukt bort mot en mörk, kraftigt suddig bas. Himlen och lägerelden skärs därför aldrig bort. Tärningen i spelledarens panel och Ödets Tärning i striden är en tjugosidig tärning med fasetter. Rörelsen är densamma som för den första tärningen: den skakar när den slås och poppar till rätt storlek när den landar. Den glöder guld på 20 och blir röd på 1. Den går också att klicka på. Sidfoten visar inte längre Online/Offline, eftersom spelet alltid körs lokalt. I låga fönster mäter spelet om spelledarens panel krockar med loggan eller menyn. Då väljs den minst ingripande lösning som räcker, i den här ordningen: tätare meny, hopfälld panel, båda, och sist göms taglinen. En panel som spelaren själv fällt ihop eller öppnat lämnas som den är, även om fönstret krymper efteråt. Den fälls ihop automatiskt igen först när fönstret har varit stort nog. Krockar en panel som spelaren själv öppnat blir den i stället kompakt: porträttet står till vänster och knappen med tärningen till höger om pratbubblan. Det gör panelen cirka 160 px hög i stället för 225–252 px. Räcker inte det i liggande mobil flyttas den kompakta panelen till vänster under loggan, så att menyknapparna aldrig täcks. Med fem menyknappar (Fortsätt och Ladda äventyr när det finns sparningar) räcker inte alltid hopfällning. Då flyttas även den hopfällda panelen till vänster i liggande mobil. Som sista utväg blir loggan mindre och står på en rad (data-fit 3). |
| Fjärrvapen (för senare steg) | **Longbow** (båge, rang B): räckvidd 2–7 men svagare och mindre träffsäker. **Fjärrbesvärjelser** når 1–5 rutor: *Starfall* (anima, eld), *Sun Spear* (ljus) och *Shadow Reach* (mörker). De är svaga, osäkra, har bara 8 användningar och är dyra (2400 G). Vanliga tomes behåller 1–2. Föremålen finns i itemlistan (`farCast: true` på besvärjelserna), men ännu säljer eller tappar ingen dem. |
| Textmarkering | Text i spelet går inte att markera eller kopiera, och bilder går inte att dra iväg. Det är ett spel, inte en webbsida. Undantaget är inmatningsfält. |
| Striden i låga fönster | Panelerna ligger bredvid kartan på breda skärmar och på alla liggande skärmar från 640 px, så att knapparna aldrig hamnar under kartan på en mobil på tvären. Bara stående smala skärmar staplar allt under kartan. Vänsterspalten mäts och komprimeras stegvis tills den ryms: först försvinner spelledarens rad, sedan blir allt kompaktare, och till sist göms terrängkortet och turordningen. Ordermenyn ligger bredvid hjälten när det finns plats. Annars, och alltid i låga fönster, läggs den över vänsterspalten med Anfall och Tillbaka fast längst ned, och prognosen blir tätare. Förberedelserna: när ordermenyn behöver scrollas (data-scrolls) står Starta strid och Förrådskistan kvar längst ned, och hjälterader som får fokus hamnar inte bakom dem. I kompakt läge är hjälteraderna 40 px höga. Menyarket på mobil är täckande, så att panelerna under inte syns igenom. |
| Truppskärmen i låga fönster | Knapparna står på en rad när de får plats, även på mobil. I låga liggande fönster blir rubriken, hjälteraden, porträttet och knappraden tätare. Liggande fönster mellan 700 och 959 px får två kolumner, med hjältekortet till vänster och hjälteraden bredvid spelledaren. Skärmen scrollar som förut. Konvojens rutnät har lite luft runt sig, så att markeringen och fokusramen på kantrutorna inte klipps. I låga liggande fönster blir rutnätet högst min(340px, 45vh), så att dess egen scroll aldrig blir högre än det som syns. |
| Dialoger i låga fönster | Upp till 520 px höjd krymper rubrik, flikar och knappar i alla dialoger, bland annat inställningar, spelguiden, nytt äventyr och sparplatser. Knappraden står kvar längst ned i alla fönsterstorlekar, så fort dialogens innehåll behöver scrollas. Det mäts (data-scrolls) i stället för en fast brytpunkt, så att till exempel Stäng i sparplatserna syns direkt även på en låg mobil. Det som scrollas fram eller får fokus hamnar aldrig bakom den fasta knappraden (scroll-padding med knapparnas uppmätta höjd). Nytt äventyr: fokus hamnar på valt spelläge när dialogen öppnas, inte på hela dialogen. I låga liggande fönster blir dialogen bredare, med lägena bredvid varandra och sparplatserna i tre kolumner (cirka 510 px innehåll i stället för 770 px). På smala mobiler står Avbryt och Starta kvar på en rad. Flikraden i inställningarna har luft runt sig, så att fokusramen inte klipps. När flikraden scrollar i sidled skjuts den valda fliken alltid in helt, även när dialogen öppnas direkt på spelguiden. I låga fönster döljs rubriken "Spelguide" i guiden, eftersom fliken redan säger det, så att texten får mer höjd. I resultatdialogen läggs XP-korten ned, med porträttet till vänster, så att guld, föremål och nya hjältar syns utan att scrolla. Inledningen och dialogscenerna ryms med dagens texter ned till 568×320. Som skyddsnät (hög zoom, längre texter) blir kortet ändå aldrig högre än fönstret: det scrollar, och Nästa/Fortsätt står kvar längst ned (samma mätning som dialogerna). Knappar i den fasta knappraden som får fokus när en dialog öppnas (Nästa, Fortsätt, Nej, resultatets knapp) fokuseras utan att scrolla, och innehållet börjar överst, så att rubrik och text syns först. Stridsmenyn har tätare knappar under 400 px höjd, så att den ryms utan scroll. |

## 3.2 Beslut tagna i steg 3 (stridsmotor och prolog)

Specen lämnar de här punkterna öppna. Värdena finns i `js/battle.js`, `js/battleAI.js` och `js/data/`.

| Område | Beslut |
|---|---|
| Träff och crit | Träff slås med **två slag (2RN)**, som i Fire Emblem, så 80 % träffar i praktiken oftare och 20 % mer sällan. Träff = egen Hit − motståndarens Avoid. Crit = egen Crit − motståndarens LCK. En crit ger **3x skada**. |
| Dubbelattack | Den som har **minst 6 mer SPD** slår två gånger (sänkt från 4, som gjorde att nästan alla slog dubbelt från start). Dubbelattacker ska komma med progressionen: skills och utrustning med effekten `followUp: n` sänker kravet med n (`followUpNeed` i `js/battle.js`). |
| Vapen- och magitriangeln | Övertag ger **+20 träff och +20 % skada**, underläge lika mycket minus. Prognosen visar pil och text. |
| Bågar och flygare | Bågar gör **3x vapenskada** mot flygande enheter. Räckviddsavdragen för natt och regn följer regel 3. **Flygande enheter får ingen terrängbonus.** |
| Terräng | Skog DEF +1, Avoid +20. Berg DEF +2, Avoid +30, kostar 3 för fotfolk och är stängt för ryttare och tungt rustade. Ruin DEF +2, Avoid +15. **Fort** DEF +2, Avoid +20 och helar 10 % HP i början av fasen. Pölar räknas som blöta rutor. Vatten är bara öppet för flygare. |
| Attackval (2–3 st.) | **Standardslag:** 1x skada. **Sköldstöt:** 0,7x skada, −15 träff, bedövar målet 1 tur. Kräver sköld och avstånd 1. **Elementslag:** 1,4x skada med hjältens element och kostar 1 laddning av Ödets Tärning. |
| Ödets Tärning | Varje hjälte har **1 laddning per strid** (fler med skills och föremål). Slaget görs före anfallet. **20 eller mer:** säker träff, +50 % skada och garanterad dubbelattack (fråga 12). **2–19:** slaget läggs på både träff och crit. **1:** fummel. Vapnet tappas och nästa tur går åt att plocka upp det. *Fate Focus* utökar crit-intervallet med 1 steg per 5 %. Bägaren öl (regel 7) gör samma sak via `fateCritBonus`. |
| Elementresonans | Ett elementslag lämnar spår på målets ruta. **Vatten** gör rutan blöt i 3 turer. **Vind** sprider halv skada längs sammanhängande blöta rutor. **Eld** sätter rutan i brand i 2 turer: +30 Avoid, men 3 skada per tur. **Ljus** helar 3 HP per tur i 3 turer. **Mörker** ger −15 Avoid i 2 turer. **Jord** gör rutan till sten som blockerar i 2 turer. |
| XP | XP ges **bara för att fälla en fiende**: 70 ± 5 per nivåskillnad (60–100), +20 för en boss. Läkning med stav ger 20, annars skulle helare aldrig gå upp i nivå. Träffar och missar ger ingen XP. XP:n samlas under striden (`xpEarned` på enheten, med föremålens XP-bonus) och visas som "+70 XP" på kartan. Den **betalas ut i segersammanfattningen**: varje hjälte får ett kort med porträtt och en XP-mätare under bilden som fylls. Vid ny nivå visas "LEVEL UP!" och statsökningarna, mätaren nollställs och fortsätter med resterande XP. Förlust ger ingen XP. Vapen-EXP räknas som förut: 2 per anfall och 3 per stavanvändning. |
| Faser | Spelarfas → allierad fas (om det finns allierade) → fiendefas, sedan ny tur. Vinstvillkor: **besegra alla** eller **besegra bossen**. Hjältar som inte får falla anges per strid. |
| Fiendens AI | **Aggressiv:** går mot bästa målet. **Vakt:** står still tills någon kommer inom räckhåll eller en viss tur nås. **Boss:** rör sig aldrig. **Helare:** håller sig undan hot, söker terrängskydd och går bara mot sårade vänner. **Tjuv:** tar kistor och flyr via kartkanten. |
| Battle Prep | Före striden väljer man vilka hjältar som är med och byter startrutor. Förrådskistan går att öppna. Steget hoppas över när bara en hjälte kan vara med. |
| Förlust och Classic | Vid förlust startar striden om från början. Hjältarna har kvar sina värden från innan striden. I **Classic** är fallna hjältar borta för gott efter en vunnen strid, och menyvalet *Starta om striden* visas inte förrän striden är över. |
| Sparning mitt i strid | Stridens hela tillstånd sparas i `gameState.battle`, även slumpgeneratorn (mulberry32), så en omladdning kan inte slå om ett slag. Sparfilens version höjdes till 2. Äldre sparfiler räknas som att prologen redan är spelad. |
| Prologen | Först spelas inledningen (`js/storyIntro.js`, sidorna i `story.intro`). **Prolog I: Vägen till Alderford** (12x8, dag): Aldric ensam mot banditer. På tur 2 kommer Rowan in som allierad (`triggers[].allies`) och på tur 3 en sen bandit. Rowan ansluter efter segern. **Prolog II: Skogsruinen** (12x9, skymning): Aldric och Rowan undsätter Elowen, som står på ett fort. Bossen är Varn, och Elowen får inte falla. I segerscenen rövar en banditryttare bort Elowen. **Prolog III: Blackfang Hollow** (14x10, natt): Elowen sitter fången (`captives`) vid ett tält i öster. Fiender anfaller inte en fånge. När en hjälte avslutar spelarfasen bredvid henne blir hon fri och strider som allierad, och hon får inte falla. Bossen är Varn igen. Elowen ansluter efter segern, och truppen samlas i Oakhaven. Dialogscenerna står i `locales/story.*.js`. |
| Prologens balans | Prologen ska vinnas i stort sett alltid, även av en nybörjare. Den mäts med en simulering (300–400 körningar per strid) av en enkel bot och en "tveksam" bot som står still 30 % av dragen. Målet är minst 99 % vinst på första försöket. **Prolog II:** en bandit färre, lejonsoldaten är nivå 1, och han och krypskytten står vakt vid Varn i stället för att jaga Elowen. Den andra banditen vaknar på tur 3. **Prolog III:** Varn nivå 4, ryttaren nivå 1, ingen eldmagiker och ingen jagande bandit. **Rostigt svärd:** 50 användningar (var 30), så att Aldrics enda vapen inte går sönder i P3. Utan butik i prologen kunde det låsa striden. Resultat: P1 100 %, P2 100 % / 99,8 % (tveksam), P3 100 % / 100 %. |
| Tillgänglighet på kartan | Ett osynligt rutnät (`role="grid"`) ligger över canvasen, så varje ruta har en text med koordinat, enhet och terräng. Tangentbord: pilar/WASD, Enter, Esc, Z (Danger Zone), N (nästa hjälte), E (avsluta turen), 1/2/3 (attackval), F (Ödets Tärning). Händelser läses upp via `aria-live`. |
| Stridsgränssnitt | Utformat efter konceptbild 5, 8 och 15: marinblå paneler med guldkant. Kartan fyller skärmen. Info, ruta, turordning och enhetskort ligger i en vänsterkolumn, knapparna nere till höger. **Ordermenyn** visas bredvid hjälten efter förflyttning. *Vänta* står först och är markerad när inget kan anfallas, och att klicka på hjälten igen betyder också vänta. **Mål-ikoner** (svärd, båge, magi, läkning) sitter över fiender som kan nås. När man håller över en ruta visas en skugga av hjälten och en streckad räckvidd därifrån. Att **klicka på en fiende** inom räckhåll flyttar hjälten till närmaste lämpliga ruta (den billigaste, helst utan motattack, sedan bäst terräng) och öppnar attackvalet. Valt anfall visas med markeringen **VALD** och en guldram, och står i prognosen och på bekräftelseknappen. Ödets Tärning är en egen av/på-knapp. På smala skärmar blir menyn ett ark längst ned. |

## 3.3 Bildfiler i assets/ (pixel-art som ersätter kodgrafiken stegvis)

Riktiga PNG-bilder läggs in i `assets/` i omgångar. Mappar, filnamn och storlekar står i `assets/README.md`. Kodgrafiken finns kvar som reserv för allt.

| Område | Beslut |
|---|---|
| Laddning | `js/assetLoader.js` (`FOE.assets`) laddar alla kända bilder vid start med vanliga `<img>`. Det fungerar via `file://` utan CORS-fel, eftersom bildernas pixlar aldrig läses (ingen `getImageData` på bilder). En saknad fil blir bara "missing": inget fel kastas och ingen trasig bild visas. `get(key)` svarar direkt med en bild eller `null`, och `onChange()` meddelar när nya bilder blivit klara, så att stridsvyn, truppskärmen och scenerna ritas om. |
| Paket | Finns en nyckel i `window.ASSET_BUNDLE` (`js/data/assetsBundle.js`, data-URI:er) används den före filen. Paketet är valfritt. |
| Offline | `sw.js` cachar bilder under `assets/` när de laddas, i en egen cache som överlever nya versioner: nätet först, cachen offline. 404-svar cachas aldrig, och installationen förcachar inga bilder. |
| Skala | Små bilder (högst 160 px) räknas som ritade för 64 px rutor och skalas skarpt. Stora bilder (t.ex. 1024×1024 med luft runt motivet) passas in efter motivet: överkant, fotlinje och höjd i rutor står i `FIT` i `js/assetLoader.js` och är uppmätta på de levererade bilderna. Pixlarna kan inte läsas via `file://`, så motivet kan inte hittas automatiskt. Stora bilder skalas ned i halveringssteg med utjämning och cachas i exakt skärmstorlek. Stora markbilder blir sömlösa texturer (512 px per ruta) i stigarnas och vattnets mjuka former. Byggnadens motiv fyller dess bredd i rutor och står på den nedersta raden (`FIT.structures`). Högre motiv sticker upp över rutorna bakom. |
| Lager på slagfältet | Basmark (`tiles/`, efter kartans `biome`) → markeringar för förflyttning, räckvidd och Danger Zone → träd, ruiner, berg och byggnader (`props/`, `structures/`) → kistor, väg-pil och enheter (`heroes/`, `enemies/`, `bosses/`) → ikoner, markör och väder. Bakgrunden målas i två canvaslager: mark och föremål. Föremålslagret får dagsljuset bara där det har pixlar. |
| Byggnader | En strid placerar dem med `structures: [{ id, x, y }]`. Terrängen under bilden står i `STRUCTURES` i `data/terrain.js`. Murar och hus går inte att passera, och valvet (terrängen `arch`) ger DEF +1 och Avoid +20. Bron (`bridge_stone`, 3×1) ritas i marklagret under markeringarna. Den vertikala bron (`bridge_stone_v`) är samma bild vriden ett kvarts varv. Utan bild ritas samma rutor med kodgrafiken. |
| Fristående murar och fort | En mur (`#`) direkt i kartsträngen ritas med en tredjedel av `ruin_wall`, omväxlande vänster och höger del i en rad. En ensam fortruta (`F`) blir tornkrönet ur `ruin_fort`, och enheten står i ringen. Fortrutor bredvid varandra får gårdens stenläggning. Urklippen står i `FIT.crops`. Grottor (`dungeon`) använder fortfarande `dungeon_wall` och `dungeon_floor`. |
| Jättar (2x2) | Raid-bossar (GDD: "tar upp 2x2 rutor") har `size: 2` på fiendemallen. `x, y` är den övre vänstra rutan. Alla fyra rutorna blockerar, går att klicka på och räknas för avstånd: räckvidd, motanfall, Danger Zone och AI mäts från närmaste ruta i fotavtrycket. En jätte som rör sig behöver plats för hela fotavtrycket och betalar den dyraste rutans kostnad. Figuren, HP-mätaren och ikonerna ritas i dubbel skala. Första jätten är **Ignis** (klassen `dragon`, monstervapnet `dragon_breath`, bilden `bosses/boss_ignis_dragon_sprite.png`). Utan porträttfil används drakhuvudet ur spriten (`FIT.spriteFaces`). |
| Miljö och dekor | Kartans `biome` väljer mark, träd, berg och buskar (`BIOMES` i `data/terrain.js`). Bergsrutor ritas med `mountain_rock` (isklippa i snö) och kistor med `chest_closed` och `chest_open`. Dekor som inte ändrar terrängen placeras med `props: [{ id, x, y, flip }]` i striden. |
| Figurer | Sprites tittar åt höger i filen. Spelet spegelvänder dem efter senaste rörelse eller anfallsriktning. Från början tittar hjältar och allierade åt höger och fiender åt vänster. Bildfigurer har en idle-guppning på 2 px (inte med minska rörelse) och en framåtrörelse vid anfall. Varianterna grå (har agerat eller bedövad), röd ton som tonar ut när enheten träffas (spriten syns hela tiden under) och röd (elit, `elite: true` på fiendemallen eller i striden) görs med canvasens blandningslägen. |
| Porträtt | `heroes/<id>_portrait.png` används i truppen, i dialogerna och i stridens paneler. Ansiktsutsnittet är den övre mitten (`FIT.face` i `js/assetLoader.js`). Bossar använder `bosses/<id>_portrait.png` (annars `enemies/<id>_portrait.png`). Fiender utan porträttfil får ett porträtt inzoomat på huvudet i sin strids-sprite, så att porträttet alltid stämmer med figuren. Urklippet är `FIT.spriteFace` för stående figurer och `FIT.spriteFaces` för djur, monster och ryttare. Kodporträttet används bara när spriten också saknas. **Spelledaren** använder `npc/game_master_portrait.png` på titelskärmen, i truppens och stridens rutor, i dialogerna och i inledningen (`drawGameMaster` i `js/portraits.js`). Utan bilden ritas den lilla kodspriten. |
| Scener | `SceneStage` i `js/renderer.js` visar en textfri scenbild med HTML ovanpå. Ramen har alltid bildens proportioner, så hotspots, noder, rutter och figurer placeras i procent (0–100). `contain` visar hela bilden och används för världskartan. `cover` fyller ytan och används för taverna, smedja och läger. Dag, gryning, skymning, natt och väder läggs som ett halvgenomskinligt filter (`setTint`). Utan bild ritar vyn en kodritad reservscen. |
| Kommande vyer | **Världskartan** (steg 4): `worldmap_eldoria`. Städer, dungeons, lägereldar och handelsplatser har procentkoordinater och dras ihop med rutter. Ledarens sprite flyttar längs vägen, och D20-överlägget visas vid händelser. **Oakhaven** (steg 5): `bg_oakhaven` med hotspots för Gillet, Smedjan, Marknaden och Tavernan (etiketter ur locales). **Smedjan:** `bg_forge` bakom crafting-menyn. **Tavernan:** en bild per region: `tavern_oakhaven` (The Green Realm), `tavern_khazadvorn` (The Wild Peaks), `tavern_sylvanor` (The Elderwoods) och `tavern_vaelzar` (The Ashen Wastes). Rekryterbara hjältar visas som klickbara sprites. **Lägret** (steg 6): `camp_scene` med aktiva och bänkade hjältar runt elden, noter kring barden vid lägersång och ikoner för sparring och ärenden. **Krogspelen** (steg 7): `bg_minigame_table` bakom korten, tärningarna och bägarna. |

## 3.4 Föremål, bilder, bryggning och matlagning (inför steg 5–6)

Beslutat inför Oakhaven och Lägret. Inget av det här är byggt ännu, utom det som står i 3.1 (föremål, smide, läkedryck av örter).

| Område | Beslut |
|---|---|
| Föremålsbilder | **En bild per grundtyp**, inte per föremål. *Järnsvärd*, *Stålsvärd* och *Silversvärd* delar alltså bilden `svärd`. Grundtyper: **vapen** svärd, långsvärd, yxa, dubbelyxa, handyxa, lans, kastspjut, båge, långbåge, trollbok (en bild för anima, ljus och mörker), stav. **Utrustning:** sköld, fokus, hjälm, lätt rustning, tung rustning, mantel/klädnad, byxor, handskar, skor, ring, halsband/amulett. **Förbrukning:** dryck, motgift, nyckel, dyrk, vapenolja, Master Seal, måltid. **Material:** malm, tacka, kol, sten/runsten, kristall, Månsilver, drakfjäll, ört, bär, kött, fisk, ädelsten. Unika föremål (t.ex. *Ödets ring*) kan få egna bilder. Totalt cirka 45–50 bilder. |
| Bildernas form | Genereras i ark (t.ex. 4×4 ikoner per bild, samma prompt), så att ljus, kontur och vinkel blir lika. Genomskinlig bakgrund, ingen text, vapen på diagonalen (fäste nere till vänster), ljus uppifrån vänster, tydlig mörk kontur. Måste kunna läsas i 36 px, storleken i förrådet. Filerna läggs i `assets/items/<grundtyp>.png`. Saknas en bild används dagens kodritade ikon (12×12) som reserv. |
| Material och färg | Materialet visas med färg i kod på grundtypens bild: järn (grått), stål (blåvitt), silver (ljust med glans), Månsilver (blekt blått), elementets färg för elementföremål och sällsynthetens färg för smycken. Färgen läggs på i canvas med `globalCompositeOperation`. Bildens pixlar ritas men läses aldrig, så det fungerar via `file://`. Föremålet anger `icon` (grundtyp) och `tint` i `js/data/items.js`. |
| Uppgraderade vapen | **Inga nya bilder.** +1 till +5 visas som en bricka med "+N" i ikonens hörn och en kant som blir varmare och starkare för varje nivå. +4 och +5 (Månsilver) får ett svagt glittersvep, som stängs av med inställningen för minskade animationer. Elementvapen får ett sken i elementets färg. Effekterna görs med CSS ovanpå ikonen, och i canvas där ikonen ritas på slagfältet. |
| Nya utrustningsplatser | **Hjälm:** DEF eller RES +1–2. **Byxor:** DEF +1 eller HP +2–3. **Handskar:** Hit +5–10 eller SKL +1. **Skor:** SPD +1 eller Avoid +5. Sällsynta skor kan ge **+1 förflyttning**, högst ett par i spelet. Tunga varianter (järnhjälm, plåtbyxor, stålhandskar) kräver en närstridsklass, som tunga rustningar (3.1). Karaktärsvyn ska rymma alla nio platser i alla fönsterstorlekar, även låga. |
| Bär och bryggning | Bär är **material** (staplas till 999 och räknas inte mot förrådets platser). Fem sorter: **Hjärtbär** (*Heartberry*, läker), **Daggbär** (*Dewberry*, läker över tid), **Bitterbär** (*Bitterberry*, botar gift), **Glödbär** (*Emberberry*, +2 STR/MAG en strid) och **Skuggbär** (*Shadeberry*, +10 Avoid en strid). Man blandar **2–3 bär (och örter)** till en dryck. Varje kombination ger en bestämd dryck, och funna recept sparas i en **receptbok**. Okända blandningar visas som "?" tills de provats. Exempel: 2 Hjärtbär = Läkedryck (10 HP), 3 Hjärtbär = Stark läkedryck (20 HP), Hjärtbär + Daggbär = Läkande dryck (5 HP per tur i 3 turer), Hjärtbär + Bitterbär = Botande dryck (8 HP och botar gift). |
| Var man brygger | **Lägret:** enkla drycker (två ingredienser). **Staden:** apoteket i Marknaden brygger starka drycker (tre ingredienser), bland annat Elixir. Bär köps på marknaden, hittas i kistor och tas hem av expeditioner (Lyra och Faelar hittar fler). Mirellas *Mirakelbrygd* (+50 % läkning) gäller alla läkedrycker, även bryggda. Det blir högst cirka 10 drycker totalt, eftersom hjältarna bara har 3 förbrukningsplatser. |
| Matlagning i lägret | **Kött** (vilt, galt, fågel) och **fisk** (öring, lax, ål) är material. Vid lägerelden lagar man **en måltid per läger** till hela truppen: kött eller fisk plus valfria bär och örter. Måltiden ger en förstärkning i **nästa strid**, t.ex. Viltgryta +2 STR, Rökt lax +2 SKL, Fiskgryta med Daggbär +1 HP per tur, Galtstek +5 HP. En måltid och en tavernadryck ("Ölets mod") kan gälla samtidigt, men bara en av varje. Ingredienserna kommer från expeditioner, marknaden och strider i vildmarken. |
| Ädelstenar | Diamant, rubin, safir och smaragd är **material** med båda användningarna. **Sälj:** de ger mycket guld hos handlaren (diamant 500 G, övriga 250 G). **Smide:** de används i smycken (ringar och halsband) och kan ersätta Månsilver vid +4 och +5 (en diamant per nivå). Rubin, safir och smaragd hör ihop med eld, vatten och jord i elementsmycken. Det blir inga hål i vapen där man fäster stenar. |

## 4. Avgränsningar i genomförandet

- **Grafisk nivå:** konceptbilderna är detaljerade illustrationer. Sedan bildstödet (avsnitt 3.3) kan riktiga PNG-bilder i `assets/` ersätta kodgrafiken bit för bit. Det som saknar bild ritas fortfarande i kod, så spelet följer bildernas **färger, layout, ramar och stämning**, som högupplöst pixel-art: porträtt på 128x128 px i 3/4-vy, målade med kurvor, mjuka toningar, hårslingor och rustningsglans och sedan nedskalade med skarp kontur (`js/portraits.js`). Helfigurer på 40x56 px återanvänder porträttets huvud och visar hjältens vapen och sköld. Kartor ritas som rutnät av tiles. Gränssnittets trä- och pergamentramar görs med CSS.
- **Gränssnittets tema:** bilderna visar varma trä- och pergamentramar med guldaccenter. Det temat används i hela gränssnittet sedan steg 2.
- **Strid i sidled och nerifrån och upp:** samma rutnät och regler, ritat i två orienteringar. Det blir inte två separata stridssystem.
- **Teknisk grund:** spelet ska kunna startas genom att öppna `index.html` direkt från `file://`, utan server, byggsteg eller skript. Det innebär vanliga `<script>`-filer, inga ES-moduler och ingen `fetch`. PWA-installation och offline-cache aktiveras bara när spelet ligger på en webbadress.

## 5. Byggordning

1. ~~Grund & titelskärm~~ ✅
2. ~~Speldata och tema~~ ✅ Roster (25), klasser i Tier 1/2, vapen (inklusive bågar, böcker och stavar), vapenranker, skills, föremål och recept samt sparfunktion (`gameState`, autosave, export/import av `.json`). Gränssnittet har trä- och pergamenttema, och truppskärmen har utrustning och skills.
3. ~~Stridsmotor och prolog~~ ✅ Rutnät, faser, vapen- och magitriangeln, 2–3 attackval, Ödets Tärning, stridsprognos, Danger Zone och AI. **Prologen** börjar med en inledning i text och består av tre strider: man börjar med bara Aldric, Rowan ansluter i första striden, och Elowen räddas i den andra, rövas bort och befrias i den tredje (fråga 16). Se avsnitt 3.2.
4. **Världskarta:** regioner, resetärning, dag/natt och väder
5. **Oakhaven:** smedja, marknad (med apotek för bryggning), gille och taverna med drycker och rekrytering. Nio utrustningsplatser och föremålsbilder per grundtyp (3.4)
6. **Lägret:** trupprotation, bänkaktiviteter, visor, enkel bryggning, matlagning och Support Lite
7. **Krogspel:** Hi-Lo, Liar's Dice, Fey Dice och Bägarspelet
8. **Slumpgenererade dungeons och raids**, endgame och Paragon
9. **Story** ("De fem sigillen", fortsättning efter prologen), sidouppdrag och spelguide
