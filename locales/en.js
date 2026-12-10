/* English UI texts for Fates of Eldoria (the game title is never translated).
   Names of classes, items, skills and character backgrounds live in data.en.js. */
(window.FOE = window.FOE || {}).locales = window.FOE.locales || {};
window.FOE.locales.en = {
  "meta": {
    "gameTitle": "Fates of Eldoria",
    "languageName": "English"
  },
  "a11y": {
    "skipToContent": "Skip to content"
  },
  "title": {
    "tagline": "A tactical RPG where fate is decided by the dice",
    "sceneDescription": "Three heroes rest by a campfire at dusk, with the castle of Oakhaven in the background."
  },
  "menu": {
    "label": "Main menu",
    "continue": "Continue",
    "newGame": "New adventure",
    "codex": "Game guide",
    "settings": "Settings"
  },
  "topbar": {
    "openGuide": "Open the game guide",
    "toTitle": "Back to the main menu"
  },
  "gm": {
    "title": "The Game Master",
    "greetings": [
      "Welcome, adventurers! Pull up a log by the fire. Tonight we write the fate of Eldoria – with dice, naturally.",
      "Ah, fresh heroes. Pick a die, any die. No, not that one – that one is cursed.",
      "Sir Aldric has already dropped his helmet in the soup. Tonight's campaign is off to a promising start."
    ],
    "newGame": "A new adventure! The heroes gather in Oakhaven. I'm still drawing the world map, so meanwhile you can look over the party.",
    "welcomeBack": "Welcome back! The party is waiting in Oakhaven, right where you left it.",
    "imported": "A save from distant lands! I've copied it into the campaign book.",
    "party": "Do peek into the convoy. Pip swears he hasn't been in it.",
    "loadFailed": "The campaign book can't be read. Someone spilled mead on it, I suspect."
  },
  "dice": {
    "rollD20": "Roll D20",
    "rolling": "The die is rolling…",
    "result": "You rolled {value} on the D20. {outcome}",
    "outcomes": {
      "ambush": "Ambush! Weapons out!",
      "event": "An event awaits along the road.",
      "calm": "A calm journey. The heroes gain a little experience.",
      "lucky": "Lucky roll! Something glitters in the ditch…"
    },
    "gm": {
      "crit": "A NATURAL TWENTY! The bards will sing of this for generations!",
      "fumble": "A one… Someone slipped on a banana. In a forest. I'm not asking questions.",
      "ambush": "The bushes rustle suspiciously. And bushes don't usually carry axes.",
      "event": "A broken wagon blocks the road. The driver looks… almost too helpless.",
      "calm": "Birdsong, sunshine, no monsters. Suspiciously boring, but I'll allow it.",
      "lucky": "You stumble upon a hidden chest. Pip, of course, claims he \"found\" it first."
    }
  },
  "newGame": {
    "title": "New adventure",
    "intro": "Choose a game mode. It cannot be changed later.",
    "classic": "Classic",
    "classicDesc": "Permadeath: fallen heroes die and leave the roster.",
    "casual": "Casual",
    "casualDesc": "Fallen heroes return after the battle.",
    "overwrite": "There is already a saved adventure. It will be overwritten when you start a new one. Export it first if you want to keep it.",
    "start": "Start the adventure",
    "started": "A new adventure has started in {mode} mode."
  },
  "modes": {
    "classic": "Classic",
    "casual": "Casual"
  },
  "times": {
    "dawn": "Dawn",
    "day": "Day",
    "dusk": "Dusk",
    "night": "Night"
  },
  "weather": {
    "clear": "Clear",
    "rain": "Rain",
    "fog": "Fog",
    "snow": "Snowstorm"
  },
  "party": {
    "title": "The Party",
    "heroes": "Heroes",
    "activeParty": "Active party {count} / {max}",
    "inParty": "In the active party",
    "dayInfo": "Day {day} · {time}",
    "gold": "{gold} G",
    "goldLabel": "Gold",
    "levelClass": "Level {level} {className}",
    "tier": "Tier {tier}",
    "element": "Element: {element}",
    "xp": "XP {xp} / {max}",
    "xpCapped": "Level 20 – class change required",
    "xpMax": "Max level",
    "promotionReady": "Can change class with a Master Seal: {classes}",
    "statsHeading": "Stats",
    "lore": "Background",
    "tabsLabel": "Character view",
    "tabEquipment": "Equipment",
    "tabSkills": "Skills",
    "equipmentHeading": "Equipment",
    "consumablesHeading": "Consumables",
    "convoyHeading": "Convoy",
    "convoyCount": "{count} / {max}",
    "convoyEmpty": "The convoy is empty.",
    "convoyNoFit": "Nothing in the convoy fits this slot.",
    "materialsHeading": "Materials",
    "materialsEmpty": "No materials yet.",
    "slotHint": "Choose a slot or an item. Click again or press Equip to equip it.",
    "slotSelected": "{slot} selected. Choose an item from the convoy.",
    "empty": "Empty",
    "unequip": "Unequip",
    "equipped": "{name} equipped {item}.",
    "unequipped": "{item} was put in the convoy.",
    "personalSkill": "Personal passive skill",
    "weaponRanks": "Weapon proficiency",
    "rankProgress": "{type}: rank {rank}",
    "skillsEquippedHeading": "Equipped passive skills",
    "skillsAvailableHeading": "Available passive skills",
    "signatureLocked": "Signature – locked",
    "slotA": "Slot A",
    "slotB": "Slot B",
    "skillHint": "Choose a skill and press Equip (or click it again). It goes into the highlighted slot.",
    "skillEquipped": "{skill} was placed in {slot}.",
    "skillRemoved": "{slot} is now empty.",
    "skillActive": "Equipped",
    "skillTabClass": "Class",
    "skillTabCamp": "Camp",
    "skillTabElement": "Element ({element})",
    "skillTabAll": "All",
    "skillsNone": "No skills in this category.",
    "heroTitle": "{name}, {epithet}",
    "subtitle": "Level {level} {className} | Element: {element}",
    "actEquip": "Equip",
    "actUnequipItem": "Unequip",
    "actUnequipSkill": "Unequip",
    "actReset": "Reset",
    "actBack": "Back",
    "resetDone": "Changes since you opened the party were undone.",
    "nothingToReset": "There are no changes to undo.",
    "selectFirst": "Choose something to equip first.",
    "selectSlotFirst": "Choose a slot that holds something first.",
    "itemSelected": "{item} selected. Press Equip or click it again.",
    "fits": "Fits {slot}.",
    "targetSlot": "Goes into {slot}.",
    "skillSelected": "{skill} selected. Press Equip or click it again.",
    "slotEquippedKicker": "Equipped – {slot}",
    "slotEmptyKicker": "Empty – {slot}",
    "rankLine": "{type}: {rank}",
    "emptyCell": "Empty slot",
    "unlockAt": "Unlocks: {text}"
  },
  "slots": {
    "weapon": "Weapon",
    "shield": "Shield/Focus",
    "armor": "Armor",
    "ring": "Ring",
    "necklace": "Necklace",
    "consumable": "Consumable slot {n}"
  },
  "equip": {
    "reasons": {
      "wrongType": "This class cannot use that weapon type.",
      "rankTooLow": "Requires weapon rank {rank}.",
      "noShield": "This class cannot carry a shield.",
      "noFocus": "This class cannot use a focus.",
      "tooHeavy": "This armor is too heavy for the class.",
      "notEquippable": "This item cannot be equipped.",
      "convoyFull": "The convoy is full.",
      "locked": "This skill is not unlocked yet.",
      "missing": "The item is no longer in the convoy.",
      "empty": "The slot is already empty.",
      "badSlot": "Invalid slot."
    }
  },
  "stats": {
    "hp": "HP", "str": "STR", "mag": "MAG", "skl": "SKILL", "spd": "SPD", "lck": "LCK",
    "def": "DEF", "res": "RES", "mov": "MOVE", "atk": "ATK", "hit": "HIT", "crit": "CRIT", "avoid": "AVOID"
  },
  "statsLong": {
    "hp": "Hit points", "str": "Strength", "mag": "Magic", "skl": "Skill", "spd": "Speed", "lck": "Luck",
    "def": "Defense", "res": "Resistance", "mov": "Movement", "atk": "Attack", "hit": "Hit rate",
    "crit": "Critical rate", "avoid": "Avoid"
  },
  "itemInfo": {
    "mt": "Mt {value}",
    "hit": "Hit {value}",
    "crit": "Crit {value}",
    "range": "Range {min}–{max}",
    "rangeSingle": "Range {min}",
    "rangeMag": "Range 1–MAG/2",
    "uses": "{uses}/{max}",
    "rank": "Rank {rank}",
    "heal": "Heals {value} HP",
    "effective": "3x vs flying",
    "quantity": "×{qty}",
    "bonus": "{sign}{value} {stat}"
  },
  "settings": {
    "open": "Open settings",
    "title": "Settings",
    "tabsLabel": "Settings categories",
    "tabAudio": "Audio & music",
    "tabGraphics": "Graphics",
    "tabGuide": "Game guide",
    "tabLanguage": "Language",
    "tabSave": "Save",
    "audio": "Audio & music",
    "music": "Music",
    "musicVolume": "Music volume",
    "sfx": "Sound effects",
    "sfxVolume": "Sound effects volume",
    "voice": "Voice",
    "voiceDesc": "Dialogue bleeps",
    "dice": "Dice sounds",
    "diceDesc": "Sound when dice roll",
    "on": "ON",
    "off": "OFF",
    "muteAll": "Mute all sound",
    "unmuteAll": "Unmute sound",
    "graphics": "Graphics",
    "animationSpeed": "Animation speed",
    "speedNormal": "Normal",
    "speedFast": "Fast",
    "speedSkip": "Skip battle animations",
    "highContrast": "High contrast mode",
    "colorblind": "Colorblind patterns",
    "reduceMotion": "Reduce motion",
    "motionSystem": "Follow system",
    "motionOn": "On",
    "motionOff": "Off",
    "language": "Language",
    "languageDesc": "Names of places and characters are the same in both languages.",
    "saveClose": "Save & close",
    "export": "Export save (.json)",
    "import": "Import save",
    "back": "Back",
    "saved": "Settings saved.",
    "reverted": "Changes were undone."
  },
  "save": {
    "heading": "Save file",
    "autosaveInfo": "The game saves automatically in the browser after every event. Export a .json file to move your adventure to another device or keep your own copy.",
    "current": "Current adventure",
    "summary": "{mode} · Day {day} · {heroes} heroes · {gold} G",
    "lastSaved": "Last saved: {time}",
    "noSave": "No saved adventure yet.",
    "delete": "Delete saved adventure",
    "deleteConfirm": "Delete the saved adventure? This cannot be undone. Export it first if you want a copy.",
    "deleted": "The saved adventure has been deleted.",
    "exported": "The save file {file} has been downloaded.",
    "exportNone": "There is no adventure to export yet.",
    "importConfirm": "The imported save will replace your current adventure. Continue?",
    "imported": "The save file has been imported.",
    "storageUnavailable": "This browser does not allow local storage here. Export your adventure regularly so you don't lose it.",
    "errors": {
      "noFile": "No file was selected.",
      "tooLarge": "The file is too large to be a save file.",
      "unreadable": "The file could not be read.",
      "notJson": "The file is not valid JSON.",
      "notASave": "The file is not a Fates of Eldoria save file.",
      "tooNew": "The save file comes from a newer version of the game.",
      "invalid": "The save file is damaged or has been modified and cannot be loaded.",
      "noSave": "There is no saved adventure."
    }
  },
  "guide": {
    "heading": "Game guide",
    "triangleTitle": "The weapon triangle",
    "triangleText": "Sword beats axe, axe beats lance and lance beats sword. Advantage gives +20% Hit and +20% damage; disadvantage the same as a penalty.",
    "magicTitle": "The magic triangle",
    "magicText": "Anima (fire, wind, thunder) beats light, light beats dark and dark beats anima.",
    "bowTitle": "Bows",
    "bowText": "Bows shoot at 2–3 tiles and deal 3x weapon damage to flying units, but cannot counterattack at 1 tile.",
    "fateTitle": "Fate Die (D20)",
    "fateText": "Every hero has 1 charge per battle. A natural 20 gives +50% damage and a guaranteed double attack. A 1 is a fumble: the weapon is dropped.",
    "travelTitle": "The travel die",
    "travelText": "When the party travels, a D20 is rolled: 1–4 ambush, 5–10 event, 11–16 calm journey and 17–20 lucky find.",
    "levelTitle": "Levels and class change",
    "levelText": "100 XP grants a new level. From level 10 a hero can change to a Tier 2 class with a Master Seal. At level 20, XP stops until the class change is made. The level cap is 40.",
    "more": "The full game guide will be expanded in a later step."
  },
  "confirm": {
    "title": "Confirm"
  },
  "common": {
    "close": "Close",
    "done": "Done",
    "yes": "Yes",
    "no": "No",
    "cancel": "Cancel",
    "confirm": "Confirm",
    "back": "Back"
  },
  "footer": {
    "version": "Version",
    "online": "Online",
    "offline": "Offline",
    "offlineReady": "The game is now cached for offline play."
  }
};
