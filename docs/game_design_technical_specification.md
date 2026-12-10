# Game Design Document & Technical Specification: Fates of Eldoria

## 1. Projektöversikt & Vision

Skapa ett turordningsbaserat taktiskt rollspel (Tactical JRPG) i webbläsaren vid namn **Fates of Eldoria** (spelnamnet ska aldrig översättas i språkfilerna). Spelet byggs med **ren HTML5, CSS3 och Vanilla JavaScript (ES6+)** utan tunga externa spelmotorer.

* **Inspiration:** Kombinerar det rutnätsbaserade, taktiska stridssystemet och pixelgrafiken från *Fire Emblem / Fire Emblem Heroes* med den humoristiska bordsrollspelskänslan, tärningsslagen och slumpade händelser från *Knights of Pen and Paper*.

* **Grafisk stil:** Chibi/retro pixel-art (likt *Fire Emblem Heroes* i strid och *Pen and Paper* på världskartan). All grafik ska ritas programmatiskt via **HTML5 Canvas (`fillRect` pixel-matriser) och/eller inbäddad SVG pixel-art** så att spelet fungerar 100 % fristående utan externa bildfiler.

* **Ljud:** Programmatiskt genererad retro-ljudeffekter och chiptune-slingor via **Web Audio API** (kräver inga externa `.mp3`-filer och fungerar 100 % offline).

* **Plattform & Tillgänglighet:** Fullt responsivt för mobil (porträtt och landskap) och desktop, utrustat med PWA-stöd (Progressive Web App) för offline-spel samt strikt efterlevnad av **WCAG 2.1/2.2 AA**.

## 2. Teknisk Arkitektur & Filstruktur

Föreslagen struktur för enkel hantering och underhåll:

```
/
├── index.html          # Huvudstruktur, semantiska landmärken, aria-live regioner
├── manifest.json       # PWA-manifest (ikoner, tema, display: standalone)
├── sw.js               # Service Worker för 100% offline-caching
├── css/
│   ├── main.css        # CSS-variabler, teman, high-contrast mode, typografi
│   └── responsive.css  # Mobilanpassad layout, touch-mål (min 44x44px), skalning
├── js/
│   ├── main.js         # Initiering, spellicens/state-loop, PWA-registrering
│   ├── i18n.js         # Språkhantering (sv/en) + automatisk tidszons/språkdetektering
│   ├── storage.js      # LocalStorage auto-save + .json export/import-validering
│   ├── audio.js        # Web Audio API synth för ljudeffekter & bakgrundsmusik
│   ├── renderer.js     # Programmatisk pixel-art-motor (Canvas/SVG sprites & tiles)
│   ├── worldMap.js     # Översiktskarta, nod-navigering, D20-tärningshändelser
│   ├── battleEngine.js # Rutnätsstrid, Battle Prep, faser, AI-beteenden, True Hit
│   ├── support.js      # Support Lite-systemet (C/B/A-rank & lägerelds-banter)
│   ├── crafting.js     # Smedja i Oakhaven, Förrådskista (Convoy) & fältläger
│   └── data/
│       ├── roster.js   # 25 unika karaktärer, klasser, element, growth rates & lore
│       ├── items.js    # Vapen, rustningar, ringar, halsband, drycker & Master Seals
│       └── quests.js   # Huvuduppdrag + generator för slumpade sidoquests & dungeons
└── locales/
    ├── sv.json         # Svenska texter (behåll "Fates of Eldoria" oöversatt)
    └── en.json         # Engelska texter

```

## 3. Världen Eldoria: Regioner & Städer

Världskartan är uppdelad i fyra tydliga fantasyregioner (inspirerade av *Sagan om Ringen* och *Fire Emblem*):

1. **Det Gröna Kungariket (The Green Realm):** Klassisk riddar-fantasy med gröna slätter och slott.

   * **Oakhaven (Huvudstaden / Gillet):** Spelarens huvudbas med den stora smedjan, förrådskistan, rekryteringstavernan och uppdragstavlan.

   * **Highwatch:** Fästningsstad vid gränsen.

   * **Alderford:** Handelsstad vid en flod.

2. **De Vilda Bergen (The Wild Peaks):** Dvärgarnas och bärsärkarnas rike, rikt på malm.

   * **Irondeep:** Gruvstad där sällsynta metaller kan köpas och hittas i dungeons.

   * **Hammerfall:** Krigarutpost bland klipporna.

3. **De Uråldriga Skogarna (The Elderwoods):** Mystiska, dimmiga skogar bebodda av alver, magiker och skogsvaktare.

   * **Sylvanor:** Alvernas trädtoppsstad med fokus på magi och helande brygder.

   * **Whisperfen:** En mystisk by i träskmarkerna.

