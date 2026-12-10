# Fates of Eldoria — Samlad Uppdatering & Tilläggsspecifikation

Detta dokument sammanfattar samtliga designbeslut, nya spelmekaniker och gränssnittsvyer för **Fates of Eldoria**. Dokumentet är strukturerat för att kunna användas direkt som instruktion vid vidareutveckling av spelet.

---

## 1. Spelidentitet, Värld & Ton
* **Officiellt spelnamn:** **Fates of Eldoria** (ska **inte** översättas i svenska språkfiler utan användas som varumärke rakt igenom).
* **Visuell stil:** Retro pixel-art inspirerad av *Fire Emblem Heroes* (strider, porträtt, utrustning) kombinerat med bordsrollspels-estetik från *Knights of Pen and Paper* (tärningsslag, pergamentramar, spelledare).
* **Regioner & Städer (Tolkien / Fire Emblem-inspirerad namngivning):**
  * **Huvudstaden & Det Gröna Kungariket:** *Oakhaven (Ekö)* – huvudbas med Smedja, Gille, Marknad och Taverna. Övriga städer: *Highwatch*, *Alderford*.
  * **De Vilda Bergen:** *Irondeep*, *Khazad-Vorn*, *Hammerfall*, *Cragspire* (gruvor, sällsynt smidesmalm).
  * **De Uråldriga Skogarna:** *Sylvanor*, *Loth-Aethel*, *Whisperfen* (alver, magi, örter).
  * **Askländerna / Öknen:** *Vael-Zar*, *Sunscorch*, *Obsidian Spire* (mörk magi, wyverns).

---

## 2. Världskartan, Huvudstory & Endgame
* **Stor världskarta (Overworld):** Kontinenten Eldoria med flera distinkta terränger (skogar, berg, öken, vulkaniska områden, snövidder), utspridda **handelsplatser (Trading Posts)**, **lägereldar (Campfires)** samt flera **dungeons** med rekommenderade nivåspann.
* **Resemekanik (Pen & Paper-stil):** Spelaren flyttar sin trupp längs rutter på kartan och slår **Ödets Tärning (D20)** för slumpade händelser (bakhåll, skatter, kringresande handlare, hemliga vägar).
* **Story, Sidouppdrag & Oändligt Endgame:**
  * En huvudkampanj (*"De fem sigillen"*) samt sidouppdrag i städer och tavernor.
  * **Slumpgenererade Dungeons (Procedural Generation):** Dungeons genereras med slumpade rum, fällor, låsta dörrar (tärningsslag), modifikatorer och bossar. Dessa förblir öppna och skalar med spelarens nivå även **efter att huvudstoryn är avklarad** (oändligt endgame).

---

## 3. Karaktärer, Levelcap 40, Klasser & Passiva Skills
* **Roster:** 25–30 unika karaktärer med namn, titel, element (*Eld, Vatten, Vind, Jord, Ljus, Mörker*), personlighetstaggar och fyllig bakgrundshistoria (lore).
* **Levelcap & Klassuppgradering (Tiers):**
  * **Tier 1 (Grundklass):** Level **1–20** (t.ex. *Riddare, Magiker, Bågskytt, Yxkämpe*).
  * **Promotion (Klassbyte):** Från Level 10 (senast vid Level 20) kan karaktären uppgraderas med ett *Master Seal* till **Tier 2 (Avancerad klass)** (t.ex. *Paladin, Ärkemagiker, Krypskytt, Bärsärk*).
  * **Tier 2 (Avancerad klass):** Level **21–40** (Maxnivå 40, med möjlighet till *Paragon/Prestige-reset* vid Level 40 i endgame för att låsa upp extra skill-kapacitet).
* **Olika arketyper & Basstats:**
  * **Veteraner:** Rekryteras redan i Tier 2 med höga basstats men lägre tillväxtprocent (*Growth Rates*) per level.
  * **Lärlingar/Rekryter:** Börjar på Level 1 med låga basstats men hög tillväxtprocent och blir starkast i endgame.
  * Karaktärer har även en sällsynthetsgrad (**Brons, Silver, Guld**) i tavernan som påverkar pris och startutrustning.
