/* English story texts: the opening intro, the prologue battles and their dialogue.
   Names are never translated (design decision 10). Each dialogue line has a speaker (who):
   gm = the Game Master, a hero id or an enemy id. The intro pages have a background
   scene (assets/scenes/<scene>.png), a title and a text. Loaded after en.js. */
Object.assign(window.FOE.locales.en, {
  "story": {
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
        { "who": "gm", "text": "Rowan fights as an ally (green), and I control him for now. Bows can't hit adjacent enemies, so he keeps his distance. If you both survive this, perhaps he'll join you." }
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
        { "who": "gm", "text": "Elowen is an ally (green). I control her, and she must not fall. She stands on a fort that protects and heals. Defeat Varn to win – and watch the thief, he's after the treasure chest to the south." }
      ],
      "p2_charge": [
        { "who": "varn", "text": "What are you gawking at? Attack!" },
        { "who": "gm", "text": "The bandits by the ruin spring into action. This is going to get messy." }
      ],
      "p2_victory": [
        { "who": "varn", "text": "Grr… Enough! You want to play heroes, tin can? Then play this!" },
        { "who": "gm", "text": "Varn puts two fingers to his lips and whistles. Hooves thunder out of the dark – a bandit rider charges between the stones." },
        { "who": "elowen", "text": "Wait – no! Let go of me! Aldric! Rowan!" },
        { "who": "varn", "text": "The priestess knows the way to the Seals better than any map. The Master will be delighted. Come and find us, tin can – if you dare!" },
        { "who": "gm", "text": "Before anyone can reach her, the rider swings Elowen onto his saddle and vanishes into the forest, with Varn limping after him." },
        { "who": "aldric", "text": "After them! A knight never abandons a lady in distress! …Which way did they go?" },
        { "who": "rowan", "text": "East. Deep tracks, heavy horse. They're heading for Blackfang Hollow – the old bandit camp in the hills. We'll be there by nightfall." },
        { "who": "gm", "text": "Elowen has been kidnapped! Catch your breath and check your gear – the rescue begins as soon as you're ready." }
      ],
      "p3_intro": [
        { "who": "gm", "text": "Night has fallen over Blackfang Hollow. Campfires flicker between the tents, and somewhere a bandit is singing very badly." },
        { "who": "varn", "text": "Double the watch! That tin can is stubborn enough to follow us all the way here." },
        { "who": "elowen", "text": "He'll come. And when he does, you'll be sorry. …Also, these ropes are very itchy." },
        { "who": "rowan", "text": "I see her – tied up by the tent to the east. A rider is guarding her. Varn is by the hideout." },
        { "who": "aldric", "text": "Then here is the plan: we charge in, free the lady and defeat the villain! …Ideally in that order." },
        { "who": "gm", "text": "Elowen is a captive. End your turn with a hero right next to her and she is free – then she fights at your side and heals. It's night, so bows reach one tile less. Defeat Varn to win, and once Elowen is free she must not fall." }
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