4. **Askländerna (The Ashen Wastes):** Farligt vulkan- och ökenlandskap i söder.

   * **Vael-Zar:** Uråldrig fästning byggd av svart obsidian, hemvist för mörka magiker och wyvern-ryttare.

   * **Sunscorch:** Oas-marknad med exotiska smycken och vapen.

## 4. Kärnmekanik: Världskarta & Pen-and-Paper-läge

### 4.1 Översiktskartan (Campaign Map)

* Kartan består av sammanlänkade noder: **Oakhaven (Huvudbas)**, **Städer**, **Dungeons**, **Raids**, **Quest-platser** och **Fältläger (Campfires)**.

* **Dynamisk Spelledare (The Game Master):** En animerad pixel-spelledare sitter i ett hörn av skärmen (eller i en hopfällbar panel på mobil). Spelledaren kommenterar spelarens val, slår tärningar för slumpmöten och låter spelaren anpassa risk/belöning på sidouppdrag (t.ex. *"Lägg till +2 Skelettbågskyttar för +50 % guld och sällsynt malm"*).

### 4.2 Tärningssystemet (Travel & Fate Dice)

* **Förflyttning på kartan:** När laget reser mellan noder slås en **D20-tärning** (visuell tärningsanimation + skärmläsartext):

  * `1–4` (Bakhåll): Omedelbar strid på en slumpgenererad terrängkarta.

  * `5–10` (Händelse): Textbaserat rollspelsval (t.ex. en trasig vagn, en mystisk handelsman eller en skadad äventyrare) där lagets stats/element påverkar utfallet.

  * `11–16` (Lugn resa): Framme utan problem, liten XP-bonus.

  * `17–20` (Lyckokast): Hittar gömd skattkista, hantverksmaterial eller en hemlig genväg.

* **Ödets Tärning (Fate Dice) i strid:** Varje karaktär har 1 laddning av *Ödets Tärning* per strid. Spelaren kan aktivera den före ett anfall för att slå en D20:

  * `20` (Crit!): Garanterad kritisk träff (3x skada) + extra drag.

  * `1` (Fummel!): Karaktären halkar, tappar sitt vapen (måste spendera nästa tur på att plocka upp det) och triggar en komisk kommentar från Spelledaren.

## 5. Stridssystem (Fire Emblem-inspirerat)

### 5.1 Stridsförberedelser (Battle Prep Phase)

Innan en strid drar igång på allvar hamnar spelaren i **Battle Prep-fasen**:

* **Välj trupp (Unit Select):** Spelaren väljer ut vilka hjältar från sin aktiva roster som ska delta på kartan (vanligtvis 4–8 enheter beroende på kartstorlek).

* **Placering (Swap Positions):** Spelaren kan flytta och byta plats på sina enheter mellan de markerade blå startrutorna på kartan för att lägga upp sin formation (t.ex. ställa bepansrade enheter fram och bågskyttar bak).

* **Sista-minuten-utrustning:** Snabbåtkomst till lagets förrådskista för att dela ut drycker och vapen innan kommandot **"Starta Strid" (Start Battle)** trycks in.

### 5.2 Rutnät, Faser & Action Economy

* **Rutnät:** Rutnätsbaserade kartor (8x10 på mobil för optimal översikt, skalbart upp till 12x16) med chibi-pixel-sprites.

* **Faser:** Växlar mellan **Spelarens Fas (Player Phase)**, **Allierad/NPC-fas** (vid eskortuppdrag) och **Fiendens Fas (Enemy Phase)**.

* **Förflyttning & Räckvidd:** Visar tydligt blå rutor för förflyttning och röda rutor för attackräckvidd (1 ruta för närstrid, 2 rutor för pilbåge, 1–2 för magi).

* **Kommandon efter förflyttning:** *Attack*, *Föremål (Item)*, *Byt utrustning med granne (Trade)*, *Ödets Tärning*, och *Vänta (Wait)*.

* **Motattacker (Counterattacks):** Försvararen slår automatiskt tillbaka om angriparen befinner sig inom försvararens vapenräckvidd.

* **Dubbelattacker (Follow-up Attacks):** Om en enhets `Speed` överstiger motståndarens `Speed` med **4 poäng eller mer**, utför den en andra attack i samma stridssekvens.

### 5.3 Quality of Life (QoL) & RNG-balans i Strid

* **Combat Forecast (Stridsprognos):** Innan spelaren bekräftar ett anfall visas en kompakt ruta med exakt beräkning för både angripare och försvarare: *Skada, Träffchans %, Crit %, Dubbelattack (x2)* och en visuell pil om vapentriangeln ger övertag/underläge.

