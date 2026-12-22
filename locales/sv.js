/* Svenska gränssnittstexter för Fates of Eldoria (spelets titel översätts aldrig).
   Namn på klasser, föremål, skills och karaktärernas bakgrund ligger i data.sv.js. */
(window.FOE = window.FOE || {}).locales = window.FOE.locales || {};
window.FOE.locales.sv = {
  "chronicle": {
    "unlocked": "Ödets krönika",
    "count": "{n} av {total} prestationer. Krönikan gäller alla äventyr.",
    "locked": "Inte uppnådd än.",
    "when": "Uppnådd dygn {day} ({date}).",
    "whenDate": "Uppnådd {date}.",
    "bestiary": {
      "count": "Mött {n} av {total} fiender. Bestiariet gäller alla äventyr och fylls när truppen möter nya fiender.",
      "unknown": "Okänd fiende",
      "unknownText": "Inte mött än.",
      "line": "{cls} · {element} · från nivå {level}",
      "weapon": "Vapen: {weapon}",
      "defeated": "Fällda: {n}",
      "boss": "Boss",
      "giant": "Jätte ({n}×{n} rutor)"
    },
    "ach": {
      "first_victory": {
        "title": "Första segern",
        "text": "Vinn en strid."
      },
      "prologue": {
        "title": "Vägen till Alderford",
        "text": "Klara prologen."
      },
      "first_seal": {
        "title": "Det första sigillet",
        "text": "Rädda ett av de fem sigillen."
      },
      "three_seals": {
        "title": "Halvvägs till gryningen",
        "text": "Rädda tre sigill."
      },
      "all_seals": {
        "title": "De fem sigillen",
        "text": "Besegra the Master och rädda Eldoria."
      },
      "classic_hero": {
        "title": "Inga andra chanser",
        "text": "Klara storyn i Classic."
      },
      "promoted": {
        "title": "Ett nytt kall",
        "text": "Befordra en hjälte till en Tier 2-klass."
      },
      "bond_a": {
        "title": "Vänner för livet",
        "text": "Nå A-rank i band mellan två hjältar."
      },
      "full_guild": {
        "title": "Ett fullt gille",
        "text": "Ha 15 hjältar i gillet."
      },
      "seven_fates": {
        "title": "Sju öden",
        "text": "Värva alla sju hjältar som har ett eget uppdrag – även den som bara syns i stjärnorna."
      },
      "bounty_hunter": {
        "title": "Prisjägare",
        "text": "Klara 10 uppdrag från anslagstavlorna."
      },
      "arena_champion": {
        "title": "Arenans mästare",
        "text": "Slå Kassim i arenan i Sunscorch."
      },
      "dungeon_delver": {
        "title": "Ned i mörkret",
        "text": "Fäll bossen i en dungeon."
      },
      "dungeon_master": {
        "title": "Dungeonmästare",
        "text": "Fäll bossen i alla sex dungeoner."
      },
      "dragon_slayer": {
        "title": "Drakdräpare",
        "text": "Besegra Ignis i vulkanens hjärta."
      },
      "paragon": {
        "title": "Bortom nivå 40",
        "text": "Nå Paragon 1 med en hjälte."
      },
      "wealthy": {
        "title": "Gillets skattkammare",
        "text": "Ha 10 000 G på en gång."
      },
      "naturalist": {
        "title": "Naturforskare",
        "text": "Möt 20 olika sorters fiender."
      },
      "bestiary_full": {
        "title": "Hela bestiariet",
        "text": "Möt alla fiender i Eldoria."
      }
    }
  },
  "table": {
    "title": "Vid spelbordet",
    "foesLabel": "Fiender",
    "seatsLabel": "Truppen vid bordet",
    "round": "Runda {n}",
    "prepShort": "Förberedelser",
    "surviveLeft": "{n} rundor kvar",
    "escortLeft": "Eskort {done}/{need}",
    "levelShort": "Nv {n}",
    "hp": "HP {hp} av {max}",
    "orderNo": "tur {n} i rundan",
    "fallen": "fallen",
    "boss": "boss",
    "ally": "Allierad",
    "escort": "Eskort",
    "captive": "Fånge",
    "goal": {
      "rout": "Mål: besegra alla fiender.",
      "boss": "Mål: besegra {name}.",
      "survive": "Mål: håll ut i {n} rundor.",
      "escort": "Mål: håll handelsmannen vid liv i {n} rundor."
    },
    "tag": {
      "defend": "Försvar",
      "stun": "Bedövad",
      "poison": "Gift",
      "guarding": "Skyddar {name}",
      "guarded": "Skyddad",
      "hidden": "Gömd",
      "waiting": "Väntar"
    },
    "actions": {
      "attack": "Anfall",
      "skills": "Färdighet",
      "items": "Föremål",
      "defend": "Försvar",
      "guard": "Skydda",
      "flee": "Fly",
      "fleeArena": "Ge upp"
    },
    "skills": {
      "staff": {
        "cure": "Bota med staven",
        "cureDesc": "tar bort gift och bedövning",
        "rescue": "Rädda med staven",
        "rescueDesc": "drar en kamrat i skydd resten av rundan",
        "warp": "Förflytta med staven",
        "warpDesc": "en kamrat som inte agerat får agera direkt efter"
      },
      "heal": "Läk med staven ({amount} HP)",
      "free": "Befria fången",
      "bashDesc": "0,7 × skada, −15 Hit, bedövar vid träff",
      "elementDesc": "1,4 × skada med hjältens element, kostar en Ödets Tärning"
    },
    "reason": {
      "staff": {
        "cure": "Ingen är förgiftad eller bedövad.",
        "rescue": "Ingen kan räddas just nu.",
        "warp": "Ingen kamrat har sin tur kvar i rundan."
      },
      "none": "Det går inte just nu.",
      "noWeapon": "Hjälten har inget vapen att anfalla med.",
      "noSkills": "Hjälten har inga färdigheter att använda här.",
      "noneHurt": "Ingen behöver läkas.",
      "noItems": "Inga föremål som går att använda nu.",
      "itemNotNow": "Det föremålet behövs inte just nu.",
      "noFlee": "Här går det inte att fly.",
      "noGuard": "Det finns ingen kamrat att skydda.",
      "fate": "Ingen Ödets Tärning kvar.",
      "noHeroes": "Minst en hjälte måste sitta vid bordet."
    },
    "prompt": {
      "staff": {
        "cure": "Vem ska {name} bota?",
        "rescue": "Vem ska {name} dra i skydd?",
        "warp": "Vem ska få agera direkt efter {name}?"
      },
      "prep": "Välj vilka som sätter sig vid bordet (högst {max}).",
      "choose": "{name} står på tur. Välj en handling.",
      "acting": "{name} agerar …",
      "target": "Välj vem {name} ska anfalla.",
      "forecast": "{a} mot {b}",
      "heal": "Välj vem {name} ska läka.",
      "free": "Välj fången som ska befrias.",
      "guard": "Välj vem {name} ska skydda.",
      "skills": "Välj en färdighet för {name}.",
      "items": "Välj ett föremål för {name}."
    },
    "prepSwap": "Grannar vid bordet räknas som bredvid varandra (support och auror). Byt plats genom att välja två kort i truppen.",
    "fc": {
      "need": "Slå {n} eller mer.",
      "chance": "({pct} % chans)",
      "math": "d20 {bonus} mot AC {ac}",
      "critRange": "Kritisk på {min}–20",
      "twice": "Slår två gånger",
      "triangleUp": "Vapentriangeln: övertag",
      "triangleDown": "Vapentriangeln: underläge",
      "effective": "Effektivt vapen",
      "defending": "Målet försvarar sig (+{n} AC)",
      "targetHp": "Målet har {hp}/{max} HP",
      "choices": "Attackval",
      "fate": "Ödets Tärning: slå två, bästa gäller (◆{n})",
      "fateOn": "Ödets Tärning: två tärningar, den bästa gäller.",
      "fateOff": "Ödets Tärning avstängd.",
      "dmgSay": "Skada {dmg}, kritisk {crit}."
    },
    "tier": {
      "glancing": "Snudd",
      "hit": "Träff",
      "strong": "Stark",
      "crit": "Kritisk"
    },
    "roll": "Slå tärningen",
    "rollMath": "{die} {bonus} = {total} mot AC {ac}",
    "outcome": {
      "fumble": "Fummel!",
      "miss": "Miss",
      "glancing": "Snuddträff, {dmg} skada",
      "hit": "Träff, {dmg} skada",
      "strong": "Stark träff, {dmg} skada",
      "crit": "Kritisk träff! {dmg} skada"
    },
    "float": {
      "fumble": "Fummel",
      "spawn": "Ny!",
      "guard": "Skyddar",
      "intercept": "Tar slaget!"
    },
    "fleeConfirm": "Försöka fly? Tärningen måste visa {n} eller mer, annars går turen förlorad.",
    "fleeConfirmClassic": "Försöka fly? Tärningen måste visa {n} eller mer. Classic: de hjältar som redan har fallit dör om truppen flyr.",
    "fleeConfirmArena": "Ge upp striden i arenan? Dagens försök är förbrukat.",
    "fleeOk": "{die} mot {need}: truppen kommer undan!",
    "fleeFail": "{die} mot {need}: flykten misslyckas.",
    "menu": {
      "rules": "Bordets regler"
    },
    "say": {
      "rescue": "{from} drar {name} i skydd. Ingen kan anfalla {name} resten av rundan.",
      "warp": "{from} förflyttar {name}, som agerar direkt efter.",
      "round": "Runda {n}. Turordning: {order}.",
      "turn": "{name} står på tur (nummer {n}).",
      "strike": "{a} anfaller {b}: {math}. {outcome}. {b} har {hp} av {max} HP.",
      "fate": "{name} slår med Ödets Tärning: två tärningar, den bästa gäller.",
      "defend": "{name} försvarar sig: +{n} AC till nästa tur.",
      "hold": "{name} väntar.",
      "hide": "{name} håller sig i skydd.",
      "guard": "{name} ställer sig framför {target} till nästa tur: anfall mot {target} träffar {name}, som får +{n} AC.",
      "intercept": "{name} kliver emellan och tar slaget för {target}.",
      "hidden": "{name} kryper undan: ingen kan anfalla {name} förrän rundan är slut.",
      "hiddenNext": "{name} kryper undan: ingen kan anfalla {name} förrän nästa runda är slut.",
      "unhide": "{name} kommer fram ur skyddet.",
      "escortStep": "{name} tar sig närmare målet ({done} av {need}).",
      "join": "{name} sätter sig vid bordet.",
      "spawn": "{name} kliver in i striden.",
      "fled": "Truppen flyr från striden.",
      "giveUp": "Truppen ger upp striden.",
      "prepPick": "{name} är vald. Välj en annan plats att byta med.",
      "prepSwapped": "Platserna är bytta."
    },
    "gm": {
      "open": "Sätt er. Tärningarna är varma och fienderna väntar.",
      "start": [
        "Tärningarna på bordet! Vi slår om turordningen.",
        "Då kör vi. Den som slår högst börjar."
      ],
      "round": [
        "Runda {n}. Nya tärningar för turordningen.",
        "Runda {n}! Vem hinner först den här gången?"
      ],
      "yourTurn": [
        "{name}, det är din tur. Vad gör du?",
        "Tärningen går till {name}."
      ],
      "fate": "Två tärningar! Ödet lutar sig fram över bordet.",
      "intercept": [
        "{name} kastar sig framför {target}. Modigt!",
        "Slaget var menat för {target}, men {name} står i vägen."
      ],
      "fumble": [
        "En etta … {name} snubblar på sin egen mantel.",
        "Fummel! {name} tittar bort, som om ingen såg det."
      ],
      "glancing": [
        "Det där var nära att missa. En skråma.",
        "Snudd! Det svider ändå."
      ],
      "critFoe": [
        "Aj. Den tärningen ville inte er väl.",
        "Kritiskt, tyvärr. Jag slår bara det jag slår."
      ],
      "fled": "Ni är ute! Vi skriver att det var ett taktiskt återtåg.",
      "fleeFail": "Vägen är stängd. Ni får slåss vidare.",
      "victory": [
        "Seger! Skriv upp bytet innan någon spiller mjöd på listan.",
        "Snyggt slaget. Den striden blir det visor om."
      ]
    }
  },
  "combats": {
    "tactical": "Tactical",
    "table": "Table"
  },
  "services": {
    "goldLine": "Truppens guld: {gold}",
    "bought": "Köpt: {item} för {gold}.",
    "soldOut": "Slutsåld",
    "reasons": {
      "soldOut": "Varan är slutsåld för i dag.",
      "provisionsFull": "Truppen har redan fullt med proviant.",
      "cannotTrain": "Hjälten kan inte använda den vapentypen.",
      "maxRank": "Rank {rank} är redan den högsta.",
      "trainedToday": "Hjälten har redan tränat i dag. Kom tillbaka i morgon.",
      "rankLocked": "Vinn den förra ranken först.",
      "foughtToday": "Truppen har redan stridit i arenan i dag. Kom tillbaka i morgon.",
      "noParty": "Det finns ingen i aktiva truppen."
    },
    "wharf": {
      "help": "Kött, fisk och bär till lägrets matlagning, billigare än marknaden i Oakhaven.",
      "provisionsTitle": "Resproviant",
      "provisions": "Resproviant",
      "provisionsText": "+{bonus} på resetärningen de närmaste {hops} etapperna",
      "provisionsLeft": "{n} etapper kvar",
      "provisionsNone": "Truppen har inget proviant",
      "provisionsBought": "Proviantet är packat: +{bonus} på resetärningen de närmaste {hops} etapperna.",
      "catchTitle": "Dagens fångst: {item}",
      "goodsTitle": "Kajens varor",
      "marketPrice": "Marknaden: {gold}"
    },
    "training": {
      "help": "Ett pass ger {exp} vapen-EXP i en vapentyp. Varje hjälte kan träna en gång per dygn, och priset växer med ranken.",
      "reserve": "reserven",
      "rankLine": "{type} {rank} ({pct} %)",
      "rankMax": "{type} {rank} (högst)",
      "train": "Träna {type} ({gold})",
      "trainMax": "{type}: högsta rank",
      "doneToday": "har tränat i dag",
      "trained": "{name} tränar {type} och får {exp} vapen-EXP ({gold}).",
      "rankUp": "{name} tränar {type} och når rank {rank}! ({gold})"
    },
    "apothecary": {
      "quest": {
        "title": "Mirellas stora brygd",
        "name": "Ingredienserna till brygden",
        "teaser": "Mirella mumlar om en brygd hon aldrig vågat göra. ”Inte än. Kom tillbaka när världen brinner lite mer.”",
        "text": "Mirella vill brygga något stort – med gift från alla Mirewyrms huvuden. Lämna ingredienserna, så följer hon med för att se hur det går.",
        "need": "{item} {have}/{n}",
        "give": "Lämna ingredienserna",
        "later": "Mirella har inte tid än (kapitel 4).",
        "missing": "Det saknas: {list}.",
        "joined": "Mirella, The Bog Witch, ansluter till truppen!"
      },
      "help": "Mirellas färdiga brygder och de sällsynta bären. Det som brukar ta en eftermiddag vid kitteln står här på hyllan.",
      "helpApprentice": "Mirella reser med truppen, så hennes lärling sköter disken. Brygderna luktar lika illa som förut."
    },
    "bazaar": {
      "help": "{n} varor ligger framme på dag {day}. Varje vara finns en gång, och i morgon är urvalet ett annat."
    },
    "arena": {
      "help": "Fem ranker i följd. Högst {n} hjältar går in, och gladiatorerna följer de tre starkastes nivå i truppen (nu {level}). En strid per dygn. Ingen dör i arenan, inte ens i Classic.",
      "restDay": "Truppen har redan stridit i dag. Arenan öppnar igen i morgon.",
      "rankN": "Rank {n} · {state}",
      "open": "öppen",
      "cleared": "klarad",
      "locked": "låst",
      "foes": "{n} gladiatorer",
      "fee": "Avgift {gold}",
      "rewardFirst": "Pris: {gold} och {item}",
      "rewardRepeat": "Pris: {gold}",
      "enter": "Gå in ({gold})",
      "ranks": {
        "sand": "Sandranken",
        "bronze": "Bronsranken",
        "silver": "Silverranken",
        "gold": "Guldranken",
        "champion": "Mästarens strid"
      },
      "rankText": {
        "sand": "Nya gladiatorer som vill visa sig för publiken.",
        "bronze": "En svärdskämpe, en lansbärare och en eldmagiker som har lärt sig samarbeta.",
        "silver": "Fyra rutinerade kämpar. Publiken börjar känna igen truppen.",
        "gold": "Arenans bästa lag, med två svärdskämpar i täten.",
        "champion": "Kassim, arenans mästare sedan Zara gav sig av, och mästarens egna gladiatorer. Fall Kassim, så är segern er."
      }
    }
  },
  "bounty": {
    "special": {
      "kind": "{kind} · Särskild affisch",
      "soren": "Affischen är gammal och har spikats upp om och om igen. {name} smugglar vapen åt the Masters kult och har undkommit varje jägare. Någon har ritat en liten dolk i hörnet."
    },
    "boardTitle": "Anslagstavlan",
    "help": "Nya uppdrag varje dygn, efter truppens nivå. Ett uppdrag i taget – res dit och slåss. Klarade: {done}.",
    "activeTitle": "Ert uppdrag",
    "offersTitle": "Dagens uppdrag (dag {day})",
    "where": "Plats: {place}",
    "level": "Nivå {level}",
    "reward": "Belöning: {gold} G och {item}",
    "here": "Truppen är på plats. Starta uppdraget från platskortet på kartan.",
    "goTo": "Res till {place} på kartan.",
    "abandon": "Överge",
    "abandoned": "Uppdraget är övergivet: {name}.",
    "accept": "Ta uppdraget",
    "swap": "Byt till det här",
    "accepted": "Uppdraget är ert: {name}. Res till {place}.",
    "empty": "Tavlan är tom för i dag. Kom tillbaka i morgon.",
    "kinds": {
      "camp": {
        "name": "Rensa läger",
        "title": "Banditläger vid {place}",
        "text": "Banditer har slagit läger vid vägen. Besegra dem alla."
      },
      "wanted": {
        "name": "Efterlyst",
        "title": "Efterlyst: {name}",
        "text": "{name} har plundrat karavaner i veckor. Fäll ledaren – livvakterna spelar ingen roll."
      },
      "survive": {
        "name": "Håll stånd",
        "title": "Håll stånd vid {place}",
        "text": "Byborna behöver tid att fly. Håll ut i {turns} rundor medan fienderna kommer i vågor."
      },
      "escort": {
        "name": "Eskort",
        "title": "Eskortera en handelsman vid {place}",
        "text": "En handelsman ska över vägen till högra kanten. Handelsmannen går långsamt och slåss inte – och får inte falla."
      }
    }
  },
  "dungeon": {
    "mapLabel": "Våningens rum",
    "help": "Varje rum är en knapp. Piltangenterna flyttar till närmaste rum åt det hållet. Enter väljer rummet, och Enter en gång till går dit.",
    "lootLabel": "Bytet hittills",
    "floor": "Våning {n} av {max}",
    "raid": "Raid",
    "kicker": "{place} · våning {n}",
    "raidKicker": "{place} · raid",
    "here": "Truppen är här",
    "canGo": "Truppen kan gå hit",
    "cleared": "Avklarat",
    "unseen": "Okänt rum",
    "notNear": "För långt bort",
    "pressAgain": "Välj rummet en gång till för att gå dit.",
    "enemyLevel": "Fiender runt nivå {level}",
    "dc": "Svårighetsgrad DC {dc}",
    "bossDown": "Bossen har fallit",
    "doneText": "Bossen är besegrad. Lämna dungeonen för att ta med er bytet.",
    "rooms": {
      "entrance": {
        "name": "Ingången",
        "text": "Vägen ut. Härifrån kan truppen lämna dungeonen med bytet."
      },
      "battle": {
        "name": "Fiender",
        "text": "Något rör sig i mörkret. Går ni in blir det strid."
      },
      "chest": {
        "name": "Kista",
        "text": "En gammal kista. Kanske guld, kanske något bättre."
      },
      "trap": {
        "name": "Fälla",
        "text": "Golvet ser misstänkt ut. Snabba fötter klarar sig, tjuvar ännu bättre."
      },
      "door": {
        "name": "Låst dörr",
        "text": "En stängd dörr. Dyrka upp den (SKL) eller bryt upp den (STR). Misslyckas ni hör någon er."
      },
      "shrine": {
        "name": "Altare",
        "text": "Ett gammalt altare som fortfarande glöder svagt. Det läker hela truppen en gång."
      },
      "stairs": {
        "name": "Trappa ned",
        "text": "Trappan till nästa våning. Här kan truppen slå läger en gång innan den går ned."
      },
      "boss": {
        "name": "Bossens sal",
        "text": "Här väntar dungeonens härskare."
      },
      "unknown": {
        "name": "Okänt rum",
        "text": "Ingen vet vad som finns där. Gå in och se."
      }
    },
    "mods": {
      "rich": {
        "name": "Rik",
        "text": "+50 % guld i kistor och strider.",
        "gm": "Det glimmar i gångarna i dag. Kistorna är tyngre än vanligt."
      },
      "elite": {
        "name": "Elit",
        "text": "Fienderna är en nivå högre.",
        "gm": "Fienderna här verkar tränade. Var försiktiga."
      },
      "dark": {
        "name": "Mörk",
        "text": "Alla strider utkämpas i mörker.",
        "gm": "Facklorna slocknar en efter en. Här är det natt i varje strid."
      },
      "calm": {
        "name": "Lugn",
        "text": "Inga fällor på våningarna.",
        "gm": "Ovanligt lugnt. Inga fällor så långt ögat når."
      }
    },
    "go": "Gå hit",
    "challenge": "Utmana bossen",
    "descend": "Gå ned till våning {n}",
    "camp": "Slå läger vid trappan",
    "leave": "Lämna dungeonen",
    "leaveWin": "Gå ut med bytet",
    "lootGold": "{gold} G",
    "onward": "Vidare",
    "toBattle": "Till strid!",
    "toMap": "Till världskartan",
    "backTo": "Tillbaka till dungeonen",
    "checkAuto": "{name} klarar det utan slag.",
    "chestTitle": "En kista",
    "chestText": "Locket ger efter med ett gnissel.",
    "trapTitle": "En fälla!",
    "trapText": "Ett klick under foten. Snabbt nu! (DC {dc}, SPD)",
    "trapAvoided": "Truppen hoppar undan i sista stund.",
    "trapHit": "Fällan slår till.",
    "trapHurt": "{name} tar {dmg} skada ({hp} HP kvar).",
    "shrineTitle": "Ett glödande altare",
    "shrineText": "Ljuset från altaret sköljer över truppen och läker {pct} % av allas HP.",
    "shrineHealed": "Läkta: {names}.",
    "shrineFull": "Alla är redan friska. Altaret slocknar ändå.",
    "doorTitle": "En låst dörr",
    "doorText": "Järnbeslagen och tung. Lås upp den eller bryt upp den. (DC {dc})",
    "doorPick": "Dyrka upp låset (SKL)",
    "doorForce": "Bryt upp dörren (STR)",
    "doorBack": "Låt bli",
    "doorHint": "DC {dc} · {name} +{bonus}",
    "doorOpened": "Dörren går upp. Bakom den ligger något värt besväret.",
    "doorAlarm": "Dörren smäller upp med ett brak – och någon på andra sidan hörde det.",
    "leftTitle": "Ute i friska luften",
    "leftText": "Truppen lämnar dungeonen och tar med sig bytet.",
    "leftWinTitle": "Segern är er",
    "leftWinText": "Med bossen besegrad går truppen ut i ljuset, tyngre än när den gick in.",
    "noLoot": "Inget byte den här gången.",
    "skillUnlocked": "Ny skill upplåst: {skill}.",
    "skillLearned": "{names} lär sig {skill}.",
    "victoryTitle": "{boss} har fallit!",
    "victoryText": "Dungeonen är er. Bossens skatt ligger framme, och dess styrka går vidare till dem som stred.",
    "victoryAgainTitle": "{boss} faller igen",
    "victoryAgainText": "Bossen var lika arg som förra gången. Skatten är mindre, men fortfarande värd det.",
    "gm": {
      "enter": "Välkomna till {place}: {floors} våningar ned till bossen.",
      "raid": "{place}. Ingen trappa, inga rum – bara draken. Gör er redo.",
      "battle": "Fiender! Ställ upp truppen.",
      "chest": "En kista! Spelledaren älskar när det glittrar.",
      "trapAvoided": "Snyggt hoppat. Fällan klickar i tomma luften.",
      "trapHit": "Aj. Det där kommer att synas i morgon.",
      "shrine": "Altaret glöder. Ta vara på det, det tänds bara en gång.",
      "stairs": "Trappan ned till våning {n}. Vill ni vila först är det nu.",
      "stairsCamped": "Trappan ned till våning {n}. Lägret är redan slaget här.",
      "doorOpen": "Klick. Dörren ger med sig.",
      "doorAlarm": "Det där hördes. Nu kommer de!",
      "newFloor": "Våning {n} av {max}. Det blir mörkare för varje steg.",
      "won": "Rummet är rensat. Välj nästa rum.",
      "bossDown": "{boss} är besegrad! Gå ut med bytet när ni är redo.",
      "afterCamp": "Utvilade och mätta. Trappan väntar.",
      "back": "Tillbaka i {place}. Välj ett rum."
    }
  },
  "meta": {
    "gameTitle": "Fates of Eldoria",
    "languageName": "Svenska"
  },
  "a11y": {
    "skipToContent": "Hoppa till innehållet"
  },
  "title": {
    "tagline": "Ett taktiskt rollspel där ödet avgörs av tärningen",
    "sceneDescription": "En lägereld brinner i skymningen nedanför Oakhavens slott."
  },
  "menu": {
    "credits": "Eftertexter",
    "label": "Huvudmeny",
    "continue": "Fortsätt",
    "load": "Ladda äventyr",
    "newGame": "Nytt äventyr",
    "codex": "Spelguide",
    "settings": "Inställningar"
  },
  "topbar": {
    "openGuide": "Öppna spelguiden",
    "toTitle": "Till huvudmenyn"
  },
  "gm": {
    "partyFromDungeon": "Truppen tar en paus i gången. Byt utrustning eller skills, sedan går vi vidare.",
    "title": "Spelledaren",
    "greetings": [
      "Välkomna, äventyrare! Slå er ner vid lägerelden. Ikväll skriver vi Eldorias öde – med tärningar, givetvis.",
      "Ah, nya hjältar. Ta en tärning, vilken som helst. Nej, inte den där – den är förbannad.",
      "Sir Aldric har redan tappat hjälmen i soppan. Det lovar gott för kvällens kampanj."
    ],
    "newGame": "Ett nytt äventyr! Allt börjar på landsvägen mot Alderford.",
    "welcomeBack": "Välkomna tillbaka! Truppen väntar i Oakhaven, precis där ni lämnade den.",
    "imported": "En sparfil från fjärran trakter! Jag har lagt in den i kampanjboken.",
    "party": "Kika gärna i förrådskistan. Pip svär att han inte har varit i den.",
    "loadFailed": "Kampanjboken gick inte att läsa. Någon har spillt mjöd på den, misstänker jag.",
    "prologueNext": "Prologen är inte klar än! Tryck på \"Fortsätt prologen\" när truppen är redo.",
    "prologueDone": "Bra kämpat! Prologen är slut och truppen är samlad i Oakhaven.",
    "partyFromMap": "Truppen slår läger en stund. Byt utrustning och gå sedan tillbaka till kartan.",
    "prep": "Förrådskistan står öppen. Dela ut drycker och vapen och gå sedan tillbaka till förberedelserna.",
    "partyFromCamp": "Truppen samlas vid elden. Byt utrustning och gå sedan tillbaka till lägret.",
    "partyFromTown": "Truppen samlas i gillet. Byt utrustning och gå sedan tillbaka ut i staden."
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
    "back": "Tillbaka",
    "next": "Nästa",
    "step": "Steg {n} av {total}",
    "tableDesc": "Strider vid spelbordet: spelledaren berättar, turordningen avgör och varje handling slås med en d20.",
    "table": "Table",
    "tacticalDesc": "Taktiska strider på ett rutnät: förflyttning, terräng och räckvidd.",
    "tactical": "Tactical",
    "combatIntro": "Välj stridsläge. Det går inte att byta senare.",
    "title": "Nytt äventyr",
    "intro": "Välj spelstil. Det går inte att byta senare.",
    "classic": "Classic",
    "classicDesc": "Permadeath: fallna hjältar dör och försvinner ur rostern.",
    "casual": "Casual",
    "casualDesc": "Fallna hjältar återvänder efter striden.",
    "overwrite": "Plats {n} har redan ett äventyr. Det skrivs över när du startar. Exportera det först om du vill behålla det.",
    "slotLegend": "Sparplats",
    "overwriteConfirm": "Skriva över äventyret på plats {n}? Det går inte att ångra.",
    "start": "Starta äventyret",
    "started": "Ett nytt äventyr har startat: {combat} och {mode}."
  },
  "storyIntro": {
    "toCredits": "Till eftertexterna",
    "skipEpilogue": "Hoppa över epilogen",
    "close": "Stäng",
    "label": "Inledning",
    "next": "Nästa",
    "back": "Tillbaka",
    "skip": "Hoppa över inledningen",
    "begin": "Börja äventyret",
    "progress": "{n} / {total}"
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
    "paragonMax": "Paragon {n} – max",
    "paragonXp": "Paragon {n}: {xp}/{max} XP",
    "slotC": "Slot C",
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
    "helmet": "Hjälm",
    "armor": "Rustning",
    "pants": "Byxor",
    "gloves": "Handskar",
    "boots": "Skor",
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
    "bonus": "{sign}{value} {stat}",
    "heavy": "Tung"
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
    "musicMode": "Musikval",
    "musicVaried": "Varierad",
    "musicTheme": "Bara huvudtemat",
    "musicModeDesc": "Varierad: egna spår på kartan, i byarna, krogen, dungeonerna och striderna, och en jingel vid seger och nederlag.",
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
    "reverted": "Ändringarna ångrades.",
    "tips": "Spelledarens tips i striden",
    "tipsResetLabel": "Visa alla tips igen",
    "tipsReset": "Visa igen",
    "tipsResetDone": "Alla tips visas igen nästa gång de blir aktuella."
  },
  "saveSlots": {
    "newHere": "Nytt äventyr",
    "title": "Sparade äventyr",
    "intro": "Du kan ha upp till fyra äventyr samtidigt. Spelet sparar automatiskt på platsen du spelar.",
    "slot": "Plats {n}",
    "empty": "Tom plats",
    "damaged": "Trasig sparfil – den går inte att ladda.",
    "summary": "Dag {day} · Hjältar: {heroes} · {gold} G",
    "next": "Nästa: {battle}",
    "prologueDone": "Prologen avklarad",
    "location": "Plats: {place}",
    "saved": "Sparat {time}",
    "playing": "Spelas nu",
    "load": "Ladda",
    "delete": "Radera",
    "close": "Stäng",
    "deleteConfirm": "Radera äventyret på plats {n}? Det går inte att ångra. Exportera det först om du vill ha en kopia.",
    "deleted": "Äventyret på plats {n} har raderats.",
    "loaded": "Äventyret på plats {n} har laddats."
  },
  "save": {
    "chronicleTitle": "Bestiariet och Ödets krönika",
    "chronicleSummary": "Mötta fiender: {seen} av {enemies}. Prestationer: {done} av {achievements}.",
    "chronicleInfo": "De gäller alla äventyr och ligger kvar när ett äventyr raderas. En exporterad sparfil tar med dem, och vid import slås de ihop med dina.",
    "chronicleReset": "Nollställ bestiariet och krönikan",
    "chronicleResetConfirm": "Nollställa bestiariet och Ödets krönika? Alla mötta fiender och prestationer försvinner. Dina sparade äventyr påverkas inte.",
    "chronicleResetDone": "Bestiariet och krönikan är nollställda.",
    "chronicleMerged": "Bestiariet fick {enemies} nya fiender och krönikan {achievements} nya prestationer.",
    "heading": "Sparfil",
    "autosaveInfo": "Spelet sparas automatiskt i webbläsaren efter varje händelse. Exportera en .json-fil för att flytta äventyret till en annan enhet eller ha en egen kopia.",
    "current": "Nuvarande äventyr",
    "currentSlot": "Nuvarande äventyr – plats {n}",
    "summary": "{combat} · {mode} · Dag {day} · Hjältar: {heroes} · {gold} G",
    "lastSaved": "Senast sparat: {time}",
    "noSave": "Inget sparat äventyr ännu.",
    "delete": "Radera sparat äventyr",
    "deleteConfirm": "Radera äventyret på plats {n}? Det går inte att ångra. Exportera det först om du vill ha en kopia.",
    "deleted": "Äventyret på plats {n} har raderats.",
    "exported": "Sparfilen {file} har laddats ned.",
    "exportNone": "Det finns inget äventyr att exportera ännu.",
    "importConfirm": "Alla tre sparplatser är upptagna. Den importerade sparfilen ersätter äventyret på plats {n}. Fortsätta?",
    "imported": "Sparfilen har importerats till plats {n}.",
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
    "codex": {
      "title": "Spelguide",
      "close": "Stäng spelguiden",
      "search": "Sök i guiden",
      "searchPlaceholder": "Sök, t.ex. regn eller sköld",
      "tabsLabel": "Guidens kapitel",
      "hits": "{n} träffar på ”{q}”.",
      "hitsOne": "1 träff på ”{q}”.",
      "noHits": "Inga träffar på ”{q}”. Pröva ett annat ord.",
      "intro": "Spelguiden samlar reglerna: strid, triangeln, elementen, tärningarna, utvecklingen, världen och spelledarens tips. Du når den också från huvudmenyn, från knappen i toppraden och från stridsmenyn.",
      "open": "Öppna spelguiden",
      "quick": "Gå direkt till",
      "tabs": {
        "bestiary": "Bestiarium",
        "chronicle": "Ödets krönika",
        "basics": "Grunder",
        "triangle": "Triangeln",
        "elements": "Element",
        "dice": "Tärningar",
        "progress": "Utveckling",
        "world": "Världen",
        "tips": "Tips"
      },
      "table": {
        "type": "Typ",
        "beats": "Slår",
        "losesTo": "Förlorar mot"
      },
      "articles": {
        "staves": {
          "title": "Stavarnas sorter",
          "text": "Läkestav, Lindringsstav och Fjärrläkning helar en allierad. Tre stavar gör annat. Återställ botar gift och bedövning. Räddning drar en kamrat som står minst två rutor bort till en ledig ruta intill helaren. Förflyttning flyttar en kamrat i truppen till en ruta du väljer, inom 2 + MAG/4 rutor från helaren: välj först kamraten och sedan rutan. Fångar, eskorter och jättar går inte att flytta. Vid bordet döljer Räddning kamraten resten av rundan, så att ingen kan anfalla den, och Förflyttning låter en kamrat som inte agerat ta sin tur direkt efter helaren. Återställ säljs i Irondeep och Sylvanor, Räddning i Vael-Zar, och Förflyttning får man av draken Ignis eller hittar djupt i Obsidian Spire."
        },
        "heroQuests": {
          "title": "Hjältar med egna uppdrag",
          "text": "De flesta hjältar hyrs i tavernan eller ansluter genom storyn, men några kommer bara på sitt eget sätt. Två dyker upp mitt i storystrider i The Ashen Wastes och slåss vid er sida. Arenans förra mästare sitter på läktaren och väntar på den som slår Kassim. Någon sitter fången djupt nere i Duskvault. Mirella i Whisperfen planerar en stor brygd från kapitel 4 och behöver ingredienser, bland annat gift från Mirewood Deep. Garnisonen i Highwatch sätter upp en gammal affisch från kapitel 4. Och det sägs att en stjärna ibland faller utan att landa, men bara när sagan om sigillen är över."
        },
        "treasure": {
          "title": "Ädelstenar och sällsynta varor",
          "text": "Rubiner, safirer, smaragder och diamanter blir ringar och uppgraderingar i smedjan, eller säljs för fullt pris. De finns i bossarnas belöningar (även när en dungeon klaras igen), i dungeonernas kistor och bakom låsta dörrar, och ibland när resetärningen visar en naturlig 20. Låsta dörrar och djupare våningar gömmer mer, ibland sällsynt utrustning. Städerna säljer också egna varor utöver marknaden: Dravkhar och Irondeep plåtrustningar, Sylvanor ljusmagi och läkestavar, och Vael-Zar stormmagi och Räddning. Basaren i Sunscorch har ett nytt urval varje dygn."
        },
        "endgame": {
          "title": "När storyn är slut",
          "text": "Efter den sista striden och eftertexterna fortsätter spelet på världskartan. Dungeonerna skalar med truppens nivå och kan köras om för guld, material och ädelstenar, och draken Ignis väntar i vulkanens hjärta. En hjälte på nivå 40 i en Tier 2-klass samlar Paragon i stället för nivåer. Arenan, anslagstavlorna, de hjältar ni missat och Ödets krönika finns kvar."
        },
        "chronicleInfo": {
          "title": "Bestiariet och Ödets krönika",
          "text": "Bestiariet fylls med varje ny fiende truppen möter, och Ödets krönika samlar prestationer, från första segern till hela bestiariet. Båda finns som egna flikar här i guiden. De gäller alla äventyr, inte en enskild sparfil. En exporterad sparfil tar med dem, och under Inställningar → Sparfil kan de nollställas."
        },
        "services": {
          "title": "Byarnas tjänster",
          "text": "Varje by har en tjänst som öppnas från platskortet när truppen står där. Flodkajen i Alderford säljer kött, fisk och bär billigare än marknaden, med dagens fångst till halva priset, och resproviant som ger +1 på resetärningen de närmaste fem etapperna. Övningsplatsen i Hammerfall ger 20 vapen-EXP per pass, ett pass per hjälte och dygn. Mirellas apotek i Whisperfen säljer färdiga brygder och de sällsynta bären. Basaren i Sunscorch lägger fram sex nya varor varje dygn: smycken, silvervapen och fjärrbesvärjelser. I arenan i Sunscorch går högst tre hjältar in mot gladiatorerna, en strid per dygn, i fem ranker. Ingen dör i arenan, inte ens i Classic, och mästaren Kassim vaktar de bevingade stövlarna."
        },
        "prep": {
          "title": "Förberedelser",
          "text": "Före en strid väljer du vilka hjältar som är med (högst så många som det finns blå startrutor). Byt plats genom att välja en hjälte och sedan en blå ruta. Dela ut föremål ur förrådskistan och starta striden när du är redo."
        },
        "phases": {
          "title": "Turer och faser",
          "text": "En runda har tre faser: din trupp, allierade (gröna) och fiender. I din fas får varje hjälte flytta och sedan göra en handling: anfalla, hela, använda ett föremål, byta föremål eller vänta. Ångra en förflyttning så länge hjälten inte har agerat. Avsluta turen när du är klar."
        },
        "combat": {
          "title": "Anfall och motanfall",
          "text": "Den som anfaller slår först. Når försvararen tillbaka slår den tillbaka. Den som har minst {spd} SPD mer än motståndaren slår en gång till. Skadan är styrka (eller magi) plus vapnets styrka minus målets DEF (eller RES mot magi). Träffchansen vägs: spelet slår två tal och tar snittet, så höga chanser träffar oftare än de ser ut och låga mer sällan."
        },
        "attacks": {
          "title": "Anfallstyper",
          "text": "Standard: ett vanligt anfall. Sköldslag: kräver sköld och går bara på 1 ruta. Det gör 70 % skada och ger −15 träff, men bedövar målet en tur. Elementhugg: kostar 1 laddning av Ödets Tärning, gör 140 % skada och väcker elementets resonans på slagfältet."
        },
        "forecast": {
          "title": "Prognosen",
          "text": "Innan du anfaller visar prognosen skada, träffchans och crit för båda sidor, och om någon slår två gånger. Pilen visar triangeln: uppåt är övertag, nedåt underläge. Välj anfallstyp och slå Ödets Tärning i menyn, och bekräfta med Anfall."
        },
        "danger": {
          "title": "Danger Zone",
          "text": "Danger Zone (tangent Z) färgar alla rutor som fienderna når nästa tur. Ställ svaga hjältar utanför, eller locka fram en fiende i taget. Du kan också välja en fiende för att se just dess räckvidd."
        },
        "objectives": {
          "title": "Mål och förlust",
          "text": "Målet står i stridens topprad. Besegra alla fiender, besegra bossen, håll stånd ett visst antal rundor, eller eskortera någon till högra kanten. Striden är förlorad om hela truppen faller, om Sir Aldric faller eller om den som eskorteras faller. En förlorad storystrid kan tas om direkt eller vid ett senare tillfälle."
        },
        "weaponTable": {
          "title": "Vapentriangeln i tabell",
          "text": "Pilbågar och stavar står utanför triangeln."
        },
        "magicTable": {
          "title": "Magitriangeln i tabell",
          "text": "Bonusen är densamma som i vapentriangeln. Magi mot vapen påverkas inte av triangeln."
        },
        "tomes": {
          "title": "Tomer och stavar",
          "text": "Magi slår mot målets RES i stället för DEF och når 1–2 rutor, så en magiker kan slå tillbaka både nära och på avstånd. Stavar helar, botar eller flyttar allierade (se Stavarnas sorter) och slits som vapen. Ett vapen som når noll i hållbarhet går sönder."
        },
        "resonance": {
          "title": "Element-resonans",
          "text": "Ett Elementhugg ändrar marken. Eld tänder gräs och skog: brinnande buskage ger +30 undvikande av röken men 3 skada per tur. Vatten blöter målet och rutorna runt det. Vind hoppar vidare över blöta rutor inom 3 rutor och gör halv skada på de nya målen. Jord reser en stenbarriär bakom målet som ingen kan passera. Ljus helgar anfallarens ruta, och allierade som står där helas 3 HP per tur. Mörker kastar en skugga på målet: −15 undvikande. Effekterna varar 2–3 turer."
        },
        "terrain": {
          "title": "Terräng",
          "text": "Skog ger DEF +1 och undvikande +20, berg DEF +2 och +30, ruiner DEF +2 och +15. Ett fort ger DEF +2 och +20 och helar 10 % av max-HP i början av din fas. Vatten och berg stoppar ryttare och tunga enheter, men flygande enheter tar sig fram överallt. De får i gengäld ingen terrängbonus. Pölar är blöta från start."
        },
        "weather": {
          "title": "Väder",
          "text": "Vädret slås när truppen kommer till en region. Regn blöter all mark utomhus, ger vind- och vattenmagi +25 % skada, eld −25 % och bågar −1 räckvidd. Dimma ger −15 träff på anfall från 2 rutor eller längre, och skogen ger 10 extra undvikande. Snöstorm (bara i bergen) ger tunga enheter och ryttare −1 förflyttning."
        },
        "daynight": {
          "title": "Dag och natt",
          "text": "Dygnet har fyra steg: gryning, dag, skymning och natt. Varje resa och vila tar ett steg. På dagen får ljushjältar +10 träff och +10 % skada, på natten mörkerhjältar. Tjuvar och lönnmördare får +15 undvikande på natten, och bågar når 1 ruta kortare. Resetärningen får −2 på natten."
        },
        "checks": {
          "title": "DC-slag",
          "text": "Fällor, låsta dörrar och händelser avgörs med ett DC-slag: D20 plus bonus mot svårighetsgraden. Bonusen kommer från den hjälte i truppen som passar bäst: stat / 3 (högst +5) plus klassbonus, t.ex. +3 för tjuvar som smyger. En naturlig 20 lyckas alltid, en naturlig 1 misslyckas alltid."
        },
        "gm": {
          "title": "Spelledaren",
          "text": "Spelledaren berättar, kommenterar tärningarna och ger tips första gången något nytt händer i striden. Tipsen kan slås av, eller visas igen, under Inställningar → Spelguide. Alla tips finns att läsa under fliken Tips."
        },
        "table": {
          "title": "Table Mode",
          "text": "Table Mode väljs när ett nytt äventyr skapas och kan inte bytas. Världen, byarna och storyn är desamma; bara striderna skiljer sig. Truppen sitter vid spelledarens bord och fienderna står i scenen. Det finns inga rutor eller rader: vem som helst kan anfalla vem som helst. Varje runda slår alla initiativ (D20 + SPD) och agerar i den ordningen, som numren på korten visar. Ett anfall träffar om D20 + träffbonus når målets AC ({ac} + undvikande / 5). En naturlig 1 missar alltid. En naturlig 20, eller ett slag inom vapnets kritiska område, är kritiskt och ger dubbel skada. Når slaget högst {glance} över AC blir det en snuddträff med halv skada; {strong} eller mer över ger en stark träff med +25 %. Försvar ger +{defend} AC till hjältens nästa tur. Skydda ställer hjälten framför en kamrat till hjältens nästa tur: anfall mot kamraten träffar hjälten i stället, som får +{guard} AC. Det ersätter att ställa sig emellan på rutnätet. Den som ska skyddas men inte styrs av dig, som Elowen i prologen, gömmer sig första rundan, och en befriad fånge gömmer sig rundan efter. En boss väntar tills någon anfaller den, och väktare (Väntar) vaknar efter en stund. I prologen tar spelledaren det lugnt: fienderna gör halv skada. Att fly kräver {flee} eller mer på D20. I Classic dör de hjältar som redan har fallit om truppen flyr. Ödets Tärning låter hjälten slå två tärningar och behålla den bästa."
        },
        "promotion": {
          "title": "Klassbyte",
          "text": "Från nivå 10 kan en hjälte byta till en Tier 2-klass med en Master Seal. De flesta klasser har två eller tre klasser att välja mellan. Bytet ger statbonusar och nya vapen. På nivå 20 stannar XP:n tills bytet är gjort. Master Seals fås när ett sigill bryts i storyn och som skatt hos vissa dungeonbossar."
        },
        "durability": {
          "title": "Hållbarhet och smedja",
          "text": "Varje anfall sliter på vapnet. När hållbarheten tar slut går det sönder och försvinner. Smedjan i städerna lagar vapen, smider nya och förstärker gamla. Ett slitet vapen är värt mindre när du säljer det."
        },
        "convoy": {
          "title": "Förrådet",
          "text": "Förrådskistan rymmer 200 föremål och följer med truppen. Dela ut vapen och föremål från förberedelserna före en strid, från truppvyn eller vid läger. Byten från striden hamnar i förrådet."
        },
        "camp": {
          "title": "Lägret",
          "text": "I lägret lagar truppen mat (en bonus för nästa strid), lyssnar på visor och skickar hjältar i reserven på ärenden eller träning. Där sker också samtalen mellan hjältar som står varandra nära."
        },
        "support": {
          "title": "Support",
          "text": "Hjältar som strider bredvid varandra, helar varandra, träffar samma fiende under samma runda eller skyddar varandra vid bordet bygger band: högst 5 poäng per strid och par. Visor och vila i reserven ger också poäng. Ranken C (10 poäng), B (25) och A (45) ger bonus när partnern står inom 2 rutor: C ger +5 träff och undvikande, B dessutom +1 skada och DEF, A dessutom +10 crit, och partnern får dela sin laddning av Ödets Tärning."
        },
        "story": {
          "title": "De fem sigillen",
          "text": "Storyn har fem kapitel med tre strider vardera. Varje kapitel slutar med att ett sigill bryts. Rutan överst på kartan visar nästa mål, och platsen märks med ett gult utropstecken. Storystriderna har en rekommenderad nivå. Ligger truppen långt över den växer fienderna med er."
        },
        "regions": {
          "title": "Regioner",
          "text": "The Green Realm och The Elderwoods är öppna från början. The Wild Peaks öppnar när kapitel 2 börjar och The Ashen Wastes när kapitel 4 börjar. Stängda platser är gråa med ett lås. Vägarna har en rekommenderad nivå, och svårare regioner har starkare fiender."
        },
        "towns": {
          "title": "Städer",
          "text": "Oakhaven är öppen från start. Sylvanor, Dravkhar, Irondeep och Vael-Zar öppnar portarna när storyn når dem. Varje stad har en marknad, en smedja, en taverna med ett eget krogspel och ett gille. Gillet visar huvuduppdraget och var ni står i storyn."
        },
        "bounties": {
          "title": "Sidouppdrag",
          "text": "Anslagstavlan i Oakhavens gille och garnisonen i Highwatch har nya uppdrag varje dygn, anpassade efter truppens nivå. Det finns fyra sorter: rensa läger, efterlyst (fäll ledaren), håll stånd och eskort. Ta ett uppdrag i taget, res dit (platsen märks med ett blått frågetecken) och starta det från platskortet. Belöningen är guld och ett föremål."
        },
        "tips": {
          "title": "Spelledarens tips",
          "text": "Det här är tipsen som spelledaren ger i striden, samlade på ett ställe."
        }
      }
    },
    "paragonText": "En hjälte på nivå 40 (Tier 2) fyller en Paragon-mätare i stället för att gå upp i nivå. Varje full mätare ger +1 i nästa stat (HP +2). Första Paragon-nivån öppnar Slot C för en tredje passiv skill. Inget nollställs.",
    "paragonTitle": "Paragon",
    "dungeonText": "En dungeon har våningar med rum: strider, kistor, fällor, låsta dörrar och källor. Vid trappan kan truppen slå läger en gång. Bytet är ert först när ni lämnar dungeonen – flyr ni ur en strid tappar ni det. Bossen längst ned ger en unik skill första gången den faller.",
    "dungeonTitle": "Dungeons och bossar",
    "heading": "Spelguide",
    "triangleTitle": "Vapentriangeln",
    "triangleText": "Svärd slår yxa, yxa slår lans och lans slår svärd. Övertag ger +20 % Hit och +20 % skada, underläge lika mycket minus.",
    "magicTitle": "Magitriangeln",
    "magicText": "Anima (eld, vind, åska) slår ljus, ljus slår mörker och mörker slår anima.",
    "bowTitle": "Pilbågar",
    "bowText": "Bågar skjuter på 2–4 rutor (2–3 på natten eller i regn) och gör 3x vapenskada mot flygande enheter, men kan inte motattackera på 1 ruta.",
    "fateTitle": "Ödets Tärning (D20)",
    "fateText": "En laddning per hjälte och strid. Slå före anfallet: 20 = säker träff, +50 % skada och dubbelattack. 2–19 läggs på träff och crit. 1 = fummel: vapnet tappas och nästa tur går åt att plocka upp det.",
    "travelTitle": "Resetärningen",
    "travelText": "Varje etapp slår en D20: 1–4 bakhåll, 5–10 händelse, 11–16 lugn resa, 17–20 lyckokast (natt −2). Vid bakhåll: slåss (mer byte), förhandla (DC 12) eller smyg förbi (DC 15, tjuvar +3).",
    "levelTitle": "Nivåer och klassbyte",
    "levelText": "Hjältar får XP för att fälla, träffa och läka, och alla som står kvar vid segern får XP – mer om de ligger under truppens snittnivå. XP:n betalas ut efter vunnen strid. Från nivå 10 ger en Master Seal en Tier 2-klass; på nivå 20 står XP:n still tills klassbytet är gjort. Maxnivå 40.",
    "tavernTitle": "Krogspelen",
    "tavernText": "Varje stad har ett krogspel i tavernan, med rättvisa odds. Insatsen har ett tak som växer med truppens nivå, och varje spel har 10 rundor per dygn.",
    "restTitle": "Skador och vila",
    "restText": "Skador följer med mellan striderna. Lägereld: gratis, ett tidssteg, +25 % HP (högst 75 %). Gillet i Oakhaven: 25 G (upp till 75 %) eller 150 G för full HP åt alla. Reserven läker 25 % per vunnen strid. Den som föll i Casual kommer tillbaka med 25 % HP."
  },
  "battle": {
    "listAnd": "{list} och {last}",
    "ability": {
      "regen": "Regeneration: läker {pct} % per tur (bryts av magi och eld)",
      "regenOff": "Regenerationen är bruten",
      "weak": "Svag mot {elements}: +50 % skada",
      "doubleStrike": "Anfaller två gånger",
      "runeShield": "Runsköld: +{def} DEF mot vapen (bryts av magi)",
      "runeShieldOff": "Runskölden är bruten",
      "summon": "Väcker {count} döda var {every}:e tur",
      "splash": "Förbannelsen sprider sig: {pct} % skada på grannar",
      "breath": "Eldandedräkt: {length} rutor bakom målet, {pct} % skada",
      "flies": "Flyger"
    },
    "tips": {
      "title": "Spelledarens tips",
      "ok": "Uppfattat",
      "expand": "Visa tipset",
      "off": "Jag kan det här – stäng av tipsen",
      "offSaid": "Tipsen är avstängda. Du kan slå på dem igen under Inställningar → Spelguide.",
      "text": {
        "select": "Din tur! Välj en hjälte. Blått = vart den kan gå, rött = vad den kan anfalla. Välj en fiende för att se hur långt den når.",
        "command": "Välj en handling. Vänta avslutar hjältens drag. När alla har agerat tar fienderna över – eller tryck Avsluta turen.",
        "forecast": "Prognosen visar skada, träff och crit för båda sidor. Når fienden tillbaka slår den tillbaka. Bekräfta med Anfall.",
        "triangle": "Vapentriangeln: svärd slår yxa, yxa slår lans, lans slår svärd. Övertag ger +20 % träff och skada, underläge −20 %.",
        "fate": "Ödets Tärning: slå en D20 före anfallet för bättre träff och crit. 20 = säker träff och dubbelattack, 1 = fummel. En laddning per strid – en Ödesdryck laddar om (kostar turen).",
        "danger": "Danger Zone (Z) visar alla rutor fienderna når nästa tur. Stå utanför så slipper du anfall.",
        "terrain": "Skog, berg, ruiner och fort ger försvar och undvikande, och fort helar. Rutans värden står i terrängrutan.",
        "prep": "Välj vilka hjältar som är med, byt plats (hjälte → blå ruta) och dela ut föremål ur förrådskistan. Starta när du är redo."
      }
    },
    "hud": {
      "waitHint": "Klar här? Välj Vänta, eller klicka på hjälten igen.",
      "noTargets": "Ingen fiende inom räckhåll härifrån.",
      "selected": "Vald",
      "on": "PÅ",
      "off": "AV",
      "fateShort": "Ödets Tärning",
      "attackWith": "Anfall: {name}",
      "chosen": "Vald attack: {name}",
      "cellAttackable": "kan anfallas",
      "cellTargets": "härifrån når du {list}",
      "time": {
        "dawn": "Gryning: inga bonusar för tiden på dygnet.",
        "day": "Dag: ljushjältar får +10 träff och +10 % skada.",
        "dusk": "Skymning: inga bonusar för tiden på dygnet.",
        "night": "Natt: mörkerhjältar får +10 träff och +10 % skada, tjuvar +15 undvikande. Bågar −1 räckvidd."
      },
      "weather": {
        "clear": "",
        "rain": "Regn: vind och vatten +25 % skada, eld −25 %. Bågar −1 räckvidd.",
        "fog": "Dimma: −15 träff på 2 rutors avstånd eller mer.",
        "snow": ""
      }
    },
    "gridLabel": "Stridskarta",
    "sideLabel": "Stridspanel",
    "help": "Piltangenter eller WASD flyttar markören. Enter väljer, Esc ångrar. Z visar Danger Zone, N väljer nästa hjälte och E avslutar turen.",
    "danger": "Danger Zone",
    "nextUnit": "Nästa hjälte",
    "endTurn": "Avsluta turen",
    "endTurnConfirm": "{list} har drag kvar. Avsluta turen ändå? Väljer du Nej markeras de på kartan och {first} väljs.",
    "resume": "Fortsätt striden",
    "continueStory": "Fortsätt prologen",
    "toPrep": "Tillbaka till förberedelserna",
    "pct": "{value} %",
    "lv": "Nv {level}",
    "hpOf": "HP {hp}/{max}",
    "boss": "Boss",
    "chest": "Skattkista",
    "gold": "{gold} G",
    "turn": "Tur {turn}",
    "turnsLeft": "{turns} tur(er) kvar",
    "noBonus": "Ingen terrängbonus",
    "impassable": "Kan inte passeras",
    "terrainDef": "DEF +{value}",
    "terrainAvoid": "AVOID +{value} %",
    "terrainHeal": "Helar {value} % HP per tur",
    "fateLeft": "Ödets Tärning: {count}",
    "fateReady": "Ödets Tärning kvar: {count}",
    "fateUsed": "Ödets Tärning använd (en Ödesdryck laddar den igen)",
    "phases": {
      "prep": "Förberedelser",
      "player": "Spelarens fas",
      "ally": "Allierades fas",
      "enemy": "Fiendens fas",
      "victory": "Seger",
      "defeat": "Nederlag"
    },
    "sides": {
      "player": "hjälte",
      "ally": "allierad",
      "enemy": "fiende",
      "captive": "fånge"
    },
    "buff": {
      "power": "+{n} STR/MAG",
      "def": "+{n} DEF",
      "res": "+{n} RES",
      "avoid": "+{n} Avoid",
      "avoidDown": "−{n} Avoid",
      "mt": "+{n} Mt (olja)",
      "regen": "+{n} HP/tur ({turns})"
    },
    "status": {
      "poisoned": "Förgiftad ({dmg} per tur, {turns} turer)",
      "stunned": "bedövad",
      "dropped": "har tappat vapnet",
      "unarmed": "obeväpnad – slåss med bara händerna",
      "loot": "bär på stöldgods",
      "done": "har agerat",
      "captive": "fånge – avsluta turen med en hjälte bredvid henne för att befria henne"
    },
    "ai": {
      "aggressive": "Anfaller",
      "guard": "Vaktar sin post",
      "boss": "Lämnar aldrig sin post",
      "healer": "Helare",
      "thief": "Tjuv – vill åt kistor"
    },
    "objective": {
      "escort": "Mål: för {name} till högra kanten. {name} får inte falla.",
      "survive": "Mål: överlev i {turns} rundor (kvar: {left}).",
      "rout": "Mål: besegra alla fiender.",
      "boss": "Mål: besegra {boss}.",
      "protect": "{names} får inte falla."
    },
    "turnOrder": {
      "player": "Din trupp",
      "ally": "Allierade",
      "enemy": "Fiender"
    },
    "cell": {
      "start": "startruta",
      "move": "kan gå hit",
      "attack": "inom räckhåll",
      "target": "kan anfallas",
      "heal": "kan helas",
      "danger": "i fiendens räckvidd"
    },
    "actions": {
      "chooseStaff": {
        "cure": "Vem ska botas?",
        "rescue": "Vem ska räddas?",
        "warp": "Vem ska förflyttas?"
      },
      "chooseWarpTile": "Vart ska {name}?",
      "title": "Order",
      "commands": "Kommandon",
      "chooseTarget": "Välj mål",
      "chooseHeal": "Välj vem som ska helas"
    },
    "threat": {
      "some": "Hot mot rutan nästa tur: {list}.",
      "none": "Ingen fiende når rutan nästa tur."
    },
    "hint": {
      "staff": {
        "cure": "Restore botar gift och bedövning hos en kamrat bredvid.",
        "rescue": "Rescue drar en kamrat till en ledig ruta bredvid helaren.",
        "warp": "Warp flyttar en kamrat bredvid helaren till en ruta upp till {n} rutor bort."
      },
      "warpTile": "Välj en ledig ruta inom {n} rutor från helaren. Esc går tillbaka.",
      "idle": "Välj en hjälte på kartan. Välj en fiende för att se hur långt den når.",
      "wait": "Vänta…",
      "move": "Välj en blå ruta att gå till, eller en fiende med en ikon över sig för att anfalla direkt. Klicka på hjälten för att stanna kvar, eller utanför för att avbryta.",
      "target": "Välj ett mål. Välj samma mål igen, tryck Enter eller Anfall för att slå till.",
      "heal": "Välj en skadad vän. Välj samma vän igen eller tryck Enter för att hela.",
      "over": "Striden är över."
    },
    "cmd": {
      "staff": {
        "cure": "Bota",
        "rescue": "Rädda",
        "warp": "Förflytta"
      },
      "confirmStaff": {
        "cure": "Bota",
        "rescue": "Rädda",
        "warp": "Välj ruta"
      },
      "stay": "Stanna här",
      "undo": "Ångra flytt",
      "attack": "Anfall",
      "fate": "Ödets Tärning ({count})",
      "heal": "Läk",
      "item": "Föremål",
      "trade": "Byt",
      "chest": "Öppna kistan",
      "wait": "Vänta",
      "confirmHeal": "Läk",
      "confirmAttack": "Anfall"
    },
    "choice": {
      "standard": "Standardslag",
      "bash": "Sköldstöt"
    },
    "choiceDesc": {
      "standard": "1x skada · {dmg} skada, träff {hit} %",
      "bash": "0,7x skada, −15 % träff, bedövar 1 tur · {dmg} skada, träff {hit} %",
      "element": "1,4x skada, element {element}, kostar 1 Ödets Tärning · {dmg} skada, träff {hit} %"
    },
    "choiceBlocked": {
      "range": "Bara på 1 rutas avstånd.",
      "fate": "Kräver 1 Ödets Tärning."
    },
    "strike": {
      "fire": "Eldhugg",
      "water": "Vågslag",
      "wind": "Stormhugg",
      "earth": "Stenhugg",
      "light": "Ljusets hugg",
      "dark": "Skugghugg"
    },
    "fc": {
      "staff": {
        "cure": "{name} blir botad från gift och bedövning.",
        "rescue": "{name} dras till en ruta bredvid helaren.",
        "warp": "{name} kan flyttas upp till {n} rutor."
      },
      "title": "Stridsprognos",
      "value": "Värde",
      "attacker": "Anfallare",
      "defender": "Försvarare",
      "damage": "Skada",
      "hit": "Träff",
      "crit": "Crit",
      "chooseAttack": "Välj attack",
      "advantage": "{a} > {b}: övertag",
      "disadvantage": "{a} > {b}: underläge",
      "neutral": "Ingen fördel i vapentriangeln",
      "noCounter": "{name} kan inte slå tillbaka.",
      "effective": "Effektivt: 3x vapenskada!",
      "vantage": "{name} slår först (Vantage).",
      "fate": "Ödets Tärning ({count} kvar)",
      "fateDesc": "Slå {min} eller mer: säker träff, +50 % skada och dubbelattack. 2–{below}: +värdet på träff och crit. 1: fummel.",
      "heal": "Läker {amount} HP"
    },
    "fate": {
      "rolling": "{name} slår Ödets Tärning…",
      "result": "Tärningen visar {roll}.",
      "crit": "KRITISK D20! Säker träff, +50 % skada och dubbelattack!",
      "boon": "Ödets gunst: +{roll} på träff och crit.",
      "fumble": "FUMMEL! {name} tappar vapnet.",
      "rerolled": "(Falskspelare: en etta slogs om.)"
    },
    "float": {
      "rescue": "Räddad",
      "warp": "Förflyttad",
      "runeShieldOff": "Runsköld bruten!",
      "regenOff": "Regeneration bruten!",
      "cured": "Botad",
      "fateGain": "+{n} Ödets Tärning",
      "poisoned": "Förgiftad!",
      "fateShared": "Delat öde!",
      "miss": "Miss",
      "fumble": "Fummel!",
      "effective": "Effektivt!",
      "saved": "Guds vilja!",
      "stun": "Bedövad!",
      "stunned": "Bedövad",
      "pickup": "Plockar upp vapnet",
      "join": "Ansluter!",
      "freed": "Fri!",
      "xp": "+{xp} XP",
      "broken": "Vapnet gick sönder!"
    },
    "say": {
      "withdrew": "{name} är svårt sårad och drar sig tillbaka från striden.",
      "stillReady": "{name} har drag kvar och är vald.",
      "restored": "{from} botar {name}.",
      "rescue": "{from} drar {name} i säkerhet till {cell}.",
      "warp": "{from} förflyttar {name} till {cell}.",
      "pickWarp": "Välj vart {name} ska. {count} rutor går.",
      "noWarpTile": "Det finns ingen ledig ruta att förflytta till.",
      "escortOut": "{name} tar sig ut över kanten i säkerhet.",
      "ability": {
        "splash": "Förbannelsen från {name} sprider sig.",
        "breath": "{name} sprutar eld!",
        "summon": "{name} väcker de döda."
      },
      "runeShieldOff": "Runskölden kring {name} spricker.",
      "regenOff": "{name} slutar läka sina sår.",
      "cured": "{name} är botad från giftet.",
      "fateGain": "{name} laddar Ödets Tärning igen ({n} redo).",
      "poisoned": "{name} är förgiftad.",
      "selected": "{name} vald. {mov} i förflyttning.",
      "nextSelected": "Nästa hjälte: {name}, vald. {mov} i förflyttning. Esc avmarkerar.",
      "inspect": "Visar hur långt {name} når.",
      "inspectOff": "Räckvidden dold.",
      "alreadyActed": "{name} har redan agerat den här turen.",
      "outOfReach": "{name} går inte att nå den här turen.",
      "commands": "{name}: {list}.",
      "targets": "{count} möjliga mål.",
      "waited": "{name} väntar.",
      "noUndo": "Flytten kan inte ångras efter ett byte.",
      "undo": "{name} går tillbaka.",
      "choice": "{name}: {dmg} skada, träff {hit} %.",
      "noFate": "Ingen Ödets Tärning kvar.",
      "fateOn": "Ödets Tärning slås före anfallet.",
      "fateOff": "Ödets Tärning sparas.",
      "allDone": "Alla hjältar har agerat.",
      "dangerOn": "Danger Zone på: {count} rutor är inom fiendens räckvidd.",
      "dangerOff": "Danger Zone av.",
      "phase": {
        "player": "Spelarens fas, tur {turn}.",
        "ally": "Allierades fas, tur {turn}.",
        "enemy": "Fiendens fas, tur {turn}."
      },
      "fumble": "{name} fumlar och tappar vapnet!",
      "strike": {
        "hit": "{a} träffar {b}: {dmg} skada, {hp}/{max} HP kvar.",
        "crit": "Kritisk träff! {a} gör {dmg} skada på {b}, {hp}/{max} HP kvar.",
        "miss": "{a} missar {b}."
      },
      "stun": "{name} är bedövad och förlorar nästa tur.",
      "resonance": {
        "fire": "Buskaget fattar eld!",
        "water": "Marken runt omkring blir blöt.",
        "wind": "Blixten sprider sig över de blöta rutorna!",
        "earth": "En stenbarriär reser sig ur marken.",
        "light": "Marken under {name} blir helgad.",
        "dark": "En skugga lägger sig över målet."
      },
      "damage": {
        "breath": "Elden sveper över {name}: {amount} skada, {hp} HP kvar.",
        "splash": "Förbannelsen träffar {name}: {amount} skada, {hp} HP kvar.",
        "poison": "Giftet bränner {name}: {amount} skada, {hp} HP kvar.",
        "burning": "{name} bränns: {amount} skada, {hp} HP kvar.",
        "chain": "Blixten träffar {name}: {amount} skada, {hp} HP kvar."
      },
      "fateShared": "{from} delar ödet med {name}: {count} laddning.",
      "heal": {
        "ability": "{name} läker: +{amount} HP ({hp}).",
        "camp": "{name} är utvilad: +{amount} HP ({hp}).",
        "staff": "{from} helar {name}: +{amount} HP ({hp}).",
        "item": "{name} använder {item}: +{amount} HP ({hp}).",
        "fort": "Fortet helar {name}: +{amount} HP.",
        "tile": "{name} helas: +{amount} HP.",
        "skill": "{from} helar {name}: +{amount} HP.",
        "drain": "{name} suger åt sig {amount} HP.",
        "regen": "{name} läks av drycken: +{amount} HP ({hp})."
      },
      "item": "{name} använder {item}.",
      "defeated": "{name} är besegrad.",
      "fallen": "{name} har fallit!",
      "xp": "{name} tjänar {xp} XP (betalas ut efter striden).",
      "rank": "{name} når rank {rank} med {type}.",
      "broken": "{name}s {item} gick sönder.",
      "chest": "{name} öppnar kistan: {loot}.",
      "chestStolen": "{name} stjäl kistans innehåll: {loot}!",
      "loot": "{name} tar tillbaka stöldgodset: {loot}.",
      "escape": "{name} flyr från slagfältet med bytet!",
      "fateGain": "{name} stjäl en Ödets Tärning.",
      "stunned": "{name} är bedövad och står över turen.",
      "pickup": "{name} plockar upp sitt vapen.",
      "spawn": "{name} dyker upp vid {cell}!",
      "join": "{name} ansluter till striden vid {cell}!",
      "freed": "{name} är fri och strider vid er sida!",
      "victory": "Seger!",
      "defeat": "Nederlag…"
    },
    "gm": {
      "guestWithdrew": ["{name} drar sig tillbaka, sårad men vid liv. Ni ses efter striden."],
      "heroYields": [
        "{name} ger upp och lämnar sanden. Ingen dör i arenan."
      ],
      "escortSafe": "Handelsmannen är i säkerhet! Uppdraget är klart.",
      "runeShieldOff": "Runskölden kring {name} är bruten. Nu tar vapnen fäste.",
      "regenOff": "Magi och eld stoppar regenerationen. Nu biter det på {name}!",
      "playerPhase": [
        "Er tur! Tänk efter – eller kasta er in i det. Det brukar också gå.",
        "Tärningarna är varma. Vad gör ni?",
        "Kom ihåg: blått går, rött slåss. Det står i regelboken. Sidan tre."
      ],
      "enemyPhase": [
        "Nu är det mina skurkars tur. Mwahaha. Ursäkta.",
        "Fienden rör sig. Jag slår för dem – helt opartiskt, förstås.",
        "Banditerna konfererar. Det låter som mest grymtande."
      ],
      "fateCrit": [
        "Naturlig tjugoa! Det där skriver jag in i krönikan.",
        "TJUGO! Någon bjuder på mjöd ikväll."
      ],
      "fateBoon": [
        "Ödet ler – lite grann. Det räcker långt.",
        "Inte tjugo, men tärningen är på ert humör."
      ],
      "fumble": [
        "Hoppsan! {name} tappade vapnet. Det stod i reglerna, men jag trodde aldrig att någon skulle slå en etta.",
        "En etta! {name} får ägna nästa tur åt att leta under buskarna."
      ],
      "crit": [
        "Kritisk träff! Jag hörde det ända hit bakom skärmen.",
        "Pang! Tre gånger skadan. Banditen ångrar sina livsval."
      ],
      "heroFallen": [
        "{name} faller! Oroa er inte, i Casual kommer {name} tillbaka efter striden."
      ],
      "heroFallenClassic": [
        "{name} faller… I Classic är det för alltid. Jag tänder ett ljus vid lägerelden."
      ],
      "bossDown": [
        "{name} vacklar! Ledaren är besegrad."
      ],
      "thiefEscaped": [
        "Tjuven kom undan med bytet. Han kommer att skryta om det här på varenda krog."
      ]
    },
    "prep": {
      "title": "Förberedelser",
      "reserve": "reserv",
      "intro": "Välj upp till {max} hjältar och placera dem på de blå startrutorna. Tryck på Starta strid när ni är redo.",
      "required": "måste vara med",
      "cannotRemove": "{name} måste vara med i den här striden.",
      "errors": {
        "required": "Den hjälten måste vara med.",
        "full": "Det får bara vara {max} hjältar med.",
        "missing": "Hjälten finns inte i truppen.",
        "notPrep": "Striden har redan börjat.",
        "onErrand": "Hjälten är ute på ärende."
      },
      "swapHint": "Byt plats: välj en hjälte på kartan och sedan en blå ruta.",
      "pickTile": "Välj en blå startruta åt {name}.",
      "moved": "{name} står nu på {cell}.",
      "convoy": "Förrådskistan",
      "start": "Starta strid"
    },
    "trade": {
      "empty": "(tom plats)",
      "give": "Ge {item} till {name}",
      "done": "{from} ger {item} till {to}.",
      "full": "{name} har inga lediga platser."
    },
    "scene": {
      "next": "Fortsätt",
      "skip": "Hoppa över",
      "progress": "{n} / {total}"
    },
    "result": {
      "yielded": "{name} gav upp i tid och är tillbaka efter striden.",
      "arenaRank": "Rank klarad: {rank}.",
      "bountyDone": "Uppdraget utfört: {name}.",
      "chapterDone": "Kapitel {n} klart: {name}.",
      "regionOpened": "Vägen in i {region} är öppen!",
      "townOpened": "{town} öppnar sina portar: taverna, marknad, smedja och gille.",
      "backToMap": "Tillbaka till kartan",
      "slotC": "Slot C öppnad!",
      "paragonSay": "{name} når Paragon {n}: {gains}.",
      "paragonUp": "PARAGON!",
      "paragonLv": "P{n}",
      "bossReward": "Bossens belöning väntar i dungeonen.",
      "banked": "Guld och föremål läggs i dungeonens byte. Det är ert när ni tar er ut.",
      "toDungeon": "Vidare i dungeonen",
      "flee": "Fly till {town} (−{gold} G)",
      "victory": "Seger!",
      "defeat": "Nederlag",
      "xpTitle": "Erfarenhet",
      "statsTitle": "Stridens höjdpunkter",
      "stats": {
        "turns": "Turer",
        "rounds": "Rundor",
        "mvp": "MVP",
        "signature": "Signaturdrag",
        "dmg": "{n} skada",
        "kills": "{n} fällda",
        "healed": "{n} läkt",
        "used": "×{n} · {name}",
        "element": "Elementslag",
        "unarmed": "Obeväpnad"
      },
      "xpGain": "+{xp} XP",
      "xpJoin": "Varav {xp} XP för att delta i striden",
      "noXp": "Ingen XP",
      "lv": "Nv {level}",
      "levelUp": "NY NIVÅ!",
      "maxed": "MAX",
      "xpSay": "{name}: +{xp} XP, nivå {level}.",
      "levelSay": "{name} når nivå {level}: {gains}.",
      "gold": "+{gold} G",
      "item": "Föremål: {item}",
      "recruit": "{name}, {epithet}, ansluter till truppen!",
      "returned": "{name} föll men återvänder (Casual).",
      "fallen": "{name} föll och är borta för alltid (Classic).",
      "text": {
        "arenaChampion": "Truppen har besegrat arenans mästare. De bevingade stövlarna är era!",
        "arena": "Segern är er! Arenans pris hamnar i förrådskistan.",
        "bounty": "Uppdraget är utfört. Belöningen är er.",
        "storyDone": "De fem sigillen är räddade!",
        "seal": "Sigillet håller! Ett steg närmare the Master.",
        "story": "Seger! Storyn går vidare.",
        "boss": "Bossen har fallit!",
        "dungeon": "Rummet är rensat. Gångarna väntar.",
        "next": "Bra kämpat! Nästa strid väntar.",
        "done": "Prologen är klar. Truppen samlas i Oakhaven.",
        "ambush": "Stråtrövarna är besegrade. Vägen är fri."
      },
      "camp": {
        "rank": "{a} och {b} når rank {rank}!",
        "train": "{name} tränade i lägret: +{xp} XP.",
        "trainLevel": "{name} tränade i lägret: +{xp} XP och når nivå {level}!",
        "skill": "{name} lärde sig {skill} på träningen!",
        "returned": "{name} kom hem ({errand}): {finds}."
      },
      "nextBattle": "Till nästa strid",
      "toParty": "Till truppen",
      "toMap": "Till världskartan",
      "travelOn": "Fortsätt resan",
      "retreat": "Dra er tillbaka",
      "retry": "Försök igen",
      "toTitle": "Till huvudmenyn"
    },
    "defeat": {
      "fled": "Truppen flydde från striden.",
      "arena": "Gladiatorerna vann. Ingen dog i sanden, men dagens försök är förbrukat.",
      "escort": "Handelsmannen föll, och karavanen är förlorad. Vi försöker igen.",
      "aldric": "Sir Aldric faller till marken med ett klonk. Kampanjen kan inte fortsätta utan honom – vi slår om tärningarna och försöker igen.",
      "elowen": "Prästinnan föll, och stjärnkartan går förlorad. Vi spolar tillbaka och försöker igen.",
      "wiped": "Hela truppen har fallit. Spelledaren samlar ihop tärningarna för ett nytt försök."
    },
    "menu": {
      "fleeConfirm": "Fly ur dungeonen? Truppen tar sig till {town} men tappar {gold} G och allt byte från dungeonen.",
      "flee": "Fly ur dungeonen",
      "open": "Meny",
      "title": "Stridsmeny",
      "resume": "Fortsätt striden",
      "restart": "Börja om striden",
      "restartConfirm": "Börja om striden från början? Allt som hänt i striden försvinner.",
      "toTitle": "Spara och gå till huvudmenyn"
    }
  },
  "world": {
    "sealedShort": "låst tills vidare",
    "sealedLine": "🔒 Låst – öppnas längre fram i storyn.",
    "enterSealed": "🔒 {name} är låst",
    "sealed": {
      "blackfang": "Blackfang Hollow står tom. Banditerna har inte vågat komma tillbaka – än."
    },
    "provisionsLeft": "Proviant {n}",
    "modFood": "{mod} (proviant)",
    "modNight": "{mod} (natt)",
    "rollMods": "Resetärningen: {roll} {mods} = {total}.",
    "quest": {
      "title": "Kapitel {n}: {name}",
      "goTo": "Mål: res till {place}",
      "goToStage": "Mål: res till {place} · 1 etapp",
      "goToStages": "Mål: res till {place} · {n} etapper",
      "arrow": "Huvuduppdraget: {place}. Visa platsen på kartan.",
      "fightHere": "Mål: {battle}",
      "show": "Visa platsen på kartan.",
      "doneTitle": "De fem sigillen",
      "doneGoal": "Alla sigill är räddade. Världen är er."
    },
    "locks": {
      "peaks": "Passet till The Wild Peaks är igensnöat. Dvärgarna gräver från andra hållet, men ingen vet när de är igenom. Tills dess kommer ingen över bergen.",
      "ashen": "En askstorm rasar över The Ashen Wastes. Karavanerna vänder vid gränsen, och de som försökt ta sig igenom har inte kommit tillbaka. Stormen måste lägga sig först."
    },
    "bountyFight": "Utför uppdraget",
    "storyFight": "Storystrid",
    "townOpen": "Staden har öppnat sina portar för truppen.",
    "bountyLine": "Uppdrag: {name}",
    "storyLine": "Storystrid: {battle}",
    "questBounty": "ert sidouppdrag väntar här",
    "questStory": "huvuduppdraget fortsätter här",
    "lockedLine": "Vägen in i {region} är stängd.",
    "lockedShort": "stängd region",
    "dungeonCleared": "Bossen besegrad: {n} ×",
    "dungeonFloors": "{n} våningar. Bossen: {boss}.",
    "raidBoss": "Raid: {boss} väntar i en enda strid.",
    "mapLabel": "Karta över Eldoria",
    "help": "Varje plats är en knapp. Piltangenterna flyttar till närmaste plats åt det hållet. Enter väljer platsen, och Enter en gång till reser dit.",
    "partyLabel": "Truppen",
    "openParty": "Truppen",
    "partyLevel": "Snittnivå {level}",
    "toMap": "Till världskartan",
    "clock": "Dag {day} · {time} · {weather}",
    "kinds": {
      "town": "Stad",
      "village": "By",
      "dungeon": "Dungeon",
      "camp": "Lägereld",
      "trade": "Handelsplats",
      "cross": "Korsväg"
    },
    "kindsIndef": { "town": "en stad", "village": "en by", "dungeon": "en dungeon", "camp": "en lägereld", "trade": "en handelsplats", "cross": "en korsväg" },
    "here": "truppen är här",
    "stages": "{n} etapper bort",
    "youAreHere": "Truppen är här.",
    "oneStage": "1 etapp bort.",
    "stagesAway": "{n} etapper bort.",
    "pressAgain": "Välj platsen en gång till för att resa dit.",
    "levels": "Rekommenderad nivå {min}–{max}",
    "dangerous": "Farliga vägar: fienderna här är som nivå {level} och uppåt.",
    "nightRisk": "Natt: −{n} på resetärningen.",
    "travel": "Res hit",
    "makeCamp": "Slå läger",
    "rest": "Vila vid elden",
    "visit": "Besök {name}",
    "enterDungeon": "Gå in",
    "serviceBack": "Tillbaka",
    "rolling": "Tärningen rullar…",
    "rollPlain": "Resetärningen: {roll}.",
    "newDay": "Dag {day} gryr.",
    "calmSay": "En lugn resa. Erfarenhet: {list}.",
    "levelUp": "{name} når nivå {level}!",
    "eventKicker": "Händelse på vägen",
    "ambushKicker": "Bakhåll!",
    "luckyKicker": "Lyckokast",
    "toBattle": "Till strid!",
    "continueJourney": "Fortsätt resan",
    "hintCheck": "DC {dc} · {stat} · {name} +{bonus}",
    "hintAuto": "{name} klarar det utan slag",
    "hintCost": "{gold} G",
    "hintNeeds": "Kostar 1 {item}",
    "blocked": {
      "gold": "Ni har inte råd.",
      "item": "Det föremålet finns inte i förrådet."
    },
    "autoSuccess": "{name} tar hand om det utan att slå.",
    "checkLine": "{name} slår {roll} + {bonus} = {total} mot DC {dc}.",
    "checkSuccess": "Lyckat!",
    "checkFail": "Misslyckat.",
    "nat": {
      "crit": "En naturlig 20!",
      "fumble": "En naturlig etta…"
    },
    "reward": {
      "gold": "+{gold} G",
      "paid": "−{gold} G",
      "item": "Föremål: {item}",
      "material": "Material: {item} ×{qty}",
      "xp": "Erfarenhet: {list}",
      "time": "Det tog tid. Nu är det {time}."
    },
    "desc": {
      "town": "En stad längs vägarna. Taverna, marknad och smedja öppnar för truppen längre fram i äventyret.",
      "village": "En liten by med en krog och ett par nyfikna bönder.",
      "dungeon": "En dungeon. Gångarna slumpas fram varje gång ni går in.",
      "camp": "En lägereld vid vägen. Här kan truppen vila medan tiden går.",
      "trade": "En handelsplats där vägarna möts. Handlarna packar fortfarande upp sina varor.",
      "cross": "Ett vägskäl med gamla milstenar. Härifrån går vägarna åt flera håll."
    },
    "services": {
      "alderford": {
        "wharf": { "name": "Flodkajen", "text": "Pråmar lägger till vid de gamla bryggorna med säd, äpplen och saltad fisk. Härifrån får byarna längs floden sin proviant.", "greet": "Kajfogden slår upp luckan till kylboden. Dagens fångst går till halva priset, och resproviant gör vägarna snällare." }
      },
      "highwatch": {
        "garrison": { "name": "Garnisonen", "text": "I den höga stenhallen planerar vakten sina patruller mot bergspassen. Anslagstavlan fylls med förseglade uppdrag.", "greet": "Garnisonens anslagstavla. Kommendantens uppdrag betalar bra – och ingen frågar om ni är adliga." }
      },
      "hammerfall": {
        "training": { "name": "Övningsplatsen", "text": "I den snötrampade ringen tränar bärsärkar och dvärgar sida vid sida, från gryning till skymning.", "greet": "Kämparna kliver åt sidan i ringen. Ett pass per hjälte och dygn, och betalningen tar de i förskott." }
      },
      "whisperfen": {
        "apothecary": { "name": "Mirellas apotek", "text": "Hyllorna är fulla av glödande brygder, torkade svampar och sådant som helst inte ska nämnas. Det luktar sjöbotten.", "greet": "Mirella fnissar och skjuter fram en flaska som bubblar åt fel håll. Allt här är färdigbryggt, lova att inte lukta." }
      },
      "sunscorch": {
        "bazaar": { "name": "Basaren", "text": "Under de randiga markiserna glittrar guldsmycken, ädelstenar och krökta klingor i solen.", "greet": "Handlarna vinkar in er under markiserna. Det som ligger framme i dag kan vara borta i morgon." },
        "arena": { "name": "Arenan", "text": "Gladiatorernas arena, där publiken en gång jublade för den obesegrade Zara. Sanden bär spår av tusen dueller.", "greet": "Publiken trängs på läktarna. Högst tre hjältar per strid, och ingen dör i sanden – här ger man upp i tid." }
      }
    },
    "nodes": {
      "ignis_lair": "Vulkanens hjärta, där Ignis sover på en bädd av guld och aska. Ingen trappa, ingen reträtt – bara draken.",
      "obsidian_spire": "En spira av svart glas mitt i kratern. Någon där inne läser högt ur böcker som inte borde läsas.",
      "mirewood_deep": "Ett sjunkande träsk sydost om Sylvanor. Döda träd, dimma och något stort som andas under ytan.",
      "oakhaven": "Huvudstaden och gillets hem. Här finns smedjan, marknaden, tavernan och uppdragstavlan.",
      "alderford": "Byn vid floden i utkanten av The Elderwoods, där prologen började. Fogden hälsar glatt.",
      "blackfang": "Banditernas gamla läger i bergen. Varn har samlat ihop resterna av sitt band här.",
      "dravkhar": "Dvärgarnas bergsfäste, \"Det djupa städet\". Hemort för Liar's Dice och starkt öl.",
      "irondeep": "Gruvstaden i snön. Här säljs sällsynta metaller.",
      "irondeep_caves": "Gruvgångar under bergen, fulla av malm och sådant som gömmer sig i mörkret.",
      "frostfall": "Uråldriga ruiner i isen. Ingen som gått in har berättat vad som finns där.",
      "sylvanor": "Alvernas trädtoppsstad, känd för magi och helande brygder.",
      "vaelzar": "En fästning av svart obsidian i askan. Mörka magiker och wyvernryttare håller till här.",
      "duskvault": "En krypta bortom vulkanen där skuggorna aldrig rör sig åt rätt håll.",
      "highwatch": "Fästningsstaden vid gränsen. Vakttornen håller utkik mot bergspassen i norr.",
      "hammerfall": "Krigarnas utpost bland klipporna. Här tränar bärsärkar och dvärgar sida vid sida.",
      "whisperfen": "En by på pålar i träsket. Lyktorna i dimman lyser även när ingen tänt dem.",
      "sunscorch": "Oasmarknaden i öknen, känd för exotiska smycken och krökta klingor."
    },
    "lucky": {
      "chest": {
        "title": "En gömd kista",
        "text": "Under en rotvälta vid vägen till {place} ligger en gammal kista."
      },
      "materials": {
        "title": "Hantverksmaterial",
        "text": "Längs vägen hittar truppen material som smeden blir glad för."
      },
      "shortcut": {
        "title": "En hemlig genväg",
        "text": "Truppen hittar en stig som ingen karta visar. Truppen når {place} utan att tiden går."
      },
      "jackpot": {
        "title": "En naturlig 20!",
        "text": "En kista OCH en genväg! Truppen når {place} utan att tiden går."
      }
    },
    "events": {
      "starfall": {
        "title": "Stjärnfall",
        "text": "En stjärna faller över himlen – och stannar. Den svävar över vägen, och under den rider någon på en svart, bevingad häst.",
        "gm": "Det här står inte i några kartor. Inte i mina anteckningar heller.",
        "choices": {
          "follow": "Följ stjärnan",
          "leave": "Låt den vara"
        },
        "results": {
          "follow": {
            "done": "Ryttaren landar framför truppen och bugar, som om hon väntat länge."
          },
          "leave": {
            "done": "Stjärnan stiger igen och försvinner. Kanske kommer den tillbaka en annan natt."
          }
        }
      },
      "wagon": {
        "title": "En trasig vagn",
        "text": "En vagn har kört fast med ett brutet hjul. Kusken vinkar desperat åt truppen.",
        "gm": "En trasig vagn blockerar vägen. Kusken ser… nästan för hjälplös ut.",
        "choices": {
          "help": "Lyft vagnen och laga hjulet",
          "leave": "Gå förbi"
        },
        "results": {
          "help": {
            "success": "{name} lyfter vagnen medan de andra byter hjul. Kusken betalar tacksamt.",
            "fail": "Hjulet går sönder igen. Och igen. Det tar en evighet, men till slut rullar vagnen."
          },
          "leave": {
            "done": "Truppen går förbi. Kusken muttrar något om dagens ungdom."
          }
        }
      },
      "merchant": {
        "title": "En mystisk handelsman",
        "text": "En handelsman i lappad kappa sitter på en sten. \"Läkedrycker! Nästan inte utspädda!\"",
        "gm": "En handelsman mitt ute i ingenstans. Helt normalt. Inget att se här.",
        "choices": {
          "buy": "Köp en läkedryck",
          "haggle": "Pruta",
          "leave": "Gå vidare"
        },
        "results": {
          "buy": {
            "done": "Handelsmannen räcker över en flaska och försvinner bakom en buske."
          },
          "haggle": {
            "success": "{name} prutar ned priset till en bråkdel. Handelsmannen suckar och säljer.",
            "fail": "Handelsmannen blir förolämpad, ger tillbaka pengarna och går sin väg."
          },
          "leave": {
            "done": "\"Ni kommer att ångra er!\" ropar han efter er."
          }
        }
      },
      "wounded": {
        "title": "En skadad äventyrare",
        "text": "En äventyrare sitter lutad mot ett träd med ett illa förbundet sår.",
        "gm": "Någon har haft en sämre dag än ni. Hjälper ni till?",
        "choices": {
          "heal": "Läk såret",
          "potion": "Ge bort en läkedryck",
          "leave": "Gå förbi"
        },
        "results": {
          "heal": {
            "success": "{name} läker såret. Äventyraren delar med sig av sin kassa som tack.",
            "fail": "Såret är svårare än det såg ut. Äventyraren tackar ändå och haltar vidare."
          },
          "potion": {
            "done": "Äventyraren dricker och reser sig. \"Jag glömmer er inte!\" Ett par mynt byter ägare."
          },
          "leave": {
            "done": "Truppen går vidare. Spelledaren noterar något i marginalen."
          }
        }
      },
      "shrine": {
        "title": "En gammal helgedom",
        "text": "En mossig helgedom står vid vägen. Någon har nyss tänt ett ljus där.",
        "gm": "En helgedom. Gudarna lyssnar ibland. Ibland.",
        "choices": {
          "pray": "Be en stund",
          "offer": "Lägg ett offer",
          "leave": "Gå vidare"
        },
        "results": {
          "pray": {
            "success": "Ett varmt ljus sveper över truppen. Alla känner sig lite klokare.",
            "fail": "Tystnad. Gudarna verkar ha rast."
          },
          "offer": {
            "done": "Mynten klirrar i skålen och ljuset flammar upp. Truppen känner sig styrkt."
          },
          "leave": {
            "done": "Truppen nickar artigt mot helgedomen och går vidare."
          }
        }
      },
      "flood": {
        "title": "Översvämmad väg",
        "text": "Ån har svämmat över och vägen står under vatten.",
        "gm": "Vatten upp till knäna. För Aldric, alltså. Pip får simma.",
        "choices": {
          "wade": "Vada över",
          "detour": "Ta en omväg"
        },
        "results": {
          "wade": {
            "success": "{name} hittar ett grunt vadställe och truppen tar sig över torrskodd. Nästan.",
            "fail": "Strömmen är stark. Truppen tar sig över till slut, genomblöt och sen."
          },
          "detour": {
            "done": "Omvägen tar tid, men truppen kommer fram torr."
          }
        }
      },
      "night_trader": {
        "title": "Nattens handlare",
        "text": "En lykta gungar i mörkret. En handlare som bara syns på natten erbjuder en stark dryck.",
        "gm": "Natthandlare säljer bara när månen är uppe. Fråga inte varför.",
        "choices": {
          "buy": "Köp en stark läkedryck",
          "leave": "Gå vidare"
        },
        "results": {
          "buy": {
            "done": "Handlaren ler, och innan ni hunnit blinka är lyktan borta."
          },
          "leave": {
            "done": "Lyktan slocknar bakom er."
          }
        }
      },
      "ambush": {
        "title": "Ett bakhåll på vägen!",
        "text": "Stråtrövare blockerar vägen i {region}. Slå Ödets Tärning för att hantera situationen.",
        "gm": "Buskarna prasslar misstänkt. Och buskar brukar inte bära yxor.",
        "choices": {
          "fight": "Slåss! Tvinga fram en strid (+byte)",
          "talk": "Förhandla",
          "sneak": "Smyg förbi"
        },
        "results": {
          "fight": {
            "done": "Truppen drar vapnen. Den som anfaller först får välja terräng, och kanske hitta något."
          },
          "talk": {
            "success": "{name} pratar sig förbi. Stråtrövarna kliar sig i huvudet och kliver åt sidan.",
            "fail": "Förhandlingen spricker. Stråtrövarna anfaller från alla håll!"
          },
          "sneak": {
            "success": "{name} leder truppen förbi utan ett ljud.",
            "fail": "En kvist knäcks. Stråtrövarna vänder sig om och anfaller!"
          }
        }
      }
    },
    "gm": {
      "arenaLost": "Gladiatorerna vann den här gången. Alla lever, och arenan öppnar igen i morgon.",
      "arenaChampion": "Kassim lägger ned sitt svärd. Truppen är arenans nya mästare, och hela Sunscorch talar om er!",
      "arenaWon": "Publiken jublar! Truppen lämnar arenan med priset. Nästa strid väntar i morgon.",
      "nextGoal": "Nästa mål: {place}.",
      "regionOpened": {
        "peaks": "Passet till The Wild Peaks är öppet!",
        "ashen": "Askstormen har lagt sig – The Ashen Wastes är öppna!"
      },
      "townOpened": "{town} öppnar sina portar.",
      "chapterDone": "Kapitel {n}, {name}, är klart!",
      "storyDone": "De fem sigillen är räddade! Hela Eldoria är öppet, dungeonerna växer med er och anslagstavlorna har alltid nya uppdrag.",
      "storyRetreat": "Truppen drar sig tillbaka och samlar krafterna vid {place}. Striden väntar när ni är redo.",
      "bountyWon": "Uppdraget är utfört! Belöningen är er. Anslagstavlan har fler när ni vill.",
      "dungeonLeft": "Truppen kliver ut ur {place} och blinkar mot dagsljuset.",
      "dungeonFled": "Truppen flydde ur {place} och tog sig till {town}, men tappade {gold} G på vägen. Bytet är borta, men alla lever.",
      "intro": "Här är världskartan! Välj en plats och res dit etapp för etapp. Varje etapp slår vi resetärningen. Natten är farligare, och vädret skiftar mellan regionerna.",
      "welcome": "Välkomna tillbaka! Truppen står vid {place}. Vart bär det av?",
      "ambushWon": "Vägen är fri! Truppen når {place}.",
      "retreat": "Truppen drar sig tillbaka till {place} för att slicka såren.",
      "retreatLost": "Truppen flyr tillbaka till {place} och tappar {gold} G i flykten.",
      "interrupted": "Resan avbröts. Truppen står kvar vid {place}.",
      "leftCamp": "Truppen släcker elden och packar ihop. Vart bär det av?",
      "leftTown": "Truppen lämnar {town}. Vart bär det av?",
      "town": "{name} hälsar er välkomna, men stadens dörrar öppnar sig längre fram i äventyret.",
      "village": "{name} hälsar er välkomna. Byns tjänst finns i platskortet.",
      "trade": "Handlarna packar fortfarande upp. Kom tillbaka när marknaderna öppnat.",
      "sealed": "Ingången till {name} är förseglad med runor som inte vill släppa in er. Än.",
      "cleared": "{name} står tom. Banditerna har inte vågat komma tillbaka.",
      "rest": "Truppen vilar vid elden. Nu är det {time}, och vädret är {weather}.",
      "restNewDay": "Truppen sover gott. Dag {day} gryr, och vädret är {weather}.",
      "restHealed": "Såren läker lite vid elden (upp till {cap} % HP).",
      "restCapped": "Mer än {cap} % HP läker inte elden. Resten tar gillet i Oakhaven, en läkande dryck eller en helare.",
      "calm": [
        "Fågelkvitter, solsken, inga monster. Misstänkt tråkigt, men jag tar det.",
        "En lugn etapp. Rowan påstår att han hört en uggla skratta.",
        "Inga bakhåll, inga problem. Bara blåsor på fötterna."
      ],
      "roll": {
        "crit": "EN NATURLIG TJUGA! Bardet kommer att sjunga om det här i generationer!",
        "fumble": "En etta… Någon halkade på en banan. I en skog. Jag ställer inga frågor.",
        "ambush": "Buskarna prasslar misstänkt…",
        "event": "Något händer längs vägen.",
        "calm": "En lugn resa. Hjältarna får lite erfarenhet.",
        "lucky": "Lyckokast! Något glimmar i diket…"
      },
      "lucky": {
        "chest": "Ni snubblar över en gömd kista. Pip påstår förstås att han \"hittade\" den först.",
        "materials": "Smeden kommer att älska det här. Spara det till senare.",
        "shortcut": "En genväg! Kartan var visst fel. Igen.",
        "jackpot": "Kista OCH genväg. Tärningarna älskar er i kväll."
      }
    }
  },
  "town": {
    "fit": {
      "needPromoted": "Den är till för: {classes} (efter klassbyte med Master Seal).",
      "label": "Vem kan bära den",
      "same": "bär redan en",
      "equal": "samma värden",
      "rank": "kräver rank {rank}",
      "none": "Ingen i truppen kan använda den",
      "needClasses": "Den är till för: {classes}.",
      "need": {
        "shield": "Sköldar är till för närstridsklasser.",
        "focus": "Fokus är till för magiker och helare.",
        "heavy": "Tung utrustning är till för närstridsklasser."
      },
      "stat": {
        "hit": "Hit",
        "crit": "Crit",
        "mt": "Mt",
        "heal": "Läk"
      },
      "confirmBuy": "Ingen i truppen kan använda {item} just nu. Köpa ändå?"
    },
    "local": "Lokal vara",
    "squareLabel": "Torget i {town}",
    "tabsLabel": "Byggnadens delar",
    "filterLabel": "Visa",
    "buildings": {
      "guild": "Gillet",
      "forge": "Smedjan",
      "market": "Marknaden",
      "tavern": "Tavernan"
    },
    "buildingDesc": {
      "guild": "Uppdragstavlan, rykten, truppen och förrådskistan. Här kan truppen också övernatta.",
      "forge": "Smid vapen och smycken, uppgradera vapen till +5 och laga slitna vapen.",
      "market": "Köp och sälj. Apoteket brygger drycker av bär och örter.",
      "tavern": "Drycker inför nästa strid, rykten och hjältar att hyra."
    },
    "leave": "Lämna {town}",
    "toSquare": "Till torget",
    "party": "Truppen",
    "buy": "Köp",
    "sell": "Sälj",
    "sellAll": "Sälj alla",
    "owned": "Har {n}",
    "stock": { "left": "{n} av {max} kvar den här veckan" },
    "matNeed": "{name} {have}/{need}",
    "buffChip": "Nästa strid: {name}",
    "tabs": {
      "craft": "Smida",
      "upgrade": "Uppgradera",
      "repair": "Laga",
      "buy": "Köp",
      "sell": "Sälj",
      "apothecary": "Apotek",
      "recipes": "Receptbok",
      "bar": "Baren",
      "recruit": "Rekrytering",
      "game": "Spelbordet"
    },
    "filters": {
      "weapons": "Vapen",
      "gear": "Utrustning",
      "consumables": "Förbrukning",
      "materials": "Material",
      "jewelry": "Smycken"
    },
    "reasons": {
      "gold": "Det saknas {gold}.",
      "materials": "Det saknas material.",
      "convoyFull": "Förrådskistan är full.",
      "stackFull": "Ni har redan så många som får plats.",
      "missing": "Föremålet finns inte längre.",
      "noSale": "Det här köper ingen handlare.",
      "maxed": "Vapnet är redan +5.",
      "notWorn": "Vapnet är inte slitet.",
      "brewCount": "Blanda två eller tre ingredienser.",
      "noRecipe": "Det blir ingen dryck av den blandningen.",
      "alreadyActive": "Den drycken gäller redan inför nästa strid.",
      "noRumors": "Bartendern har inga nya rykten just nu.",
      "hired": "Redan med i gillet.",
      "notHere": "Hjälten finns inte i tavernan i dag.",
      "soldOut": "Slut för veckan. Nytt lager om {days} dygn.",
      "brewTown": "{item} bryggs bara i {town}.",
      "unknown": "Det går inte."
    },
    "forge": {
      "craft": "Smid",
      "materials": "Materialförråd",
      "noMaterials": "Inga material ännu. De hittas i kistor, på vägarna och i dungeons, och marknaden säljer malm och kristaller.",
      "noRecipes": "Inga recept i den här gruppen.",
      "crafted": "Klang, klang! {item} ligger i förrådskistan.",
      "upgrade": "Uppgradera",
      "upgradeHelp": "Varje nivå ger +1 Mt och +5 % Crit. Från +4 krävs Månsilver, eller en diamant per nivå.",
      "gain": "+{plus}: Mt {mt}→{mt2}, Crit {crit}→{crit2}",
      "diamondUsed": "en diamant i stället för Månsilver",
      "maxed": "+5 (max)",
      "owner": "Bärs av {name}",
      "inConvoy": "I förrådskistan",
      "noWeapons": "Truppen har inga vapen att uppgradera.",
      "upgraded": "{item} är nu +{plus}. Smeden torkar svetten ur pannan.",
      "upgradedDiamond": "{item} är nu +{plus}. Diamanten smälte in i stålet.",
      "repair": "Laga",
      "durability": "Hållbarhet {uses}/{max}",
      "noWorn": "Alla vapen är hela. Smeden ser nästan besviken ut.",
      "repaired": "{item} är som ny igen ({gold})."
    },
    "market": {
      "bought": "{item} köpt för {gold}.",
      "sold": "{item} ×{qty} såld för {gold}.",
      "sellHelp": "Handlarna betalar halva priset, och för slitna vapen ännu mindre. Ädelstenar betalas fullt. Det som en hjälte bär säljs inte.",
      "each": "{gold}/st",
      "fullPrice": "Fullt pris",
      "nothingToSell": "Förrådskistan är tom, och det finns inga material att sälja."
    },
    "apothecary": {
      "brewTitle": "Brygd",
      "help": "Välj två eller tre ingredienser, eller brygg direkt ur receptboken nedan. En blandning som inte är ett recept kostar ingenting.",
      "slotsLabel": "Ingredienser i grytan",
      "emptySlot": "Tom plats {n}",
      "removeIngredient": "Ta bort {name}",
      "ingredients": "Ingredienser",
      "add": "Lägg i {name}",
      "noneLeft": "Inga {name} kvar.",
      "full": "Grytan rymmer tre ingredienser.",
      "pickTwo": "Välj minst två ingredienser.",
      "becomes": "Blir: {item} (avgift {gold}).",
      "unknownMix": "Okänd blandning. Prova och se!",
      "brew": "Brygg",
      "clear": "Töm",
      "fizzle": "{list} … det puttrar, luktar sjöbotten och blir ingenting. Ingredienserna är kvar.",
      "brewed": "{item} är klar och ligger i förrådskistan.",
      "brewedNew": "Första gången! {item} ligger i förrådskistan.",
      "shopTitle": "Apotekets hyllor"
    },
    "recipes": {
      "title": "Kända recept",
      "help": "Varje blandning ger en bestämd dryck. Tre ingredienser blir starka drycker, som bara apoteket kan brygga. Okända recept visas med frågetecken tills ni provat dem.",
      "count": "{n} / {max}",
      "unknown": "Okänt recept",
      "unknownSub": "{mix} ({n} ingredienser)"
    },
    "drinks": {
      "ale": {
        "name": "En bägare öl",
        "effect": "Ödets Tärning blir kritisk på 18–20 i nästa strid."
      },
      "brewer": {
        "name": "Bryggarens special",
        "effect": "+2 HP och +1 STR i nästa strid."
      },
      "mead": {
        "name": "Dvärgmjöd",
        "effect": "+1 laddning av Ödets Tärning, men −5 Avoid i nästa strid."
      },
      "rumor": {
        "name": "Fråga om rykten",
        "effect": "Bartendern berättar vad som sägs på vägarna."
      }
    },
    "bar": {
      "order": "Beställ",
      "ask": "Fråga",
      "help": "En dryck gäller hela truppen i nästa strid. Bara en dryck åt gången.",
      "current": "Inför nästa strid: {name}. En ny dryck ersätter den.",
      "activeNow": "gäller nästa strid",
      "ordered": "{name} på bordet! Det gäller hela truppen i nästa strid.",
      "orderedReplace": "{name} i stället för {old}. Det gäller hela truppen i nästa strid."
    },
    "game": {
      "help": "Krogspel om guld. Oddsen är rättvisa, men insatsen har ett tak och bordet stänger efter några rundor om dagen.",
      "sit": "Sätt er hos {name}",
      "othersTitle": "Krogspel i andra städer",
      "othersHelp": "De andra spelen väntar i sina städer, och öppnar när ni når dit i berättelsen."
    },
    "recruit": {
      "today": "I tavernan dag {day}",
      "help": "Ett nytt sällskap sitter i tavernan varje dygn. Rekryter går in i truppen om det finns plats, annars väntar de i reserven.",
      "hire": "Rekrytera ({gold})",
      "hired": "Med i gillet",
      "rarity": {
        "bronze": "Brons",
        "silver": "Silver",
        "gold": "Guld"
      },
      "intro": "{name}, {epithet} ({cls}), letar efter ett gille att slåss för.",
      "joined": "{name} skakar hand och ansluter till truppen ({gold}).",
      "joinedReserve": "{name} ansluter till gillet ({gold}). Den aktiva truppen är full, så {name} väntar i reserven."
    },
    "guild": {
      "mainQuestDone": "Alla fem sigillen är räddade. Gillet har aldrig haft så många besökare – eller ett så berömt tak.",
      "questTitle": "Uppdragstavlan",
      "mainQuest": "De fem sigillen:",
      "mainQuestText": "Kapitel {n}, {name} ({done}/{total}). {text} Nästa mål: {place}.",
      "rumorsTitle": "Rykten ni hört",
      "noRumors": "Inga rykten ännu. Fråga bartendern i tavernan.",
      "servicesTitle": "Gillet",
      "restHelp": "Övernatta i gillet: ett nytt dygn gryr och tavernan får nya gäster. I en vanlig säng vilar truppen upp sig till högst 75 % HP. Med fältskärens vård får alla hjältar full HP, även reserven.",
      "sleep": "Sova till gryningen ({gold})",
      "care": "Sova med vård ({gold})",
      "rested": "Truppen sover i gillets sovsal för {gold}. Dag {day} gryr, och vädret är {weather}.",
      "restedHurt": "Sängen läker upp till 75 % HP. Resten kräver fältskärens vård, en läkande dryck eller en helare.",
      "cared": "Fältskären lägger om alla sår för {gold}, och hela truppen har full HP. Dag {day} gryr, och vädret är {weather}.",
      "partyHelp": "Byt utrustning och hantera förrådskistan.",
      "campHelp": "Reserven bor i gillet: byt hjältar, träna, laga mat och lyssna på samtalen.",
      "openCamp": "Lägret och reserven",
      "openParty": "Truppen och förrådskistan"
    },
    "rumors": {
      "brew": "\"Mirella i Whisperfen fnissar om en brygd hon aldrig vågat göra. Den kräver gift från alla Mirewyrms huvuden, säger hon.\"",
      "poster": "\"I Highwatch sitter en affisch som spikats upp om och om igen. Någon har ritat en liten dolk i hörnet. Ingen vet vem.\"",
      "champion": "\"Zara var arenans mästare innan Kassim. Hon sitter fortfarande på läktaren ibland och väntar på någon som kan slå honom.\"",
      "stars": "\"Den gamle stjärnskådaren svär att en stjärna föll en natt – och aldrig landade. Han säger att den väntar på att sagan ska ta slut.\"",
      "irondeep": "\"Gruvarbetarna säger att Irondeep Caves är fulla av järnmalm. Och av banditer som gömmer sig för kylan.\"",
      "gems": "\"Ädelstenar köps alltid för fullt pris på marknaden. Diamanter, rubiner, safirer, smaragder: allt glittrar i handlarnas ögon.\"",
      "berries": "\"Apotekaren säger att två Hjärtbär blir en läkedryck. Men vad händer om man blandar i ett Daggbär?\"",
      "night": "\"Den som reser på natten slår sämre på resetärningen. Men tjuvar ser bättre i mörkret, sägs det.\"",
      "frostfall": "\"Bortom bergen ligger Frostfall Ruins. Ingen som gått dit under nivå 10 har kommit tillbaka och skrutit om det.\"",
      "smith": "\"Smeden kan ta ett vapen hela vägen till +5. Från +4 krävs Månsilver, men en diamant duger också.\"",
      "duskvault": "\"Långt bort i The Ashen Wastes ligger Duskvault. Bara för de allra modigaste, nivå 16 och uppåt. Någon sägs sitta fången där nere – och läsa.\"",
      "traders": "\"Handelsplatserna längs vägarna öppnar när karavanerna kommer tillbaka. Det dröjer, men de kommer.\"",
      "seals": "\"De gamla talar om fem sigill som håller något stort och hungrigt instängt. Ett av dem ska ha spruckit.\""
    },
    "gm": {
      "welcomeTown": {
        "dravkhar": "Välkomna till Dravkhar, det djupa städet! Dvärgarna har gjort i ordning gillet åt er. Och ölet.",
        "irondeep": "Irondeep! Gruvstaden luktar kol och järn. Marknaden har malm, och tavernan har Borgrim.",
        "sylvanor": "Sylvanor, staden i trädkronorna. Lyktorna lyser igen tack vare er. Gå försiktigt på hängbroarna.",
        "vaelzar": "Vael-Zar, obsidianstaden. Invånarna hälsar sina befriare – och Zahir väntar redan vid bägarna."
      },
      "welcome": [
        "Välkomna till Oakhaven! Smedjan, marknaden, tavernan och gillet. Välj en byggnad.",
        "Oakhaven, ljuva Oakhaven. Pip, lämna marknadsstånden i fred.",
        "Hemma igen! Smeden har redan tänt ässjan."
      ],
      "square": "Tillbaka på torget. Vart härnäst?",
      "enter": {
        "forge": "Smedjan! Smid nytt, uppgradera till +5 eller laga det som slitits.",
        "market": "Marknaden. Köp, sälj, och prova apotekets grytor.",
        "tavern": "Tavernan! Drycker inför nästa strid, rykten och nya ansikten.",
        "guild": "Gillet. Uppdragstavlan, rykten och sängar för trötta hjältar."
      },
      "tab": {
        "recipes": "Receptboken. Frågetecknen väntar på att någon ska våga prova.",
        "apothecary": "Apoteket. Lägg två eller tre ingredienser i grytan och se vad som händer.",
        "recruit": "Välj en hjälte i listan för att se vad hen går för.",
        "game": "Spelbordet! Marta delar ut korten. Rättvist spel, men inte gratis."
      }
    }
  },
  "camp": {
    "bondView": {
      "title": "Band",
      "howTactical": "Band växer i strid: bredvid varandra, läkning och gåvor, och när båda träffar samma fiende under samma tur. Vid lägerelden: visor och vila i reserven. Bonusen gäller när partnern står högst {n} rutor bort.",
      "howTable": "Band växer i strid: grannar vid bordet, läkning och gåvor, när båda träffar samma fiende under samma runda och när den ena skyddar den andra. Vid lägerelden: visor och vila i reserven. Bonusen gäller när partnern sitter högst {n} platser bort.",
      "empty": "Inga band ännu. Kämpa sida vid sida så växer de.",
      "noneWith": "Inget band än med: {list}.",
      "progress": "Band med {name}",
      "now": "Rank {rank} ger: {bonus}.",
      "next": "Rank {rank} ger: {bonus}.",
      "b": {
        "hit": "+{n} träff",
        "avoid": "+{n} undvikande",
        "damage": "+{n} skada",
        "def": "+{n} DEF",
        "crit": "+{n} krit",
        "shareFate": "delad Ödets Tärning"
      }
    },
    "toDungeon": "Tillbaka in i gångarna",
    "subDungeon": "{place} – vid trappan till våning {n}",
    "title": "Lägret",
    "sceneLabel": "Truppen runt elden",
    "scenePlaying": "Spelar {song}",
    "titleGarrison": "Gillets läger",
    "buffsLabel": "Förstärkningar",
    "tabsLabel": "Lägrets delar",
    "toGuild": "Tillbaka till gillet",
    "breakCamp": "Bryt lägret",
    "rest": "Vila",
    "battles": "{n} vunna strider",
    "battlesOne": "1 vunnen strid",
    "days": "{n} dygn",
    "daysOne": "1 dygn",
    "tabs": {
      "party": "Truppen",
      "songs": "Visor",
      "cook": "Mat",
      "brew": "Brygd",
      "talks": "Samtal"
    },
    "chips": {
      "drink": "Dryck: {name}",
      "meal": "Måltid: {name}",
      "song": "Visa: {name}"
    },
    "effect": {
      "fate": "+{n} laddning av Ödets Tärning",
      "regen": "+{n} HP per tur",
      "regenPct": "läker {n} % per tur"
    },
    "reasons": {
      "missing": "Hjälten finns inte.",
      "inParty": "Hjälten är redan i truppen.",
      "onErrand": "Hjälten är ute på ärende.",
      "partyFull": "Truppen är full (högst {max}).",
      "notInParty": "Hjälten är inte i truppen.",
      "lastHero": "Truppen behöver minst en hjälte.",
      "notReserve": "Bara hjältar i reserven kan göra det.",
      "unknown": "Det går inte.",
      "errandsFull": "Högst {max} hjältar kan vara ute på ärenden samtidigt.",
      "notOnErrand": "Hjälten är inte ute på ärende.",
      "noMusician": "Ingen i lägret kan spela.",
      "songLevel": "Visan kräver en musiker på nivå {level}.",
      "alreadyActive": "Den visan spelas redan.",
      "sangToday": "{name} har redan spelat i dag. Vila till nästa dygn.",
      "pickMain": "Välj kött eller fisk först.",
      "materials": "Det saknas: {list}.",
      "alreadyAte": "Truppen har precis ätit. Vila en stund först.",
      "convoyFull": "Förrådskistan är full."
    },
    "party": {
      "inParty": "I truppen",
      "onErrand": "{errand} (kvar: {n})",
      "training": "Tränar ({pct} %)",
      "trainingDone": "Tränar",
      "resting": "Vilar",
      "toReserve": "Till reserven",
      "toParty": "Till truppen",
      "rest": "Vila",
      "train": "Träna",
      "recall": "Kalla hem",
      "nextSkill": "Nästa lägerskill: {skill} ({pct} %)",
      "meterLabel": "Träning mot {skill}",
      "trainHelp": "Tränar: får en fjärdedel av stridens XP och fyller mätaren med 20 % per vunnen strid. Läker 25 % HP per vunnen strid, upp till 75 %.",
      "restHelp": "Vilar: läker 25 % HP per vunnen strid, ända upp till full HP, och knyter band (+1 support per vunnen strid) med andra som vilar. Välj Träna för XP och lägerskills.",
      "allSkills": "Alla lägerskills är upplärda. Träningen ger fortfarande XP.",
      "errandsTitle": "Ärenden",
      "errandCount": "{n} / {max} ute",
      "forager": "hittar 50 % mer",
      "send": "Skicka",
      "bonds": "Band: {list}",
      "activeTitle": "Aktiva truppen",
      "reserveTitle": "Reserven",
      "noReserve": "Ingen i reserven ännu. Fler hjältar finns i tavernan i Oakhaven.",
      "newsTitle": "Nytt i lägret",
      "joined": "{name} går med i truppen.",
      "benched": "{name} går till reserven.",
      "startsTraining": "{name} börjar träna.",
      "startsResting": "{name} vilar vid elden.",
      "sent": "{name} ger sig av: {errand}. Tillbaka efter {battles}.",
      "recalled": "{name} kallas hem i förtid och kommer tomhänt."
    },
    "errands": {
      "herbs": {
        "name": "Plocka örter och bär",
        "desc": "Örter och bär till bryggning och matlagning."
      },
      "hunt": {
        "name": "Jaga",
        "desc": "Kött till lägrets gryta."
      },
      "fish": {
        "name": "Fiska",
        "desc": "Fisk till lägrets gryta."
      },
      "ore": {
        "name": "Bryta malm",
        "desc": "Järnmalm till smedjan och lite guld."
      },
      "trade": {
        "name": "Handla i byarna",
        "desc": "Säljer överskott och kommer hem med guld."
      }
    },
    "log": {
      "skill": "Dag {day}: {name} lärde sig {skill} på träningen.",
      "rank": "Dag {day}: {a} och {b} når rank {rank}.",
      "errand": "Dag {day}: {name} kom hem ({errand}) med {finds}.",
      "nothing": "ingenting"
    },
    "songs": {
      "help": "En musiker i lägret kan spela en visa per dygn. Visan gäller hela truppen i {battles} eller {days}, det som kommer först. En ny visa ersätter den gamla.",
      "musicians": "Musiker: {list}",
      "noMusicians": "Ingen i lägret kan spela. Musiker kan rekryteras längs vägen.",
      "player": "{name} spelar",
      "needs": "kräver en musiker på nivå {level}",
      "activeNow": "spelas nu, {battles} eller {days} kvar",
      "play": "Spela",
      "played": "{name} spelar {song}. Truppen lyssnar.",
      "playedReplace": "{name} spelar {song}. Den ersätter {old}.",
      "reaction": "{name} sjunger med: +{n} support med {player}.",
      "hymn": {
        "name": "Gryningshymnen",
        "effect": "+2 DEF och +2 RES"
      },
      "lullaby": {
        "name": "Vaggvisa för trötta vandrare",
        "effect": "Läker 15 % av max-HP i början av varje egen tur"
      },
      "march": {
        "name": "Marschvisan",
        "effect": "+1 MOVE och +5 AVOID"
      },
      "ballad": {
        "name": "Balladen om de fem sigillen",
        "effect": "+1 laddning av Ödets Tärning och +5 CRIT"
      }
    },
    "dishes": {
      "venison": "Hjortstek",
      "boar": "Vildsvinsgryta",
      "fowl": "Grillad fågel",
      "trout": "Stekt öring",
      "salmon": "Rökt lax",
      "eel": "Ålsoppa"
    },
    "sides": {
      "herbs": "örter",
      "heartberry": "hjärtbärssås",
      "dewberry": "daggbärskompott",
      "bitterberry": "bitterbärschutney",
      "emberberry": "glödbärsglaze",
      "shadeberry": "skuggbärssylt"
    },
    "cook": {
      "help": "Laga en måltid av kött eller fisk, gärna med ett tillbehör. Den gäller hela truppen i nästa strid och äts upp vid seger.",
      "current": "Truppen har ätit {dish}: {effect}. En ny måltid ersätter den.",
      "potTitle": "Grytan",
      "slot": {
        "main": "Kött eller fisk",
        "side": "Tillbehör"
      },
      "empty": {
        "main": "Tom plats för kött eller fisk",
        "side": "Tom plats för tillbehör"
      },
      "remove": "Ta bort {name}",
      "preview": "{dish}: {effect}",
      "pickMain": "Välj kött eller fisk.",
      "cook": "Laga",
      "clear": "Töm",
      "mainsTitle": "Kött och fisk",
      "sidesTitle": "Tillbehör (valfritt)",
      "where": "Kött och fisk köps på marknaden i Oakhaven. Jakt och fiske från reserven fyller också på.",
      "noneLeft": "Inga {name} kvar.",
      "dishWith": "{dish} med {side}",
      "cooked": "{dish} puttrar över elden. Truppen äter sig stark inför nästa strid.",
      "cookedReplace": "{dish} ersätter förra måltiden. Truppen äter sig stark inför nästa strid."
    },
    "brew": {
      "title": "Lägerbryggning",
      "help": "Vid elden går det att brygga standarddrycker av två ingredienser, utan avgift. Starka drycker med tre ingredienser och städernas specialiteter kräver ett apotek.",
      "pickTwo": "Välj två ingredienser.",
      "full": "Grytan är full. Ta bort en ingrediens först.",
      "becomes": "Blir: {item}",
      "known": "Kända recept (två ingredienser)",
      "noneKnown": "Inga recept ännu. Prova dig fram!"
    },
    "talks": {
      "help": "När två hjältar når en ny rank sätter de sig vid elden och pratar. Banden ger bonusar i strid när de står högst två rutor ifrån varandra.",
      "talksTitle": "Samtal vid elden",
      "none": "Inga samtal ännu. Band knyts i strid och i reserven.",
      "title": "{a} och {b} (rank {rank})",
      "new": "Nytt samtal",
      "heard": "Hört",
      "listen": "Lyssna",
      "again": "Lyssna igen",
      "hide": "Dölj",
      "bondsTitle": "Band",
      "noBonds": "Inga band ännu.",
      "toNext": "{points} poäng, rank {rank} vid {need}",
      "maxed": "{points} poäng, högsta rank",
      "rankLabel": "Rank {rank}",
      "noRank": "Ingen rank än",
      "bonusHelp": "C: +5 HIT och +5 AVOID. B: dessutom +1 skada och +1 DEF. A: dessutom +10 CRIT och delad Ödets Tärning.",
      "rankUp": "{a} och {b} når rank {rank}!",
      "newCount": "{n} nya samtal",
      "lines": {
        "c_funny": {
          "a": "{b}, vet du varför skelett aldrig slåss? De har inte magen för det.",
          "b": "Jag låtsas att jag inte hörde det, {a}. Men jag log nog lite."
        },
        "c_grumpy": {
          "a": "Sluta nynna, {b}. Vissa av oss försöker sura i lugn och ro.",
          "b": "Då nynnar jag tystare. Du får sura i takt."
        },
        "c_greedy": {
          "a": "Hörde du klirret, {b}? Banditerna tappade en hel börs. Vi delar sextio–fyrtio?",
          "b": "Femtio–femtio, {a}. Och jag räknar själv."
        },
        "c_kind": {
          "a": "Du ser frusen ut, {b}. Ta min filt, jag sitter närmast elden ändå.",
          "b": "Tack, {a}. Ingen har gjort så för mig på länge."
        },
        "c_proud": {
          "a": "Såg du mitt hugg i dag, {b}? Rena läroboken.",
          "b": "Jag såg det. Jag såg också att du snubblade efteråt."
        },
        "c_calm": {
          "a": "Lyssna, {b}. Hör du vinden i trädtopparna? I morgon blir det klart väder.",
          "b": "Jag hör bara min mage, {a}. Men jag litar på dig."
        },
        "c_energetic": {
          "a": "{b}! Är du vaken? Jag kan inte sova. Ska vi springa ett varv runt lägret?",
          "b": "Det är mitt i natten, {a}. … Ett varv. Bara ett."
        },
        "c_element": {
          "a": "Känner du det också, {b}? Samma kraft rör sig i oss båda.",
          "b": "Ja. Som två lågor från samma eld."
        },
        "c_any": {
          "a": "Vi har slagits sida vid sida ett tag nu, {b}.",
          "b": "Det har vi. Fortsätt gärna täcka min vänstra sida, {a}."
        },
        "b_loyal": {
          "a": "Vad som än händer, {b}, står jag kvar. Det är ett löfte.",
          "b": "Jag vet, {a}. Det är därför jag vågar kliva fram."
        },
        "b_clumsy": {
          "a": "Förlåt för i dag, {b}. Det var min sköld som slog dig i huvudet.",
          "b": "Det var tredje gången, {a}. Jag börjar se det som en hälsning."
        },
        "b_smart": {
          "a": "Jag har räknat på det, {b}. Står vi nära varandra täcker vi varandras svagheter.",
          "b": "Jag förstod hälften, {a}. Men jag ställer mig där du säger."
        },
        "b_mysterious": {
          "a": "Det finns saker om mig du inte vet, {b}. Kanske berättar jag en dag.",
          "b": "Ta den tid du behöver, {a}. Jag går ingenstans."
        },
        "b_fierce": {
          "a": "Ingen rör dig så länge jag andas, {b}. Hör du det?",
          "b": "Hela lägret hörde det, {a}. Men tack."
        },
        "b_naive": {
          "a": "{b}, tror du att banditerna också har mammor som väntar på dem?",
          "b": "… Det har jag aldrig tänkt på, {a}. Nu kommer jag inte kunna sova."
        },
        "b_sarcastic": {
          "a": "Fantastisk plan i dag, {b}. Särskilt delen där vi nästan dog.",
          "b": "Men vi dog inte, {a}. Det kallar jag en lyckad plan."
        },
        "b_element": {
          "a": "När vi slåss nära varandra blir min kraft starkare, {b}. Har du också märkt det?",
          "b": "Varje gång. Som om elementet känner igen oss."
        },
        "b_any": {
          "a": "Jag litar på dig, {b}. Det säger jag inte till vem som helst.",
          "b": "Detsamma, {a}. Din rygg är min."
        },
        "a_noble": {
          "a": "När allt det här är över vill jag att du står vid min sida i Oakhavens hall, {b}.",
          "b": "Jag står där, {a}. Om de serverar mat efteråt."
        },
        "a_protective": {
          "a": "Om något händer dig, {b}, förlåter jag mig aldrig.",
          "b": "Då ser vi till att inget händer, {a}. Tillsammans."
        },
        "a_greedy": {
          "a": "Jag har tänkt, {b}. Allt guld i världen är inte värt hälften så mycket som du.",
          "b": "Hälften så mycket? {a}, det är det finaste du någonsin sagt."
        },
        "a_grumpy": {
          "a": "Du är irriterande, {b}. Du är också den enda jag vill ha bredvid mig när det blir mörkt.",
          "b": "Det där var nästan en komplimang, {a}. Jag skriver upp det."
        },
        "a_funny": {
          "a": "Lova en sak, {b}. Om jag faller: säg att jag var lång och stilig.",
          "b": "Du faller inte, {a}. Och jag ljuger inte för spelledaren."
        },
        "a_stoic": {
          "a": "Jag säger inte mycket, {b}. Men jag ser allt du gör för oss.",
          "b": "Det räcker, {a}. Det har alltid räckt."
        },
        "a_element": {
          "a": "Vår kraft flyter ihop nu, {b}. Behöver du mitt öde, så ta det.",
          "b": "Och mitt är ditt, {a}. Tärningen rullar för oss båda."
        },
        "a_any": {
          "a": "Vi har gått igenom mycket, {b}. Jag är glad att det var med dig.",
          "b": "Jag också, {a}. Vart vägen än leder."
        },
        "aldric_aurelia_C": {
          "a": "{b}, vi kunde öva ihop i morgon. Som när vi var små.",
          "b": "När vi var små välte du vapenstället över mig, {a}. Men visst. Håll avstånd."
        },
        "aldric_aurelia_B": {
          "a": "Jag har aldrig sagt det, men jag är stolt över dig, syster.",
          "b": "… Ta inte ut segern i förskott, bror. Men tack."
        },
        "aldric_aurelia_A": {
          "a": "Pumporna var inte mitt fel, {b}. Det var hästens.",
          "b": "Jag vet, {a}. Det var jag som släppte ut hästen."
        },
        "elowen_malakor_C": {
          "a": "{b}, du äter ingenting. Vill du ha lite av min soppa?",
          "b": "Mörkrets mästare äter inte soppa. … Är det rotsaker i den?"
        },
        "elowen_malakor_B": {
          "a": "Jag har bett för dig varje kväll, {b}.",
          "b": "Det märks. Min gamla förbannelse har börjat nynna psalmer."
        },
        "elowen_malakor_A": {
          "a": "Du är inte den du var, {b}. Du är en av oss nu.",
          "b": "Då är det bäst att jag förtjänar det, {a}. Ljus och mörker, sida vid sida."
        }
      }
    },
    "gm": {
      "dungeon": "Ett kort läger vid trappan. Vila, laga mat eller byt hjältar – sedan väntar nästa våning.",
      "first": "Lägret! Här vilar reserven, här lagar vi mat och här sjunger vi. Och här pratar hjältarna med varandra, när de väl kommit överens.",
      "welcome": [
        "Elden sprakar. Vad gör truppen i kväll?",
        "Tältduken fladdrar. Pip har redan hittat något ätbart.",
        "Lägerelden brinner. Dags att byta folk i truppen?"
      ],
      "garrison": "Gillets bakgård fungerar som läger. Reserven tränar och vilar här.",
      "talks": "Det pratas vid elden. Nya samtal väntar under Samtal: {n}.",
      "tab": {
        "party": "Byt hjältar mellan truppen och reserven. Reserven tränar, vilar eller går på ärenden.",
        "songs": "En visa per dygn. Välj med omsorg.",
        "cook": "Kött eller fisk, och kanske ett tillbehör.",
        "brew": "Två ingredienser, ingen avgift.",
        "talks": "Lyssna på vad hjältarna har att säga varandra."
      }
    }
  },
  "tavernGames": {
    "amountMat": "{n} {name}",
    "kicker": "{place} · mot {name}",
    "you": "Ni",
    "yourDice": "Era tärningar: {dice}",
    "rounds": "Rundor i dag: {n}/{max}",
    "cap": "Maxinsats: {amount}",
    "have": "Ni har: {amount}",
    "currency": "Satsa",
    "gold": "Guld",
    "stake": "Insats",
    "stakeLess": "Minska insatsen",
    "stakeMore": "Öka insatsen",
    "stakeMax": "Max",
    "stakeMaxAria": "Högsta insatsen: {amount}",
    "play": "Spela om {amount}",
    "again": "Ny runda om {amount}",
    "pickStake": "Välj insats och sätt er vid bordet.",
    "reasons": {
      "currency": "Det går inte att satsa det här vid bordet.",
      "noRounds": "{name} har spelat klart för i dag. Kom tillbaka i morgon.",
      "poor": "Ni har inte råd med minsta insatsen ({amount}).",
      "stake": "Den insatsen går inte. Välj en annan."
    },
    "result": {
      "win": "Vinst! Ni får {amount}.",
      "lose": "Förlust. Insatsen ({amount}) stannar på bordet.",
      "push": "Oavgjort. Ni får tillbaka {amount}."
    },
    "bonus": "Och en {item} på köpet!",
    "rulesTitle": "Regler",
    "fair": "Rättvisa odds: bordet har ingen husfördel. Insatsen har ett tak som växer med truppens nivå, och varje spel har {max} rundor per dygn.",
    "leave": "Lämna bordet",
    "leaveForfeit": "Ge upp och gå",
    "forfeitConfirm": "Rundan pågår. Lämnar ni bordet nu är insatsen ({amount}) förlorad, och {name} skrattar hela vägen till banken. Lämna ändå?",
    "forfeited": "Ni reser er från bordet. Insatsen stannar där.",
    "games": {
      "hilo": {
        "name": "Hi-Lo",
        "short": "{name} vänder kort ur en vanlig kortlek. Gissa om nästa kort är högre eller lägre, och ta hem potten innan turen tar slut.",
        "rules": "Marta vänder ett kort. Gissa om nästa kort är högre eller lägre (ess är 1 och kung 13, lika valör förlorar). Varje rätt gissning multiplicerar potten med oddsen: ju osannolikare gissning, desto större vinst. Ta hem potten när ni vill efter minst en rätt gissning. Högst fem gissningar, och potten kan bli högst tio gånger insatsen.",
        "greet": [
          "Sätt er, sätt er. Korten biter inte. Det gör bara jag.",
          "Ny kortlek, nya chanser. Vad satsar ni?",
          "Hi-Lo, kära gäster. Enkelt att lära, svårt att sluta."
        ],
        "deal": [
          "Första kortet. Högre eller lägre?",
          "Så där. Nu är det er tur att tänka.",
          "Leken är blandad. Lycka till."
        ],
        "right": [
          "Rätt igen! Vågar ni en till?",
          "Turen är med er. Hur länge?",
          "Snyggt. Potten växer."
        ],
        "playerWins": [
          "Väl spelat. Ta pengarna innan jag ångrar mig.",
          "Ni vet när man ska sluta. Det är sällsynt.",
          "Hm. Jag blandar bättre nästa gång."
        ],
        "playerLoses": [
          "Synd! Korten är nyckfulla.",
          "Det var nära. Nästan.",
          "Leken ger, leken tar."
        ],
        "push": [
          "Oavgjort."
        ]
      },
      "liars": {
        "name": "Liar's Dice",
        "short": "Tärningsbluff med dvärgarna om guld och malm. Bjud, höj eller ropa Lögn!",
        "rules": "Ni och Borgrim har fem tärningar var, gömda under bägaren. Ettor är joker och räknas som vilken valör som helst. Bjud på hur många tärningar av en valör (2–6) det minst finns på hela bordet. Varje nytt bud måste vara högre: fler tärningar, eller lika många av en högre valör. Tror ni att budet är falskt ropar ni Lögn! Då visas alla tärningar, och den som hade fel förlorar handen. Den som först vinner två händer vinner rundan och får dubbla insatsen.",
        "greet": [
          "Ha! En ytbo vid bluffbordet. Sätt dig, och håll händerna där jag ser dem.",
          "Guld eller malm, det gör mig detsamma. Jag tar båda.",
          "Mina tärningar ljuger aldrig. Det gör bara jag."
        ],
        "deal": [
          "Skaka bägaren. Ingen tjuvkikar.",
          "Tärningarna är slagna. Låt oss se vem som ljuger bäst.",
          "Bägarna ner. Nu börjar det roliga."
        ],
        "bids": [
          "Din tur, ytbo.",
          "Nå? Höj eller ropa.",
          "Jag ljuger inte. Kanske."
        ],
        "handWon": [
          "Ha! Skägget vet bäst.",
          "En hand till mig. Fortsätter vi?",
          "Du blinkade. Jag såg det."
        ],
        "handLost": [
          "Grr. Den handen var din.",
          "Hmpf. Tur, inget annat.",
          "Bra syn. För en ytbo."
        ],
        "playerWins": [
          "Fan ta det! Ta ditt byte, och kom tillbaka så jag får revansch.",
          "Du ljuger som en dvärg. Det är beröm.",
          "Ha! Väl spelat. Nästa gång blir annorlunda."
        ],
        "playerLoses": [
          "Guldet stannar i berget, som det ska.",
          "Bluffa mot en dvärg? Modigt. Dumt, men modigt.",
          "Tack för malmen, ytbo."
        ],
        "push": [
          "Oavgjort."
        ]
      },
      "fey": {
        "name": "Fey Dice",
        "short": "Tärningspoker med alverna om guld och örter. Bygg par, triss, kåk och stege.",
        "rules": "Slå fem tärningar. Håll de ni vill ha och slå om resten, högst två gånger. Sedan slår Faenwyn sin hand på samma sätt. Bästa hand vinner dubbla insatsen, och lika hand ger tillbaka insatsen. Händerna från lägst till högst: ingenting, par, två par, triss, stege, kåk, fyrtal och femtal. Vinner ni med femtal får ni dessutom en Runsten.",
        "greet": [
          "Tärningar är som löv i vinden. Låt oss se vart de blåser.",
          "Välkommen under träden. Satsa med ett lätt hjärta.",
          "Fem tärningar, två andetag. Sedan talar ödet."
        ],
        "deal": [
          "Tärningarna har talat. Vilka lyssnar ni på?",
          "Håll det som glittrar och släpp resten.",
          "Ett första kast. Skogen väntar."
        ],
        "playerWins": [
          "Vackert. Skogen ler mot er i kväll.",
          "Ni läste tärningarna som en saga.",
          "Tag er vinst, och må örterna växa."
        ],
        "playerLoses": [
          "Löven föll åt mitt håll den här gången.",
          "Ödet är en slingrande stig.",
          "Kanske nästa måne."
        ],
        "push": [
          "Lika. Skogen kan inte bestämma sig.",
          "Två händer i balans. Insatsen går hem."
        ]
      },
      "cups": {
        "name": "Bägarspelet",
        "short": "Håll koll på tärningen under bägarna. Ödets Tärning kan avslöja fusket.",
        "rules": "Zahir gömmer en tärning under en av tre bägare och flyttar runt dem. Välj rätt bägare och få tre gånger insatsen. En gång per dygn kan ni slå Ödets Tärning (D20) för att se igenom fusket: 10–17 lyfter en tom bägare och 18–20 avslöjar var tärningen ligger. En 1:a ger ingenting. Pip i truppen ger +3 på slaget.",
        "greet": [
          "Kom närmare, kom närmare! Tre bägare, en tärning, oändliga möjligheter.",
          "Snabbare än ögat, säger de. Snabbare än ödet, säger jag.",
          "Ah, en klok resenär. Följ tärningen, om ni kan."
        ],
        "deal": [
          "Höger, vänster, mitten, höger... Var är den nu?",
          "Snabba händer, ärliga hjärtan. Nåja. Snabba händer i alla fall.",
          "Bägarna står still. Välj."
        ],
        "fateNothing": [
          "Ödet blundar i kväll.",
          "Ha! Tärningen ser inget."
        ],
        "fateCaught": [
          "Vad? Vem har lärt er det tricket?",
          "Hm. Ödet har skarpa ögon."
        ],
        "playerWins": [
          "Skarpa ögon! Ta vinsten, och säg inget till mina andra kunder.",
          "Ni följde tärningen hela vägen. Imponerande.",
          "Ödet ler mot er. Inte mot mig."
        ],
        "playerLoses": [
          "Åh, så nära. Den låg här hela tiden.",
          "Snabbare än ögat, som sagt.",
          "Bättre lycka nästa gång, vän."
        ],
        "push": [
          "Oavgjort."
        ]
      }
    },
    "hilo": {
      "ranks": {
        "1": "ess",
        "11": "knekt",
        "12": "dam",
        "13": "kung"
      },
      "ranksShort": {
        "1": "E",
        "11": "Kn",
        "12": "D",
        "13": "K"
      },
      "suits": {
        "spades": "spader",
        "hearts": "hjärter",
        "diamonds": "ruter",
        "clubs": "klöver"
      },
      "card": "{suit} {rank}",
      "deck": "Leken: {n}",
      "history": "Dragna kort",
      "lost": "Potten är förlorad",
      "pot": "Pott: {amount} (×{mult}) · gissning {n}/{max}",
      "higher": "Högre",
      "lower": "Lägre",
      "noWin": "{dir} kan inte vinna med det här kortet.",
      "odds": "{pct} % · pott {amount}",
      "oddsAria": "{dir}: {pct} procents chans, potten blir {amount}",
      "cashOut": "Ta hem {amount}",
      "cashFirst": "Gissa rätt minst en gång innan ni tar hem potten.",
      "first": "Insats {stake}. Första kortet är {card}. Högre eller lägre?",
      "drew": "Nästa kort: {card}.",
      "right": "Rätt! Potten är nu {amount}. Gissa igen eller ta hem den.",
      "maxed": "Potten har nått taket och tas hem.",
      "allGuesses": "Fem rätt i rad! Potten tas hem."
    },
    "liars": {
      "bid": "{q} {face}",
      "bidOne": "{q} {face}",
      "faces": {
        "2": "tvåor",
        "3": "treor",
        "4": "fyror",
        "5": "femmor",
        "6": "sexor"
      },
      "face": {
        "2": "tvåa",
        "3": "trea",
        "4": "fyra",
        "5": "femma",
        "6": "sexa"
      },
      "score": "Ni {me} – {them} {name}",
      "hiddenDice": "{name}s tärningar, dolda",
      "bidsLabel": "Senaste buden",
      "counted": "{n} {face} på bordet",
      "quantity": "Antal",
      "qLess": "Färre tärningar",
      "qMore": "Fler tärningar",
      "faceLabel": "Valör",
      "raise": "Bjud {bid}",
      "invalid": "Budet måste vara högre än {bid}: fler tärningar, eller lika många av en högre valör.",
      "call": "Lögn!",
      "nothingToCall": "Det finns inget bud att ropa lögn på än.",
      "callAria": "Lögn! Ni tror inte att det finns {bid}",
      "next": "Nästa hand",
      "oppCalls": "{name} ropar Lögn! på ert bud {bid}.",
      "oppBids": "{name} bjuder {bid}.",
      "oppOpens": "Insats {stake}. {name} börjar.",
      "youOpen": "Insats {stake}. Era tärningar: {dice}. Ni börjar budgivningen.",
      "youOpenNext": "Ny hand. Era tärningar: {dice}. Ni börjar.",
      "youCall": "Ni ropar Lögn! på {bid}.",
      "reveal": "Det fanns {n} {face}.",
      "handYou": "Ni vinner handen!",
      "handThem": "{name} vinner handen."
    },
    "fey": {
      "hands": {
        "nothing": "ingenting",
        "pair": "par",
        "twoPair": "två par",
        "three": "triss",
        "straight": "stege",
        "fullHouse": "kåk",
        "four": "fyrtal",
        "five": "femtal"
      },
      "keepDie": "Tärning {n}: {v}. Håll",
      "kept": "Håll",
      "rerollsLeft": "Omslag kvar: {n}",
      "reroll": "Slå om ({n} kvar)",
      "noRerolls": "Inga omslag kvar. Stå med handen.",
      "allKept": "Ni håller alla tärningar. Släpp någon för att slå om, eller stå.",
      "suggest": "Spelledarens förslag",
      "stand": "Stå",
      "rolled": "Insats {stake}. Ni slår {dice}: {hand}. Välj tärningar att hålla.",
      "rerolled": "Ni slår om: {dice}, {hand}. {n} omslag kvar.",
      "suggestStand": "Spelledaren: den handen är färdig. Stå!",
      "suggested": "Spelledaren föreslår att ni håller {dice} och slår om resten.",
      "compare": "Er hand: {mine}. {name} slår {dice}: {theirs}."
    },
    "cups": {
      "cup": "Bägare {n}",
      "empty": "tom",
      "peek": "Ödets Tärning såg tärningen här",
      "dieHere": "tärningen låg här",
      "pick": "Välj bägare {n}",
      "cupsLabel": "Bägarna",
      "fateChip": "Ödets Tärning: {roll} ({total})",
      "fate": "Slå Ödets Tärning (1 gång per dygn)",
      "fatePip": "Slå Ödets Tärning (+3 Pip)",
      "fateDone": "Ödets Tärning är redan slagen i den här rundan.",
      "fateUsed": "Ödets Tärning är slagen för i dag. Den laddas igen i morgon.",
      "howPick": "Välj en bägare på bordet.",
      "shuffled": "Insats {stake}. Zahir flyttar runt bägarna. Var är tärningen?",
      "fateResult": {
        "nothing": "Ödets Tärning: {roll} (totalt {total}). Inget avslöjas.",
        "hint": "Ödets Tärning: {roll} (totalt {total}). Zahirs hand slinter, och bägare {n} visar sig vara tom.",
        "reveal": "Ödets Tärning: {roll} (totalt {total}). Ni ser precis var tärningen hamnade!"
      },
      "found": "Bägare {n}: där är tärningen!",
      "missed": "Bägare {n} är tom. Tärningen låg under bägare {ball}."
    }
  },
  "confirm": {
    "title": "Bekräfta"
  },
  "recipes": {
    "title": "Receptbok",
    "help": "Alla recept och hur många bär du har av varje. Standarddrycker bryggs i alla städer; varje stad har dessutom en egen specialitet. Bär köps i apoteket och hittas på ärenden från lägret.",
    "helpCamp": "Alla recept och hur många bär du har av varje. Vid elden bryggs standarddrycker av två ingredienser; resten kräver ett apotek i staden.",
    "readyCount": "{n} av {max} kan bryggas",
    "enough": "Räcker till {n}",
    "missing": "Saknas: {list}",
    "needLabel": "Ingredienser",
    "brew": "Brygg",
    "cityOnly": "Kräver stadens apotek",
    "onlyIn": "Bryggs bara i {town}",
    "specialty": "Stadens specialitet",
    "specialtyOf": "Specialitet i {town}"
  },
  "soundPrompt": {
    "title": "Ljud",
    "text": "Fates of Eldoria har musik och ljudeffekter. Vill du spela med ljud?",
    "on": "Ljud på",
    "off": "Ljud av",
    "note": "Volymen ändrar du när som helst under Inställningar.",
    "saidOn": "Ljudet är på.",
    "saidOff": "Ljudet är av."
  },
  "common": {
    "close": "Stäng",
    "done": "Klar",
    "yes": "Ja",
    "no": "Nej",
    "cancel": "Avbryt",
    "confirm": "Bekräfta",
    "back": "Tillbaka",
    "loading": "Laddar …"
  },
  "footer": {
    "version": "Version",
    "offlineReady": "Spelet är nu sparat för offline-spel."
  }
};
