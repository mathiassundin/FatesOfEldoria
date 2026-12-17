/* English UI texts for Fates of Eldoria (the game title is never translated).
   Names of classes, items, skills and character backgrounds live in data.en.js. */
(window.FOE = window.FOE || {}).locales = window.FOE.locales || {};
window.FOE.locales.en = {
  "chronicle": {
    "unlocked": "Chronicle of Fate",
    "count": "{n} of {total} achievements. The chronicle spans all adventures.",
    "locked": "Not achieved yet.",
    "when": "Achieved on day {day} ({date}).",
    "whenDate": "Achieved {date}.",
    "bestiary": {
      "count": "Met {n} of {total} enemies. The bestiary spans all adventures and fills as the party meets new enemies.",
      "unknown": "Unknown enemy",
      "unknownText": "Not met yet.",
      "line": "{cls} · {element} · from level {level}",
      "weapon": "Weapon: {weapon}",
      "defeated": "Defeated: {n}",
      "boss": "Boss",
      "giant": "Giant ({n}×{n} tiles)"
    },
    "ach": {
      "first_victory": {
        "title": "First Victory",
        "text": "Win a battle."
      },
      "prologue": {
        "title": "The Road to Alderford",
        "text": "Complete the prologue."
      },
      "first_seal": {
        "title": "The First Seal",
        "text": "Save one of the five Seals."
      },
      "three_seals": {
        "title": "Halfway to Dawn",
        "text": "Save three Seals."
      },
      "all_seals": {
        "title": "The Five Seals",
        "text": "Defeat the Master and save Eldoria."
      },
      "classic_hero": {
        "title": "No Second Chances",
        "text": "Finish the story in Classic."
      },
      "promoted": {
        "title": "A New Calling",
        "text": "Promote a hero to a Tier 2 class."
      },
      "bond_a": {
        "title": "Friends for Life",
        "text": "Reach an A-rank bond between two heroes."
      },
      "full_guild": {
        "title": "A Full Guild",
        "text": "Have 15 heroes in the guild."
      },
      "seven_fates": {
        "title": "Seven Fates",
        "text": "Recruit all seven heroes who have a quest of their own – even the one only seen in the stars."
      },
      "bounty_hunter": {
        "title": "Bounty Hunter",
        "text": "Complete 10 quests from the bounty boards."
      },
      "arena_champion": {
        "title": "Champion of the Arena",
        "text": "Defeat Kassim in the Sunscorch arena."
      },
      "dungeon_delver": {
        "title": "Into the Dark",
        "text": "Defeat the boss of a dungeon."
      },
      "dungeon_master": {
        "title": "Dungeon Master",
        "text": "Defeat the boss of all five dungeons."
      },
      "dragon_slayer": {
        "title": "Dragonslayer",
        "text": "Defeat Ignis in the heart of the volcano."
      },
      "paragon": {
        "title": "Beyond Level 40",
        "text": "Reach Paragon 1 with a hero."
      },
      "wealthy": {
        "title": "The Guild's Treasury",
        "text": "Hold 10,000 G at once."
      },
      "naturalist": {
        "title": "Naturalist",
        "text": "Meet 20 different kinds of enemies."
      },
      "bestiary_full": {
        "title": "The Complete Bestiary",
        "text": "Meet every enemy in Eldoria."
      }
    }
  },
  "table": {
    "title": "At the game table",
    "foesLabel": "Enemies",
    "seatsLabel": "The party at the table",
    "round": "Round {n}",
    "prepShort": "Preparations",
    "surviveLeft": "{n} rounds left",
    "escortLeft": "Escort {done}/{need}",
    "levelShort": "Lv {n}",
    "hp": "HP {hp} of {max}",
    "orderNo": "turn {n} this round",
    "fallen": "fallen",
    "boss": "boss",
    "ally": "Ally",
    "escort": "Escort",
    "captive": "Captive",
    "goal": {
      "rout": "Goal: defeat all enemies.",
      "boss": "Goal: defeat {name}.",
      "survive": "Goal: hold out for {n} rounds.",
      "escort": "Goal: keep the merchant alive for {n} rounds."
    },
    "tag": {
      "defend": "Defend",
      "stun": "Stunned",
      "poison": "Poison",
      "guarding": "Guarding {name}",
      "guarded": "Guarded",
      "hidden": "Hidden",
      "waiting": "Waiting"
    },
    "actions": {
      "attack": "Attack",
      "skills": "Skill",
      "items": "Items",
      "defend": "Defend",
      "guard": "Guard",
      "flee": "Flee",
      "fleeArena": "Give up"
    },
    "skills": {
      "staff": {
        "cure": "Restore with the staff",
        "cureDesc": "removes poison and stun",
        "rescue": "Rescue with the staff",
        "rescueDesc": "pulls an ally to cover for the rest of the round",
        "warp": "Warp with the staff",
        "warpDesc": "an ally who has not acted acts right after"
      },
      "heal": "Heal with the staff ({amount} HP)",
      "free": "Free the captive",
      "bashDesc": "0.7 × damage, −15 Hit, stuns on a hit",
      "elementDesc": "1.4 × damage with the hero's element, costs a Fate Die"
    },
    "reason": {
      "staff": {
        "cure": "Nobody is poisoned or stunned.",
        "rescue": "Nobody can be rescued right now.",
        "warp": "No ally has a turn left this round."
      },
      "none": "That is not possible right now.",
      "noWeapon": "The hero has no weapon to attack with.",
      "noSkills": "The hero has no skills to use here.",
      "noneHurt": "Nobody needs healing.",
      "noItems": "No items that can be used now.",
      "itemNotNow": "That item is not needed right now.",
      "noFlee": "There is no fleeing from this battle.",
      "noGuard": "There is no ally to guard.",
      "fate": "No Fate Die left.",
      "noHeroes": "At least one hero must sit at the table."
    },
    "prompt": {
      "staff": {
        "cure": "Who should {name} restore?",
        "rescue": "Who should {name} pull to cover?",
        "warp": "Who should act right after {name}?"
      },
      "prep": "Choose who sits down at the table (up to {max}).",
      "choose": "It is {name}'s turn. Choose an action.",
      "acting": "{name} acts …",
      "target": "Choose whom {name} attacks.",
      "forecast": "{a} against {b}",
      "heal": "Choose whom {name} heals.",
      "free": "Choose the captive to free.",
      "guard": "Choose whom {name} guards.",
      "skills": "Choose a skill for {name}.",
      "items": "Choose an item for {name}."
    },
    "prepSwap": "Neighbours at the table count as side by side (supports and auras). Swap seats by choosing two cards in the party.",
    "fc": {
      "need": "Roll {n} or higher.",
      "chance": "({pct}% chance)",
      "math": "d20 {bonus} against AC {ac}",
      "critRange": "Critical on {min}–20",
      "twice": "Strikes twice",
      "triangleUp": "Weapon triangle: advantage",
      "triangleDown": "Weapon triangle: disadvantage",
      "effective": "Effective weapon",
      "defending": "The target is defending (+{n} AC)",
      "targetHp": "The target has {hp}/{max} HP",
      "choices": "Attack options",
      "fate": "Fate Die: roll two, keep the best (◆{n})",
      "fateOn": "Fate Die: two dice, the best one counts.",
      "fateOff": "Fate Die off.",
      "dmgSay": "Damage {dmg}, critical {crit}."
    },
    "tier": {
      "glancing": "Graze",
      "hit": "Hit",
      "strong": "Strong",
      "crit": "Critical"
    },
    "roll": "Roll the die",
    "rollMath": "{die} {bonus} = {total} against AC {ac}",
    "outcome": {
      "fumble": "Fumble!",
      "miss": "Miss",
      "glancing": "Graze, {dmg} damage",
      "hit": "Hit, {dmg} damage",
      "strong": "Strong hit, {dmg} damage",
      "crit": "Critical hit! {dmg} damage"
    },
    "float": {
      "fumble": "Fumble",
      "spawn": "New!",
      "guard": "Guarding",
      "intercept": "Takes the blow!"
    },
    "fleeConfirm": "Try to flee? The die must show {n} or higher, otherwise the turn is lost.",
    "fleeConfirmClassic": "Try to flee? The die must show {n} or higher. Classic: heroes who have already fallen die if the party flees.",
    "fleeConfirmArena": "Give up the arena bout? Today's attempt is spent.",
    "fleeOk": "{die} against {need}: the party gets away!",
    "fleeFail": "{die} against {need}: the escape fails.",
    "menu": {
      "rules": "Table rules"
    },
    "say": {
      "rescue": "{from} pulls {name} to cover. Nobody can attack {name} for the rest of the round.",
      "warp": "{from} warps {name}, who acts right after.",
      "round": "Round {n}. Turn order: {order}.",
      "turn": "It is {name}'s turn (number {n}).",
      "strike": "{a} attacks {b}: {math}. {outcome}. {b} has {hp} of {max} HP.",
      "fate": "{name} rolls with the Fate Die: two dice, the best one counts.",
      "defend": "{name} defends: +{n} AC until their next turn.",
      "hold": "{name} waits.",
      "hide": "{name} stays in cover.",
      "guard": "{name} stands in front of {target} until their next turn: attacks on {target} hit {name}, who gets +{n} AC.",
      "intercept": "{name} steps in and takes the blow for {target}.",
      "hidden": "{name} slips into cover: no one can attack {name} until the round ends.",
      "hiddenNext": "{name} slips into cover: no one can attack {name} until the end of next round.",
      "unhide": "{name} comes out of cover.",
      "escortStep": "{name} gets closer to safety ({done} of {need}).",
      "join": "{name} sits down at the table.",
      "spawn": "{name} enters the battle.",
      "fled": "The party flees the battle.",
      "giveUp": "The party gives up the bout.",
      "prepPick": "{name} is chosen. Choose another seat to swap with.",
      "prepSwapped": "The seats are swapped."
    },
    "gm": {
      "open": "Take a seat. The dice are warm and the enemies are waiting.",
      "start": [
        "Dice on the table! We roll for turn order.",
        "Here we go. Highest roll goes first."
      ],
      "round": [
        "Round {n}. New dice for the turn order.",
        "Round {n}! Who is quickest this time?"
      ],
      "yourTurn": [
        "{name}, it is your turn. What do you do?",
        "The die passes to {name}."
      ],
      "fate": "Two dice! Fate leans in over the table.",
      "intercept": [
        "{name} leaps in front of {target}. Brave!",
        "That blow was meant for {target}, but {name} is in the way."
      ],
      "fumble": [
        "A one … {name} trips over their own cloak.",
        "Fumble! {name} looks away as if nobody saw."
      ],
      "glancing": [
        "That nearly missed. A scratch.",
        "A graze! It still stings."
      ],
      "critFoe": [
        "Ouch. That die did not like you.",
        "Critical, I'm afraid. I only roll what I roll."
      ],
      "fled": "You're out! We'll call it a tactical retreat.",
      "fleeFail": "The way is blocked. Keep fighting.",
      "victory": [
        "Victory! Write down the loot before someone spills mead on the list.",
        "Well fought. There will be songs about this one."
      ]
    }
  },
  "combats": {
    "tactical": "Tactical",
    "table": "Table"
  },
  "services": {
    "goldLine": "Party gold: {gold}",
    "bought": "Bought: {item} for {gold}.",
    "soldOut": "Sold out",
    "reasons": {
      "soldOut": "Sold out for today.",
      "provisionsFull": "The party already has full provisions.",
      "cannotTrain": "The hero can't use that weapon type.",
      "maxRank": "Rank {rank} is already the highest.",
      "trainedToday": "The hero has already trained today. Come back tomorrow.",
      "rankLocked": "Win the previous rank first.",
      "foughtToday": "The party has already fought in the arena today. Come back tomorrow.",
      "noParty": "There is nobody in the active party."
    },
    "wharf": {
      "help": "Meat, fish and berries for camp cooking, cheaper than the market in Oakhaven.",
      "provisionsTitle": "Travel provisions",
      "provisions": "Travel provisions",
      "provisionsText": "+{bonus} on the travel die for the next {hops} legs",
      "provisionsLeft": "{n} legs left",
      "provisionsNone": "The party has no provisions",
      "provisionsBought": "Provisions packed: +{bonus} on the travel die for the next {hops} legs.",
      "catchTitle": "Today's catch: {item}",
      "goodsTitle": "Wharf goods",
      "marketPrice": "Market: {gold}"
    },
    "training": {
      "help": "A session gives {exp} weapon EXP in one weapon type. Each hero can train once per day, and the price grows with the rank.",
      "reserve": "reserve",
      "rankLine": "{type} {rank} ({pct}%)",
      "rankMax": "{type} {rank} (max)",
      "train": "Train {type} ({gold})",
      "trainMax": "{type}: highest rank",
      "doneToday": "trained today",
      "trained": "{name} trains {type} and gains {exp} weapon EXP ({gold}).",
      "rankUp": "{name} trains {type} and reaches rank {rank}! ({gold})"
    },
    "apothecary": {
      "quest": {
        "title": "Mirella's great brew",
        "name": "Ingredients for the brew",
        "teaser": "Mirella mutters about a brew she has never dared to make. \"Not yet. Come back when the world burns a little more.\"",
        "text": "Mirella wants to brew something big – with venom from every one of Mirewyrm's heads. Hand over the ingredients, and she will come along to see how it turns out.",
        "need": "{item} {have}/{n}",
        "give": "Hand over the ingredients",
        "later": "Mirella has no time yet (chapter 4).",
        "missing": "Missing: {list}.",
        "joined": "Mirella, The Bog Witch, joins the party!"
      },
      "help": "Mirella's ready-made brews and the rare berries. What usually takes an afternoon at the cauldron sits here on the shelf.",
      "helpApprentice": "Mirella travels with the party, so her apprentice minds the counter. The brews smell just as bad as before."
    },
    "bazaar": {
      "help": "{n} wares are on display on day {day}. Each one is available once, and tomorrow the selection changes."
    },
    "arena": {
      "help": "Five ranks in order. At most {n} heroes enter, and the gladiators match the level of the party's three strongest (now {level}). One bout per day. Nobody dies in the arena, not even in Classic.",
      "restDay": "The party has already fought today. The arena opens again tomorrow.",
      "rankN": "Rank {n} · {state}",
      "open": "open",
      "cleared": "cleared",
      "locked": "locked",
      "foes": "{n} gladiators",
      "fee": "Fee {gold}",
      "rewardFirst": "Prize: {gold} and {item}",
      "rewardRepeat": "Prize: {gold}",
      "enter": "Enter ({gold})",
      "ranks": {
        "sand": "Sand Rank",
        "bronze": "Bronze Rank",
        "silver": "Silver Rank",
        "gold": "Gold Rank",
        "champion": "The Champion's Bout"
      },
      "rankText": {
        "sand": "New gladiators eager to impress the crowd.",
        "bronze": "A swordfighter, a lancer and a fire mage who have learned to work together.",
        "silver": "Four seasoned fighters. The crowd starts to recognise the party.",
        "gold": "The arena's best team, with two swordfighters in front.",
        "champion": "Kassim, the arena's champion since Zara left, and the champion's own gladiators. Defeat Kassim and the victory is yours."
      }
    }
  },
  "bounty": {
    "special": {
      "kind": "{kind} · Special poster",
      "soren": "The poster is old and has been nailed up again and again. {name} smuggles weapons for the Master's cult and has escaped every hunter. Someone has drawn a small dagger in the corner."
    },
    "boardTitle": "Notice board",
    "help": "New jobs every day, matched to the party's level. One job at a time – travel there and fight. Completed: {done}.",
    "activeTitle": "Your job",
    "offersTitle": "Today's jobs (day {day})",
    "where": "Place: {place}",
    "level": "Level {level}",
    "reward": "Reward: {gold} G and {item}",
    "here": "The party is there. Start the job from the place card on the map.",
    "goTo": "Travel to {place} on the map.",
    "abandon": "Abandon",
    "abandoned": "Job abandoned: {name}.",
    "accept": "Take the job",
    "swap": "Switch to this one",
    "accepted": "The job is yours: {name}. Travel to {place}.",
    "empty": "The board is empty for today. Come back tomorrow.",
    "kinds": {
      "camp": {
        "name": "Clear a camp",
        "title": "Bandit camp at {place}",
        "text": "Bandits have made camp by the road. Defeat them all."
      },
      "wanted": {
        "name": "Wanted",
        "title": "Wanted: {name}",
        "text": "{name} has been robbing caravans for weeks. Bring down the leader – the bodyguards don't matter."
      },
      "survive": {
        "name": "Hold the line",
        "title": "Hold the line at {place}",
        "text": "The villagers need time to escape. Hold out for {turns} rounds while the enemies come in waves."
      },
      "escort": {
        "name": "Escort",
        "title": "Escort a merchant at {place}",
        "text": "A merchant needs to cross the road to the right edge. The merchant walks slowly and won't fight – and must not fall."
      }
    }
  },
  "dungeon": {
    "mapLabel": "Rooms on this floor",
    "help": "Each room is a button. The arrow keys move to the nearest room in that direction. Enter selects the room, and Enter again goes there.",
    "lootLabel": "Loot so far",
    "floor": "Floor {n} of {max}",
    "raid": "Raid",
    "kicker": "{place} · floor {n}",
    "raidKicker": "{place} · raid",
    "here": "The party is here",
    "canGo": "The party can go here",
    "cleared": "Cleared",
    "unseen": "Unknown room",
    "notNear": "Too far away",
    "pressAgain": "Select the room again to go there.",
    "enemyLevel": "Enemies around level {level}",
    "dc": "Difficulty DC {dc}",
    "bossDown": "The boss has fallen",
    "doneText": "The boss is defeated. Leave the dungeon to take the loot with you.",
    "rooms": {
      "entrance": {
        "name": "Entrance",
        "text": "The way out. From here the party can leave the dungeon with the loot."
      },
      "battle": {
        "name": "Enemies",
        "text": "Something moves in the dark. Go in and there will be a fight."
      },
      "chest": {
        "name": "Chest",
        "text": "An old chest. Gold, perhaps, or something better."
      },
      "trap": {
        "name": "Trap",
        "text": "The floor looks suspicious. Quick feet will manage, thieves even better."
      },
      "door": {
        "name": "Locked door",
        "text": "A closed door. Pick the lock (SKL) or force it (STR). Fail, and someone hears you."
      },
      "shrine": {
        "name": "Shrine",
        "text": "An old shrine that still glows faintly. It heals the whole party once."
      },
      "stairs": {
        "name": "Stairs down",
        "text": "The stairs to the next floor. The party may camp here once before heading down."
      },
      "boss": {
        "name": "Boss chamber",
        "text": "The ruler of the dungeon waits here."
      },
      "unknown": {
        "name": "Unknown room",
        "text": "No one knows what is in there. Go in and see."
      }
    },
    "mods": {
      "rich": {
        "name": "Rich",
        "text": "+50% gold in chests and battles.",
        "gm": "The tunnels glitter today. The chests are heavier than usual."
      },
      "elite": {
        "name": "Elite",
        "text": "Enemies are one level higher.",
        "gm": "The enemies here look trained. Be careful."
      },
      "dark": {
        "name": "Dark",
        "text": "Every battle is fought in darkness.",
        "gm": "The torches go out one by one. Every battle here is fought at night."
      },
      "calm": {
        "name": "Calm",
        "text": "No traps on the floors.",
        "gm": "Unusually quiet. No traps as far as the eye can see."
      }
    },
    "go": "Go here",
    "challenge": "Challenge the boss",
    "descend": "Go down to floor {n}",
    "camp": "Camp by the stairs",
    "leave": "Leave the dungeon",
    "leaveWin": "Leave with the loot",
    "lootGold": "{gold} G",
    "onward": "Onward",
    "toBattle": "To battle!",
    "toMap": "To the world map",
    "backTo": "Back to the dungeon",
    "checkAuto": "{name} manages without a roll.",
    "chestTitle": "A chest",
    "chestText": "The lid gives way with a creak.",
    "trapTitle": "A trap!",
    "trapText": "A click underfoot. Quick now! (DC {dc}, SPD)",
    "trapAvoided": "The party jumps clear at the last moment.",
    "trapHit": "The trap springs.",
    "trapHurt": "{name} takes {dmg} damage ({hp} HP left).",
    "shrineTitle": "A glowing shrine",
    "shrineText": "Light from the shrine washes over the party and heals {pct}% of everyone's HP.",
    "shrineHealed": "Healed: {names}.",
    "shrineFull": "Everyone is already healthy. The shrine goes dark anyway.",
    "doorTitle": "A locked door",
    "doorText": "Iron-bound and heavy. Unlock it or break it open. (DC {dc})",
    "doorPick": "Pick the lock (SKL)",
    "doorForce": "Force the door (STR)",
    "doorBack": "Leave it",
    "doorHint": "DC {dc} · {name} +{bonus}",
    "doorOpened": "The door swings open. Behind it lies something worth the trouble.",
    "doorAlarm": "The door bursts open with a crash – and someone on the other side heard it.",
    "leftTitle": "Out in the fresh air",
    "leftText": "The party leaves the dungeon and takes the loot along.",
    "leftWinTitle": "Victory is yours",
    "leftWinText": "With the boss defeated, the party steps into the light, heavier than when it went in.",
    "noLoot": "No loot this time.",
    "skillUnlocked": "New skill unlocked: {skill}.",
    "skillLearned": "{names} learn {skill}.",
    "victoryTitle": "{boss} has fallen!",
    "victoryText": "The dungeon is yours. The boss's treasure lies ready, and its strength passes on to those who fought.",
    "victoryAgainTitle": "{boss} falls again",
    "victoryAgainText": "The boss was just as angry as last time. The treasure is smaller, but still worth it.",
    "gm": {
      "enter": "Welcome to {place}: {floors} floors down to the boss.",
      "raid": "{place}. No stairs, no rooms – just the dragon. Get ready.",
      "battle": "Enemies! Deploy the party.",
      "chest": "A chest! The Game Master loves it when things glitter.",
      "trapAvoided": "Nice jump. The trap clicks on empty air.",
      "trapHit": "Ouch. That will show tomorrow.",
      "shrine": "The shrine glows. Make the most of it, it only lights once.",
      "stairs": "The stairs down to floor {n}. If you want to rest first, now is the time.",
      "stairsCamped": "The stairs down to floor {n}. Camp has already been made here.",
      "doorOpen": "Click. The door gives way.",
      "doorAlarm": "That was loud. Here they come!",
      "newFloor": "Floor {n} of {max}. It gets darker with every step.",
      "won": "The room is clear. Pick the next room.",
      "bossDown": "{boss} is defeated! Leave with the loot when you are ready.",
      "afterCamp": "Rested and fed. The stairs await.",
      "back": "Back in {place}. Pick a room."
    }
  },
  "meta": {
    "gameTitle": "Fates of Eldoria",
    "languageName": "English"
  },
  "a11y": {
    "skipToContent": "Skip to content"
  },
  "title": {
    "tagline": "A tactical RPG where fate is decided by the dice",
    "sceneDescription": "A campfire burns at dusk below the castle of Oakhaven."
  },
  "menu": {
    "credits": "Credits",
    "label": "Main menu",
    "continue": "Continue",
    "load": "Load adventure",
    "newGame": "New adventure",
    "codex": "Game guide",
    "settings": "Settings"
  },
  "topbar": {
    "openGuide": "Open the game guide",
    "toTitle": "Back to the main menu"
  },
  "gm": {
    "partyFromDungeon": "The party takes a breather in the corridor. Swap gear or skills, then we press on.",
    "title": "The Game Master",
    "greetings": [
      "Welcome, adventurers! Pull up a log by the fire. Tonight we write the fate of Eldoria – with dice, naturally.",
      "Ah, fresh heroes. Pick a die, any die. No, not that one – that one is cursed.",
      "Sir Aldric has already dropped his helmet in the soup. Tonight's campaign is off to a promising start."
    ],
    "newGame": "A new adventure! It all begins on the road to Alderford.",
    "welcomeBack": "Welcome back! The party is waiting in Oakhaven, right where you left it.",
    "imported": "A save from distant lands! I've copied it into the campaign book.",
    "party": "Do peek into the convoy. Pip swears he hasn't been in it.",
    "loadFailed": "The campaign book can't be read. Someone spilled mead on it, I suspect.",
    "prologueNext": "The prologue isn't over yet! Press \"Continue the prologue\" when the party is ready.",
    "prologueDone": "Well fought! The prologue is over and the party has gathered in Oakhaven.",
    "partyFromMap": "The party makes camp for a while. Change gear, then head back to the map.",
    "prep": "The convoy is open. Hand out potions and weapons, then head back to the preparations.",
    "partyFromCamp": "The party gathers by the fire. Change equipment, then head back to camp.",
    "partyFromTown": "The party gathers at the guild. Change equipment, then head back out into town."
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
    "back": "Back",
    "next": "Next",
    "step": "Step {n} of {total}",
    "tableDesc": "Battles at the game table: the Game Master narrates, turn order decides and every action is rolled with a d20.",
    "table": "Table",
    "tacticalDesc": "Tactical battles on a grid: movement, terrain and range.",
    "tactical": "Tactical",
    "combatIntro": "Choose a combat mode. It cannot be changed later.",
    "title": "New adventure",
    "intro": "Choose a playstyle. It cannot be changed later.",
    "classic": "Classic",
    "classicDesc": "Permadeath: fallen heroes die and leave the roster.",
    "casual": "Casual",
    "casualDesc": "Fallen heroes return after the battle.",
    "overwrite": "Slot {n} already holds an adventure. It will be overwritten when you start. Export it first if you want to keep it.",
    "slotLegend": "Save slot",
    "overwriteConfirm": "Overwrite the adventure in slot {n}? This cannot be undone.",
    "start": "Start the adventure",
    "started": "A new adventure has started: {combat} and {mode}."
  },
  "storyIntro": {
    "toCredits": "To the credits",
    "skipEpilogue": "Skip the epilogue",
    "close": "Close",
    "label": "Introduction",
    "next": "Next",
    "back": "Back",
    "skip": "Skip intro",
    "begin": "Begin the adventure",
    "progress": "{n} / {total}"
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
    "paragonMax": "Paragon {n} – max",
    "paragonXp": "Paragon {n}: {xp}/{max} XP",
    "slotC": "Slot C",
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
    "helmet": "Helmet",
    "armor": "Armor",
    "pants": "Trousers",
    "gloves": "Gloves",
    "boots": "Boots",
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
    "bonus": "{sign}{value} {stat}",
    "heavy": "Heavy"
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
    "musicMode": "Music choice",
    "musicVaried": "Varied",
    "musicTheme": "Main theme only",
    "musicModeDesc": "Varied: own tracks on the map, in villages, the tavern, dungeons and battles, and a jingle on victory and defeat.",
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
    "reverted": "Changes were undone.",
    "tips": "Game Master's tips in battle",
    "tipsResetLabel": "Show all tips again",
    "tipsReset": "Show again",
    "tipsResetDone": "All tips will show again the next time they apply."
  },
  "saveSlots": {
    "newHere": "New adventure",
    "title": "Saved adventures",
    "intro": "You can keep up to four adventures at once. The game saves automatically to the slot you are playing.",
    "slot": "Slot {n}",
    "empty": "Empty slot",
    "damaged": "Damaged save – it cannot be loaded.",
    "summary": "Day {day} · Heroes: {heroes} · {gold} G",
    "next": "Next: {battle}",
    "prologueDone": "Prologue complete",
    "location": "Location: {place}",
    "saved": "Saved {time}",
    "playing": "Playing",
    "load": "Load",
    "delete": "Delete",
    "close": "Close",
    "deleteConfirm": "Delete the adventure in slot {n}? This cannot be undone. Export it first if you want a copy.",
    "deleted": "The adventure in slot {n} has been deleted.",
    "loaded": "The adventure in slot {n} has been loaded."
  },
  "save": {
    "chronicleTitle": "Bestiary and Chronicle of Fate",
    "chronicleSummary": "Enemies met: {seen} of {enemies}. Achievements: {done} of {achievements}.",
    "chronicleInfo": "They span all adventures and stay when an adventure is deleted. An exported save file includes them, and importing one merges them with yours.",
    "chronicleReset": "Reset the bestiary and chronicle",
    "chronicleResetConfirm": "Reset the bestiary and the Chronicle of Fate? Every enemy met and every achievement will be lost. Your saved adventures are not affected.",
    "chronicleResetDone": "The bestiary and chronicle have been reset.",
    "chronicleMerged": "The bestiary gained {enemies} new enemies and the chronicle {achievements} new achievements.",
    "heading": "Save file",
    "autosaveInfo": "The game saves automatically in the browser after every event. Export a .json file to move your adventure to another device or keep your own copy.",
    "current": "Current adventure",
    "currentSlot": "Current adventure – slot {n}",
    "summary": "{combat} · {mode} · Day {day} · Heroes: {heroes} · {gold} G",
    "lastSaved": "Last saved: {time}",
    "noSave": "No saved adventure yet.",
    "delete": "Delete saved adventure",
    "deleteConfirm": "Delete the adventure in slot {n}? This cannot be undone. Export it first if you want a copy.",
    "deleted": "The adventure in slot {n} has been deleted.",
    "exported": "The save file {file} has been downloaded.",
    "exportNone": "There is no adventure to export yet.",
    "importConfirm": "All three save slots are in use. The imported save will replace the adventure in slot {n}. Continue?",
    "imported": "The save file has been imported to slot {n}.",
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
    "codex": {
      "title": "Game guide",
      "close": "Close the game guide",
      "search": "Search the guide",
      "searchPlaceholder": "Search, e.g. rain or shield",
      "tabsLabel": "Guide chapters",
      "hits": "{n} results for “{q}”.",
      "hitsOne": "1 result for “{q}”.",
      "noHits": "No results for “{q}”. Try another word.",
      "intro": "The game guide collects the rules: combat, the triangle, elements, dice, progression, the world and the game master's tips. You can also open it from the main menu, the button in the top bar and the battle menu.",
      "open": "Open the game guide",
      "quick": "Go straight to",
      "tabs": {
        "bestiary": "Bestiary",
        "chronicle": "Chronicle of Fate",
        "basics": "Basics",
        "triangle": "Triangle",
        "elements": "Elements",
        "dice": "Dice",
        "progress": "Progression",
        "world": "World",
        "tips": "Tips"
      },
      "table": {
        "type": "Type",
        "beats": "Beats",
        "losesTo": "Loses to"
      },
      "articles": {
        "staves": {
          "title": "Kinds of staves",
          "text": "Healing staves (Heal, Mend, Physic) heal an ally. Three staves do something else. Restore cures poison and stun. Rescue pulls an ally at least two tiles away to a free tile next to the healer. Warp moves a party member to a tile you choose, within 2 + MAG/4 tiles of the healer: pick the ally first, then the tile. Captives, escorts and giants cannot be moved. At the table, Rescue hides the ally for the rest of the round so no one can attack it, and Warp lets an ally who has not acted take their turn right after the healer. Restore is sold in Irondeep and Sylvanor, Rescue in Vael-Zar, and Warp is won from the dragon Ignis or found deep in Obsidian Spire."
        },
        "heroQuests": {
          "title": "Heroes with quests of their own",
          "text": "Most heroes are hired at the tavern or join through the story, but some only come their own way. Two appear in the middle of story battles in The Ashen Wastes and fight at your side. The arena's former champion sits in the stands, waiting for whoever beats Kassim. Someone is held captive deep in Duskvault. Mirella in Whisperfen plans a great brew from chapter 4 and needs ingredients, among them venom from Mirewood Deep. The garrison in Highwatch puts up an old poster from chapter 4. And they say a star sometimes falls without landing, but only when the tale of the Seals is over."
        },
        "treasure": {
          "title": "Gems and rare goods",
          "text": "Rubies, sapphires, emeralds and diamonds become rings and upgrades at the forge, or sell for full price. They are found in the bosses' rewards (also when a dungeon is cleared again), in dungeon chests and behind locked doors, and sometimes when the travel die shows a natural 20. Locked doors and deeper floors hide more, sometimes rare gear. The cities also sell goods of their own beyond the market: Dravkhar and Irondeep plate armor, Sylvanor light magic and healing staves, and Vael-Zar storm magic and Rescue. The bazaar in Sunscorch has a new selection every day."
        },
        "endgame": {
          "title": "After the story",
          "text": "After the last battle and the credits, the game continues on the world map. The dungeons scale with the party's level and can be run again for gold, materials and gems, and the dragon Ignis waits in the heart of the volcano. A hero at level 40 in a Tier 2 class gathers Paragon instead of levels. The arena, the bounty boards, the heroes you missed and the Chronicle of Fate remain."
        },
        "chronicleInfo": {
          "title": "The bestiary and the Chronicle of Fate",
          "text": "The bestiary fills with every new enemy the party meets, and the Chronicle of Fate collects achievements, from the first victory to the complete bestiary. Both have their own tabs here in the guide. They span all adventures, not a single save file. An exported save file includes them, and they can be reset under Settings → Save."
        },
        "services": {
          "title": "Village services",
          "text": "Each village has a service you open from the place card while the party is there. The River Wharf in Alderford sells meat, fish and berries cheaper than the market, with today's catch at half price, plus travel provisions that give +1 on the travel die for the next five legs. The Training Grounds in Hammerfall give 20 weapon EXP per session, one session per hero per day. Mirella's Apothecary in Whisperfen sells ready-made brews and the rare berries. The Bazaar in Sunscorch lays out six new wares each day: jewellery, silver weapons and long-range spells. In the arena in Sunscorch, at most three heroes face the gladiators, one bout per day, across five ranks. Nobody dies in the arena, not even in Classic, and the champion Kassim guards the Winged Boots."
        },
        "prep": {
          "title": "Preparations",
          "text": "Before a battle you pick which heroes take part (at most as many as there are blue start tiles). Swap places by selecting a hero and then a blue tile. Hand out items from the convoy and start the battle when you are ready."
        },
        "phases": {
          "title": "Turns and phases",
          "text": "A round has three phases: your party, allies (green) and enemies. In your phase each hero may move and then take one action: attack, heal, use an item, trade or wait. You can undo a move as long as the hero has not acted. End the turn when you are done."
        },
        "combat": {
          "title": "Attacks and counters",
          "text": "The attacker strikes first. If the defender can reach back, it counters. A unit with at least {spd} more SPD than its opponent strikes once more. Damage is strength (or magic) plus the weapon's might minus the target's DEF (or RES against magic). Hit chance is weighted: the game rolls two numbers and takes the average, so high chances hit more often than they look and low ones less often."
        },
        "attacks": {
          "title": "Attack types",
          "text": "Standard: a normal attack. Shield bash: needs a shield and only works at 1 tile. It deals 70% damage with −15 hit, but stuns the target for a turn. Elemental strike: costs 1 charge of the Fate Die, deals 140% damage and awakens the element's resonance on the battlefield."
        },
        "forecast": {
          "title": "The forecast",
          "text": "Before you attack, the forecast shows damage, hit chance and crit for both sides, and whether anyone strikes twice. The arrow shows the triangle: up is an advantage, down a disadvantage. Pick the attack type and roll the Fate Die in the menu, then confirm with Attack."
        },
        "danger": {
          "title": "Danger Zone",
          "text": "Danger Zone (key Z) colours every tile the enemies can reach next turn. Keep weak heroes outside it, or lure out one enemy at a time. You can also select an enemy to see its reach alone."
        },
        "objectives": {
          "title": "Objectives and defeat",
          "text": "The objective is shown in the battle's top bar. Defeat all enemies, defeat the boss, hold out for a number of rounds, or escort someone to the right edge. The battle is lost if the whole party falls, if Sir Aldric falls or if the escorted person falls. A lost story battle can be retried at once or later."
        },
        "weaponTable": {
          "title": "The weapon triangle as a table",
          "text": "Bows and staves stand outside the triangle."
        },
        "magicTable": {
          "title": "The magic triangle as a table",
          "text": "The bonus is the same as in the weapon triangle. Magic against weapons is not affected by the triangle."
        },
        "tomes": {
          "title": "Tomes and staves",
          "text": "Magic strikes the target's RES instead of DEF and reaches 1–2 tiles, so a mage can counter both up close and at range. Staves heal, cure or move allies (see Kinds of staves) and wear down like weapons. A weapon that reaches zero durability breaks."
        },
        "resonance": {
          "title": "Elemental resonance",
          "text": "An elemental strike changes the ground. Fire sets grass and forest alight: burning brush gives +30 avoid from the smoke but 3 damage per turn. Water soaks the target and the tiles around it. Wind jumps on across wet tiles within 3 tiles and deals half damage to the new targets. Earth raises a stone barrier behind the target that nobody can pass. Light hallows the attacker's tile, and allies standing there heal 3 HP per turn. Dark casts a shadow on the target: −15 avoid. The effects last 2–3 turns."
        },
        "terrain": {
          "title": "Terrain",
          "text": "Forest gives DEF +1 and avoid +20, mountains DEF +2 and +30, ruins DEF +2 and +15. A fort gives DEF +2 and +20 and heals 10% of max HP at the start of your phase. Water and mountains stop riders and heavy units, but flying units go anywhere. In return they get no terrain bonus. Puddles are wet from the start."
        },
        "weather": {
          "title": "Weather",
          "text": "The weather is rolled when the party arrives in a region. Rain soaks all outdoor ground, gives wind and water magic +25% damage, fire −25% and bows −1 range. Fog gives −15 hit on attacks from 2 tiles or more, and forests give 10 extra avoid. Snowstorms (only in the mountains) give heavy units and riders −1 movement."
        },
        "daynight": {
          "title": "Day and night",
          "text": "A day has four steps: dawn, day, dusk and night. Each journey and rest takes one step. By day light heroes get +10 hit and +10% damage, by night dark heroes do. Thieves and assassins get +15 avoid at night, and bows reach 1 tile shorter. The travel die gets −2 at night."
        },
        "checks": {
          "title": "DC checks",
          "text": "Traps, locked doors and events are settled with a DC check: D20 plus a bonus against the difficulty. The bonus comes from the best-suited hero in the party: stat / 3 (at most +5) plus a class bonus, e.g. +3 for thieves sneaking. A natural 20 always succeeds, a natural 1 always fails."
        },
        "gm": {
          "title": "The game master",
          "text": "The game master narrates, comments on the dice and gives tips the first time something new happens in battle. Tips can be turned off, or shown again, under Settings → Game guide. All tips can be read under the Tips tab."
        },
        "table": {
          "title": "Table Mode",
          "text": "Table Mode is chosen when a new adventure is created and cannot be changed. The world, villages and story are the same; only the battles differ. The party sits at the game master's table and the enemies stand in the scene. There are no tiles or rows: anyone can attack anyone. Each round everyone rolls initiative (D20 + SPD) and acts in that order, as the numbers on the cards show. An attack hits if D20 + hit bonus reaches the target's AC ({ac} + avoid / 5). A natural 1 always misses. A natural 20, or a roll within the weapon's critical range, is critical and deals double damage. A roll at most {glance} above the AC is a glancing hit for half damage; {strong} or more above is a strong hit for +25%. Defend gives +{defend} AC until the hero's next turn. Guard puts the hero in front of an ally until the hero's next turn: attacks on the ally hit the hero instead, who gets +{guard} AC. It replaces stepping in between on the grid. Someone who must be protected but is not controlled by you, like Elowen in the prologue, hides during the first round, and a freed captive hides for the round after. A boss waits until someone attacks it, and guards (Waiting) wake after a while. In the prologue the game master goes easy: enemies deal half damage. Fleeing needs {flee} or more on the D20. In Classic, heroes who have already fallen die if the party flees. The Fate Die lets the hero roll two dice and keep the best."
        },
        "promotion": {
          "title": "Class change",
          "text": "From level 10 a hero can change to a Tier 2 class with a Master Seal. Most classes have two or three classes to choose from. The change gives stat bonuses and new weapons. At level 20 XP stops until the change is made. Master Seals are gained when a seal is broken in the story and as treasure from some dungeon bosses."
        },
        "durability": {
          "title": "Durability and the forge",
          "text": "Every attack wears down the weapon. When its durability runs out it breaks and is gone. The forge in each town repairs weapons, forges new ones and upgrades old ones. A worn weapon is worth less when you sell it."
        },
        "convoy": {
          "title": "The convoy",
          "text": "The convoy holds 200 items and travels with the party. Hand out weapons and items from the preparations before a battle, from the party view or at camp. Loot from battles goes into the convoy."
        },
        "camp": {
          "title": "The camp",
          "text": "At camp the party cooks (a bonus for the next battle), listens to songs and sends heroes in the reserve on errands or training. It is also where heroes who have grown close talk to each other."
        },
        "support": {
          "title": "Supports",
          "text": "Heroes who fight side by side, heal each other, hit the same enemy in the same round or guard each other at the table build bonds: at most 5 points per battle and pair. Songs and resting in the reserve also give points. Rank C (10 points), B (25) and A (45) give a bonus when the partner stands within 2 tiles: C gives +5 hit and avoid, B also +1 damage and DEF, A also +10 crit, and the partner may share its charge of the Fate Die."
        },
        "story": {
          "title": "The Five Seals",
          "text": "The story has five chapters of three battles each. Every chapter ends with a seal being broken. The box at the top of the map shows the next goal, and the place is marked with a yellow exclamation mark. Story battles have a recommended level. If the party is far above it, the enemies grow with you."
        },
        "regions": {
          "title": "Regions",
          "text": "The Green Realm and The Elderwoods are open from the start. The Wild Peaks open when chapter 2 begins and The Ashen Wastes when chapter 4 begins. Closed places are grey with a lock. Roads have a recommended level, and harder regions have stronger enemies."
        },
        "towns": {
          "title": "Towns",
          "text": "Oakhaven is open from the start. Sylvanor, Dravkhar, Irondeep and Vael-Zar open their gates when the story reaches them. Each town has a market, a forge, a tavern with its own game and a guild. The guild shows the main quest and how far you have come in the story."
        },
        "bounties": {
          "title": "Side quests",
          "text": "The notice board in the Oakhaven guild and the garrison in Highwatch have new quests every day, scaled to the party's level. There are four kinds: clear a camp, wanted (fell the leader), hold out and escort. Take one quest at a time, travel there (the place is marked with a blue question mark) and start it from the place card. The reward is gold and an item."
        },
        "tips": {
          "title": "The game master's tips",
          "text": "These are the tips the game master gives in battle, gathered in one place."
        }
      }
    },
    "paragonText": "A hero at level 40 (Tier 2) fills a Paragon meter instead of levelling up. Each full meter gives +1 to the next stat (HP +2). The first Paragon level opens Slot C for a third passive skill. Nothing is reset.",
    "paragonTitle": "Paragon",
    "dungeonText": "A dungeon has several floors of rooms: battles, chests, traps, locked doors and shrines. Pick an adjacent room to go there. At the stairs the party may camp once before heading down. Loot only counts once you leave the dungeon – flee from a battle and you lose the loot and some gold. The boss waits on the last floor and grants a unique skill the first time it falls. After the story, dungeons scale with the party's level.",
    "dungeonTitle": "Dungeons and bosses",
    "heading": "Game guide",
    "triangleTitle": "The weapon triangle",
    "triangleText": "Sword beats axe, axe beats lance and lance beats sword. Advantage gives +20% Hit and +20% damage; disadvantage the same as a penalty.",
    "magicTitle": "The magic triangle",
    "magicText": "Anima (fire, wind, thunder) beats light, light beats dark and dark beats anima.",
    "bowTitle": "Bows",
    "bowText": "Bows shoot at 2–4 tiles (2–3 at night or in rain) and deal 3x weapon damage to flying units, but cannot counterattack at 1 tile.",
    "fateTitle": "Fate Die (D20)",
    "fateText": "Every hero has 1 charge per battle. Roll before you attack. A 20 means a sure hit, +50% damage and a guaranteed double attack. 2–19 is added to hit and crit. A 1 is a fumble: the weapon is dropped and the next turn is spent picking it up.",
    "travelTitle": "The travel die",
    "travelText": "When the party travels, a D20 is rolled for every stage: 1–4 ambush, 5–10 event, 11–16 calm journey and 17–20 lucky find. At night, 2 is subtracted from the roll. In an ambush you choose to fight (more loot), negotiate (DC 12) or sneak past (DC 15, thieves +3). Time moves one step per stage, and the weather is rolled for the region you arrive in.",
    "levelTitle": "Levels and class change",
    "levelText": "Heroes earn XP by defeating enemies, hitting them, healing and taking part: every hero still standing at the victory gets XP, and more if they are below the party's average level. Weaker foes give less, stronger foes more. The XP is paid out in the summary after a won battle. Each level needs more XP than the last (100, 175, 350, 625 …), but the rewards grow with the level too. From level 10 a hero can change to a Tier 2 class with a Master Seal. At level 20, XP stops until the class change is made. The level cap is 40.",
    "tavernTitle": "Tavern games",
    "tavernText": "Every town has a tavern game: Hi-Lo in Oakhaven, Liar's Dice in Dravkhar and Irondeep, Fey Dice in Sylvanor and The Cup Game in Vael-Zar and Sunscorch. The odds are fair, with no house edge. Stakes have a cap that grows with the party's level, and each game has 10 rounds per day. The stake is paid when the round starts.",
    "restTitle": "Wounds and rest",
    "restText": "Wounds carry over after a battle. Resting by a campfire is free, takes one time step and heals 25 % of HP, but never above 75 %. In the Oakhaven guild a night costs 25 G (rest up to 75 %) or 150 G with the field surgeon's care (full HP for everyone). The reserve heals 25 % per battle won (resting heroes all the way to full HP, training heroes up to 75 %). A hero who fell in battle in Casual comes back with 25 % HP. A new level does not heal, but the rise in max HP is added."
  },
  "battle": {
    "listAnd": "{list} and {last}",
    "ability": {
      "regen": "Regeneration: heals {pct}% per turn (broken by magic and fire)",
      "regenOff": "Regeneration is broken",
      "weak": "Weak to {elements}: +50% damage",
      "doubleStrike": "Attacks twice",
      "runeShield": "Rune shield: +{def} DEF against weapons (broken by magic)",
      "runeShieldOff": "The rune shield is broken",
      "summon": "Raises {count} dead every {every} turns",
      "splash": "The hex spreads: {pct}% damage to neighbours",
      "breath": "Fire breath: {length} tiles behind the target, {pct}% damage",
      "flies": "Flies"
    },
    "tips": {
      "title": "Game Master's tip",
      "ok": "Got it",
      "expand": "Show tip",
      "off": "I know this – turn tips off",
      "offSaid": "Tips are off. You can turn them back on under Settings → Game guide.",
      "text": {
        "select": "Your turn! Select a hero on the map. Blue tiles show where it can move and red tiles what it can attack. Select an enemy to see how far it reaches.",
        "command": "Choose what the hero does next. Wait ends the hero's move. When every hero has acted they turn grey and the enemies take over – or press End turn.",
        "forecast": "The forecast shows damage, hit chance and crit for both sides. If the enemy can reach back, it strikes back. Pick an attack in the menu and confirm with Attack.",
        "triangle": "The arrow is the weapon triangle: sword beats axe, axe beats lance and lance beats sword. Up gives +20% hit and +20% damage, down the same as a penalty.",
        "fate": "Fate Die: roll a D20 before the attack. High rolls improve hit and crit, a 20 means a sure hit and a double attack, a 1 is a fumble. Each hero has 1 charge, and it recharges before every battle. A brewed Fate Draught carried by the hero recharges it mid-battle (uses the turn).",
        "danger": "The enemies have moved. Danger Zone (Z) shows every tile they can reach next turn – stay outside it to avoid being attacked.",
        "terrain": "Terrain matters: forests, mountains, ruins and forts give defence and avoid, and a fort heals whoever stands on it. The tile's values are shown in the terrain box.",
        "prep": "Preparations: choose which heroes take part, swap places by selecting a hero and then a blue tile, and hand out items from the convoy. Start the battle when you are ready."
      }
    },
    "hud": {
      "waitHint": "Done here? Choose Wait, or click the hero again.",
      "noTargets": "No enemy in reach from here.",
      "selected": "Selected",
      "on": "ON",
      "off": "OFF",
      "fateShort": "Fate Dice",
      "attackWith": "Attack: {name}",
      "chosen": "Chosen attack: {name}",
      "cellAttackable": "can be attacked",
      "cellTargets": "from here you reach {list}",
      "time": {
        "dawn": "Dawn: no time-of-day bonuses.",
        "day": "Day: light heroes get +10 hit and +10% damage.",
        "dusk": "Dusk: no time-of-day bonuses.",
        "night": "Night: dark heroes get +10 hit and +10% damage, thieves +15 avoid. Bows −1 range."
      },
      "weather": {
        "clear": "",
        "rain": "Rain: wind and water +25% damage, fire −25%. Bows −1 range.",
        "fog": "Fog: −15 hit at a distance of 2 tiles or more.",
        "snow": ""
      }
    },
    "gridLabel": "Battle map",
    "sideLabel": "Battle panel",
    "help": "Arrow keys or WASD move the cursor. Enter selects, Esc undoes. Z shows the Danger Zone, N selects the next hero and E ends the turn.",
    "danger": "Danger Zone",
    "nextUnit": "Next hero",
    "endTurn": "End turn",
    "endTurnConfirm": "{list} can still act. End the turn anyway? Choose No to see them marked on the map, with {first} selected.",
    "resume": "Resume battle",
    "continueStory": "Continue the prologue",
    "toPrep": "Back to battle preparations",
    "pct": "{value}%",
    "lv": "Lv {level}",
    "hpOf": "HP {hp}/{max}",
    "boss": "Boss",
    "chest": "Treasure chest",
    "gold": "{gold} G",
    "turn": "Turn {turn}",
    "turnsLeft": "{turns} turn(s) left",
    "noBonus": "No terrain bonus",
    "impassable": "Impassable",
    "terrainDef": "DEF +{value}",
    "terrainAvoid": "AVOID +{value}%",
    "terrainHeal": "Heals {value}% HP per turn",
    "fateLeft": "Fate Dice: {count}",
    "fateReady": "Fate Dice left: {count}",
    "fateUsed": "Fate Die used (a Fate Draught recharges it)",
    "phases": {
      "prep": "Preparations",
      "player": "Player Phase",
      "ally": "Ally Phase",
      "enemy": "Enemy Phase",
      "victory": "Victory",
      "defeat": "Defeat"
    },
    "sides": {
      "player": "hero",
      "ally": "ally",
      "enemy": "enemy",
      "captive": "captive"
    },
    "buff": {
      "power": "+{n} STR/MAG",
      "def": "+{n} DEF",
      "res": "+{n} RES",
      "avoid": "+{n} Avoid",
      "avoidDown": "−{n} Avoid",
      "mt": "+{n} Mt (oil)",
      "regen": "+{n} HP/turn ({turns})"
    },
    "status": {
      "poisoned": "Poisoned ({dmg} per turn, {turns} turns)",
      "stunned": "stunned",
      "dropped": "has dropped their weapon",
      "loot": "carrying stolen goods",
      "done": "has acted",
      "captive": "captive – end your turn with a hero next to her to free her"
    },
    "ai": {
      "aggressive": "Attacks",
      "guard": "Guards their post",
      "boss": "Never leaves their post",
      "healer": "Healer",
      "thief": "Thief – after chests"
    },
    "objective": {
      "escort": "Goal: get {name} to the right edge. {name} must not fall.",
      "survive": "Goal: survive for {turns} rounds ({left} left).",
      "rout": "Goal: defeat all enemies.",
      "boss": "Goal: defeat {boss}.",
      "protect": "{names} must not fall."
    },
    "turnOrder": {
      "player": "Your party",
      "ally": "Allies",
      "enemy": "Enemies"
    },
    "cell": {
      "start": "starting tile",
      "move": "can move here",
      "attack": "in range",
      "target": "can be attacked",
      "heal": "can be healed",
      "danger": "within enemy reach"
    },
    "actions": {
      "chooseStaff": {
        "cure": "Who should be restored?",
        "rescue": "Who should be rescued?",
        "warp": "Who should be warped?"
      },
      "chooseWarpTile": "Where should {name} go?",
      "title": "Orders",
      "commands": "Commands",
      "chooseTarget": "Choose a target",
      "chooseHeal": "Choose who to heal"
    },
    "threat": {
      "some": "Threat to this tile next turn: {list}.",
      "none": "No enemy can reach this tile next turn."
    },
    "hint": {
      "staff": {
        "cure": "Restore cures poison and stun on an adjacent ally.",
        "rescue": "Rescue pulls an ally to a free tile next to the healer.",
        "warp": "Warp moves an ally next to the healer to a tile up to {n} tiles away."
      },
      "warpTile": "Choose a free tile within {n} tiles of the healer. Esc goes back.",
      "idle": "Select a hero on the map. Select an enemy to see how far it reaches.",
      "wait": "Please wait…",
      "move": "Choose a blue tile to move to, or an enemy with an icon above it to attack right away. Click the hero to stay put, or outside to cancel.",
      "target": "Choose a target. Choose the same target again, press Enter or Attack to strike.",
      "heal": "Choose a wounded friend. Choose them again or press Enter to heal.",
      "over": "The battle is over."
    },
    "cmd": {
      "staff": {
        "cure": "Restore",
        "rescue": "Rescue",
        "warp": "Warp"
      },
      "confirmStaff": {
        "cure": "Restore",
        "rescue": "Rescue",
        "warp": "Choose tile"
      },
      "stay": "Stay here",
      "undo": "Undo move",
      "attack": "Attack",
      "fate": "Fate Dice ({count})",
      "heal": "Heal",
      "item": "Item",
      "trade": "Trade",
      "chest": "Open chest",
      "wait": "Wait",
      "confirmHeal": "Heal",
      "confirmAttack": "Attack"
    },
    "choice": {
      "standard": "Standard Strike",
      "bash": "Shield Bash"
    },
    "choiceDesc": {
      "standard": "1x damage · {dmg} damage, hit {hit}%",
      "bash": "0.7x damage, −15% hit, stuns for 1 turn · {dmg} damage, hit {hit}%",
      "element": "1.4x damage, {element} element, costs 1 Fate Die · {dmg} damage, hit {hit}%"
    },
    "choiceBlocked": {
      "range": "Only at a range of 1 tile.",
      "fate": "Requires 1 Fate Die."
    },
    "strike": {
      "fire": "Flame Strike",
      "water": "Tide Strike",
      "wind": "Gale Strike",
      "earth": "Stone Strike",
      "light": "Holy Strike",
      "dark": "Shadow Strike"
    },
    "fc": {
      "staff": {
        "cure": "{name} is cured of poison and stun.",
        "rescue": "{name} is pulled next to the healer.",
        "warp": "{name} can be moved up to {n} tiles."
      },
      "title": "Combat forecast",
      "value": "Value",
      "attacker": "Attacker",
      "defender": "Defender",
      "damage": "Damage",
      "hit": "Hit",
      "crit": "Crit",
      "chooseAttack": "Select attack",
      "advantage": "{a} > {b}: advantage",
      "disadvantage": "{a} > {b}: disadvantage",
      "neutral": "No weapon triangle advantage",
      "noCounter": "{name} cannot strike back.",
      "effective": "Effective: 3x weapon damage!",
      "vantage": "{name} strikes first (Vantage).",
      "fate": "Fate Dice ({count} left)",
      "fateDesc": "Roll {min} or more: sure hit, +50% damage and a double attack. 2–{below}: +the roll to hit and crit. 1: fumble.",
      "heal": "Heals {amount} HP"
    },
    "fate": {
      "rolling": "{name} rolls the Fate Die…",
      "result": "The die shows {roll}.",
      "crit": "CRITICAL D20! Sure hit, +50% damage and a double attack!",
      "boon": "Fate's favour: +{roll} to hit and crit.",
      "fumble": "FUMBLE! {name} drops their weapon.",
      "rerolled": "(Cardsharp: a 1 was rerolled.)"
    },
    "float": {
      "rescue": "Rescued",
      "warp": "Warped",
      "runeShieldOff": "Rune shield broken!",
      "regenOff": "Regeneration broken!",
      "cured": "Cured",
      "fateGain": "+{n} Fate Die",
      "poisoned": "Poisoned!",
      "fateShared": "Shared fate!",
      "miss": "Miss",
      "fumble": "Fumble!",
      "effective": "Effective!",
      "saved": "God's Will!",
      "stun": "Stunned!",
      "stunned": "Stunned",
      "pickup": "Picks up weapon",
      "join": "Joins the fight!",
      "freed": "Freed!",
      "xp": "+{xp} XP",
      "broken": "Weapon broke!"
    },
    "say": {
      "stillReady": "{name} can still act and is selected.",
      "restored": "{from} restores {name}.",
      "rescue": "{from} pulls {name} to safety at {cell}.",
      "warp": "{from} warps {name} to {cell}.",
      "pickWarp": "Choose where {name} goes. {count} tiles are possible.",
      "noWarpTile": "There is no free tile to warp to.",
      "escortOut": "{name} slips off the edge to safety.",
      "ability": {
        "splash": "The hex from {name} spreads.",
        "breath": "{name} breathes fire!",
        "summon": "{name} raises the dead."
      },
      "runeShieldOff": "The rune shield around {name} cracks.",
      "regenOff": "{name} stops healing their wounds.",
      "cured": "{name} is cured of the poison.",
      "fateGain": "{name} recharges the Fate Die ({n} ready).",
      "poisoned": "{name} is poisoned.",
      "selected": "{name} selected. {mov} movement.",
      "nextSelected": "Next hero: {name}, selected. {mov} movement. Esc deselects.",
      "inspect": "Showing how far {name} reaches.",
      "inspectOff": "Range hidden.",
      "alreadyActed": "{name} has already acted this turn.",
      "outOfReach": "{name} cannot be reached this turn.",
      "commands": "{name}: {list}.",
      "targets": "{count} possible targets.",
      "waited": "{name} waits.",
      "noUndo": "The move cannot be undone after a trade.",
      "undo": "{name} moves back.",
      "choice": "{name}: {dmg} damage, hit {hit}%.",
      "noFate": "No Fate Dice left.",
      "fateOn": "The Fate Die will be rolled before the attack.",
      "fateOff": "The Fate Die is saved.",
      "allDone": "All heroes have acted.",
      "dangerOn": "Danger Zone on: {count} tiles are within enemy reach.",
      "dangerOff": "Danger Zone off.",
      "phase": {
        "player": "Player phase, turn {turn}.",
        "ally": "Ally phase, turn {turn}.",
        "enemy": "Enemy phase, turn {turn}."
      },
      "fumble": "{name} fumbles and drops their weapon!",
      "strike": {
        "hit": "{a} hits {b}: {dmg} damage, {hp}/{max} HP left.",
        "crit": "Critical hit! {a} deals {dmg} damage to {b}, {hp}/{max} HP left.",
        "miss": "{a} misses {b}."
      },
      "stun": "{name} is stunned and loses their next turn.",
      "resonance": {
        "fire": "The undergrowth catches fire!",
        "water": "The ground around becomes wet.",
        "wind": "Lightning spreads across the wet tiles!",
        "earth": "A stone barrier rises from the ground.",
        "light": "The ground beneath {name} becomes hallowed.",
        "dark": "A shadow falls over the target."
      },
      "damage": {
        "breath": "Flames sweep over {name}: {amount} damage, {hp} HP left.",
        "splash": "The hex hits {name}: {amount} damage, {hp} HP left.",
        "poison": "The poison burns {name}: {amount} damage, {hp} HP left.",
        "burning": "{name} is burned: {amount} damage, {hp} HP left.",
        "chain": "Lightning strikes {name}: {amount} damage, {hp} HP left."
      },
      "fateShared": "{from} shares fate with {name}: {count} charge.",
      "heal": {
        "ability": "{name} heals: +{amount} HP ({hp}).",
        "camp": "{name} feels rested: +{amount} HP ({hp}).",
        "staff": "{from} heals {name}: +{amount} HP ({hp}).",
        "item": "{name} uses {item}: +{amount} HP ({hp}).",
        "fort": "The fort heals {name}: +{amount} HP.",
        "tile": "{name} is healed: +{amount} HP.",
        "skill": "{from} heals {name}: +{amount} HP.",
        "drain": "{name} drains {amount} HP.",
        "regen": "{name} is healed by the draught: +{amount} HP ({hp})."
      },
      "item": "{name} uses {item}.",
      "defeated": "{name} is defeated.",
      "fallen": "{name} has fallen!",
      "xp": "{name} earns {xp} XP (paid out after the battle).",
      "rank": "{name} reaches rank {rank} in {type}.",
      "broken": "{name}'s {item} broke.",
      "chest": "{name} opens the chest: {loot}.",
      "chestStolen": "{name} steals the chest's contents: {loot}!",
      "loot": "{name} recovers the stolen goods: {loot}.",
      "escape": "{name} flees the battlefield with the loot!",
      "fateGain": "{name} steals a Fate Die.",
      "stunned": "{name} is stunned and skips the turn.",
      "pickup": "{name} picks up their weapon.",
      "spawn": "{name} appears at {cell}!",
      "join": "{name} joins the fight at {cell}!",
      "freed": "{name} is free and fights at your side!",
      "victory": "Victory!",
      "defeat": "Defeat…"
    },
    "gm": {
      "heroYields": [
        "{name} yields and leaves the sand. Nobody dies in the arena."
      ],
      "escortSafe": "The merchant is safe! Job done.",
      "runeShieldOff": "The rune shield around {name} is broken. Now the weapons bite.",
      "regenOff": "Magic and fire stop the regeneration. Now {name} feels it!",
      "playerPhase": [
        "Your turn! Think it through – or charge right in. That works too, sometimes.",
        "The dice are warm. What do you do?",
        "Remember: blue moves, red fights. It's in the rulebook. Page three."
      ],
      "enemyPhase": [
        "Now it's my villains' turn. Mwahaha. Excuse me.",
        "The enemy moves. I roll for them – completely impartially, of course.",
        "The bandits confer. It sounds mostly like grunting."
      ],
      "fateCrit": [
        "A natural twenty! That's going in the chronicle.",
        "TWENTY! Someone's buying mead tonight."
      ],
      "fateBoon": [
        "Fate smiles – a little. It goes a long way.",
        "Not a twenty, but the die is in your mood."
      ],
      "fumble": [
        "Whoops! {name} dropped their weapon. It's in the rules, but I never thought anyone would roll a 1.",
        "A one! {name} will spend next turn searching under the bushes."
      ],
      "crit": [
        "Critical hit! I heard that all the way behind my screen.",
        "Bang! Triple damage. The bandit regrets his life choices."
      ],
      "heroFallen": [
        "{name} falls! Don't worry – in Casual, {name} returns after the battle."
      ],
      "heroFallenClassic": [
        "{name} falls… In Classic, that is forever. I'll light a candle by the campfire."
      ],
      "bossDown": [
        "{name} staggers! The leader is defeated."
      ],
      "thiefEscaped": [
        "The thief got away with the loot. He'll be bragging about this in every tavern."
      ]
    },
    "prep": {
      "title": "Preparations",
      "reserve": "reserve",
      "intro": "Choose up to {max} heroes and place them on the blue starting tiles. Press Start battle when you're ready.",
      "required": "must join",
      "cannotRemove": "{name} must take part in this battle.",
      "errors": {
        "required": "That hero must take part.",
        "full": "Only {max} heroes can take part.",
        "missing": "That hero is not in the party.",
        "notPrep": "The battle has already begun.",
        "onErrand": "That hero is out on an errand."
      },
      "swapHint": "Swap places: select a hero on the map, then a blue tile.",
      "pickTile": "Choose a blue starting tile for {name}.",
      "moved": "{name} now stands on {cell}.",
      "convoy": "Convoy",
      "start": "Start battle"
    },
    "trade": {
      "empty": "(empty slot)",
      "give": "Give {item} to {name}",
      "done": "{from} gives {item} to {to}.",
      "full": "{name} has no free slots."
    },
    "scene": {
      "next": "Continue",
      "skip": "Skip",
      "progress": "{n} / {total}"
    },
    "result": {
      "yielded": "{name} yielded in time and is back after the bout.",
      "arenaRank": "Rank cleared: {rank}.",
      "bountyDone": "Bounty complete: {name}.",
      "chapterDone": "Chapter {n} complete: {name}.",
      "regionOpened": "The road into {region} is open!",
      "townOpened": "{town} opens its gates: tavern, market, forge and guild.",
      "backToMap": "Back to the map",
      "slotC": "Slot C opened!",
      "paragonSay": "{name} reaches Paragon {n}: {gains}.",
      "paragonUp": "PARAGON!",
      "paragonLv": "P{n}",
      "bossReward": "The boss's reward awaits in the dungeon.",
      "banked": "Gold and items go into the dungeon loot. It is yours once you get out.",
      "toDungeon": "Onward in the dungeon",
      "flee": "Flee to {town} (−{gold} G)",
      "victory": "Victory!",
      "defeat": "Defeat",
      "xpTitle": "Experience",
      "statsTitle": "Battle highlights",
      "stats": {
        "turns": "Turns",
        "rounds": "Rounds",
        "mvp": "MVP",
        "signature": "Signature move",
        "dmg": "{n} damage",
        "kills": "{n} defeated",
        "healed": "{n} healed",
        "used": "×{n} · {name}",
        "element": "Elemental strike",
        "unarmed": "Unarmed"
      },
      "xpGain": "+{xp} XP",
      "xpJoin": "Including {xp} XP for taking part in the battle",
      "noXp": "No XP",
      "lv": "Lv {level}",
      "levelUp": "LEVEL UP!",
      "maxed": "MAX",
      "xpSay": "{name}: +{xp} XP, level {level}.",
      "levelSay": "{name} reaches level {level}: {gains}.",
      "gold": "+{gold} G",
      "item": "Item: {item}",
      "recruit": "{name}, {epithet}, joins the party!",
      "returned": "{name} fell but returns (Casual).",
      "fallen": "{name} fell and is gone forever (Classic).",
      "text": {
        "arenaChampion": "The party has defeated the arena's champion. The Winged Boots are yours!",
        "arena": "Victory is yours! The arena's prize goes into the convoy.",
        "bounty": "The bounty is complete. The reward is yours.",
        "storyDone": "The five Seals are saved!",
        "seal": "The Seal holds! One step closer to the Master.",
        "story": "Victory! The story moves on.",
        "boss": "The boss has fallen!",
        "dungeon": "The room is clear. The tunnels await.",
        "next": "Well fought! The next battle awaits.",
        "done": "The prologue is complete. The party gathers in Oakhaven.",
        "ambush": "The highwaymen are beaten. The road is clear."
      },
      "camp": {
        "rank": "{a} and {b} reach rank {rank}!",
        "train": "{name} trained in camp: +{xp} XP.",
        "trainLevel": "{name} trained in camp: +{xp} XP and reaches level {level}!",
        "skill": "{name} learned {skill} in training!",
        "returned": "{name} came home ({errand}): {finds}."
      },
      "nextBattle": "To the next battle",
      "toParty": "To the party",
      "toMap": "To the world map",
      "travelOn": "Continue the journey",
      "retreat": "Fall back",
      "retry": "Try again",
      "toTitle": "To the main menu"
    },
    "defeat": {
      "fled": "The party fled the battle.",
      "arena": "The gladiators won. Nobody died in the sand, but today's attempt is spent.",
      "escort": "The merchant fell, and the caravan is lost. Let's try again.",
      "aldric": "Sir Aldric hits the ground with a clonk. The campaign can't go on without him – we'll reroll and try again.",
      "elowen": "The priestess has fallen, and the star chart is lost. We rewind and try again.",
      "wiped": "The whole party has fallen. The Game Master gathers up the dice for another try."
    },
    "menu": {
      "fleeConfirm": "Flee the dungeon? The party makes it to {town} but drops {gold} G and all loot from the dungeon.",
      "flee": "Flee the dungeon",
      "open": "Menu",
      "title": "Battle menu",
      "resume": "Resume battle",
      "restart": "Restart battle",
      "restartConfirm": "Restart the battle from the beginning? Everything that has happened in it will be lost.",
      "toTitle": "Save and go to the main menu"
    }
  },
  "world": {
    "provisionsLeft": "Provisions {n}",
    "modFood": "{mod} (provisions)",
    "modNight": "{mod} (night)",
    "rollMods": "Travel die: {roll} {mods} = {total}.",
    "quest": {
      "title": "Chapter {n}: {name}",
      "goTo": "Goal: travel to {place}",
      "fightHere": "Goal: {battle}",
      "show": "Show the place on the map.",
      "doneTitle": "The Five Seals",
      "doneGoal": "Every Seal is saved. The world is yours."
    },
    "locks": {
      "peaks": "The pass to The Wild Peaks is snowed in. The dwarves are digging from the other side, but nobody knows when they will break through. Until then, no one crosses the mountains.",
      "ashen": "An ash storm rages over The Ashen Wastes. Caravans turn back at the border, and those who tried to push through never returned. The storm has to die down first."
    },
    "bountyFight": "Take on the bounty",
    "storyFight": "Story battle",
    "townOpen": "The city has opened its gates to the party.",
    "bountyLine": "Bounty: {name}",
    "storyLine": "Story battle: {battle}",
    "questBounty": "your bounty is waiting here",
    "questStory": "the main quest continues here",
    "lockedLine": "The road into {region} is closed.",
    "lockedShort": "closed region",
    "dungeonCleared": "Boss defeated: {n} ×",
    "dungeonFloors": "{n} floors. Boss: {boss}.",
    "raidBoss": "Raid: {boss} awaits in a single battle.",
    "mapLabel": "Map of Eldoria",
    "help": "Every place is a button. The arrow keys move to the nearest place in that direction. Enter selects the place, and Enter once more travels there.",
    "partyLabel": "Party",
    "openParty": "Party",
    "partyLevel": "Average level {level}",
    "toMap": "To the world map",
    "clock": "Day {day} · {time} · {weather}",
    "kinds": {
      "town": "Town",
      "village": "Village",
      "dungeon": "Dungeon",
      "camp": "Campfire",
      "trade": "Trading Post",
      "cross": "Crossroads"
    },
    "kindsIndef": { "town": "a town", "village": "a village", "dungeon": "a dungeon", "camp": "a campfire", "trade": "a trading post", "cross": "a crossroads" },
    "here": "the party is here",
    "stages": "{n} stages away",
    "youAreHere": "The party is here.",
    "oneStage": "1 stage away.",
    "stagesAway": "{n} stages away.",
    "pressAgain": "Select the place once more to travel there.",
    "levels": "Recommended level {min}–{max}",
    "dangerous": "Dangerous roads: the enemies here are like level {level} and up.",
    "nightRisk": "Night: −{n} on the travel die.",
    "travel": "Travel here",
    "makeCamp": "Make camp",
    "rest": "Rest by the fire",
    "visit": "Visit {name}",
    "enterDungeon": "Enter",
    "serviceBack": "Back",
    "rolling": "The die is rolling…",
    "rollPlain": "Travel die: {roll}.",
    "newDay": "Day {day} dawns.",
    "calmSay": "A calm journey. Experience: {list}.",
    "levelUp": "{name} reaches level {level}!",
    "eventKicker": "Event on the road",
    "ambushKicker": "Ambush!",
    "luckyKicker": "Lucky find",
    "toBattle": "To battle!",
    "continueJourney": "Continue the journey",
    "hintCheck": "DC {dc} · {stat} · {name} +{bonus}",
    "hintAuto": "{name} manages without a roll",
    "hintCost": "{gold} G",
    "hintNeeds": "Costs 1 {item}",
    "blocked": {
      "gold": "You cannot afford it.",
      "item": "That item is not in the convoy."
    },
    "autoSuccess": "{name} handles it without a roll.",
    "checkLine": "{name} rolls {roll} + {bonus} = {total} against DC {dc}.",
    "checkSuccess": "Success!",
    "checkFail": "Failed.",
    "nat": {
      "crit": "A natural 20!",
      "fumble": "A natural 1…"
    },
    "reward": {
      "gold": "+{gold} G",
      "paid": "−{gold} G",
      "item": "Item: {item}",
      "material": "Material: {item} ×{qty}",
      "xp": "Experience: {list}",
      "time": "That took time. It is now {time}."
    },
    "desc": {
      "town": "A town along the roads. Its tavern, market and smithy open to the party later in the adventure.",
      "village": "A small village with an inn and a couple of curious farmers.",
      "dungeon": "A dungeon. Its tunnels are rolled anew every time you enter.",
      "camp": "A campfire by the road. The party can rest here while time passes.",
      "trade": "A trading post where the roads meet. The traders are still unpacking their goods.",
      "cross": "A crossroads with old milestones. Roads lead off in several directions."
    },
    "services": {
      "alderford": {
        "wharf": { "name": "The River Wharf", "text": "Barges tie up at the old jetties with grain, apples and salted fish. This is where the villages along the river get their provisions.", "greet": "The wharf master opens the cold store. Today's catch is half price, and travel provisions make the roads kinder." }
      },
      "highwatch": {
        "garrison": { "name": "The Garrison", "text": "In the high stone hall the watch plans its patrols toward the mountain passes. The notice board fills up with sealed contracts.", "greet": "The garrison's notice board. The commander's jobs pay well – and nobody asks whether you are noble." }
      },
      "hammerfall": {
        "training": { "name": "The Training Grounds", "text": "In the trampled snowy ring, berserkers and dwarves train side by side from dawn to dusk.", "greet": "The fighters step aside in the ring. One session per hero per day, and they take payment up front." }
      },
      "whisperfen": {
        "apothecary": { "name": "Mirella's Apothecary", "text": "The shelves are crowded with glowing brews, dried mushrooms and things best left unnamed. It smells like the bottom of a lake.", "greet": "Mirella giggles and pushes forward a bottle that bubbles the wrong way. Everything here is ready-brewed – promise not to sniff." }
      },
      "sunscorch": {
        "bazaar": { "name": "The Bazaar", "text": "Under the striped awnings, gold jewellery, gemstones and curved blades glitter in the sun.", "greet": "The traders wave you in under the awnings. What's on display today may be gone tomorrow." },
        "arena": { "name": "The Arena", "text": "The gladiators' arena, where the crowd once cheered for the undefeated Zara. The sand bears the marks of a thousand duels.", "greet": "The crowd packs the stands. At most three heroes per bout, and nobody dies in the sand – here you yield in time." }
      }
    },
    "nodes": {
      "ignis_lair": "The heart of the volcano, where Ignis sleeps on a bed of gold and ash. No stairs, no retreat – just the dragon.",
      "obsidian_spire": "A spire of black glass in the middle of the crater. Someone inside is reading aloud from books that should not be read.",
      "mirewood_deep": "A sinking swamp southeast of Sylvanor. Dead trees, fog, and something big breathing beneath the surface.",
      "oakhaven": "The capital and home of the guild, with the smithy, the market, the tavern and the quest board.",
      "alderford": "The village by the river at the edge of the Elderwoods, where the prologue began. The reeve waves happily.",
      "blackfang": "The bandits' old hideout. It has stood empty since the party freed Elowen.",
      "dravkhar": "The dwarves' mountain hold, \"The Deep Anvil\". Home of Liar's Dice and strong ale.",
      "irondeep": "The mining town in the snow. Rare metals are sold here.",
      "irondeep_caves": "Mine tunnels under the mountains, full of ore and things that hide in the dark.",
      "frostfall": "Ancient ruins in the ice. Nobody who went in has told what is inside.",
      "sylvanor": "The elves' treetop city, known for magic and healing brews.",
      "vaelzar": "A fortress of black obsidian in the ash, home to dark mages and wyvern riders.",
      "duskvault": "A crypt beyond the volcano where the shadows never move the right way.",
      "highwatch": "The fortress town on the border. Its watchtowers keep an eye on the mountain passes to the north.",
      "hammerfall": "The warriors' outpost among the cliffs. Berserkers and dwarves train side by side here.",
      "whisperfen": "A village on stilts in the marsh. The lanterns in the mist glow even when nobody has lit them.",
      "sunscorch": "The oasis market in the desert, famous for exotic jewellery and curved blades."
    },
    "lucky": {
      "chest": {
        "title": "A hidden chest",
        "text": "Under a fallen tree on the road to {place} lies an old chest."
      },
      "materials": {
        "title": "Crafting materials",
        "text": "Along the road the party finds materials the smith will be glad of."
      },
      "shortcut": {
        "title": "A secret shortcut",
        "text": "The party finds a path no map shows. It reaches {place} without time passing."
      },
      "jackpot": {
        "title": "A natural 20!",
        "text": "A chest AND a shortcut! The party reaches {place} without time passing."
      }
    },
    "events": {
      "starfall": {
        "title": "Starfall",
        "text": "A star falls across the sky – and stops. It hovers above the road, and beneath it someone rides a black, winged horse.",
        "gm": "This isn't on any map. Not in my notes either.",
        "choices": {
          "follow": "Follow the star",
          "leave": "Let it be"
        },
        "results": {
          "follow": {
            "done": "The rider lands in front of the party and bows, as if she has waited a long time."
          },
          "leave": {
            "done": "The star rises again and vanishes. Perhaps it will return another night."
          }
        }
      },
      "wagon": {
        "title": "A broken wagon",
        "text": "A wagon is stuck with a broken wheel. The driver waves desperately at the party.",
        "gm": "A broken wagon blocks the road. The driver looks… almost too helpless.",
        "choices": {
          "help": "Lift the wagon and fix the wheel",
          "leave": "Walk past"
        },
        "results": {
          "help": {
            "success": "{name} lifts the wagon while the others swap the wheel. The driver pays gratefully.",
            "fail": "The wheel breaks again. And again. It takes forever, but at last the wagon rolls."
          },
          "leave": {
            "done": "The party walks past. The driver mutters something about young people these days."
          }
        }
      },
      "merchant": {
        "title": "A mysterious merchant",
        "text": "A merchant in a patched cloak sits on a rock. \"Potions! Hardly watered down!\"",
        "gm": "A merchant in the middle of nowhere. Perfectly normal. Nothing to see here.",
        "choices": {
          "buy": "Buy a potion",
          "haggle": "Haggle",
          "leave": "Move on"
        },
        "results": {
          "buy": {
            "done": "The merchant hands over a bottle and vanishes behind a bush."
          },
          "haggle": {
            "success": "{name} haggles the price down to a fraction. The merchant sighs and sells.",
            "fail": "The merchant is offended, hands the money back and walks off."
          },
          "leave": {
            "done": "\"You'll regret this!\" he shouts after you."
          }
        }
      },
      "wounded": {
        "title": "A wounded adventurer",
        "text": "An adventurer leans against a tree with a badly bandaged wound.",
        "gm": "Someone has had a worse day than you. Will you help?",
        "choices": {
          "heal": "Heal the wound",
          "potion": "Give away a potion",
          "leave": "Walk past"
        },
        "results": {
          "heal": {
            "success": "{name} heals the wound. The adventurer shares their purse as thanks.",
            "fail": "The wound is worse than it looked. The adventurer thanks you anyway and limps on."
          },
          "potion": {
            "done": "The adventurer drinks and stands up. \"I won't forget you!\" A few coins change hands."
          },
          "leave": {
            "done": "The party moves on. The Game Master writes something in the margin."
          }
        }
      },
      "shrine": {
        "title": "An old shrine",
        "text": "A mossy shrine stands by the road. Someone has just lit a candle there.",
        "gm": "A shrine. The gods listen sometimes. Sometimes.",
        "choices": {
          "pray": "Pray for a while",
          "offer": "Leave an offering",
          "leave": "Move on"
        },
        "results": {
          "pray": {
            "success": "A warm light washes over the party. Everyone feels a little wiser.",
            "fail": "Silence. The gods seem to be on a break."
          },
          "offer": {
            "done": "The coins clink in the bowl and the candle flares up. The party feels stronger."
          },
          "leave": {
            "done": "The party nods politely at the shrine and moves on."
          }
        }
      },
      "flood": {
        "title": "Flooded road",
        "text": "The stream has burst its banks and the road is under water.",
        "gm": "Knee-deep water. For Aldric, that is. Pip will have to swim.",
        "choices": {
          "wade": "Wade across",
          "detour": "Take a detour"
        },
        "results": {
          "wade": {
            "success": "{name} finds a shallow ford and the party crosses with dry feet. Almost.",
            "fail": "The current is strong. The party gets across in the end, soaked and late."
          },
          "detour": {
            "done": "The detour takes time, but the party arrives dry."
          }
        }
      },
      "night_trader": {
        "title": "The night trader",
        "text": "A lantern sways in the dark. A trader who only appears at night offers a strong brew.",
        "gm": "Night traders only sell while the moon is up. Don't ask why.",
        "choices": {
          "buy": "Buy a strong potion",
          "leave": "Move on"
        },
        "results": {
          "buy": {
            "done": "The trader smiles, and before you can blink the lantern is gone."
          },
          "leave": {
            "done": "The lantern goes out behind you."
          }
        }
      },
      "ambush": {
        "title": "Ambush on the road!",
        "text": "Highwaymen block the road in {region}. Roll the Fate Die to deal with the situation.",
        "gm": "The bushes are rustling suspiciously. And bushes don't usually carry axes.",
        "choices": {
          "fight": "Fight! Force a battle (+loot)",
          "talk": "Negotiate",
          "sneak": "Sneak past"
        },
        "results": {
          "fight": {
            "done": "The party draws steel. Whoever strikes first picks the ground, and maybe finds something."
          },
          "talk": {
            "success": "{name} talks their way past. The highwaymen scratch their heads and step aside.",
            "fail": "The talks fall apart. The highwaymen attack from every side!"
          },
          "sneak": {
            "success": "{name} leads the party past without a sound.",
            "fail": "A twig snaps. The highwaymen turn and attack!"
          }
        }
      }
    },
    "gm": {
      "arenaLost": "The gladiators won this time. Everyone lives, and the arena opens again tomorrow.",
      "arenaChampion": "Kassim lays down their sword. The party is the arena's new champion, and all of Sunscorch is talking about you!",
      "arenaWon": "The crowd roars! The party leaves the arena with the prize. The next bout waits until tomorrow.",
      "nextGoal": "Next goal: {place}.",
      "regionOpened": {
        "peaks": "The pass to The Wild Peaks is open!",
        "ashen": "The ash storm has died down – The Ashen Wastes are open!"
      },
      "townOpened": "{town} opens its gates.",
      "chapterDone": "Chapter {n}, {name}, is complete!",
      "storyDone": "The five Seals are saved! All of Eldoria is open, the dungeons grow with you, and the notice boards always have new jobs.",
      "storyRetreat": "The party falls back to gather strength at {place}. The battle waits until you are ready.",
      "bountyWon": "Bounty complete! The reward is yours. The notice board has more whenever you want.",
      "dungeonLeft": "The party steps out of {place}, blinking at the daylight.",
      "dungeonFled": "The party fled {place} and made it to {town}, but dropped {gold} G on the way. The loot is gone, but everyone is alive.",
      "intro": "Here is the world map! Pick a place and travel there stage by stage. Every stage, we roll the travel die. The night is more dangerous, and the weather shifts between regions.",
      "welcome": "Welcome back! The party stands at {place}. Where to?",
      "ambushWon": "The road is clear! The party reaches {place}.",
      "retreat": "The party falls back to {place} to lick its wounds.",
      "retreatLost": "The party flees back to {place} and drops {gold} G on the way.",
      "interrupted": "The journey was interrupted. The party is still at {place}.",
      "leftCamp": "The party puts out the fire and packs up. Where to?",
      "leftTown": "The party leaves {town}. Where to next?",
      "town": "{name} welcomes you, but the town's doors open later in the adventure.",
      "village": "{name} welcomes you. The village's service is listed on the place card.",
      "trade": "The traders are still unpacking. Come back once the markets are open.",
      "sealed": "The entrance to {name} is sealed with runes that will not let you in. Yet.",
      "cleared": "{name} stands empty. The bandits have not dared to come back.",
      "rest": "The party rests by the fire. It is now {time}, and the weather is {weather}.",
      "restNewDay": "The party sleeps well. Day {day} dawns, and the weather is {weather}.",
      "restHealed": "The wounds heal a little by the fire (up to {cap} % HP).",
      "restCapped": "The fire heals no more than {cap} % HP. The rest takes the guild in Oakhaven, a healing potion or a healer.",
      "calm": [
        "Birdsong, sunshine, no monsters. Suspiciously boring, but I'll take it.",
        "A quiet stage. Rowan claims he heard an owl laugh.",
        "No ambushes, no trouble. Just blisters."
      ],
      "roll": {
        "crit": "A NATURAL TWENTY! The bards will sing of this for generations!",
        "fumble": "A one… Someone slipped on a banana. In a forest. I'm not asking.",
        "ambush": "The bushes are rustling suspiciously…",
        "event": "Something happens along the road.",
        "calm": "A calm journey. The heroes gain a little experience.",
        "lucky": "A lucky roll! Something glitters in the ditch…"
      },
      "lucky": {
        "chest": "You stumble upon a hidden chest. Pip claims he \"found\" it first, of course.",
        "materials": "The smith is going to love this. Save it for later.",
        "shortcut": "A shortcut! The map was wrong. Again.",
        "jackpot": "A chest AND a shortcut. The dice love you tonight."
      }
    }
  },
  "town": {
    "local": "Local goods",
    "squareLabel": "The square in {town}",
    "tabsLabel": "Parts of the building",
    "filterLabel": "Show",
    "buildings": {
      "guild": "Guild",
      "forge": "Forge",
      "market": "Market",
      "tavern": "Tavern"
    },
    "buildingDesc": {
      "guild": "The quest board, rumors, the party and the convoy. The party can also stay the night here.",
      "forge": "Craft weapons and jewelry, upgrade weapons to +5 and repair worn weapons.",
      "market": "Buy and sell. The apothecary brews draughts from berries and herbs.",
      "tavern": "Drinks for the next battle, rumors and heroes for hire."
    },
    "leave": "Leave {town}",
    "toSquare": "To the square",
    "party": "Party",
    "buy": "Buy",
    "sell": "Sell",
    "sellAll": "Sell all",
    "owned": "Own {n}",
    "stock": { "left": "{n} of {max} left this week" },
    "usableBy": "Fits {names}",
    "usableByNone": "No one in the party can use it",
    "matNeed": "{name} {have}/{need}",
    "buffChip": "Next battle: {name}",
    "tabs": {
      "craft": "Craft",
      "upgrade": "Upgrade",
      "repair": "Repair",
      "buy": "Buy",
      "sell": "Sell",
      "apothecary": "Apothecary",
      "recipes": "Recipe book",
      "bar": "Bar",
      "recruit": "Recruitment",
      "game": "Game table"
    },
    "filters": {
      "weapons": "Weapons",
      "gear": "Gear",
      "consumables": "Consumables",
      "materials": "Materials",
      "jewelry": "Jewelry"
    },
    "reasons": {
      "gold": "You are {gold} short.",
      "materials": "Materials are missing.",
      "convoyFull": "The convoy is full.",
      "stackFull": "You already have as many as will fit.",
      "missing": "The item is no longer there.",
      "noSale": "No merchant buys this.",
      "maxed": "The weapon is already +5.",
      "notWorn": "The weapon is not worn.",
      "brewCount": "Mix two or three ingredients.",
      "noRecipe": "That mix does not make a draught.",
      "alreadyActive": "That drink is already set for the next battle.",
      "noRumors": "The barkeep has no new rumors right now.",
      "hired": "Already in the guild.",
      "notHere": "That hero is not in the tavern today.",
      "soldOut": "Sold out for the week. New stock in {days} days.",
      "brewTown": "{item} is only brewed in {town}.",
      "unknown": "That is not possible."
    },
    "forge": {
      "craft": "Craft",
      "materials": "Materials",
      "noMaterials": "No materials yet. You find them in chests, on the roads and in dungeons, and the market sells ore and crystals.",
      "noRecipes": "No recipes in this group.",
      "crafted": "Clang, clang! {item} is in the convoy.",
      "upgrade": "Upgrade",
      "upgradeHelp": "Each level gives +1 Mt and +5% Crit. From +4 you need Moonsilver, or one diamond per level.",
      "gain": "+{plus}: Mt {mt}→{mt2}, Crit {crit}→{crit2}",
      "diamondUsed": "a diamond instead of Moonsilver",
      "maxed": "+5 (max)",
      "owner": "Carried by {name}",
      "inConvoy": "In the convoy",
      "noWeapons": "The party has no weapons to upgrade.",
      "upgraded": "{item} is now +{plus}. The smith wipes the sweat off their brow.",
      "upgradedDiamond": "{item} is now +{plus}. The diamond melted into the steel.",
      "repair": "Repair",
      "durability": "Durability {uses}/{max}",
      "noWorn": "Every weapon is in one piece. The smith looks almost disappointed.",
      "repaired": "{item} is as good as new ({gold})."
    },
    "market": {
      "bought": "Bought {item} for {gold}.",
      "sold": "Sold {item} ×{qty} for {gold}.",
      "sellHelp": "Merchants pay half price, and even less for worn weapons. Gems fetch full price. Items a hero is carrying are not sold.",
      "each": "{gold} each",
      "fullPrice": "Full price",
      "nothingToSell": "The convoy is empty, and there are no materials to sell."
    },
    "apothecary": {
      "brewTitle": "Brew",
      "help": "Pick two or three ingredients, or brew straight from the recipe book below. A mix that is not a recipe costs nothing.",
      "slotsLabel": "Ingredients in the pot",
      "emptySlot": "Empty slot {n}",
      "removeIngredient": "Remove {name}",
      "ingredients": "Ingredients",
      "add": "Add {name}",
      "noneLeft": "No {name} left.",
      "full": "The pot holds three ingredients.",
      "pickTwo": "Pick at least two ingredients.",
      "becomes": "Makes: {item} (fee {gold}).",
      "unknownMix": "Unknown mix. Try it and see!",
      "brew": "Brew",
      "clear": "Empty",
      "fizzle": "{list} … it bubbles, smells like a lake bottom and turns into nothing. The ingredients are still there.",
      "brewed": "{item} is ready and in the convoy.",
      "brewedNew": "First time! {item} is in the convoy.",
      "shopTitle": "The apothecary's shelves"
    },
    "recipes": {
      "title": "Known recipes",
      "help": "Each mix makes a set draught. Three ingredients make strong draughts that only the apothecary can brew. Unknown recipes show question marks until you have tried them.",
      "count": "{n} / {max}",
      "unknown": "Unknown recipe",
      "unknownSub": "{mix} ({n} ingredients)"
    },
    "drinks": {
      "ale": {
        "name": "A Cup of Ale",
        "effect": "The Fate Die crits on 18–20 in the next battle."
      },
      "brewer": {
        "name": "Brewer's Special",
        "effect": "+2 HP and +1 STR in the next battle."
      },
      "mead": {
        "name": "Dwarven Mead",
        "effect": "+1 Fate Die charge, but −5 Avoid in the next battle."
      },
      "rumor": {
        "name": "Ask for Rumors",
        "effect": "The barkeep tells you what they say on the roads."
      }
    },
    "bar": {
      "order": "Order",
      "ask": "Ask",
      "help": "A drink counts for the whole party in the next battle. One drink at a time.",
      "current": "For the next battle: {name}. A new drink replaces it.",
      "activeNow": "set for the next battle",
      "ordered": "{name} on the table! It counts for the whole party in the next battle.",
      "orderedReplace": "{name} instead of {old}. It counts for the whole party in the next battle."
    },
    "game": {
      "help": "Tavern games for gold. The odds are fair, but stakes have a cap and the table closes after a few rounds a day.",
      "sit": "Sit down with {name}",
      "othersTitle": "Tavern games in other towns",
      "othersHelp": "The other games wait in their towns, and open when you get there in the story."
    },
    "recruit": {
      "today": "In the tavern, day {day}",
      "help": "A new crowd sits in the tavern every day. Recruits join the party if there is room, otherwise they wait in the reserve.",
      "hire": "Recruit ({gold})",
      "hired": "In the guild",
      "rarity": {
        "bronze": "Bronze",
        "silver": "Silver",
        "gold": "Gold"
      },
      "intro": "{name}, {epithet} ({cls}), is looking for a guild to fight for.",
      "joined": "{name} shakes hands and joins the party ({gold}).",
      "joinedReserve": "{name} joins the guild ({gold}). The active party is full, so {name} waits in the reserve."
    },
    "guild": {
      "mainQuestDone": "All five Seals are saved. The guild has never had so many visitors – or such a famous roof.",
      "questTitle": "Quest board",
      "mainQuest": "The Five Seals:",
      "mainQuestText": "Chapter {n}, {name} ({done}/{total}). {text} Next goal: {place}.",
      "rumorsTitle": "Rumors you have heard",
      "noRumors": "No rumors yet. Ask the barkeep in the tavern.",
      "servicesTitle": "The guild",
      "restHelp": "Stay the night at the guild: a new day dawns and the tavern gets new guests. In an ordinary bed the party rests up to at most 75 % HP. With the field surgeon's care every hero gets full HP, the reserve too.",
      "sleep": "Sleep until dawn ({gold})",
      "care": "Sleep with care ({gold})",
      "rested": "The party sleeps in the guild hall for {gold}. Day {day} dawns, and the weather is {weather}.",
      "restedHurt": "The bed heals up to 75 % HP. The rest needs the field surgeon's care, a healing potion or a healer.",
      "cared": "The field surgeon dresses every wound for {gold}, and the whole party is at full HP. Day {day} dawns, and the weather is {weather}.",
      "partyHelp": "Change equipment and manage the convoy.",
      "campHelp": "The reserve lives at the guild: swap heroes, train, cook and listen to the talks.",
      "openCamp": "Camp and reserve",
      "openParty": "Party and convoy"
    },
    "rumors": {
      "brew": "\"Mirella in Whisperfen giggles about a brew she has never dared to make. It needs venom from every one of Mirewyrm's heads, she says.\"",
      "poster": "\"In Highwatch there is a poster that has been nailed up again and again. Someone has drawn a small dagger in the corner. No one knows who.\"",
      "champion": "\"Zara was the arena's champion before Kassim. She still sits in the stands sometimes, waiting for someone who can beat him.\"",
      "stars": "\"The old stargazer swears a star fell one night – and never landed. He says it is waiting for the tale to end.\"",
      "irondeep": "\"The miners say Irondeep Caves are full of iron ore. And of bandits hiding from the cold.\"",
      "gems": "\"Gems always sell for full price at the market. Diamonds, rubies, sapphires, emeralds: it all glitters in a merchant's eyes.\"",
      "berries": "\"The apothecary says two Heartberries make a potion. But what happens if you add a Dewberry?\"",
      "night": "\"Travel at night and the travel die rolls worse. But thieves see better in the dark, they say.\"",
      "frostfall": "\"Beyond the mountains lie the Frostfall Ruins. No one who went there below level 10 came back to brag about it.\"",
      "smith": "\"The smith can take a weapon all the way to +5. From +4 you need Moonsilver, but a diamond will do as well.\"",
      "duskvault": "\"Far off in The Ashen Wastes lies Duskvault. Only for the bravest, level 16 and up. Someone is said to be held captive down there – reading.\"",
      "traders": "\"The trading posts along the roads open when the caravans return. It will take a while, but they will come.\"",
      "seals": "\"The old folk speak of five seals that keep something big and hungry locked away. One of them is said to have cracked.\""
    },
    "gm": {
      "welcomeTown": {
        "dravkhar": "Welcome to Dravkhar, the deep anvil! The dwarves have readied the guild hall for you. And the ale.",
        "irondeep": "Irondeep! The mining town smells of coal and iron. The market has ore, and the tavern has Borgrim.",
        "sylvanor": "Sylvanor, the city in the treetops. The lanterns shine again thanks to you. Mind the rope bridges.",
        "vaelzar": "Vael-Zar, the obsidian city. The people greet their liberators – and Zahir is already waiting at the cups."
      },
      "welcome": [
        "Welcome to Oakhaven! The forge, the market, the tavern and the guild. Pick a building.",
        "Oakhaven, sweet Oakhaven. Pip, leave the market stalls alone.",
        "Home again! The smith has already lit the forge."
      ],
      "square": "Back on the square. Where to next?",
      "enter": {
        "forge": "The forge! Craft something new, upgrade to +5 or repair what is worn.",
        "market": "The market. Buy, sell, and try the apothecary's pots.",
        "tavern": "The tavern! Drinks for the next battle, rumors and new faces.",
        "guild": "The guild. The quest board, rumors and beds for tired heroes."
      },
      "tab": {
        "recipes": "The recipe book. The question marks are waiting for someone brave enough to try.",
        "apothecary": "The apothecary. Put two or three ingredients in the pot and see what happens.",
        "recruit": "Pick a hero in the list to see what they are made of.",
        "game": "The game table! Marta deals the cards. Fair play, but not free."
      }
    }
  },
  "camp": {
    "bondView": {
      "title": "Bonds",
      "howTactical": "Bonds grow in battle: standing side by side, healing and gifts, and both hitting the same enemy in the same turn. At the campfire: songs and resting in the reserve. The bonus applies when the partner is at most {n} tiles away.",
      "howTable": "Bonds grow in battle: neighbours at the table, healing and gifts, both hitting the same enemy in the same round, and guarding each other. At the campfire: songs and resting in the reserve. The bonus applies when the partner sits at most {n} seats away.",
      "empty": "No bonds yet. Fight side by side and they will grow.",
      "noneWith": "No bond yet with: {list}.",
      "progress": "Bond with {name}",
      "now": "Rank {rank} gives: {bonus}.",
      "next": "Rank {rank} gives: {bonus}.",
      "b": {
        "hit": "+{n} hit",
        "avoid": "+{n} avoid",
        "damage": "+{n} damage",
        "def": "+{n} DEF",
        "crit": "+{n} crit",
        "shareFate": "shared Fate Dice"
      }
    },
    "toDungeon": "Back into the tunnels",
    "subDungeon": "{place} – by the stairs to floor {n}",
    "title": "Camp",
    "sceneLabel": "The party around the fire",
    "scenePlaying": "Playing {song}",
    "titleGarrison": "Guild camp",
    "buffsLabel": "Boons",
    "tabsLabel": "Camp sections",
    "toGuild": "Back to the guild",
    "breakCamp": "Break camp",
    "rest": "Rest",
    "battles": "{n} battles won",
    "battlesOne": "1 battle won",
    "days": "{n} days",
    "daysOne": "1 day",
    "tabs": {
      "party": "Party",
      "songs": "Songs",
      "cook": "Food",
      "brew": "Brew",
      "talks": "Talks"
    },
    "chips": {
      "drink": "Drink: {name}",
      "meal": "Meal: {name}",
      "song": "Song: {name}"
    },
    "effect": {
      "fate": "+{n} Die of Fate charge",
      "regen": "+{n} HP per turn",
      "regenPct": "heals {n}% per turn"
    },
    "reasons": {
      "missing": "That hero is gone.",
      "inParty": "That hero is already in the party.",
      "onErrand": "That hero is out on an errand.",
      "partyFull": "The party is full (at most {max}).",
      "notInParty": "That hero is not in the party.",
      "lastHero": "The party needs at least one hero.",
      "notReserve": "Only heroes in the reserve can do that.",
      "unknown": "That is not possible.",
      "errandsFull": "At most {max} heroes can be out on errands at once.",
      "notOnErrand": "That hero is not out on an errand.",
      "noMusician": "Nobody in camp can play.",
      "songLevel": "This song needs a musician at level {level}.",
      "alreadyActive": "That song is already playing.",
      "sangToday": "{name} has already played today. Rest until the next day.",
      "pickMain": "Pick meat or fish first.",
      "materials": "Missing: {list}.",
      "alreadyAte": "The party has just eaten. Rest a while first.",
      "convoyFull": "The convoy is full."
    },
    "party": {
      "inParty": "In the party",
      "onErrand": "{errand} ({n} left)",
      "training": "Training ({pct}%)",
      "trainingDone": "Training",
      "resting": "Resting",
      "toReserve": "To the reserve",
      "toParty": "To the party",
      "rest": "Rest",
      "train": "Train",
      "recall": "Call back",
      "nextSkill": "Next camp skill: {skill} ({pct}%)",
      "meterLabel": "Training toward {skill}",
      "trainHelp": "Training: gets a quarter of the battle's XP and fills the meter by 20% per battle won. Heals 25% HP per battle won, up to 75%.",
      "restHelp": "Resting: heals 25% HP per battle won, all the way to full HP, and builds bonds (+1 support per battle won) with others who rest. Choose Train for XP and camp skills.",
      "allSkills": "Every camp skill is learned. Training still gives XP.",
      "errandsTitle": "Errands",
      "errandCount": "{n} / {max} out",
      "forager": "finds 50% more",
      "send": "Send",
      "bonds": "Bonds: {list}",
      "activeTitle": "Active party",
      "reserveTitle": "Reserve",
      "noReserve": "Nobody in the reserve yet. More heroes wait at the tavern in Oakhaven.",
      "newsTitle": "News from camp",
      "joined": "{name} joins the party.",
      "benched": "{name} goes to the reserve.",
      "startsTraining": "{name} starts training.",
      "startsResting": "{name} rests by the fire.",
      "sent": "{name} sets off: {errand}. Back after {battles}.",
      "recalled": "{name} is called back early and returns empty-handed."
    },
    "errands": {
      "herbs": {
        "name": "Gather herbs and berries",
        "desc": "Herbs and berries for brewing and cooking."
      },
      "hunt": {
        "name": "Hunt",
        "desc": "Meat for the camp pot."
      },
      "fish": {
        "name": "Fish",
        "desc": "Fish for the camp pot."
      },
      "ore": {
        "name": "Mine ore",
        "desc": "Iron ore for the smithy and a little gold."
      },
      "trade": {
        "name": "Trade in the villages",
        "desc": "Sells the surplus and comes home with gold."
      }
    },
    "log": {
      "skill": "Day {day}: {name} learned {skill} in training.",
      "rank": "Day {day}: {a} and {b} reach rank {rank}.",
      "errand": "Day {day}: {name} came home ({errand}) with {finds}.",
      "nothing": "nothing"
    },
    "songs": {
      "help": "A musician in camp can play one song per day. The song helps the whole party for {battles} or {days}, whichever comes first. A new song replaces the old one.",
      "musicians": "Musicians: {list}",
      "noMusicians": "Nobody in camp can play. Musicians can be recruited along the way.",
      "player": "{name} plays",
      "needs": "needs a musician at level {level}",
      "activeNow": "playing now, {battles} or {days} left",
      "play": "Play",
      "played": "{name} plays {song}. The party listens.",
      "playedReplace": "{name} plays {song}. It replaces {old}.",
      "reaction": "{name} sings along: +{n} support with {player}.",
      "hymn": {
        "name": "Hymn of the Dawn",
        "effect": "+2 DEF and +2 RES"
      },
      "lullaby": {
        "name": "Lullaby for Weary Wanderers",
        "effect": "Heals 15% of max HP at the start of each of your turns"
      },
      "march": {
        "name": "The Marching Song",
        "effect": "+1 MOVE and +5 AVOID"
      },
      "ballad": {
        "name": "Ballad of the Five Seals",
        "effect": "+1 Die of Fate charge and +5 CRIT"
      }
    },
    "dishes": {
      "venison": "Roast venison",
      "boar": "Boar stew",
      "fowl": "Grilled fowl",
      "trout": "Fried trout",
      "salmon": "Smoked salmon",
      "eel": "Eel soup"
    },
    "sides": {
      "herbs": "herbs",
      "heartberry": "heartberry sauce",
      "dewberry": "dewberry compote",
      "bitterberry": "bitterberry chutney",
      "emberberry": "emberberry glaze",
      "shadeberry": "shadeberry jam"
    },
    "cook": {
      "help": "Cook a meal of meat or fish, ideally with a side. It helps the whole party in the next battle and is eaten up on victory.",
      "current": "The party has eaten {dish}: {effect}. A new meal replaces it.",
      "potTitle": "The pot",
      "slot": {
        "main": "Meat or fish",
        "side": "Side"
      },
      "empty": {
        "main": "Empty slot for meat or fish",
        "side": "Empty slot for a side"
      },
      "remove": "Remove {name}",
      "preview": "{dish}: {effect}",
      "pickMain": "Pick meat or fish.",
      "cook": "Cook",
      "clear": "Empty",
      "mainsTitle": "Meat and fish",
      "sidesTitle": "Sides (optional)",
      "where": "Meat and fish are sold at the market in Oakhaven. Hunting and fishing errands from the reserve also add to the stock.",
      "noneLeft": "No {name} left.",
      "dishWith": "{dish} with {side}",
      "cooked": "{dish} simmers over the fire. The party eats well before the next battle.",
      "cookedReplace": "{dish} replaces the previous meal. The party eats well before the next battle."
    },
    "brew": {
      "title": "Campfire brewing",
      "help": "By the fire you can brew standard draughts from two ingredients, free of charge. Strong draughts with three ingredients and the towns' specialities need an apothecary.",
      "pickTwo": "Pick two ingredients.",
      "full": "The pot is full. Remove an ingredient first.",
      "becomes": "Makes: {item}",
      "known": "Known recipes (two ingredients)",
      "noneKnown": "No recipes yet. Experiment!"
    },
    "talks": {
      "help": "When two heroes reach a new rank they sit down by the fire and talk. Bonds give bonuses in battle when they stand at most two tiles apart.",
      "talksTitle": "Fireside talks",
      "none": "No talks yet. Bonds grow in battle and in the reserve.",
      "title": "{a} and {b} (rank {rank})",
      "new": "New talk",
      "heard": "Heard",
      "listen": "Listen",
      "again": "Listen again",
      "hide": "Hide",
      "bondsTitle": "Bonds",
      "noBonds": "No bonds yet.",
      "toNext": "{points} points, rank {rank} at {need}",
      "maxed": "{points} points, highest rank",
      "rankLabel": "Rank {rank}",
      "noRank": "No rank yet",
      "bonusHelp": "C: +5 HIT and +5 AVOID. B: also +1 damage and +1 DEF. A: also +10 CRIT and a shared Die of Fate.",
      "rankUp": "{a} and {b} reach rank {rank}!",
      "newCount": "{n} new talks",
      "lines": {
        "c_funny": {
          "a": "{b}, know why skeletons never fight? They don't have the guts.",
          "b": "I'll pretend I didn't hear that, {a}. But I might have smiled."
        },
        "c_grumpy": {
          "a": "Stop humming, {b}. Some of us are trying to sulk in peace.",
          "b": "Then I'll hum quieter. You can sulk in time."
        },
        "c_greedy": {
          "a": "Hear that jingle, {b}? The bandits dropped a whole purse. Sixty–forty?",
          "b": "Fifty–fifty, {a}. And I do the counting."
        },
        "c_kind": {
          "a": "You look cold, {b}. Take my blanket, I'm closest to the fire anyway.",
          "b": "Thank you, {a}. Nobody has done that for me in a long time."
        },
        "c_proud": {
          "a": "Did you see my swing today, {b}? Straight out of the textbook.",
          "b": "I saw it. I also saw you trip afterwards."
        },
        "c_calm": {
          "a": "Listen, {b}. Hear the wind in the treetops? Clear skies tomorrow.",
          "b": "All I hear is my stomach, {a}. But I trust you."
        },
        "c_energetic": {
          "a": "{b}! You awake? I can't sleep. Run a lap around camp with me?",
          "b": "It's the middle of the night, {a}. … One lap. Just one."
        },
        "c_element": {
          "a": "Do you feel it too, {b}? The same power moves in both of us.",
          "b": "Yes. Like two flames from the same fire."
        },
        "c_any": {
          "a": "We've fought side by side for a while now, {b}.",
          "b": "We have. Feel free to keep covering my left, {a}."
        },
        "b_loyal": {
          "a": "Whatever happens, {b}, I'll stand my ground. That's a promise.",
          "b": "I know, {a}. That's why I dare to step forward."
        },
        "b_clumsy": {
          "a": "Sorry about today, {b}. That was my shield hitting you in the head.",
          "b": "Third time, {a}. I'm starting to take it as a greeting."
        },
        "b_smart": {
          "a": "I've done the math, {b}. If we stay close, we cover each other's weaknesses.",
          "b": "I followed half of that, {a}. But I'll stand where you say."
        },
        "b_mysterious": {
          "a": "There are things about me you don't know, {b}. Maybe I'll tell you one day.",
          "b": "Take your time, {a}. I'm not going anywhere."
        },
        "b_fierce": {
          "a": "Nobody touches you while I'm breathing, {b}. Hear me?",
          "b": "The whole camp heard you, {a}. But thanks."
        },
        "b_naive": {
          "a": "{b}, do you think bandits have mothers waiting for them too?",
          "b": "… I never thought about that, {a}. Now I won't be able to sleep."
        },
        "b_sarcastic": {
          "a": "Fantastic plan today, {b}. Especially the part where we nearly died.",
          "b": "But we didn't, {a}. I call that a successful plan."
        },
        "b_element": {
          "a": "When we fight close together my power grows stronger, {b}. Have you noticed?",
          "b": "Every time. As if the element recognizes us."
        },
        "b_any": {
          "a": "I trust you, {b}. I don't say that to just anyone.",
          "b": "Same, {a}. I've got your back."
        },
        "a_noble": {
          "a": "When all this is over, I want you at my side in Oakhaven's hall, {b}.",
          "b": "I'll be there, {a}. If they serve food afterwards."
        },
        "a_protective": {
          "a": "If anything happens to you, {b}, I'll never forgive myself.",
          "b": "Then we'll make sure nothing does, {a}. Together."
        },
        "a_greedy": {
          "a": "I've been thinking, {b}. All the gold in the world isn't worth half as much as you.",
          "b": "Half as much? {a}, that's the nicest thing you've ever said."
        },
        "a_grumpy": {
          "a": "You're annoying, {b}. You're also the only one I want beside me when it gets dark.",
          "b": "That was almost a compliment, {a}. I'm writing it down."
        },
        "a_funny": {
          "a": "Promise me one thing, {b}. If I fall, tell them I was tall and handsome.",
          "b": "You won't fall, {a}. And I don't lie to the game master."
        },
        "a_stoic": {
          "a": "I don't say much, {b}. But I see everything you do for us.",
          "b": "That's enough, {a}. It always has been."
        },
        "a_element": {
          "a": "Our power flows together now, {b}. If you need my fate, take it.",
          "b": "And mine is yours, {a}. The die rolls for us both."
        },
        "a_any": {
          "a": "We've been through a lot, {b}. I'm glad it was with you.",
          "b": "Me too, {a}. Wherever the road leads."
        },
        "aldric_aurelia_C": {
          "a": "{b}, we could practise together tomorrow. Like when we were small.",
          "b": "When we were small you knocked the weapon rack over on me, {a}. But fine. Keep your distance."
        },
        "aldric_aurelia_B": {
          "a": "I've never said it, but I'm proud of you, sister.",
          "b": "… Don't count your victories early, brother. But thank you."
        },
        "aldric_aurelia_A": {
          "a": "The pumpkins weren't my fault, {b}. It was the horse.",
          "b": "I know, {a}. I'm the one who let the horse out."
        },
        "elowen_malakor_C": {
          "a": "{b}, you're not eating. Would you like some of my soup?",
          "b": "Masters of darkness do not eat soup. … Are there root vegetables in it?"
        },
        "elowen_malakor_B": {
          "a": "I've prayed for you every night, {b}.",
          "b": "It shows. My old curse has started humming hymns."
        },
        "elowen_malakor_A": {
          "a": "You're not who you were, {b}. You're one of us now.",
          "b": "Then I had better earn it, {a}. Light and dark, side by side."
        }
      }
    },
    "gm": {
      "dungeon": "A short camp by the stairs. Rest, cook or swap heroes – then the next floor awaits.",
      "first": "Camp! The reserve rests here, we cook here and we sing here. And the heroes talk to each other here, once they get along.",
      "welcome": [
        "The fire crackles. What's the party doing tonight?",
        "The tent flaps in the wind. Pip has already found something edible.",
        "The campfire burns. Time to swap someone in the party?"
      ],
      "garrison": "The guild's backyard doubles as a camp. The reserve trains and rests here.",
      "talks": "There's talk by the fire. New talks waiting under Talks: {n}.",
      "tab": {
        "party": "Swap heroes between the party and the reserve. The reserve trains, rests or runs errands.",
        "songs": "One song per day. Choose with care.",
        "cook": "Meat or fish, and perhaps a side.",
        "brew": "Two ingredients, no fee.",
        "talks": "Listen to what the heroes have to say to each other."
      }
    }
  },
  "tavernGames": {
    "amountMat": "{n} {name}",
    "kicker": "{place} · against {name}",
    "you": "You",
    "yourDice": "Your dice: {dice}",
    "rounds": "Rounds today: {n}/{max}",
    "cap": "Max stake: {amount}",
    "have": "You have: {amount}",
    "currency": "Bet",
    "gold": "Gold",
    "stake": "Stake",
    "stakeLess": "Lower the stake",
    "stakeMore": "Raise the stake",
    "stakeMax": "Max",
    "stakeMaxAria": "Highest stake: {amount}",
    "play": "Play for {amount}",
    "again": "New round for {amount}",
    "pickStake": "Choose a stake and take a seat at the table.",
    "reasons": {
      "currency": "That can't be bet at this table.",
      "noRounds": "{name} is done playing for today. Come back tomorrow.",
      "poor": "You can't afford the smallest stake ({amount}).",
      "stake": "That stake won't do. Pick another."
    },
    "result": {
      "win": "A win! You get {amount}.",
      "lose": "A loss. The stake ({amount}) stays on the table.",
      "push": "A draw. You get {amount} back."
    },
    "bonus": "And a {item} on top!",
    "rulesTitle": "Rules",
    "fair": "Fair odds: the table has no house edge. Stakes have a cap that grows with the party's level, and each game has {max} rounds per day.",
    "leave": "Leave the table",
    "leaveForfeit": "Give up and leave",
    "forfeitConfirm": "The round is still going. If you leave now the stake ({amount}) is lost, and {name} laughs all the way to the bank. Leave anyway?",
    "forfeited": "You rise from the table. The stake stays behind.",
    "games": {
      "hilo": {
        "name": "Hi-Lo",
        "short": "{name} turns cards from an ordinary deck. Guess whether the next card is higher or lower, and take the pot home before your luck runs out.",
        "rules": "Marta turns a card. Guess whether the next card is higher or lower (ace is 1 and king 13, equal ranks lose). Every right guess multiplies the pot by the odds: the less likely the guess, the bigger the win. Take the pot whenever you like after at least one right guess. At most five guesses, and the pot can reach at most ten times the stake.",
        "greet": [
          "Sit, sit. The cards don't bite. Only I do.",
          "New deck, new chances. What's your stake?",
          "Hi-Lo, dear guests. Easy to learn, hard to stop."
        ],
        "deal": [
          "First card. Higher or lower?",
          "There. Now it's your turn to think.",
          "The deck is shuffled. Good luck."
        ],
        "right": [
          "Right again! Dare another?",
          "Luck is on your side. For how long?",
          "Nicely done. The pot grows."
        ],
        "playerWins": [
          "Well played. Take the money before I change my mind.",
          "You know when to stop. That's rare.",
          "Hm. I'll shuffle better next time."
        ],
        "playerLoses": [
          "Too bad! The cards are fickle.",
          "So close. Almost.",
          "The deck gives, the deck takes."
        ],
        "push": [
          "A draw."
        ]
      },
      "liars": {
        "name": "Liar's Dice",
        "short": "Dice bluffing with the dwarves for gold and ore. Bid, raise or call Liar!",
        "rules": "You and Borgrim have five dice each, hidden under your cups. Ones are wild and count as any face. Bid how many dice of one face (2–6) there are at least on the whole table. Every new bid must be higher: more dice, or as many of a higher face. If you think the bid is false, call Liar! Then all dice are shown, and whoever was wrong loses the hand. The first to win two hands wins the round and gets double the stake.",
        "greet": [
          "Ha! A surface-dweller at the bluffing table. Sit, and keep your hands where I can see them.",
          "Gold or ore, it's all the same to me. I'll take both.",
          "My dice never lie. Only I do."
        ],
        "deal": [
          "Shake the cup. No peeking.",
          "The dice are cast. Let's see who lies best.",
          "Cups down. Now the fun begins."
        ],
        "bids": [
          "Your turn, surface-dweller.",
          "Well? Raise or call.",
          "I'm not lying. Maybe."
        ],
        "handWon": [
          "Ha! The beard knows best.",
          "A hand for me. Shall we go on?",
          "You blinked. I saw it."
        ],
        "handLost": [
          "Grr. That hand was yours.",
          "Hmph. Luck, nothing more.",
          "Sharp eyes. For a surface-dweller."
        ],
        "playerWins": [
          "Blast it! Take your loot, and come back so I get my revenge.",
          "You lie like a dwarf. That's praise.",
          "Ha! Well played. Next time will be different."
        ],
        "playerLoses": [
          "The gold stays in the mountain, as it should.",
          "Bluffing a dwarf? Brave. Foolish, but brave.",
          "Thanks for the ore, surface-dweller."
        ],
        "push": [
          "A draw."
        ]
      },
      "fey": {
        "name": "Fey Dice",
        "short": "Dice poker with the elves for gold and herbs. Build pairs, threes, full houses and straights.",
        "rules": "Roll five dice. Keep the ones you want and reroll the rest, at most twice. Then Faenwyn rolls a hand the same way. The best hand wins double the stake, and an equal hand returns the stake. The hands from lowest to highest: nothing, pair, two pairs, three of a kind, straight, full house, four of a kind and five of a kind. Win with five of a kind and you also get a Rune Stone.",
        "greet": [
          "Dice are like leaves in the wind. Let's see where they blow.",
          "Welcome beneath the trees. Bet with a light heart.",
          "Five dice, two breaths. Then fate speaks."
        ],
        "deal": [
          "The dice have spoken. Which will you listen to?",
          "Keep what glitters and let the rest go.",
          "A first throw. The forest waits."
        ],
        "playerWins": [
          "Beautiful. The forest smiles on you tonight.",
          "You read the dice like a tale.",
          "Take your winnings, and may the herbs grow."
        ],
        "playerLoses": [
          "The leaves fell my way this time.",
          "Fate is a winding path.",
          "Perhaps next moon."
        ],
        "push": [
          "Equal. The forest cannot decide.",
          "Two hands in balance. The stake goes home."
        ]
      },
      "cups": {
        "name": "The Cup Game",
        "short": "Keep track of the die under the cups. The Fate Die can expose the cheating.",
        "rules": "Zahir hides a die under one of three cups and moves them around. Pick the right cup and get three times the stake. Once per day you can roll the Fate Die (D20) to see through the cheating: 10–17 lifts an empty cup and 18–20 reveals where the die is. A 1 does nothing. Pip in the party gives +3 to the roll.",
        "greet": [
          "Come closer, come closer! Three cups, one die, endless possibilities.",
          "Quicker than the eye, they say. Quicker than fate, I say.",
          "Ah, a wise traveller. Follow the die, if you can."
        ],
        "deal": [
          "Right, left, middle, right... Where is it now?",
          "Quick hands, honest hearts. Well. Quick hands, at least.",
          "The cups stand still. Choose."
        ],
        "fateNothing": [
          "Fate keeps its eyes shut tonight.",
          "Ha! The die sees nothing."
        ],
        "fateCaught": [
          "What? Who taught you that trick?",
          "Hm. Fate has sharp eyes."
        ],
        "playerWins": [
          "Sharp eyes! Take the win, and say nothing to my other customers.",
          "You followed the die all the way. Impressive.",
          "Fate smiles on you. Not on me."
        ],
        "playerLoses": [
          "Oh, so close. It was here all along.",
          "Quicker than the eye, as I said.",
          "Better luck next time, friend."
        ],
        "push": [
          "A draw."
        ]
      }
    },
    "hilo": {
      "ranks": {
        "1": "ace",
        "11": "jack",
        "12": "queen",
        "13": "king"
      },
      "ranksShort": {
        "1": "A",
        "11": "J",
        "12": "Q",
        "13": "K"
      },
      "suits": {
        "spades": "spades",
        "hearts": "hearts",
        "diamonds": "diamonds",
        "clubs": "clubs"
      },
      "card": "{rank} of {suit}",
      "deck": "Deck: {n}",
      "history": "Cards drawn",
      "lost": "The pot is lost",
      "pot": "Pot: {amount} (×{mult}) · guess {n}/{max}",
      "higher": "Higher",
      "lower": "Lower",
      "noWin": "{dir} can't win with this card.",
      "odds": "{pct} % · pot {amount}",
      "oddsAria": "{dir}: {pct} percent chance, the pot becomes {amount}",
      "cashOut": "Take {amount}",
      "cashFirst": "Guess right at least once before taking the pot.",
      "first": "Stake {stake}. The first card is the {card}. Higher or lower?",
      "drew": "Next card: the {card}.",
      "right": "Right! The pot is now {amount}. Guess again or take it.",
      "maxed": "The pot has reached the cap and is taken home.",
      "allGuesses": "Five right in a row! The pot is taken home."
    },
    "liars": {
      "bid": "{q} {face}",
      "bidOne": "{q} {face}",
      "faces": {
        "2": "twos",
        "3": "threes",
        "4": "fours",
        "5": "fives",
        "6": "sixes"
      },
      "face": {
        "2": "two",
        "3": "three",
        "4": "four",
        "5": "five",
        "6": "six"
      },
      "score": "You {me} – {them} {name}",
      "hiddenDice": "{name}'s dice, hidden",
      "bidsLabel": "Latest bids",
      "counted": "{n} {face} on the table",
      "quantity": "Count",
      "qLess": "Fewer dice",
      "qMore": "More dice",
      "faceLabel": "Face",
      "raise": "Bid {bid}",
      "invalid": "The bid must be higher than {bid}: more dice, or as many of a higher face.",
      "call": "Liar!",
      "nothingToCall": "There is no bid to call yet.",
      "callAria": "Liar! You don't believe there are {bid}",
      "next": "Next hand",
      "oppCalls": "{name} calls Liar! on your bid of {bid}.",
      "oppBids": "{name} bids {bid}.",
      "oppOpens": "Stake {stake}. {name} goes first.",
      "youOpen": "Stake {stake}. Your dice: {dice}. You open the bidding.",
      "youOpenNext": "New hand. Your dice: {dice}. You go first.",
      "youCall": "You call Liar! on {bid}.",
      "reveal": "There were {n} {face}.",
      "handYou": "You win the hand!",
      "handThem": "{name} wins the hand."
    },
    "fey": {
      "hands": {
        "nothing": "nothing",
        "pair": "a pair",
        "twoPair": "two pairs",
        "three": "three of a kind",
        "straight": "a straight",
        "fullHouse": "a full house",
        "four": "four of a kind",
        "five": "five of a kind"
      },
      "keepDie": "Die {n}: {v}. Keep",
      "kept": "Keep",
      "rerollsLeft": "Rerolls left: {n}",
      "reroll": "Reroll ({n} left)",
      "noRerolls": "No rerolls left. Stand with your hand.",
      "allKept": "You are keeping every die. Release one to reroll, or stand.",
      "suggest": "Game Master's advice",
      "stand": "Stand",
      "rolled": "Stake {stake}. You roll {dice}: {hand}. Choose dice to keep.",
      "rerolled": "You reroll: {dice}, {hand}. {n} rerolls left.",
      "suggestStand": "Game Master: that hand is done. Stand!",
      "suggested": "The Game Master suggests keeping {dice} and rerolling the rest.",
      "compare": "Your hand: {mine}. {name} rolls {dice}: {theirs}."
    },
    "cups": {
      "cup": "Cup {n}",
      "empty": "empty",
      "peek": "the Fate Die saw the die here",
      "dieHere": "the die was here",
      "pick": "Pick cup {n}",
      "cupsLabel": "The cups",
      "fateChip": "Fate Die: {roll} ({total})",
      "fate": "Roll the Fate Die (once per day)",
      "fatePip": "Roll the Fate Die (+3 Pip)",
      "fateDone": "The Fate Die has already been rolled this round.",
      "fateUsed": "The Fate Die has been rolled today. It recharges tomorrow.",
      "howPick": "Pick a cup on the table.",
      "shuffled": "Stake {stake}. Zahir moves the cups around. Where is the die?",
      "fateResult": {
        "nothing": "Fate Die: {roll} (total {total}). Nothing is revealed.",
        "hint": "Fate Die: {roll} (total {total}). Zahir's hand slips, and cup {n} turns out to be empty.",
        "reveal": "Fate Die: {roll} (total {total}). You see exactly where the die landed!"
      },
      "found": "Cup {n}: there's the die!",
      "missed": "Cup {n} is empty. The die was under cup {ball}."
    }
  },
  "confirm": {
    "title": "Confirm"
  },
  "recipes": {
    "title": "Recipe book",
    "help": "Every recipe and how many berries you have of each. Standard draughts are brewed in every town; each town also has its own speciality. Berries are sold at the apothecary and found on errands from the camp.",
    "helpCamp": "Every recipe and how many berries you have of each. By the fire you brew standard draughts from two ingredients; the rest need a town apothecary.",
    "readyCount": "{n} of {max} can be brewed",
    "enough": "Enough for {n}",
    "missing": "Missing: {list}",
    "needLabel": "Ingredients",
    "brew": "Brew",
    "cityOnly": "Needs a town apothecary",
    "onlyIn": "Only brewed in {town}",
    "specialty": "Town speciality",
    "specialtyOf": "Speciality of {town}"
  },
  "soundPrompt": {
    "title": "Sound",
    "text": "Fates of Eldoria has music and sound effects. Do you want to play with sound?",
    "on": "Sound on",
    "off": "Sound off",
    "note": "You can change the volume at any time under Settings.",
    "saidOn": "Sound is on.",
    "saidOff": "Sound is off."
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
    "offlineReady": "The game is now cached for offline play."
  }
};