* **Danger Zone-knapp:** En snabbknapp i stridsmenyn som markerar *alla* fienders sammanlagda förflyttnings- och attackräckvidd i rött på kartan samtidigt.

* **Ångra förflyttning (Undo Move):** Om spelaren har flyttat en karaktär men ännu inte valt en slutgiltig handling (Attack/Item/Wait), kan spelaren trycka på `Esc` eller "Tillbaka" för att återställa enheten till dess startruta.

* **True Hit RNG (2RN-system):** För att träffchanser ska kännas rättvisa använder stridsmotorn *Fire Emblems* 2RN-system: spelet slumpar två tal mellan 1 och 100 och använder medelvärdet för att avgöra träff (vilket gör att höga procentsatser som 80 % träffar \~92 % av gångerna och minskar frustrationen av osannolika missar).

### 5.4 Vapen- och Magitriangeln

Ett klassiskt sten-sax-påse-system som ger **+20 % Hit/Avoid** och **+20 % Skada** vid övertag (och motsvarande minus vid underläge):

| Vapen / Magi | Slår (Övertag) | Förlorar mot (Underläge) | 
| ----- | ----- | ----- | 
| **Svärd (Sword)** | Yxa (Axe) | Lans (Lance) | 
| **Lans (Lance)** | Svärd (Sword) | Yxa (Axe) | 
| **Yxa (Axe)** | Lans (Lance) | Svärd (Sword) | 
| **Anima (Eld/Vind/Åska)** | Ljus (Light) | Mörker (Dark) | 
| **Ljus (Light)** | Mörker (Dark) | Anima | 
| **Mörker (Dark)** | Anima | Ljus | 
| **Pilbåge (Bow)** | Neutral (Effektiv mot Flygande enheter: 3x skada) | Närstrid (kan ej motattackera på 1 ruta) | 

### 5.5 Element-resonans & Terränginteraktion

Varje karaktär tillhör ett element (**Eld, Vatten, Vind, Jord, Ljus, Mörker**). Elementen påverkar terrängen på slagfältet:

* **Vatten + Vind/Åska:** Vattenmagi gör rutor *Blöta*. Om en Vind-enhet attackerar en fiende på en blöt ruta sprids blixten till angränsande blöta rutor.

* **Eld + Skog/Gräs:** Eldattacker sätter eld på buskage vilket skapar *Rökridå* (ger +30 % Avoid men skadar enheter som står kvar i elden).

* **Jord:** Kan skapa tillfälliga stenbarriärer på tomma rutor.

* **Standardterräng:** Skog (+1 Def, +20 % Avoid), Fort (+2 Def, +20 % Avoid, helar 10 % HP per runda), Berg (+2 Def, +30 % Avoid, kan endast passeras av infanteri/flygande).

### 5.6 Fiende-AI (Enemy AI Archetypes)

1. **Aggressiv:** Rör sig aktivt mot närmaste/svagaste spelarenhet.

2. **Defensiv / Vakt:** Står stilla på sin ruta (t.ex. Boss på en tron) tills en spelarenhet går in i dess attackräckvidd.

3. **Support / Helare:** Håller sig bakom frontlinjen och helar skadade allierade.

4. **Plundrare (Thief):** Prioriterar att springa mot skattkistor och fly från kartan.

### 5.7 Permadeath & Support Lite-systemet (Affinity & Bonds)

* **Spelläge vid start:** Spelaren väljer mellan **Classic Mode** (Permadeath – fallna karaktärer dör permanent och stryks ur rostern) och **Casual Mode** (fallna karaktärer återvänder efter striden).

* **Support Lite (Poäng & Ranker):**

  * Varje karaktärspar har en gemensam relationstabell (`gameState.supports["id1_id2"]`). När två enheter avslutar sin runda bredvid varandra eller hjälps åt ökar poängen med `+1`.

  * **C-rank (10 p):** Ger `+5% Hit` och `+5% Avoid` inom 2 rutor från varandra.

  * **B-rank (25 p):** Ger dessutom `+1 Skada` och `+1 Försvar`.

  * **A-rank (45 p):** Ger `+10% Crit` och låter paret **dela på varandras Ödets Tärning**.

* **Lägerelds-banter (Modulära dialoger):**

  * Varje karaktär har 2 personlighetstaggar (t.ex. `["noble", "clumsy"]`). När en ny rank uppnås spelas en kort 2-raders dialog upp i lägret baserad på deras taggar eller element (ca 25 återanvändbara dialogmallar).

  * Dessutom finns **utvalda "Rival/Partner"-par** (markerade i rostern nedan) som har handskrivna unika dialoger.

## 6. Progression, Karaktärer (25 Unika Hjältar) & Crafting

### 6.1 XP, Leveling & Klassuppgradering (Promotion)

