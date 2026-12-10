/* Svenska gränssnittstexter för Fates of Eldoria (spelets titel översätts aldrig).
   Namn på klasser, föremål, skills och karaktärernas bakgrund ligger i data.sv.js. */
(window.FOE = window.FOE || {}).locales = window.FOE.locales || {};
window.FOE.locales.sv = {
  "meta": {
    "gameTitle": "Fates of Eldoria",
    "languageName": "Svenska"
  },
  "a11y": {
    "skipToContent": "Hoppa till innehållet"
  },
  "title": {
    "tagline": "Ett taktiskt rollspel där ödet avgörs av tärningen",
    "sceneDescription": "Tre hjältar vilar vid en lägereld i skymningen, med Oakhavens slott i bakgrunden."
  },
  "menu": {
    "label": "Huvudmeny",
    "continue": "Fortsätt",
    "newGame": "Nytt äventyr",
    "codex": "Spelguide",
    "settings": "Inställningar"
  },
  "topbar": {
    "openGuide": "Öppna spelguiden",
    "toTitle": "Till huvudmenyn"
  },
  "gm": {
    "title": "Spelledaren",
    "greetings": [
      "Välkomna, äventyrare! Slå er ner vid lägerelden. Ikväll skriver vi Eldorias öde – med tärningar, givetvis.",
      "Ah, nya hjältar. Ta en tärning, vilken som helst. Nej, inte den där – den är förbannad.",
      "Sir Aldric har redan tappat hjälmen i soppan. Det lovar gott för kvällens kampanj."
    ],
    "newGame": "Ett nytt äventyr! Hjältarna samlas i Oakhaven. Världskartan ritar jag fortfarande på, så under tiden kan ni se över truppen.",
    "welcomeBack": "Välkomna tillbaka! Truppen väntar i Oakhaven, precis där ni lämnade den.",
    "imported": "En sparfil från fjärran trakter! Jag har lagt in den i kampanjboken.",
    "party": "Kika gärna i förrådskistan. Pip svär att han inte har varit i den.",
    "loadFailed": "Kampanjboken gick inte att läsa. Någon har spillt mjöd på den, misstänker jag."
  },
  "dice": {
    "rollD20": "Slå D20",
    "rolling": "Tärningen rullar…",
    "result": "Du slog {value} på D20. {outcome}",
    "outcomes": {
      "ambush": "Bakhåll! Vapnen fram!",
      "event": "En händelse väntar längs vägen.",
      "calm": "En lugn resa. Hjältarna får lite erfarenhet.",
      "lucky": "Lyckokast! Något glimmar i diket…"
    },
    "gm": {
      "crit": "EN NATURLIG TJUGA! Bardet kommer att sjunga om det här i generationer!",
      "fumble": "En etta… Någon halkade på en banan. I en skog. Jag ställer inga frågor.",
      "ambush": "Buskarna prasslar misstänkt. Och buskar brukar inte bära yxor.",
      "event": "En trasig vagn blockerar vägen. Kusken ser… nästan för hjälplös ut.",
      "calm": "Fågelkvitter, solsken, inga monster. Misstänkt tråkigt, men jag tar det.",
      "lucky": "Ni snubblar över en gömd kista. Pip påstår förstås att han ”hittade” den först."
    }
  },
  "newGame": {
    "title": "Nytt äventyr",
    "intro": "Välj spelläge. Det går inte att byta senare.",
    "classic": "Classic",
    "classicDesc": "Permadeath: fallna hjältar dör och försvinner ur rostern.",
    "casual": "Casual",
    "casualDesc": "Fallna hjältar återvänder efter striden.",
    "overwrite": "Det finns redan ett sparat äventyr. Det skrivs över när du startar ett nytt. Exportera det först om du vill behålla det.",
    "start": "Starta äventyret",
    "started": "Ett nytt äventyr har startat i läget {mode}."
  },
  "modes": {
    "classic": "Classic",
    "casual": "Casual"
  },
  "times": {
    "dawn": "Gryning",
    "day": "Dag",
    "dusk": "Skymning",
    "night": "Natt"
  },
  "weather": {
    "clear": "Klart",
    "rain": "Regn",
    "fog": "Dimma",
    "snow": "Snöstorm"
  },
  "party": {
    "title": "Truppen",
    "heroes": "Hjältar",
    "activeParty": "Aktiv trupp {count} / {max}",
    "inParty": "I aktiva truppen",
    "dayInfo": "Dag {day} · {time}",
    "gold": "{gold} G",
    "goldLabel": "Guld",
    "levelClass": "Nivå {level} {className}",
    "tier": "Tier {tier}",
    "element": "Element: {element}",
    "xp": "XP {xp} / {max}",
    "xpCapped": "Nivå 20 – kräver klassbyte",
    "xpMax": "Maxnivå",
    "promotionReady": "Kan byta klass med Master Seal: {classes}",
    "statsHeading": "Stats",
    "lore": "Bakgrund",
    "tabsLabel": "Karaktärsvy",
    "tabEquipment": "Utrustning",
    "tabSkills": "Färdigheter",
    "equipmentHeading": "Utrustning",
    "consumablesHeading": "Förbrukningsvaror",
    "convoyHeading": "Förrådskista",
    "convoyCount": "{count} / {max}",
    "convoyEmpty": "Kistan är tom.",
    "convoyNoFit": "Inget i kistan passar den här platsen.",
    "materialsHeading": "Material",
    "materialsEmpty": "Inga material ännu.",
    "slotHint": "Välj en plats eller ett föremål. Klicka igen eller tryck Utrusta för att utrusta.",
    "slotSelected": "{slot} vald. Välj ett föremål ur förrådskistan.",
    "empty": "Tom",
    "unequip": "Ta av",
    "equipped": "{name} utrustade {item}.",
    "unequipped": "{item} lades i förrådskistan.",
    "personalSkill": "Personlig passiv skill",
    "weaponRanks": "Vapenbehärskning",
    "rankProgress": "{type}: rank {rank}",
    "skillsEquippedHeading": "Aktiva passiva skills",
    "skillsAvailableHeading": "Tillgängliga passiva skills",
    "signatureLocked": "Signatur – låst",
    "slotA": "Slot A",
    "slotB": "Slot B",
    "skillHint": "Välj en skill och tryck Utrusta (eller klicka igen). Den hamnar i markerad slot.",
    "skillEquipped": "{skill} placerades i {slot}.",
    "skillRemoved": "{slot} är nu tom.",
    "skillActive": "Utrustad",
    "skillTabClass": "Klass",
    "skillTabCamp": "Läger",
    "skillTabElement": "Element ({element})",
    "skillTabAll": "Alla",
    "skillsNone": "Inga skills i den här kategorin.",
    "heroTitle": "{name}, {epithet}",
    "subtitle": "Nivå {level} {className} | Element: {element}",
    "actEquip": "Utrusta",
    "actUnequipItem": "Ta av",
    "actUnequipSkill": "Avaktivera",
    "actReset": "Återställ",
    "actBack": "Tillbaka",
    "resetDone": "Ändringarna sedan du öppnade truppen har ångrats.",
    "nothingToReset": "Det finns inga ändringar att ångra.",
    "selectFirst": "Välj något att utrusta först.",
    "selectSlotFirst": "Välj en plats med något i först.",
    "itemSelected": "{item} är vald. Tryck Utrusta eller klicka igen.",
    "fits": "Passar {slot}.",
    "targetSlot": "Hamnar i {slot}.",
    "skillSelected": "{skill} är vald. Tryck Utrusta eller klicka igen.",
    "slotEquippedKicker": "Utrustad – {slot}",
    "slotEmptyKicker": "Tom – {slot}",
    "rankLine": "{type}: {rank}",
    "emptyCell": "Tom plats",
    "unlockAt": "Låses upp: {text}"
  },
  "slots": {
    "weapon": "Vapen",
    "shield": "Sköld/Fokus",
    "armor": "Rustning",
    "ring": "Ring",
    "necklace": "Halsband",
    "consumable": "Förbrukningsplats {n}"
  },
  "equip": {
    "reasons": {
      "wrongType": "Klassen kan inte använda den vapentypen.",
      "rankTooLow": "Kräver vapenrank {rank}.",
      "noShield": "Klassen kan inte bära sköld.",
      "noFocus": "Klassen kan inte använda fokus.",
      "tooHeavy": "Rustningen är för tung för klassen.",
      "notEquippable": "Föremålet kan inte utrustas.",
      "convoyFull": "Förrådskistan är full.",
      "locked": "Skillen är inte upplåst ännu.",
      "missing": "Föremålet finns inte längre i kistan.",
      "empty": "Platsen är redan tom.",
      "badSlot": "Ogiltig plats."
    }
  },
  "stats": {
    "hp": "HP", "str": "STR", "mag": "MAG", "skl": "SKILL", "spd": "SPD", "lck": "LCK",
    "def": "DEF", "res": "RES", "mov": "MOVE", "atk": "ATK", "hit": "HIT", "crit": "CRIT", "avoid": "AVOID"
  },
  "statsLong": {
    "hp": "Hälsa", "str": "Styrka", "mag": "Magi", "skl": "Skicklighet", "spd": "Snabbhet", "lck": "Tur",
    "def": "Försvar", "res": "Motstånd", "mov": "Förflyttning", "atk": "Attack", "hit": "Träffchans",
    "crit": "Kritisk träff", "avoid": "Undvikande"
  },
  "itemInfo": {
    "mt": "Mt {value}",
    "hit": "Hit {value}",
    "crit": "Crit {value}",
    "range": "Räckvidd {min}–{max}",
    "rangeSingle": "Räckvidd {min}",
    "rangeMag": "Räckvidd 1–MAG/2",
    "uses": "{uses}/{max}",
    "rank": "Rank {rank}",
    "heal": "Helar {value} HP",
    "effective": "3x mot flygande",
    "quantity": "×{qty}",
    "bonus": "{sign}{value} {stat}"
  },
  "settings": {
    "open": "Öppna inställningar",
    "title": "Inställningar",
    "tabsLabel": "Inställningskategorier",
    "tabAudio": "Ljud & musik",
    "tabGraphics": "Grafik",
    "tabGuide": "Spelguide",
    "tabLanguage": "Språk",
    "tabSave": "Spara",
    "audio": "Ljud & musik",
    "music": "Musik",
    "musicVolume": "Musikvolym",
    "sfx": "Ljudeffekter",
    "sfxVolume": "Volym ljudeffekter",
    "voice": "Röst",
    "voiceDesc": "Röst-bleeps i dialoger",
    "dice": "Tärningsljud",
    "diceDesc": "Ljud när tärningar rullar",
    "on": "PÅ",
    "off": "AV",
    "muteAll": "Stäng av allt ljud",
    "unmuteAll": "Slå på ljudet",
    "graphics": "Grafik",
    "animationSpeed": "Animationshastighet",
    "speedNormal": "Normal",
    "speedFast": "Snabb",
    "speedSkip": "Hoppa över stridsanimationer",
    "highContrast": "Högkontrastläge",
    "colorblind": "Färgblindhetsmönster",
    "reduceMotion": "Minska rörelse",
    "motionSystem": "Följ systemet",
    "motionOn": "På",
    "motionOff": "Av",
    "language": "Språk",
    "languageDesc": "Namn på platser och karaktärer är desamma i båda språken.",
    "saveClose": "Spara & stäng",
    "export": "Exportera spara (.json)",
    "import": "Importera spara",
    "back": "Tillbaka",
    "saved": "Inställningarna har sparats.",
    "reverted": "Ändringarna ångrades."
  },
  "save": {
    "heading": "Sparfil",
    "autosaveInfo": "Spelet sparas automatiskt i webbläsaren efter varje händelse. Exportera en .json-fil för att flytta äventyret till en annan enhet eller ha en egen kopia.",
    "current": "Nuvarande äventyr",
    "summary": "{mode} · Dag {day} · {heroes} hjältar · {gold} G",
    "lastSaved": "Senast sparat: {time}",
    "noSave": "Inget sparat äventyr ännu.",
    "delete": "Radera sparat äventyr",
    "deleteConfirm": "Vill du radera det sparade äventyret? Det går inte att ångra. Exportera först om du vill ha en kopia.",
    "deleted": "Det sparade äventyret har raderats.",
    "exported": "Sparfilen {file} har laddats ned.",
    "exportNone": "Det finns inget äventyr att exportera ännu.",
    "importConfirm": "Den importerade sparfilen ersätter ditt nuvarande äventyr. Vill du fortsätta?",
    "imported": "Sparfilen har importerats.",
    "storageUnavailable": "Webbläsaren tillåter inte lokal lagring här. Exportera äventyret regelbundet så att du inte förlorar det.",
    "errors": {
      "noFile": "Ingen fil valdes.",
      "tooLarge": "Filen är för stor för att vara en sparfil.",
      "unreadable": "Filen kunde inte läsas.",
      "notJson": "Filen är inte giltig JSON.",
      "notASave": "Filen är inte en sparfil från Fates of Eldoria.",
      "tooNew": "Sparfilen kommer från en nyare version av spelet.",
      "invalid": "Sparfilen är skadad eller har ändrats och kan inte läsas in.",
      "noSave": "Det finns inget sparat äventyr."
    }
  },
  "guide": {
    "heading": "Spelguide",
    "triangleTitle": "Vapentriangeln",
    "triangleText": "Svärd slår yxa, yxa slår lans och lans slår svärd. Övertag ger +20 % Hit och +20 % skada, underläge lika mycket minus.",
    "magicTitle": "Magitriangeln",
    "magicText": "Anima (eld, vind, åska) slår ljus, ljus slår mörker och mörker slår anima.",
    "bowTitle": "Pilbågar",
    "bowText": "Bågar skjuter på 2–3 rutor och gör 3x vapenskada mot flygande enheter, men kan inte motattackera på 1 ruta.",
    "fateTitle": "Ödets Tärning (D20)",
    "fateText": "Varje hjälte har 1 laddning per strid. En naturlig 20 ger +50 % skada och en garanterad dubbelattack. En 1:a är ett fummel: vapnet tappas.",
    "travelTitle": "Resetärningen",
    "travelText": "När truppen reser slås en D20: 1–4 bakhåll, 5–10 händelse, 11–16 lugn resa och 17–20 lyckokast.",
    "levelTitle": "Nivåer och klassbyte",
    "levelText": "100 XP ger en ny nivå. Från nivå 10 kan en hjälte byta till en Tier 2-klass med en Master Seal. På nivå 20 stannar XP:n tills klassbytet är gjort. Maxnivån är 40.",
    "more": "Den fullständiga spelguiden byggs ut i ett senare steg."
  },
  "confirm": {
    "title": "Bekräfta"
  },
  "common": {
    "close": "Stäng",
    "done": "Klar",
    "yes": "Ja",
    "no": "Nej",
    "cancel": "Avbryt",
    "confirm": "Bekräfta",
    "back": "Tillbaka"
  },
  "footer": {
    "version": "Version",
    "online": "Online",
    "offline": "Offline",
    "offlineReady": "Spelet är nu sparat för offline-spel."
  }
};