* **Passiva Skills (1 Låst + 2 Utbytbara):**
  * **1 Signatur-skill (Låst):** Karaktärens unika personliga egenskap (t.ex. *Sista Försvaret*, *Tärningstjuv*, *Falköga*) som aldrig kan tas bort.
  * **2 Utbytbara Skill-slots (Slot A & Slot B):** Nya passiva skills låses upp via **Lägerträning**, **Klassuppgradering**, **Element-progression** och **Dungeon-bossar** (t.ex. *Järnhud*, *Element-resonans*, *Tärningsfokus*, *Vantage*, *Livskraft*). Spelaren kan fritt byta ut dessa två aktiva skills i karaktärsvyn under fliken *Färdigheter / Skills* i Lägret eller före strid.
* **Karaktärsvy & Utrustning:** Varje karaktär har 5 utrustningsplatser (*Vapen, Sköld/Fokus, Rustning, Ring, Halsband*), synlig XP-mätare, vapenbehärskning (*Proficiency*) samt tillgång till den gemensamma **Förrådskistan (Convoy)**.

---

## 4. Vapen, Pilbågar, Magiska Böcker & Trollstavar
Utöver närstridsvapen (*Svärd, Lans, Yxa*) inkluderar utrustningssystemet distans- och magivapen med unika regler:
* **Pilbågar (Bows):**
  * **Räckvidd:** 2–3 rutor avstånd (kan ej motattackera på 1 ruta utan specifik skill som *Close Counter*).
  * **Effektivitet:** Gör bonus-skada (`3x` vapenskada) mot flygande enheter (*Pegasusryttare, Wyverns*).
  * **Klasser:** Bågskytt, Krypskytt, Skogsvaktare, Beriden bågskytt.
* **Magiska Böcker (Tomes — Anfallsmagi):**
  * **Räckvidd:** 1–2 rutor avstånd.
  * **Magitriangeln:** Följer element-triangeln *Anima (Eld/Vind/Åska) > Ljus > Mörker > Anima*.
  * **Klasser:** Magiker, Ärkemagiker, Mörk Magiker, Nekromantiker.
* **Trollstavar (Staves — Helande & Support):**
  * **Funktion:** Utrustas av helare och stödklasser för att återställa HP (*Heal, Mend, Physic*), bota statuseffekter (*Restore*) eller ge temporära buffar/förflyttning (*Warp, Rescue*).
  * **Klasser:** Prästinna, Druid, Bard/Taktiker.

---

## 5. Tavernan (Drycker & Minispel), Lägret (Sånger) & Support Lite
* **Tavernan (Rekrytering, Drycker & Minispel):**
  * Rekrytera nya hjältar för guld och handla föremål/drycker.
  * **Beställ i baren (Öl & Sprit / "Ölets Mod"):** Spelaren kan köpa olika drycker för temporära buffar inför nästa strid eller för att låsa upp rykten:
    1. *En bägare öl (15 G):* `+10% Fate Dice Crit` i nästa strid.
    2. *Bryggarens special (30 G):* `+2 HP` och `+1 STR` i nästa strid.
    3. *Dvärgmjöd (50 G):* `+1 Fate Die-laddning`, men `-5% Avoid` i nästa strid.
    4. *Fråga om rykten (10 G):* Avslöjar dolda dungeons eller sidouppdrag på världskartan.
  * **Krogspel / Minispel (Olika spel i olika städer):** Spelaren kan satsa guld eller sällsynta material i tavernorna:
    * *Oakhaven:* **Högre eller Lägre (Hi-Lo)** – gissa om nästa dragna tärning/kort är högre eller lägre för att dubbla insatsen.
    * *Khazad-Vorn / Irondeep:* **Liar's Dice (Tärningsbluff)** – bluffa med d6-tärningar mot dvärgarna om guld och smidesmalm.
    * *Sylvanor:* **Fey Dice (Tärningspoker / Knucklebones)** – slå 5 tärningar för att bygga par, triss, kåk och stege om örter och runor.
    * *Vael-Zar / Sunscorch:* **Bägarspelet / Skull & Bones** – håll koll på tärningen under bägarna eller satsa på d20-utfall.