* **XP-intjäning:** Karaktärer får XP vid stridshandlingar (`100 XP = 1 Level Up`). Att skada en fiende ger ca `15–30 XP`, att besegra en fiende ger `60–100 XP` (skalat efter nivåskillnad), och att hela/använda support ger `20 XP`.

* **Growth Rates:** Varje karaktär har individuella procentsatser (Growth Rates) för varje stat (HP, Str/Mag, Skill, Speed, Luck, Def, Res) som rullas vid varje Level Up med en klassisk *Fire Emblem*-fanfar och stat-popups.

* **Klassuppgradering (Promotion):** När en karaktär når **Level 10 eller högre** kan spelaren använda ett sällsynt föremål, **Master Seal**, för att befordra karaktären till en avancerad klass (t.ex. *Bågskytt → Krypskytt*, *Magiker → Ärkemagiker*, *Spjutkrigare → Hällebardier*) vilket ger omedelbara stat-bonusar och nya vapenmöjligheter.

### 6.2 Roster (25 Rekryterbara Karaktärer med Lore)

Karaktärer låses upp via **Story**, **Sidouppdrag** (räddas/pratas med i strid) eller hyrs för guld i **Värdshuset/Tavernan**. Varje karaktär har en fyllig bakgrundstext och ett unikt passivt karaktärsdrag (Personal Skill):

 1. **Aldric, "Den Rostige Riddaren"** | Klass: Paladin | Element: Ljus | Taggar: `noble, clumsy` | *Startkaraktär*
    * *Bakgrund:* En gång i tiden var Sir Aldric kapten för Oakhavens kungliga garde, men efter att ha råkat rida rakt in i kungens prisbelönta pumpaodling under en parad blev han omplacerad till äventyrargillet. Trots sin buckliga och lätt gnisslande rustning är hans mod orubbligt. Han vägrar ta av sig hjälmen ens när han äter soppa, av rädsla för att någon ska känna igen honom.
    * *Passivt drag (Sköldmur):* Ger `+2 Def` till allierade som står direkt bredvid honom.

 2. **Rowan, "Vindviskaren"** | Klass: Bågskytt | Element: Vind | Taggar: `calm, observant` | *Startkaraktär*
    * *Bakgrund:* Uppvuxen i de dimmiga floddalarna kring Alderford lärde sig Rowan tidigt att läsa vädret i lövens prassel. Han lämnade sitt lugna liv som skogvaktare när mörka monster började driva bort djuren från skogarna. Han talar sällan i onödan, men när han väl spänner sin idegransbåge påstår han att vinden själv styr pilen mot målet.
    * *Passivt drag (Medvind):* Får `+10 % Hit` och `+10 % Avoid` om han inte flyttat sig under rundan.

 3. **Elowen, "Stjärnsångerskan"** | Klass: Prästinna | Element: Ljus | Taggar: `kind, naive` | *Startkaraktär*
    * *Bakgrund:* Elowen tillbringade hela sin uppväxt i ett avskilt kloster högt uppe i Sylvanors trädkronor. Hon gav sig ut på sin pilgrimsfärd för att hela Eldorias sår med ljusmagi, men hennes totala brist på lokalsinne gjorde att hon gick vilse redan efter tio minuter och råkade ansluta sig till spelarens trupp i tron att de var på väg till marknaden.
    * *Passivt drag (Mild Bris):* Helar `+3 HP` automatiskt till allierade inom 1 ruta i början av varje runda.

 4. **Thrainor, "Smedens Vrede"** | Klass: Bärsärk | Element: Eld | Taggar: `grumpy, loyal` | *Rekryteras i Story*
    * *Bakgrund:* Thrainor var en av Irondeeps mest lovande vapensmeder tills hans heta temperament satte stopp för karriären. När en adelsman klagade på vikten hos en stridsyxa testade Thrainor skärpan genom att klyva värdshusets ekbord mitt itu. Nu reser han med gillet för att hitta sällsynta metaller – och för att få utlopp för sin ilska på banditer istället för möbler.
    * *Passivt drag (Glödande Raseri):* Gör `+3 Skada` när hans egen HP är under 50 %.

 5. **Isolde, "Skymningsryttaren"** | Klass: Pegasusryttare | Element: Vatten | Taggar: `proud, noble` | *Rekryteras i Story*
    * *Bakgrund:* Som yngsta dotter i en stolt adelsfamilj från Highwatch förväntades Isolde gifta sig rikt, men hon rymde istället med sin bevingade springare, Cloudberry. Hon för sitt lansspel med aristokratisk elegans uppe bland molnen, även om hennes auktoritet ibland undermineras av att Cloudberry vägrar lyfta om han inte får krispiga morötter före strid.
    * *Passivt drag (Luftherravälde):* Får `+15 % Avoid` när hon befinner sig över vatten eller berg.

 6. **Pip, "Tärningstjuven"** | Klass: Tjuv | Element: Vind | Taggar: `greedy, funny` | *Hyrs i Taverna*
    * *Bakgrund:* Pip växte upp på bakgatorna i Oakhaven och försörjde sig genom att vinna guld av oförsiktiga legoknektar i tärningsspel. När skulderna till stadens tjuvgille blev för höga bestämde han sig för att "låna" en plats i äventyrarnas trupp. Han dyrkar upp låsta kistor på nolltid och hävdar bestämt att han bara "hittar" fiendernas mynt innan de tappar dem.
    * *Passivt drag (Falskspelare):* Får slå om *Ödets Tärning* en gång om han slår en 1:a (Fummel).

 7. **Morwen, "Askhäxan"** | Klass: Mörk Magiker | Element: Mörker | Taggar: `mysterious, sarcastic` | *Sidouppdrag*
    * *Bakgrund:* Ingen vet exakt hur gammal Morwen är, men hon har bott i en stuga vid kanten av Askländerna så länge någon kan minnas. I sällskap med sin enögda korp, Vax, studerar hon förbjudna skuggformler. Hon följer med laget mest av ren nyfikenhet och kommenterar gärna deras taktiska misstag med torr sarkasm.
    * *Passivt drag (Pyromani):* Hennes magi antänder gräs- och skogsrutor med dubbel räckvidd.

 8. **Garrick, "Järnmuren"** | Klass: General | Element: Jord | Taggar: `stoic, protective` | *Hyrs i Taverna*
    * *Bakgrund:* En veteran från otaliga gränskrig som bar samma tunga plåtrustning i trettio år tills den nästan vuxit fast i honom. Garrick talar med en röst som låter som två stenar som gnids mot varandra. Han har svurit en ed att ingen ung rekryt ska falla så länge han står kvar på benen – vilket han alltid gör, mest för att rustningen är för tung för att välta.
    * *Passivt drag (Orubblig):* Kan inte knuffas tillbaka och tar `-2 Skada` när han blir attackerad.

 9. **Brynja, "Sköldmön"** | Klass: Spjutkrigare | Element: Jord | Taggar: `fierce, loyal` | *Hyrs i Taverna*
    * *Bakgrund:* Född i en krigarklan högt uppe i Hammerfalls snötäckta pass. Brynja anser att ett ärr är det finaste smycke en krigare kan bära och samlar på bitar av krossade fiendesköldar som troféer. Trots sitt vilda stridsrop är hon djupt lojal och skulle utan tvekan kasta sig framför en pil för sina vänner.
    * *Passivt drag (Sköldbrytare):* Ger `+15 % Hit` mot fiender i tung rustning.

