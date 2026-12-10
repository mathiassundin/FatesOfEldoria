/* English story texts: the prologue battles and dialogue (step 3).
   Names are never translated (design decision 10). Each line has a speaker (who):
   gm = the Game Master, a hero id or an enemy id. Loaded after en.js. */
Object.assign(window.FOE.locales.en, {
  "story": {
    "battles": {
      "prologue_1": {
        "name": "Prologue I: The Alderford Road",
        "gm": "A small ambush on the road. Perfect for warming up the dice."
      },
      "prologue_2": {
        "name": "Prologue II: The Forest Ruin",
        "gm": "Dusk falls over the ruin. Protect the priestess and bring down Varn."
      }
    },
    "scenes": {
      "p1_intro": [
        { "who": "gm", "text": "Welcome to Eldoria! Our tale begins on the road to Alderford, where a lone knight in dented armour rides out into the morning sun." },
        { "who": "aldric", "text": "Sir Aldric of the Oakhaven Adventurers' Guild, on a mission! …Well. I'm delivering a letter. But it's a very important letter." },
        { "who": "bandit", "text": "Look, lads! A tin can on horseback. That armour's worth ten silver at least – once we scrape the rust off." },
        { "who": "aldric", "text": "Rust? That is patina! Noble, historic patina!" },
        { "who": "gm", "text": "A tip from me: select Aldric and click a blue tile to move him. Red tiles show what he can attack. Swords beat axes, so the bandits can barely scratch him – but watch out for the lances." }
      ],
      "p1_reinforce": [
        { "who": "bandit", "text": "Oi! Wait for me! I was just tying my boot!" },
        { "who": "gm", "text": "Another bandit bursts out of the bushes to the south-east. He seems to have overslept." }
      ],
      "p1_victory": [
        { "who": "gm", "text": "The last bandit flees head over heels. A slender figure with a yew bow steps out from the edge of the forest." },
        { "who": "rowan", "text": "You fight well. Loudly, but well." },
        { "who": "aldric", "text": "Thank you! And you are…?" },
        { "who": "rowan", "text": "Rowan. I've followed these bandits for three days. The wind says they're only foot soldiers. Someone else gives the orders." },
        { "who": "aldric", "text": "Then we ride together! The Adventurers' Guild always welcomes new members. There's soup." },
        { "who": "gm", "text": "Rowan, The Wind Whisperer, joins the party!" }
      ],
      "p2_intro": [
        { "who": "gm", "text": "The tracks lead to the edge of the Elderwoods and an old ruin. Dusk is falling. Someone is singing among the stones – and someone else is shouting orders." },
        { "who": "elowen", "text": "Please, I have no money! Just a map, some herbs and a very nice song!" },
        { "who": "varn", "text": "The map will do, priestess. The Master pays well for the way to the seals. Grab her, boys!" },
        { "who": "rowan", "text": "That's Varn, the bandit leader. He's standing on the fort to the east. If he falls, the rest will scatter." },
        { "who": "aldric", "text": "Hold on, my lady! A knight is coming! …As soon as I've turned my horse the right way." },
        { "who": "gm", "text": "Elowen is an ally (green). I control her, and she must not fall. She stands on a fort that protects and heals. Defeat Varn to win – and watch the thief, he's after the treasure chest to the south." }
      ],
      "p2_charge": [
        { "who": "varn", "text": "What are you gawking at? Attack!" },
        { "who": "gm", "text": "The bandits by the ruin spring into action. This is going to get messy." }
      ],
      "p2_victory": [
        { "who": "varn", "text": "Grr… This isn't over, tin can! The Master will have his seals!" },
        { "who": "gm", "text": "Varn limps off into the trees and vanishes. The bandits scatter like leaves in the wind." },
        { "who": "elowen", "text": "Thank you, thank you! I'm Elowen. I was on my way to the market in Oakhaven… I think. Is this Oakhaven?" },
        { "who": "aldric", "text": "No. But that's where we're going! What was that map he wanted?" },
        { "who": "elowen", "text": "A star chart from my monastery. It shows where the five seals rest. May I come with you? I can heal. And sing!" },
        { "who": "rowan", "text": "She'll get lost within ten minutes. Better that she comes along." },
        { "who": "gm", "text": "Elowen, The Starsinger, joins the party! And so the prologue ends. I'm still drawing the rest of the campaign – in the meantime the party waits in Oakhaven." }
      ]
    }
  }
});
