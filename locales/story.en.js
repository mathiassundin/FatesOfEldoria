/* English story texts: the opening intro, the prologue battles and their dialogue.
   Names are never translated (design decision 10). Each dialogue line has a speaker (who):
   gm = the Game Master, a hero id or an enemy id. The intro pages have a background
   scene (assets/scenes/<scene>.png), a title and a text. Loaded after en.js. */
Object.assign(window.FOE.locales.en, {
  "story": {
    "epilogue": [{"scene": "ashen_wastes_scene", "title": "The Fifth Seal", "text": "When Osric Vane falls, the fire in the Seal goes out, and the stone cools to a dull, safe glow. One by one the ash storms settle. For the first time in months, the stars can be seen over the wastes."}, {"scene": "worldmap_eldoria", "title": "Eldoria Breathes", "text": "Five Seals hold once more. The roads grow safer, the beasts retreat to the mountains and the bandits to the taverns, where they tell exaggerated tales of a party that could not be stopped."}, {"scene": "bg_oakhaven", "title": "The Guild", "text": "In Oakhaven, people queue outside the Adventurers' Guild. The ledger fills with new names, new quests and the odd complaint about the leaking roof. Aldric fixes it. Almost."}, {"scene": "tavern_oakhaven", "title": "The Evening", "text": "At the tavern, the party raises their cups. Aldric tells the story of the pumpkins again, and this time everyone laughs – even the king, they say, when he hears it."}, {"scene": "elderwoods_scene", "title": "The Game Master", "text": "So ends the tale of the five Seals. But Eldoria is wide: the dungeons wait, the arena has a champion's title to defend, and the bounty boards fill every morning. And sometimes, on a clear night, a star falls that never lands. The dice are still on the table. Play on whenever you like."}],
    "credits": [{"scene": "title_menu", "title": "Fates of Eldoria", "text": "A tactical fantasy RPG with dice, five Seals and a Game Master who never tires of pumpkin jokes."}, {"scene": "guild_oakhaven", "title": "Made by", "text": "Idea, game design and concept art: the game's creator. Code, texts and the music (written in code) were made step by step together with Claude by Anthropic."}, {"scene": "camp_scene", "title": "Thanks", "text": "Thank you for playing. Thanks to every hero who fell in Classic, every natural 1 and everyone who read the game guide. And thanks to the pumpkins. They know what they did."}],
    "chapters": {
      "1": {
        "name": "The Sunken Seal",
        "text": "Elowen's map points to an old shrine in the marsh by Whisperfen. Cultists serving the Master are already marching through The Elderwoods."
      },
      "2": {
        "name": "The Iron Seal",
        "text": "The pass to The Wild Peaks is open again. Deserters in the Master's pay besiege the dwarves' hold, and something stirs deep beneath the mines."
      },
      "3": {
        "name": "The Seal Beneath the Guild",
        "text": "The third Seal lies closer than anyone thought: in The Green Realm, beneath the party's own roof. And someone in Highwatch is selling secrets."
      },
      "4": {
        "name": "The Ash Seal",
        "text": "The ash storms have died down and the road into The Ashen Wastes is open. Wyvern riders wait there, along with the black gates of Vael-Zar and the fourth Seal."
      },
      "5": {
        "name": "The Last Seal",
        "text": "Osric Vane, the Master, has set out for the volcano to break the last Seal. This is the end of the tale – one way or another."
      }
    },
    "intro": [
      {
        "scene": "worldmap_eldoria",
        "title": "Eldoria",
        "text": "Eldoria is a land of green valleys, wild peaks, ancient forests and smouldering wastes. For three hundred years it has known peace – thanks to the five Seals, ancient stones that hold back the darkness beneath the world. No one remembers exactly where they lie. That was the whole point."
      },
      {
        "scene": "ashen_wastes_scene",
        "title": "The Stirring",
        "text": "This spring, something has changed. Ash storms roll out of the Wastes, beasts roam where they never roamed before, and the roads swarm with bandits. In the taverns people whisper about a hooded figure known only as the Master, who pays in gold for old maps – and for anyone who knows where the Seals are hidden."
      },
      {
        "scene": "bg_oakhaven",
        "title": "Oakhaven",
        "text": "In the market town of Oakhaven stands the Adventurers' Guild: a creaky hall with a leaky roof and a ledger full of jobs nobody has taken. Its last member on active duty is Sir Aldric – once captain of the royal guard, until a parade, a nervous horse and the king's prize-winning pumpkin patch ended his career."
      },
      {
        "scene": "village_scene",
        "title": "A Letter",
        "text": "This morning a sealed letter arrived for the reeve of Alderford, a village at the edge of the Elderwoods. It bears the guild's oldest stamp: URGENT. Aldric has polished his armour, saddled his horse and set out alone – proud, determined and only slightly lost."
      },
      {
        "scene": "elderwoods_scene",
        "title": "The Game Master",
        "text": "And this is where you come in. I am your Game Master: I tell the tale, roll the dice and keep an eye on the rules. Your choices decide who stands and who falls. Ready? Then let us begin – on the road to Alderford."
      }
    ],
    "battles": {
      "arena": {
        "name": "Arena: {rank}",
        "gm": "The crowd roars as the party steps onto the sand. Nobody dies here – whoever falls yields and is carried out."
      },
      "bounty": {
        "name": "Bounty: {name}",
        "gm": "A job from the notice board. The reward is waiting after the victory."
      },
      "c5_3": {
        "name": "Chapter 5: The Fifth Seal",
        "gm": "Osric Vane stands at the Seal. Defeat the Master."
      },
      "c5_2": {
        "name": "Chapter 5: The Burning Dunes",
        "gm": "Hold out while the ward is broken. Survive six rounds."
      },
      "c5_1": {
        "name": "Chapter 5: The Crater's Edge",
        "gm": "The Master's guards hold the crater. Defeat them all."
      },
      "c4_3": {
        "name": "Chapter 4: The Oasis Seal",
        "gm": "Sabra guards the Seal in the oasis. Defeat Sabra."
      },
      "c4_2": {
        "name": "Chapter 4: The Obsidian Gate",
        "gm": "Dark mages hold the gate of Vael-Zar. Free the city."
      },
      "c4_1": {
        "name": "Chapter 4: The Ash Road",
        "gm": "Wyvern riders block the road. Defeat them all."
      },
      "c3_3": {
        "name": "Chapter 3: The Guild Under Siege",
        "gm": "Merrick wants the Seal beneath the guild. Defeat Merrick."
      },
      "c3_2": {
        "name": "Chapter 3: The Highwatch Betrayal",
        "gm": "The courtyard is full of traitors. Clear it."
      },
      "c3_1": {
        "name": "Chapter 3: Smugglers at the Wharf",
        "gm": "Smugglers with stolen papers. Take them all – and the chests before the thieves do."
      },
      "c2_3": {
        "name": "Chapter 2: The Anvil Shrine",
        "gm": "Gorran stands by the Seal. Defeat Gorran."
      },
      "c2_2": {
        "name": "Chapter 2: The Deep Gate",
        "gm": "Goblins and trolls are pouring out of the mine. Stop them."
      },
      "c2_1": {
        "name": "Chapter 2: The Siege of Dravkhar",
        "gm": "Deserters are storming the dwarves' gate. Drive them off."
      },
      "c1_3": {
        "name": "Chapter 1: The Sunken Shrine",
        "gm": "Hessa wants to crack the Seal. Defeat Hessa."
      },
      "c1_2": {
        "name": "Chapter 1: The Gate of Sylvanor",
        "gm": "Hold the gate until the lanterns are lit. Survive five rounds."
      },
      "c1_1": {
        "name": "Chapter 1: The Coast Road",
        "gm": "Cultists are raiding a caravan. Defeat them all."
      },
      "dungeon_boss": {
        "name": "{place}: {boss}",
        "gm": "The ruler of the dungeon. Defeat the boss and the floor is yours."
      },
      "dungeon": {
        "name": "{place} – floor {floor}",
        "gm": "Enemies in the corridor. Defeat them all and the room is yours."
      },
      "prologue_1": {
        "name": "Prologue I: The Alderford Road",
        "gm": "A small ambush on the road. Perfect for warming up the dice."
      },
      "prologue_2": {
        "name": "Prologue II: The Forest Ruin",
        "gm": "Dusk falls over the ruin. Protect the priestess and bring down Varn."
      },
      "prologue_3": {
        "name": "Prologue III: Blackfang Hollow",
        "gm": "Night over the bandit camp. Free Elowen and bring down Varn – for good this time."
      },
      "ambush": {
        "name": "Ambush – {region}",
        "gm": "Highwaymen on the road! Defeat them all and the way is clear."
      }
    },
    "scenes": {
      "d_blackfang_intro": [{"who": "gm", "text": "Deep in the hollow a campfire burns. Around it, bandits count stolen coins – and in the middle, on a throne of crates, sits a familiar figure."}, {"who": "varn", "text": "The tin can! Again! Do you know how hard it is to find new recruits when everyone has heard the story about the pumpkins?"}, {"who": "rowan", "text": "Last time I tracked you for three days. This time it took an afternoon.", "opt": true}, {"who": "aldric", "text": "Varn! Surrender, and I promise the jail in Oakhaven has almost dry blankets."}, {"who": "gm", "text": "Varn stays close to his throne but steps forward to strike. His bodyguards protect him. Defeat Varn to win."}],
      "d_blackfang_victory": [{"who": "varn", "text": "Fine, fine! I give up! Tell the Master that I… no, don't tell the Master anything."}, {"who": "gm", "text": "Varn is taken to Oakhaven in ropes. The guild gets a reward, the jail a new guest, and the bandits of The Green Realm a very long holiday."}],
      "event_nyx": [{"who": "nyx", "text": "I am Nyx. I have read your fate in the night sky – every battle, every Seal, every roll of the dice."}, {"who": "aldric", "text": "Even the thing with the pumpkins?"}, {"who": "nyx", "text": "Especially that. The stars said you would fall at the fifth Seal. You did not."}, {"who": "nyx", "text": "So now I want to see what else you can defy. I am coming with you."}, {"who": "gm", "text": "Nyx, Starfall, joins the party!"}],
      "bounty_soren_intro": [{"who": "gm", "text": "Corvin Rook stands among his bodyguards counting crates of weapons. None of them notice the shadow moving along the edge of the camp."}, {"who": "aldric", "text": "Does anyone else get the feeling we're not the only ones hunting him?"}],
      "bounty_soren": [{"who": "gm", "text": "A man is suddenly sitting on a crate among the enemies, peeling an apple with a dagger."}, {"who": "soren", "text": "You took your time. I've followed Rook for three weeks. You make noise, he watches you – and I get to work in peace."}, {"who": "gm", "text": "Soren, Shadowstep, fights as an ally."}],
      "bounty_soren_victory": [{"who": "soren", "text": "Nice work. Loud, but nice. The reward is yours – I was never here."}, {"who": "aldric", "text": "You could come with us. We have plenty of shadows for you to move in."}, {"who": "soren", "text": "…Do you have apples?"}, {"who": "gm", "text": "Soren, Shadowstep, joins the party!"}],
      "apothecary_mirella": [{"who": "gm", "text": "Mirella pours the venom into the cauldron. It hisses, smokes green and smells worse than anything the party has ever known."}, {"who": "mirella", "text": "Hehe! It bubbles the right way for once. Do you know what that means?"}, {"who": "aldric", "text": "That we should leave?"}, {"who": "mirella", "text": "That I'm done here! The apprentice can mind the counter. Someone has to patch you up when you do stupid things – and you do them often."}, {"who": "gm", "text": "Mirella, The Bog Witch, joins the party!"}],
      "d_duskvault_recruit": [{"who": "gm", "text": "Behind Morvath's throne stands a cage of bone. Inside, a man in a worn black robe sits reading a book."}, {"who": "malakor", "text": "Finally. Morvath has kept me here for three years because I resigned. The pension plan in the service of evil is dreadful, you know."}, {"who": "aldric", "text": "And who are you?"}, {"who": "malakor", "text": "Malakor. Former cult leader. Currently… working on being good. I can't promise no skeletons wake when I sneeze."}, {"who": "elowen", "text": "He means it. I can hear it. We're taking him with us."}, {"who": "gm", "text": "Malakor, The Repentant, joins the party!"}],
      "arena_zara_intro": [{"who": "gm", "text": "At the top of the stands sits a woman with a rose in her hair and a curved sword across her knees. She is not watching Kassim. She is watching the party."}, {"who": "zara", "text": "Kassim took my title when I left. Show me you deserve to take it from him."}],
      "arena_zara": [{"who": "gm", "text": "The crowd roars. The woman from the stands leaps down into the sand and walks slowly up to the party."}, {"who": "zara", "text": "I am Zara. I was champion here before Kassim – and I have searched a long time for someone who can give me a real fight."}, {"who": "aldric", "text": "We can fight. Later. Right now we're saving the world."}, {"who": "zara", "text": "Even better. Then I get to watch you fight something worthy. I'm coming with you."}, {"who": "gm", "text": "Zara, The Desert Rose, joins the party!"}],
      "c4_2_aurelia": [{"who": "gm", "text": "A rider in gleaming armor breaks through the alleys, sword glowing like the sun."}, {"who": "aurelia", "text": "Big brother! I heard you needed help. Again."}, {"who": "aldric", "text": "Aurelia? What are you doing here?"}, {"who": "aurelia", "text": "Saving Eldoria. And counting. I'm already two ahead of you."}, {"who": "gm", "text": "Aurelia, The Sunblade, fights as an ally."}],
      "c4_3_thrainor": [{"who": "gm", "text": "A war cry echoes across the sand. A dwarf with an axe nearly as big as himself steps out from behind a dune."}, {"who": "thrainor", "text": "Wyvern riders! You stole my obsidian. Three months of work!"}, {"who": "aldric", "text": "We're not wyvern riders. We fight them."}, {"who": "thrainor", "text": "Good. Then we fight together. After that I take my stones back."}, {"who": "gm", "text": "Thrainor, The Smith's Wrath, fights as an ally."}],
      "c5_3_victory": [
        {
          "who": "osric",
          "text": "The darkness… promised…"
        },
        {
          "who": "gm",
          "text": "Osric Vane falls, and the purple robe crumbles to ash. The altar shines white. The fifth Seal holds – all five hold."
        },
        {
          "who": "aldric",
          "text": "We… we did it. The guild saved Eldoria. This goes in the ledger in big letters."
        },
        {
          "who": "elowen",
          "text": "And maybe we can fix the roof now.",
          "opt": true
        },
        {
          "who": "gm",
          "text": "But the volcano rumbles. Something huge opened one yellow eye while the battle raged: Ignis, the dragon, is awake. Those who dare know where it lives."
        },
        {
          "who": "gm",
          "text": "The five Seals are saved. All of Eldoria is open, the dungeons grow with you, and the notice boards always have new jobs. Thank you for playing – the tale goes on for as long as you like."
        }
      ],
      "c5_3_taunt": [
        {
          "who": "osric",
          "text": "Every Seal you saved only made me more determined."
        },
        {
          "who": "elowen",
          "text": "And every Seal made us stronger!",
          "opt": true
        }
      ],
      "c5_3_intro": [
        {
          "who": "gm",
          "text": "The foot of the volcano. Lava glows in the cracks, and at an altar of black stone stands a figure in a purple robe: Osric Vane, the Master."
        },
        {
          "who": "osric",
          "text": "Aldric. Still wearing the helmet, I see. The guild hasn't changed."
        },
        {
          "who": "aldric",
          "text": "And you haven't changed either, guildmaster. You still owe us three months' rent."
        },
        {
          "who": "osric",
          "text": "Five Seals hold back the darkness beneath the world. I only need to break one. And the darkness pays better than the guild ever did."
        },
        {
          "who": "gm",
          "text": "Defeat Osric Vane. Every third turn the Master summons cultists. This is the finale – good luck."
        }
      ],
      "c5_2_victory": [
        {
          "who": "gm",
          "ifAlive": "morwen",
          "text": "Morwen's signs flare, and the ward shatters with a sound like glass on stone. The road to the volcano is open."
        },
        {
          "who": "gm",
          "ifFallen": "morwen",
          "text": "The last sign flares, and the ward shatters with a sound like glass on stone. Morwen's notes held to the very end. The road to the volcano is open."
        },
        {
          "who": "morwen",
          "text": "There. Now go and hit him on the head. Politely, if possible."
        },
        {
          "who": "gm",
          "text": "Next goal: the volcano. The fifth Seal."
        }
      ],
      "c5_2_storm": [
        {
          "who": "gm",
          "text": "The sand whirls up. More enemies appear in the storm."
        }
      ],
      "c5_2_intro": [
        {
          "who": "gm",
          "ifAlive": "morwen",
          "text": "The burning dunes, at night. Morwen draws signs in the sand, and the Master's servants come from every direction."
        },
        {
          "who": "gm",
          "ifFallen": "morwen",
          "text": "The burning dunes, at night. Guided by Morwen's notes, the party draws her signs in the sand, one at a time. The Master's servants come from every direction."
        },
        {
          "who": "morwen",
          "text": "Six rounds. Give me six rounds, and don't talk to me while I work."
        },
        {
          "who": "gm",
          "text": "Survive for six rounds. Enemies come from both sides. Defeat them all before then and you win anyway."
        }
      ],
      "c5_1_victory": [
        {
          "who": "morwen",
          "text": "Osric has warded the road to the volcano. I can break the ward – if someone keeps my back clear meanwhile."
        },
        {
          "who": "gm",
          "text": "Morwen, The Ash Witch, joins the party! Next goal: the dunes by the trading post to the north."
        }
      ],
      "c5_1_more": [
        {
          "who": "gm",
          "text": "More guards step out of the ash."
        }
      ],
      "c5_1_intro": [
        {
          "who": "gm",
          "text": "The crater's edge. Ash falls like snow, and by the campfire stands an old woman with a one-eyed raven on her shoulder – surrounded by the Master's guards."
        },
        {
          "who": "morwen",
          "text": "Finally. I've been waiting an hour for someone to rescue me. Or for me to get bored and do it myself."
        },
        {
          "who": "aldric",
          "text": "Fear not, my lady! The guild is here!"
        },
        {
          "who": "morwen",
          "text": "I rarely fear. But I often sigh."
        },
        {
          "who": "gm",
          "text": "Morwen fights as an ally. Defeat every enemy."
        }
      ],
      "c4_3_victory": [
        {
          "who": "sabra",
          "text": "Too late… Osric is already at the mountain of fire… the fifth…"
        },
        {
          "who": "gm",
          "text": "The stone in the oasis shines bright. The fourth Seal holds. Among Sabra's gear lies a Master Seal."
        },
        {
          "who": "gm",
          "text": "One Seal left, at the volcano. Next goal: the campfire at the crater's edge."
        },
        {
          "who": "thrainor",
          "text": "My obsidian was in Sabra's pack. The forge can wait – there's a Seal left to guard, and my axe needs the work."
        },
        {
          "who": "gm",
          "text": "Thrainor, The Smith's Wrath, joins the party!"
        }
      ],
      "c4_3_taunt": [
        {
          "who": "sabra",
          "text": "Into the air! Let them chase shadows!"
        }
      ],
      "c4_3_intro": [
        {
          "who": "gm",
          "text": "The oasis at Sunscorch glitters in the midday heat. In the middle of the water lies a stone with the same mark as in the marsh, the mountain and beneath the guild."
        },
        {
          "who": "sabra",
          "text": "Osric promised me the sky. You only get the sand."
        },
        {
          "who": "aldric",
          "text": "Sand is underrated. It gets everywhere. Especially into armour."
        },
        {
          "who": "gm",
          "text": "Defeat Sabra. The oasis cannot be waded – but the wyverns fly right over it."
        }
      ],
      "c4_2_victory": [
        {
          "who": "gm",
          "text": "The mages flee, and the people of Vael-Zar dare to step into the streets again. The city opens its gates to the party."
        },
        {
          "who": "aldric",
          "text": "Where is the fourth Seal? Don't say \"beneath our roof\" again."
        },
        {
          "who": "gm",
          "text": "Beneath the oasis at Sunscorch. And there waits Sabra, queen of the wyvern riders. Next goal: Sunscorch."
        },
        {
          "who": "aurelia",
          "text": "Five Seals, you say? Then I'm coming along to the last one. Someone has to keep count."
        },
        {
          "who": "gm",
          "text": "Aurelia, The Sunblade, joins the party!"
        }
      ],
      "c4_2_gate": [
        {
          "who": "gm",
          "text": "More enemies stream out of the city's alleys."
        }
      ],
      "c4_2_intro": [
        {
          "who": "gm",
          "text": "Vael-Zar, the city of black obsidian. The moon gleams on its walls, and mages in purple robes stand in the gate."
        },
        {
          "who": "dark_mage",
          "text": "The city belongs to the Master now. Turn back, or become part of the wall."
        },
        {
          "who": "elowen",
          "text": "Dark magic. Light bites hard on them – let me go first. Well, second.",
          "opt": true
        },
        {
          "who": "gm",
          "text": "Defeat every enemy. The mages at the gates hold their posts."
        }
      ],
      "c4_1_victory": [
        {
          "who": "gm",
          "text": "The last wyverns flee towards the horizon. The road to Vael-Zar is clear."
        },
        {
          "who": "vespera",
          "text": "Vael-Zar's gates have been shut for a month. Dark mages hold the city. I'm coming along."
        },
        {
          "who": "gm",
          "text": "Vespera, Nightwing, joins the party!"
        }
      ],
      "c4_1_wings": [
        {
          "who": "gm",
          "text": "Two more riders dive out of the sun – one from the north, one from the south."
        }
      ],
      "c4_1_intro": [
        {
          "who": "gm",
          "text": "The Ash Road. Black sand, a yellow sky and wings that blot out the sun. Wyvern riders circle over the caravan road."
        },
        {
          "who": "vespera",
          "text": "Sabra's people. They take their tolls in blood. Onyx and I have hunted them for months."
        },
        {
          "who": "aldric",
          "text": "A dragon! …A small dragon. A wyvern. Is it friendly? It looks friendly."
        },
        {
          "who": "gm",
          "text": "Vespera fights as an ally. Bows are doubly dangerous against flying enemies. Defeat them all."
        }
      ],
      "c3_3_victory": [
        {
          "who": "merrick",
          "text": "You don't understand… Osric Vane… has always been one step ahead…"
        },
        {
          "who": "aldric",
          "text": "Osric Vane? The guildmaster? The one who vanished with the guild's treasury twenty years ago?"
        },
        {
          "who": "gm",
          "text": "The stone beneath the guild settles. The third Seal holds. And in the south the ash storms have died down – the road into The Ashen Wastes is open."
        }
      ],
      "c3_3_wave": [
        {
          "who": "merrick",
          "text": "Flank them! No one enters the hall!"
        }
      ],
      "c3_3_intro": [
        {
          "who": "gm",
          "text": "Dusk in Oakhaven. Merrick's riders have surrounded the guild. The floor of the old hall has split open – and beneath it, a stone glows."
        },
        {
          "who": "merrick",
          "text": "Twenty years I've waited. The Master promised me Highwatch, then Oakhaven, then everything."
        },
        {
          "who": "aldric",
          "text": "That is our floor! We were just… well, we were just about to fix it!"
        },
        {
          "who": "gm",
          "text": "Defeat Merrick. Defend the guild – reinforcements arrive from the north and south."
        }
      ],
      "c3_2_victory": [
        {
          "who": "gm",
          "text": "The courtyard is clear. But Merrick is gone – riding for Oakhaven with the best of the riders."
        },
        {
          "who": "isolde",
          "text": "To the guild. To the Seal. We have to get there first!"
        },
        {
          "who": "gm",
          "text": "Isolde, The Dusk Rider, joins the party! Next goal: Oakhaven."
        }
      ],
      "c3_2_alarm": [
        {
          "who": "sellsword",
          "text": "Alarm! Wake the guard – the one we're paying, that is!"
        }
      ],
      "c3_2_intro": [
        {
          "who": "gm",
          "text": "Highwatch, at night. The gate stands open. In the courtyard wait deserters and dark mages – and not a single guard."
        },
        {
          "who": "isolde",
          "text": "Merrick has sold the fortress! My family's fortress! Cloudberry and I are taking it back. With or without you."
        },
        {
          "who": "aldric",
          "text": "With, naturally. The guild always takes jobs that contain the word \"fortress\"."
        },
        {
          "who": "gm",
          "text": "Isolde fights as an ally. Defeat every enemy in the courtyard."
        }
      ],
      "c3_1_victory": [
        {
          "who": "gm",
          "text": "The crates hold the guild's old ledgers – and a letter with Highwatch's wax seal: \"The gate opens at the turn of the moon. M.\""
        },
        {
          "who": "rowan",
          "text": "M. The commander of Highwatch is called Merrick.",
          "opt": true
        },
        {
          "who": "gm",
          "text": "Next goal: Highwatch."
        }
      ],
      "c3_1_boats": [
        {
          "who": "gm",
          "text": "Two more boats dock at the wharf. The smugglers have backup."
        }
      ],
      "c3_1_intro": [
        {
          "who": "gm",
          "text": "Rain over Alderford. At the wharf, smugglers are unloading crates marked with the guild's old seal."
        },
        {
          "who": "aldric",
          "text": "Our crates! Our… old, lost crates! Who has them?"
        },
        {
          "who": "gm",
          "text": "Defeat every smuggler. Two chests stand by the wharf – and the thieves are running for them. The rain strengthens wind and water."
        }
      ],
      "c2_3_victory": [
        {
          "who": "gorran",
          "text": "The gold… came from Oakhaven. Beneath your own roof… lies the third…"
        },
        {
          "who": "gm",
          "text": "The sledgehammer falls to the ground. The rune stone glows once more. The second Seal holds."
        },
        {
          "who": "aldric",
          "text": "Beneath our roof? The guild's cellar? All we keep down there is… old boots and leaks."
        },
        {
          "who": "gm",
          "text": "In the ruins the party finds a Master Seal. The next chapter takes you home to The Green Realm."
        }
      ],
      "c2_3_taunt": [
        {
          "who": "gorran",
          "text": "Come on, then. This armour has taken worse than a rusty knight."
        }
      ],
      "c2_3_intro": [
        {
          "who": "gm",
          "text": "Dawn over Hammerfall. At the Anvil Shrine stands Gorran, the warlord, with a sledgehammer raised over the rune stone."
        },
        {
          "who": "gorran",
          "text": "One more blow and it cracks. The Master pays in gold – real gold, with the guild's stamp on it."
        },
        {
          "who": "aldric",
          "text": "The guild's stamp? That… that's impossible. We haven't had gold since the pumpkin incident."
        },
        {
          "who": "gm",
          "text": "Defeat Gorran. The knights at the shrine hold their posts until you come close."
        }
      ],
      "c2_2_victory": [
        {
          "who": "gm",
          "text": "It goes quiet. The miners come out of hiding and promise the party free ore for a year. Or a week. They are still negotiating."
        },
        {
          "who": "elowen",
          "text": "The tremors come from Hammerfall. The Seal there is giving way.",
          "opt": true
        },
        {
          "who": "gm",
          "text": "Irondeep opens its gates to the party. Next goal: Hammerfall."
        }
      ],
      "c2_2_mine": [
        {
          "who": "gm",
          "text": "Another rumble from the mine – more creatures tumble out into the snow."
        }
      ],
      "c2_2_intro": [
        {
          "who": "gm",
          "text": "Irondeep, at night. The ground trembles, and goblins, wolves and trolls pour from the mine's mouth – fleeing something deeper down."
        },
        {
          "who": "rowan",
          "text": "They're not running from us. They're running from the mountain.",
          "opt": true
        },
        {
          "who": "aldric",
          "text": "Then we stand in the way of both them and the mountain. Excellent. Exactly as I planned."
        },
        {
          "who": "gm",
          "text": "Defeat every enemy. The trolls heal every turn until fire or magic hits them, and more crawl out of the mine."
        }
      ],
      "c2_1_victory": [
        {
          "who": "gm",
          "text": "The deserters retreat towards the mountains. Dravkhar's gate opens with a roar, and the dwarves hand out ale in enormous mugs."
        },
        {
          "who": "brynja",
          "text": "Gorran took the army towards Hammerfall – my village. That's where the old anvil stands, the shrine. I'm coming with you."
        },
        {
          "who": "gm",
          "text": "Brynja, The Shieldmaiden, joins the party! Dravkhar opens its gates. But first: something is shaking the mines of Irondeep."
        }
      ],
      "c2_1_more": [
        {
          "who": "deserter_knight",
          "text": "Gorran pays double to whoever takes the gate! Forward!"
        },
        {
          "who": "gm",
          "text": "More riders gallop through the snow."
        }
      ],
      "c2_1_intro": [
        {
          "who": "gm",
          "text": "Snow whirls around Dravkhar, the dwarves' hold. An army of deserters stands at the gate – and they are not here to trade."
        },
        {
          "who": "brynja",
          "text": "You there, in the dented armour! You look like you can take a hit. Stand next to me."
        },
        {
          "who": "aldric",
          "text": "Patina, my lady. It's called patina. But yes – gladly!"
        },
        {
          "who": "gm",
          "text": "Brynja fights as an ally. The snowstorm slows riders and armoured units on open ground. Defeat every enemy."
        }
      ],
      "c1_3_victory": [
        {
          "who": "hessa",
          "text": "One Seal… is only one of five… The mountain… remembers…"
        },
        {
          "who": "gm",
          "text": "Hessa collapses at the altar. The stone stops creaking, and a faint glow settles over the marsh. The first Seal holds."
        },
        {
          "who": "elowen",
          "text": "The map shows another mark: an anvil, high up in the mountains.",
          "opt": true
        },
        {
          "who": "gm",
          "text": "And good news from the north: the dwarves have dug through the snow. The pass to The Wild Peaks is open!"
        }
      ],
      "c1_3_taunt": [
        {
          "who": "hessa",
          "text": "The Master has five doors to knock on. You cannot stand at all of them."
        }
      ],
      "c1_3_intro": [
        {
          "who": "gm",
          "text": "The shrine at Whisperfen has sunk halfway into the mud. At the altar stands Hessa, reading aloud from a book that should not exist."
        },
        {
          "who": "hessa",
          "text": "Three hundred years of silence. Do you hear the Seal creak? It's music."
        },
        {
          "who": "aldric",
          "text": "Stop reading at once! In the name of the guild! …And the library's too, that book is surely overdue."
        },
        {
          "who": "gm",
          "text": "Defeat Hessa to save the Seal. Wisps and marsh creatures guard the path – the water cannot be crossed on foot."
        }
      ],
      "c1_2_victory": [
        {
          "who": "gm",
          "text": "One by one the lanterns light up in the treetops. The cultists are dazzled and flee screaming into the forest."
        },
        {
          "who": "elowen",
          "text": "The sisters say the cult's leader, Hessa, has gone to the shrine in the marsh. To the Seal!",
          "opt": true
        },
        {
          "who": "gm",
          "text": "Sylvanor opens its gates to the party: tavern, market, forge and guild. Next goal: Whisperfen."
        }
      ],
      "c1_2_wave": [
        {
          "who": "dark_mage",
          "text": "Put out the last light! When Sylvanor goes dark, the Seal will open on its own!"
        },
        {
          "who": "gm",
          "text": "A new wave bursts out of the fog. Hold the line!"
        }
      ],
      "c1_2_intro": [
        {
          "who": "gm",
          "text": "Night in Sylvanor. The treetop city's lanterns are dark – someone stole the oil – and fog creeps between the trunks."
        },
        {
          "who": "elowen",
          "text": "The monastery! The sisters only need time to light the lanterns again. The light keeps the darkness away.",
          "opt": true
        },
        {
          "who": "aldric",
          "text": "Then we'll give them time. No one passes this gate. …Which gate was it again?"
        },
        {
          "who": "gm",
          "text": "Hold out for five rounds. Enemies come in waves from the east, and the forts by the gate protect and heal. Defeat them all before then and you win anyway."
        }
      ],
      "c1_1_victory": [
        {
          "who": "gm",
          "text": "The cultists flee into the forest. The caravan is saved, and the merchants offer dried fish out of sheer gratitude."
        },
        {
          "who": "lyra",
          "text": "They talked about Sylvanor. That the gate will fall tonight. I'm coming with you."
        },
        {
          "who": "rowan",
          "text": "Another tracker. Good. Then I can stop pretending I know where we're going.",
          "opt": true
        },
        {
          "who": "gm",
          "text": "Lyra, The Mossbearer, joins the party!"
        },
        {
          "who": "gm",
          "text": "A messenger from Oakhaven catches up with you: Varn has been seen at Blackfang Hollow again, with a new band. The hollow is open – if you want to finish what you started."
        }
      ],
      "c1_1_more": [
        {
          "who": "cultist",
          "text": "More of us! Don't let the knight reach the wagons!"
        },
        {
          "who": "gm",
          "text": "Reinforcements step out on the eastern road."
        }
      ],
      "c1_1_intro": [
        {
          "who": "gm",
          "text": "The coast road to Sylvanor. The sea roars, the gulls scream – and a caravan is on fire."
        },
        {
          "who": "elowen",
          "text": "That symbol on their hoods… the same one that was on the map they tried to steal from me!",
          "opt": true
        },
        {
          "who": "cultist",
          "text": "Search the wagons! The Master wants every map, every book."
        },
        {
          "who": "lyra",
          "text": "I've been lying in these bushes for two days waiting for this. Your timing is excellent."
        },
        {
          "who": "aldric",
          "text": "A lady in a bush! The guild welcomes you. Will you aim at the ones who aren't me?"
        },
        {
          "who": "gm",
          "text": "Lyra fights as an ally (green). Defeat every enemy – and watch out, a thief has an eye on the chest by the road."
        }
      ],
      "d_ignis_victory": [
        {
          "who": "ignis",
          "text": "Impressive… We will meet again… in a thousand years."
        },
        {
          "who": "gm",
          "text": "The dragon sinks into its glowing bed. The volcano sighs, and the ash settles."
        },
        {
          "who": "gm",
          "text": "The dragon's heart now beats in the party: Dragon Heart. Burning ground will never burn you again."
        }
      ],
      "d_ignis_intro": [
        {
          "who": "gm",
          "text": "The heart of the volcano. The air shimmers with heat, and on a bed of gold and ash, Ignis opens one yellow eye."
        },
        {
          "who": "ignis",
          "text": "Small creatures. For a thousand years no one has dared to wake me. You have the honour of being the first – and the last."
        },
        {
          "who": "seraphina",
          "text": "Fire is mine. It cannot be yours too.",
          "opt": true
        },
        {
          "who": "gm",
          "text": "Ignis flies over everything, and the fire from its jaws reaches the tiles behind the target. Do not stand in a line. Good luck."
        }
      ],
      "d_spire_victory": [
        {
          "who": "obsidian_sorcerer",
          "text": "The Master… will… know…"
        },
        {
          "who": "gm",
          "text": "The glass book shatters into a thousand pieces. The spire falls silent."
        },
        {
          "who": "gm",
          "text": "What was written in the book stays in the party's memory: Hex Lore."
        }
      ],
      "d_spire_intro": [
        {
          "who": "gm",
          "text": "At the top of the spire stands Vharos with a book of black glass. Every word read aloud makes the walls crack."
        },
        {
          "who": "obsidian_sorcerer",
          "text": "The Master promised me you would come. The Master also promised there would be more of you."
        },
        {
          "who": "morwen",
          "text": "Obsidian magic. Clumsy, loud and unnecessary. I love it.",
          "opt": true
        },
        {
          "who": "gm",
          "text": "The hexes spread to everyone standing next to the target. Spread out the party."
        }
      ],
      "d_duskvault_victory": [
        {
          "who": "duskvault_lich",
          "text": "This… is merely… an interruption…"
        },
        {
          "who": "gm",
          "text": "Morvath crumbles to dust. The green flames go out, and the skeletons collapse where they stand."
        },
        {
          "who": "gm",
          "text": "Those who stood against death learn to strike first: Vantage."
        }
      ],
      "d_duskvault_intro": [
        {
          "who": "gm",
          "text": "The crypt's deepest hall. The candles burn with a green flame, and on a throne of bone sits Morvath."
        },
        {
          "who": "duskvault_lich",
          "text": "The living. How refreshing. You will make excellent servants once you stop breathing."
        },
        {
          "who": "malakor",
          "text": "Morvath. I read your books once. I still regret it.",
          "opt": true
        },
        {
          "who": "gm",
          "text": "The lich stays on the throne and raises skeletons every third turn. Be quick."
        }
      ],
      "d_frostfall_victory": [
        {
          "who": "stone_colossus",
          "text": "The watch… is… over."
        },
        {
          "who": "gm",
          "text": "The colossus breaks apart into blocks of ice and stone. Beneath it lies a silver lance, as bright as on its first day."
        },
        {
          "who": "gm",
          "text": "The runes leave a mark on the party's skin: Rune Skin."
        }
      ],
      "d_frostfall_intro": [
        {
          "who": "gm",
          "text": "In the middle of the ruin stands a statue of stone and ice, three times the height of a man. The runes on it begin to glow."
        },
        {
          "who": "stone_colossus",
          "text": "NONE… PASS… HRIMGARD."
        },
        {
          "who": "gm",
          "text": "The rune shield makes the colossus almost impossible to hurt with weapons. Magic breaks the shield – then the steel bites."
        }
      ],
      "d_mirewood_victory": [
        {
          "who": "gm",
          "text": "The heads sink into the mud one by one. The fog lifts, and the birds dare to sing again."
        },
        {
          "who": "mirella",
          "text": "Three flasks of hydra venom! That's enough for… no, I won't say it out loud.",
          "opt": true
        },
        {
          "who": "gm",
          "text": "The hydra's cunning passes on to the party: Venom Strike. And someone has left a Master Seal in the mud."
        }
      ],
      "d_mirewood_intro": [
        {
          "who": "gm",
          "text": "The water in Mirewood Deep is still. Far too still. Then five heads rise from the mud, one at a time."
        },
        {
          "who": "bog_hydra",
          "text": "Sssssss…"
        },
        {
          "who": "mirella",
          "text": "Mirewyrm! I've collected venom from it for years – but never from all the heads at once.",
          "opt": true
        },
        {
          "who": "gm",
          "text": "The hydra bites twice, and its bite poisons. It cannot stand fire. Bring antidotes."
        }
      ],
      "d_irondeep_victory": [
        {
          "who": "troll_chieftain",
          "text": "Grukk… tired. Grukk sleeps now. Take ore…"
        },
        {
          "who": "gm",
          "text": "The chieftain collapses over the throne of carts. The mine falls silent – for the first time in months."
        },
        {
          "who": "bram",
          "text": "This calls for a celebration. I've got a barrel left somewhere!",
          "opt": true
        },
        {
          "who": "gm",
          "text": "You have learned something from the troll's stubbornness: Troll Blood."
        }
      ],
      "d_irondeep_intro": [
        {
          "who": "gm",
          "text": "Deep inside the mine, someone has built a throne out of ore carts. On it sits a troll with a club the size of an oak."
        },
        {
          "who": "troll_chieftain",
          "text": "GRUKK owns mine now. Little humans pay toll. Toll is… everything."
        },
        {
          "who": "bram",
          "text": "I've rolled barrels through these tunnels for ten years. Nobody tolls my barrels!",
          "opt": true
        },
        {
          "who": "gm",
          "text": "The troll's wounds heal as you watch. Magic and fire stop it – remember that."
        }
      ],
      "p1_intro": [
        { "who": "gm", "text": "The road to Alderford winds through quiet farmland. Too quiet. A lone knight in dented armour rides along it, humming a marching song slightly out of tune." },
        { "who": "aldric", "text": "Sir Aldric of the Oakhaven Adventurers' Guild, on a mission! …Well. I'm delivering a letter. But it's a very important letter." },
        { "who": "bandit", "text": "Look, lads! A tin can on horseback. That armour's worth ten silver at least – once we scrape the rust off." },
        { "who": "aldric", "text": "Rust? That is patina! Noble, historic patina!" }
      ],
      "p1_rowan": [
        { "who": "gm", "text": "An arrow whistles out of the forest to the north and buries itself in a tree, a finger's breadth from a bandit's ear." },
        { "who": "rowan", "text": "Four against one? That's not a fight, that's a robbery. Mind if I even the odds?" },
        { "who": "aldric", "text": "A mysterious archer! Welcome, friend – aim for the ones who aren't me!" },
        { "who": "gm", "text": "Rowan (green) is an ally – I control him. Bows can't hit adjacent tiles, so he keeps his distance." }
      ],
      "p1_reinforce": [
        { "who": "bandit", "text": "Oi! Wait for me! I was just tying my boot!" },
        { "who": "gm", "text": "Another bandit bursts out of the bushes to the south-east. He seems to have overslept." }
      ],
      "p1_victory": [
        { "who": "gm", "text": "The last bandit flees head over heels. The archer lowers his bow and steps out from the trees." },
        { "who": "rowan", "text": "You fight well. Loudly, but well." },
        { "who": "aldric", "text": "And you shoot like the wind itself! Sir Aldric of the Adventurers' Guild. And you are…?" },
        { "who": "rowan", "text": "Rowan. I've followed these bandits for three days. They're only foot soldiers – their leader, Varn, gives the orders. And someone pays him well." },
        { "who": "aldric", "text": "The Master… The letter warns of exactly this! Then we ride together. The guild always welcomes new members. There's soup." },
        { "who": "rowan", "text": "…Is the soup any good?" },
        { "who": "aldric", "text": "No." },
        { "who": "rowan", "text": "I'll come anyway." },
        { "who": "gm", "text": "Rowan, The Wind Whisperer, joins the party!" }
      ],
      "p2_intro": [
        { "who": "gm", "text": "Rowan's tracks lead to the edge of the Elderwoods and an old ruin. Dusk is falling. Someone is singing among the stones – and someone else is shouting orders." },
        { "who": "elowen", "text": "Please, I have no money! Just a map, some herbs and a very nice song!" },
        { "who": "varn", "text": "The map will do, priestess. The Master pays well for the way to the Seals. Grab her, boys!" },
        { "who": "rowan", "text": "That's Varn, the bandit leader. He's standing on the fort to the east. If he falls, the rest will scatter." },
        { "who": "aldric", "text": "Hold on, my lady! A knight is coming! …As soon as I've turned my horse the right way." },
        { "who": "gm", "text": "Goal: defeat Varn. Elowen (green) is mine to control and must not fall – her fort protects and heals. Varn stays near his fort but strikes anyone who comes close. The thief is after the chest to the south." }
      ],
      "p2_charge": [
        { "who": "varn", "text": "What are you gawking at? Attack!" },
        { "who": "gm", "text": "The bandits by the ruin spring into action. This is going to get messy." }
      ],
      "p2_victory": [
        { "who": "varn", "text": "Grr… Enough! You want to play heroes, tin can? Then play this!" },
        { "who": "gm", "text": "Varn puts two fingers to his lips and whistles. Hooves thunder out of the dark – a bandit rider charges between the stones." },
        { "who": "elowen", "ifAlive": "rowan", "text": "Wait – no! Let go of me! Aldric! Rowan!" },
        { "who": "elowen", "ifFallen": "rowan", "text": "Wait – no! Let go of me! Aldric!" },
        { "who": "varn", "text": "The priestess knows the way to the Seals better than any map. The Master will be delighted. Come and find us, tin can – if you dare!" },
        { "who": "gm", "text": "Before anyone can reach her, the rider swings Elowen onto his saddle and vanishes into the forest, with Varn limping after him." },
        { "who": "aldric", "text": "After them! A knight never abandons a lady in distress! …Which way did they go?" },
        { "who": "rowan", "text": "East. Deep tracks, heavy horse. They're heading for Blackfang Hollow – the old bandit camp in the hills. We'll be there by nightfall." },
        { "who": "gm", "ifFallen": "rowan", "text": "The tracks in the mud lead east: deep ones, a heavy horse. The rider is heading for Blackfang Hollow – the old bandit camp in the hills. You can be there by nightfall." },
        { "who": "gm", "text": "Elowen has been kidnapped! Catch your breath and check your gear – the rescue begins as soon as you're ready." }
      ],
      "p3_intro": [
        { "who": "gm", "text": "Night has fallen over Blackfang Hollow. Campfires flicker between the tents, and somewhere a bandit is singing very badly." },
        { "who": "varn", "text": "Double the watch! That tin can is stubborn enough to follow us all the way here." },
        { "who": "elowen", "text": "He'll come. And when he does, you'll be sorry. …Also, these ropes are very itchy." },
        { "who": "rowan", "text": "I see her – tied up by the tent to the east. A rider is guarding her. Varn is by the hideout." },
        { "who": "aldric", "text": "Then here is the plan: we charge in, free the lady and defeat the villain! …Ideally in that order." },
        { "who": "gm", "text": "Goal: defeat Varn. Free Elowen by ending a hero's turn next to her – after that she must not fall. Night: bows reach one tile less." }
      ],
      "p3_taunt": [
        { "who": "bandit_rider", "text": "One step closer and the priestess goes on a little trip to the Master – without you!" },
        { "who": "varn", "text": "Stop talking and fight! Light the torches!" },
        { "who": "gm", "text": "The whole camp wakes up. Now things get heated." }
      ],
      "p3_rescue": [
        { "who": "elowen", "text": "You came! I knew you would! I may have told the bandits so about forty times." },
        { "who": "aldric", "text": "My lady! Are you hurt?" },
        { "who": "elowen", "text": "Only my pride. And my wrists. Let me help – I can heal!" },
        { "who": "gm", "text": "Elowen is free and fights as an ally (green). Keep her safe!" }
      ],
      "p3_victory": [
        { "who": "varn", "text": "No… not again! The Master will… the Master will…" },
        { "who": "gm", "text": "Varn stumbles backwards, trips over a crate of stolen pumpkins and flees into the night. Without their leader, the bandits scatter to the winds." },
        { "who": "elowen", "text": "Thank you – all of you. I'm Elowen. I was on my way to the market in Oakhaven… I think. Is this Oakhaven?" },
        { "who": "aldric", "text": "No. But that's where we're going! What did Varn want with you?" },
        { "who": "elowen", "text": "My monastery keeps a star chart that shows where the five Seals rest. I've seen it so many times I know every star by heart." },
        { "who": "rowan", "text": "Then the Master won't stop hunting her. She's safest with us." },
        { "who": "elowen", "text": "May I come with you? I can heal. And sing!" },
        { "who": "aldric", "text": "Then welcome to the Adventurers' Guild! There's soup." },
        { "who": "gm", "text": "Elowen, The Starsinger, joins the party! And so the prologue ends. I'm still drawing the rest of the campaign – in the meantime the party waits in Oakhaven." }
      ]
    }
  }
});