10. **Faelar, "Stormvävaren"** | Klass: Magiker | Element: Vind | Taggar: `arrogant, smart` | *Hyrs i Taverna*
    * *Bakgrund:* En briljant men odrägligt självgod akademiker från Sylvanors magiska torn. Faelar kan recitera trehundra vindbesvärjelser i sömnen och ser ner på alla som löser problem med svärd istället för intellekt. Hans största svaghet på fältet är dock att han vägrar strida utan sin silkesmantel och blir på uselt humör så fort det duggregnar.
    * *Passivt drag (Elementär Precision):* Gör `+2 Skada` när han har övertag i magitriangeln.

11. **Zara, "Ökenrosen"** | Klass: Svärdsmästare | Element: Eld | Taggar: `fierce, proud` | *Sidouppdrag*
    * *Bakgrund:* Zara var den obesegrade mästaren i Sunscorchs gladiatorarenor innan hon tröttnade på publikens jubel och gav sig ut i världen för att hitta en motståndare som faktiskt kan ge henne en match. Hennes svärdskonst är blixtsnabb och dansande, och hon ser varje strid som en konstform.
    * *Passivt drag (Duellant):* Får `+15 % Crit` när hon möter en ensam fiende utan allierade bredvid.

12. **Vespera, "Nattvinge"** | Klass: Wyvern-ryttare | Element: Mörker | Taggar: `mysterious, stoic` | *Rekryteras i Story*
    * *Bakgrund:* En tystlåten utbygdsjägare från Vael-Zars klippiga klyftor som lyckades tämja en vild, nattsvart wyvern vid namn Onyx. Tillsammans utgör de en skräckinjagande syn på himlen. Få vet dock att den fruktade draken Onyx är livrädd för små grodor och vägrar landa i närheten av träskmarker.
    * *Passivt drag (Skuggdyk):* Får `+2 Skada` när hon anfaller från en ruta med hög terrängbonus.