* **Lägret / Gilles-högkvarteret (The Camp & Garrison):**
  * Spelaren kan ha **max 5–6 karaktärer i den aktiva stridstruppen**. Övriga rekryterade hjältar vistas i Lägret och kan fritt roteras in före strid (*Battle Prep*).
  * **Lägerelds-visor & Musik (Campfire Songs):** Karaktärer med musikalisk förmåga (t.ex. *Lyra*, *Talia*, *Elowen*) kan spela musik vid lägerelden och ge hela truppen en buff som varar i **2–3 speldygn / strider**:
    * *Ödets Ballad:* `+1 extra Ödets Tärning` vid stridsstart och `+5% Crit`.
    * *Hjältarnas Marsch:* `+1 Move` och `+5% Avoid`.
    * *Järnhymnen:* `+2 DEF` och `+2 RES`.
    * *Skogens Vaggvisa:* Återställer `+15% HP` per stridsrunda / vid vila.
  * **Bänkade karaktärers aktiviteter i Lägret:**
    1. *Sparring / Träning:* Ger passiv XP (25 % av strids-XP) och fyller en mätare som låser upp nya passiva lägerskills.
    2. *Ärenden / Expeditions:* Skicka 1–3 bänkade karaktärer på uppdrag (t.ex. samla järnmalm eller örter); efter 1–2 strider återvänder de med crafting-material och guld.
    3. *Vila vid lägerelden:* Bygger passivt support-poäng mellan bänkade hjältar.
* **Support Lite (Affinity & Bonds):**
  * Karaktärer som strider bredvid varandra eller vilar ihop samlar poäng mot **C-, B- och A-rank**, vilket ger stat-bonusar (`Hit`, `Avoid`, `Skada`, `Crit` och delade *Ödets Tärningar*) samt korta tag-baserade lägereldsdialoger.

---

## 6. Stridssystemet (Taktisk Grid-strid)
* **Kameravinkel & Kartorientering:** Strider kan utspela sig både **i sidled** (klassiskt *Fire Emblem*-perspektiv) och **nerifrån och upp** (t.ex. belägringar mot fort och borgportar).
* **Flera attacker per karaktär (2–3 val):** När en karaktär attackerar kan spelaren välja mellan **2–3 olika förmågor/attacker** (t.ex. *1. Standardslag*, *2. Sköldstöt – stun/lägre skada*, *3. Elementhugg – kostar 1 Ödets Tärning och triggar element-resonans*).
* **Kärnmekanik:**
  * *Player Phase / Enemy Phase*, Vapentriangel (*Svärd > Yxa > Lans > Svärd*), Magitriangel (*Anima > Ljus > Mörker > Anima*), Terrängbonusar och Element-resonans på markrutor.
  * **Quality of Life:** *Battle Prep* (placera ut enheter före start), *Stridsprognos (Combat Forecast)*, *Danger Zone*-knapp, *Ångra förflyttning*, *True Hit RNG* samt möjlighet att välja *Classic (Permadeath)* eller *Casual Mode*.

---

## 7. Dag & Natt-cykel samt Vädersystem
* **Turbaserad Dag/Natt-cykel:** Tiden går framåt i fyra fasta steg (*Gryning → Dag → Skymning → Natt*) varje gång spelaren reser mellan noder på världskartan, vilar vid en lägereld eller slutför en strid. En visuell indikator visas i övre hörnet.
  * **Taktisk påverkan:**
    * *Dag:* Enheter med elementet **Ljus** får `+10% Hit/Skada`.
    * *Natt:* Enheter med elementet **Mörker** får `+10% Hit/Skada`, tjuvar/lönnmördare får `+15% Avoid`, och bågskyttar får `-1` i maxräckvidd.
    * *Världskartan:* Vissa sällsynta monster, sidouppdrag och kringresande natt-handlare dyker endast upp nattetid.