13. **Durnik, "Runsmidaren"** | Klass: Stridssmed (Yxa) | Element: Eld | Taggar: `greedy, grumpy` | *Hyrs i Taverna*
    * *Bakgrund:* Durnik är en resande dvärg som bär ett helt bärbart städ på ryggen tillsammans med sin stridsyxa. Han älskar två saker i livet: att gravera glödande eldrunor i stål och att räkna blanka guldmynt. Han reparerar gärna lagets utrustning mitt under pågående expedition, men skriver noggrant upp varje hammarslag på en nota.
    * *Passivt drag (Mästerhantverk):* Vapen han använder förlorar hållbarhet hälften så snabbt.

14. **Lyra, "Mossbäraren"** | Klass: Skogsvaktare (Båge) | Element: Jord | Taggar: `calm, kind` | *Hyrs i Taverna*
    * *Bakgrund:* Lyra tillbringar så mycket tid kamouflerad i buskar att fåglar ibland försöker bygga bo i hennes hår. Hon förstår sig betydligt bättre på växter och skogsdjur än på hovets etikettsregler, och använder specialgjorda pilar doppade i sövande örtsafter.
    * *Passivt drag (Skogens Barn):* Får dubbel försvars- och undvikandebonus när hon står i skogsterräng.

15. **Caelum, "Blixtledaren"** | Klass: Åskmagiker | Element: Vind | Taggar: `energetic, clumsy` | *Hyrs i Taverna*
    * *Bakgrund:* En ung och hyperaktiv lärling som råkade svälja en laddad åskkristall under ett experiment. Sedan dess sprakar det konstant om hans fingertoppar och hans hår står rakt upp i alla väder. Han är entusiastisk inför varje uppdrag, även om han ibland råkar ge sina lagkamrater en stöt när han klappar dem på axeln.
    * *Passivt drag (Överladdning):* Gör `+4 extra skada` mot fiender som står på blöta rutor.

16. **Soren, "Skuggsteget"** | Klass: Lönnmördare | Element: Mörker | Taggar: `calm, sarcastic` | *Sidouppdrag*
    * *Bakgrund:* Ingen i gillet minns vem som egentligen anställde Soren – han satt helt enkelt vid lägerelden en kväll och skalade ett äpple med en dolk. Han rör sig helt ljudlöst och dyker upp ur skuggorna precis när en strid håller på att vända, alltid med en syrlig kommentar redo.
    * *Passivt drag (Bakhåll):* Gör `+3 Skada` om fienden inte kan motattackera.

17. **Aurelia, "Solklingan"** | Klass: Helig Riddare | Element: Ljus | Taggar: `noble, energetic` | *Story – Rival/Partner med Aldric*
    * *Bakgrund:* Aldrics yngre och betydligt mer ambitiösa syster. Medan Aldric fick skulden för pumpaincidenten tog Aurelia examen med högsta betyg från riddarakademin. Hon ansluter sig till laget officiellt för att "rädda Eldoria", men i hemlighet mest för att bevisa att hon kan besegra fler fiender än sin storebror.
    * *Passivt drag (Syskonrivalitet):* Får `+10 % Hit` och `+2 Skada` när Aldric finns med på samma karta.

18. **Kaelen, "Frostspjutet"** | Klass: Lansriddare | Element: Vatten | Taggar: `stoic, kind` | *Hyrs i Taverna*
    * *Bakgrund:* En vandrande krigare från de kalla kustbyarna i norr vars spjut är smitt av evig glaciäris. Kaelen fungerar som lagets lugna ankare när paniken hotar att bryta ut; han kokar te efter varje strid och ser alltid till att alla har torra strumpor innan de slår läger.
    * *Passivt drag (Kyligt Lugn):* Skyddar angränsande allierade från kritiska träffar (`-15 % Enemy Crit`).

19. **Mirella, "Träskhäxan"** | Klass: Druid (Magi/Helare) | Element: Vatten | Taggar: `funny, mysterious` | *Sidouppdrag*
    * *Bakgrund:* Mirella driver ett litet apotek i dimmiga Whisperfen där hon brygger dekokter på självlysande svampar och grodyngel. Hennes drycker luktar som gammal sjöbotten och smakar ännu värre, men de kan läka ett svärdshugg på sekunder. Hon skrattar ofta åt sina egna skämt som ingen annan förstår.
    * *Passivt drag (Mirakelbrygd):* Läkedrycker som används av eller på Mirella helar `+50 %` mer HP.

20. **Malakor, "Den Ångrade"** | Klass: Nekromantiker | Element: Mörker | Taggar: `grumpy, smart` | *Sidouppdrag – Rival/Partner med Elowen*
    * *Bakgrund:* En före detta mörk kultledare som bestämde sig för att gå i pension och bli god efter att ha insett hur dåliga pensionsvillkoren var i ondskans tjänst. Han försöker genuint hjälpa till, men gamla vanor sitter i – när han nyser råkar han ibland väcka ett litet skelett till liv. Elowen har tagit som sitt livsuppdrag att "omvända" honom helt.
    * *Passivt drag (Livsugare):* Återfår `25 %` av den skada han utdelar som egen HP.

21. **Talia, "Myntkastaren"** | Klass: Bard / Taktiker | Element: Vind | Taggar: `greedy, energetic` | *Hyrs i Taverna*
    * *Bakgrund:* En karismatisk gatumusikant som upptäckte att hennes luta kunde ingjuta nytt mod i trötta soldater. Hon älskar äventyr nästan lika mycket som hon älskar att räkna lagets resekassa, och tar ut en liten "inspirationsavgift" i form av guld efter varje seger.
    * *Passivt drag (Guldvittring):* Ökar mängden guld som hittas efter strid med `+20 %`.

22. **Bram, "Tunnrullaren"** | Klass: Bärsärk | Element: Vatten | Taggar: `funny, naive` | *Hyrs i Taverna*
    * *Bakgrund:* Bram drev tidigare ett populärt värdshus i Alderford tills ett gäng troll förstörde hans vinkällare. Rasande grep han sin största järnbeslagna ekfatstunna som sköld och gav sig ut för att hämnas. Han är godhjärtad, superstark och bjuder alltid på en runda efter strid.
    * *Passivt drag (Ekfatssköld):* Får `+3 Def` när han blir attackerad på avstånd (pilbåge/magi).

23. **Seraphina, "Fenixfjädern"** | Klass: Eldmagiker | Element: Eld | Taggar: `proud, kind` | *Hyrs i Taverna*
    * *Bakgrund:* En dramatisk magiker som gärna håller långa tal om ljusets och eldens renande kraft innan hon kastar eldklot. Trots sin teatraliska framtoning har hon ett hjärta av guld och använder sina varma lågor för att hålla laget varmt under kalla nätter i De Vilda Bergen.
    * *Passivt drag (Inre Glöd):* Immun mot eldskada på brinnande terrängrutor och helas istället `+2 HP` där.

24. **Orin, "Stenhjärtat"** | Klass: Tung Kavallerist | Element: Jord | Taggar: `stoic, loyal` | *Hyrs i Taverna*
    * *Bakgrund:* En tystlåten väktare som red ut från Oakhaven för att spåra upp sin försvunne mentor. Han och hans stridshäst, Granite, rör sig som en enda enhet och plöjer rakt igenom fiendens led med kraften av ett jordskred.
    * *Passivt drag (Genombrott):* Gör `+2 Skada` om han har rört sig minst 3 rutor före attacken.

25. **Nyx, "Stjärnfall"** | Klass: Mörk Pegasus | Element: Mörker | Taggar: `mysterious, energetic` | *Hemligt sidouppdrag*
    * *Bakgrund:* En gåtfull ryttare klädd i stjärnbeströdda kläder som dyker upp under nattliga expeditioner. Nyx påstår att hon sett hela gillets öde utskrivet i natthimlen – inklusive varje tärningskast – och följer med dem för att se om de lyckas trotsa stjärnorna.
    * *Passivt drag (Ödets Gunst):* Startar varje strid med `2 laddningar` av *Ödets Tärning* istället för 1.

### 6.3 Utrustning, Förrådskista (Convoy), Marknader & Crafting

* **Utrustningsplatser per karaktär:**

  1. Vapen (har hållbarhet/Durability som minskar vid användning)

  2. Rustning (Armor)

  3. Ring (ger passiva effekter, t.ex. +2 Speed eller motstånd mot ett element)

  4. Halsband (ger t.ex. +15 % XP eller extra Fate Dice-tur)

  5. 3 platser för förbrukningsvaror (Heldrycker, Motgift, Nycklar, Vapenolja, Master Seals).

* **Förrådskistan (The Convoy):** Ett gemensamt lager (upp till 200 platser) tillgängligt i Oakhaven, vid fältläger och under Battle Prep. Om en karaktärs ryggsäck är full när den hittar ett föremål i en kista skickas det automatiskt till Förrådskistan.

* **Crafting & Smedja:**

  * **Oakhaven (Huvudbasen):** Här finns den stora smedjan där spelaren använder material från dungeons (Järnmalm, Mithril, Drakfjäll, Elementkristaller) för att smida nya vapen, smycken och uppgradera utrustning (`+1` till `+5`).

  * **Fältläger (Campfires):** På världskartan och mellan våningar i djupa dungeons kan spelaren slå läger för att **reparera vapens hållbarhet**, brygga enkla läkedrycker, se **Support-dialoger** och byta utrustning via Förrådskistan.