* **Dynamiskt Vädersystem:** Vädret slumpas per region/strid (*Klart, Regn/Åska, Dimma, Snöstorm*) och samspelar direkt med element-resonansen på rutnätet:
  * **Regn / Åska:** Gör alla utomhusrutor fuktiga; *Vind/Åsk*-attacker får `+25%` skada medan *Eld*-attacker gör `-25%` skada, och bågskyttar får `-1` i räckvidd.
  * **Dimma:** Sänker träffchansen (`-15% Hit`) för avståndsattacker (2+ rutor) men ger `+10% Avoid` i skogsterräng.
  * **Snöstorm (Nordliga bergsregioner):** Sänker förflyttning (`-1 Move`) för tunga rustningar och kavalleri på öppna rutor.
* **Teknisk hantering & Tillgänglighet:**
  * `timeOfDay` och `currentWeather` sparas som strängar i `gameState` (`localStorage` + `.json`-export).
  * **Stridsprognosen (Combat Forecast)** räknar automatiskt in dag/natt- och vädermodifikatorer i de visade procentsatserna.
  * Visuella väderpartiklar (regn/snö) och nattfilter kan stängas av i inställningarna under *Minska rörelse / Högkontrast* (WCAG).

---

## 8. Teknik, Inställningar & Spelguide
* **Inställningar & Ljud:** Reglage för musikvolym, ljudeffekter, röst-bleeps och tärningsljud (Web Audio API), språkväxling (`Svenska` / `English`, automatisk svensk start för svenska enheter/tidszoner), export/import av `.json`-sparfiler samt `localStorage`-autosave.
* **Inbyggd Spelguide:** Direkt åtkomlig från inställningsmenyn med visuella förklaringar av vapentriangeln, pilbågar/magiböcker, element-resonans, tärningsslag, dag/natt, väder, krogspel och lägerfunktioner.
* **Plattform:** Ren HTML/CSS/JavaScript, responsiv mobil/desktop-skalning, PWA-stöd (offline) och WCAG 2.x-tillgänglighet.

---

## 9. Referenslista över Konceptbilder
Följande vyer finns framtagna som visuell referens för UI och pixel-art-stil:
1. **Karaktärsark:** *Aldric – Den Rostige Riddaren* (porträtt, pixel-sprites i olika poser och grundstats).
2. **Karaktärsvy – Utrustning:** Utrustningsplatser (vapen, sköld, rustning, ring, halsband), XP-mätare, stats och förrådskista.
3. **Karaktärsvy – Passiva Skills:** Val av 2 utbytbara passiva skills (Slot A & Slot B) utöver den låsta signatur-skillen, kategoriserat efter *Klass, Läger, Element* och *Alla*.
4. **Huvudstaden (Oakhaven):** Översikt över smedjan, äventyrargillet, marknaden och tavernan.
5. **Smedjan & Crafting (The Forge):** Smide av nya vapen, uppgradering (`+1`) och materialförråd.
6. **Tavernan (Bar, Drycker, Minispel & Rekrytering):** Beställningsmeny för öl/mjöd, rykten, krogspel och rekryteringspanel.
7. **Lägret & Gilles-högkvarteret:** Trupprotation (max 6 aktiva), sparring/träning, expeditioner/ärenden och lägerelds-visor.
8. **Lägereldskonsert (Campfire Songs):** Val av musikstycken/visor som ger tidsbegränsade buffar till hela truppen.
9. **Världskartan (Kontinenten Eldoria) & Slumpade Händelser:** Regioner, handelsplatser, lägereldar, dungeons och D20-väghändelser.
10. **Dungeon (Järngrottorna):** Isometrisk vy med fällor, skattkistor och tärningsslag för låsta dörrar.
11. **Strid (Sidleds, Nerifrån & Väder/Ödets Tärning):** Taktisk rutnätsstrid med 3 attackval, Kritisk D20-träff samt Åskregn & Skymning med vattenpölar.
12. **Inställningar & Spelguide:** Ljudreglage, språkval, `.json`-export/import och inbyggd spelguide.