## 7. Slumpgenererade Dungeons, Skalning & Sidouppdrag

* **Fiendeskalning (Dynamic Enemy Scaling):** Fiendernas nivå i slumpgenererade dungeons och sidouppdrag beräknas dynamiskt utifrån medelnivån på spelarens utvalda trupp (`AvgPartyLevel +/- 1`), så att innehållet alltid förblir utmanande och relevant.

* **Dungeons & Flyktmekanik (Retreat):** Består av 3–5 våningar med stigande svårighetsgrad. Kartlayout, fiender, fällor och skattkistor slumpgenereras. Mellan våningarna kan spelaren slå läger eller avsluta expeditionen. Om spelaren håller på att bli utplånad mitt i en strid finns en **"Retreat / Fly"-knapp** i stridsmenyn som avbryter striden och teleporterar laget tillbaka till närmaste stad (mot att spelaren tappar det ofärdiga dungeon-bytet och en mindre summa guld), vilket förhindrar mjuklåsning (soft-locks).

* **Raids:** Svåra boss-strider mot gigantiska monster (som tar upp 2x2 rutor på rutnätet) som kräver att spelaren utnyttjar vapentriangeln och element-resonans.

* **Sidouppdrag (Bounties):** Oändligt flöde av slumpgenererade uppdrag från tavernans anslagstavla (t.ex. *Eskortera handelsman*, *Rensa banditläger*, *Överlev i 6 rundor*).

## 8. Inställningar, Ljud & Inbyggd Spelguide

Under en lättåtkomlig **Inställningar / Meny-knapp** (kugghjulsikon i övre hörnet) ska följande finnas:

### 8.1 Ljud & Visuella Inställningar

* **Ljudeffekter (SFX):** På / Av samt volymreglage (Web Audio-ljud för svärdshugg, tärningsslag, menyklick och level-up).

* **Bakgrundsmusik (BGM):** På / Av samt volymreglage (enkel chiptune-slinga för världskarta respektive strid).

* **Animationshastighet:** Normal / Snabb / Hoppa över stridsanimationer.

* **Tillgänglighetsval:** Högkontrastläge, Färgblindhetsmönster (på/av), Minska rörelse (`prefers-reduced-motion` override).

* **Språkbyte:** Svenska / Engelska (med automatisk detektering av `Europe/Stockholm` eller `sv` vid start).

### 8.2 Inbyggd Spelguide (Codex / How to Play)

En flikbaserad, sökbar eller lättbläddrad handbok direkt inne i spelet (tillgänglig både från huvudmenyn och under pågående strid) som förklarar:

1. **Grunderna & Strid:** Hur Battle Prep, faser, förflyttning, motattacker, dubbelattacker (`Speed +4`), Stridsprognos och Danger Zone fungerar.

2. **Vapen- & Magitriangeln:** Visuell tabell som visar vad som slår vad.

3. **Element & Terräng:** Hur eld, vatten, vind och jord samspelar med terrängen.

4. **Tärningar & Spelledaren:** Hur D20-resor och *Ödets Tärning* fungerar.

5. **Progression, Crafting & Support:** Hur XP/Klassuppgradering (`Master Seal`), vapenhållbarhet, Förrådskistan, fältläger och karaktärsrelationer (C/B/A-rank) fungerar.

## 9. Språkstöd (i18n), Sparfunktioner, PWA & WCAG 2.x

* **Lokalisering:** All UI-text, spelguide, dialoger, karaktärernas lore och vapenbeskrivningar ligger i `locales/sv.json` och `locales/en.json`. Spelets titel **Fates of Eldoria** ska förbli på engelska i båda filerna.

* **Sparning (`localStorage` + JSON):** Auto-save i `localStorage` efter varje drag/händelse. Export till nedladdningsbar `.json`-fil samt import med validering.

* **PWA (Offline):** Komplett `manifest.json` och `sw.js` (*Cache-First*) så att spelet kan installeras på hemskärmen och spelas 100 % offline.

* **Responsiv Design:** Mobile-first med `100dvh`, minst `44x44px` touch-ytor, pinch-to-zoom/pan på rutnätet i porträttläge och sidopaneler på desktop/landskap.

* **WCAG 2.1 / 2.2 AA:** Full tangentbordsnavigering (`WASD`/pilar, `Enter`, `Esc`), `aria-label` på samtliga rutnätsrutor och enheter, `aria-live="polite"` för tärningsslag och stridsresultat, minst `4.5:1` färgkontrast samt mönster/ikoner utöver färg för att visa räckvidd och vapenövertag.