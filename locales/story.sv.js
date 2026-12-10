/* Svenska storytexter: prologens strider och dialoger (steg 3).
   Namn översätts aldrig (designbeslut fråga 10). Varje replik har en talare (who):
   gm = Spelledaren, ett hjälte-id eller ett fiende-id. Laddas efter sv.js. */
Object.assign(window.FOE.locales.sv, {
  "story": {
    "battles": {
      "prologue_1": {
        "name": "Prolog I: Vägen till Alderford",
        "gm": "Ett litet bakhåll på landsvägen. Perfekt för att värma upp tärningarna."
      },
      "prologue_2": {
        "name": "Prolog II: Skogsruinen",
        "gm": "Skymningen faller över ruinen. Skydda prästinnan och fäll Varn."
      }
    },
    "scenes": {
      "p1_intro": [
        { "who": "gm", "text": "Välkomna till Eldoria! Vår berättelse börjar på landsvägen mot Alderford, där en ensam riddare i buckig rustning rider fram i morgonsolen." },
        { "who": "aldric", "text": "Sir Aldric av Oakhavens äventyrargille, på uppdrag! …Nåja. Jag ska leverera ett brev. Men det är ett väldigt viktigt brev." },
        { "who": "bandit", "text": "Se där, gubbar! En plåtburk på hästryggen. Den där rustningen är värd minst tio silver – om vi skrapar bort rosten." },
        { "who": "aldric", "text": "Rost? Det där är patina! Ädel, historisk patina!" },
        { "who": "gm", "text": "Ett tips från mig: välj Aldric och klicka på en blå ruta för att flytta honom. Röda rutor visar vad han kan anfalla. Svärd slår yxa, så banditerna biter knappt på honom – men akta dig för lansarna." }
      ],
      "p1_reinforce": [
        { "who": "bandit", "text": "Hörru! Vänta på mig! Jag skulle bara knyta skon!" },
        { "who": "gm", "text": "En bandit till rusar fram ur buskarna i sydöst. Han verkar ha försovit sig." }
      ],
      "p1_victory": [
        { "who": "gm", "text": "Den sista banditen flyr hals över huvud. Ur skogsbrynet kliver en smal gestalt med en idegransbåge." },
        { "who": "rowan", "text": "Du slåss bra. Högljutt, men bra." },
        { "who": "aldric", "text": "Tack! Och du är…?" },
        { "who": "rowan", "text": "Rowan. Jag har följt de här banditerna i tre dagar. Vinden säger att de bara är fotfolk. Någon annan ger order." },
        { "who": "aldric", "text": "Då rider vi tillsammans! Äventyrargillet välkomnar alltid nya medlemmar. Det bjuds på soppa." },
        { "who": "gm", "text": "Rowan, The Wind Whisperer, ansluter till truppen!" }
      ],
      "p2_intro": [
        { "who": "gm", "text": "Spåren leder in i Elderwoods utkant, till en gammal ruin. Det börjar skymma. Någon sjunger mellan stenarna – och någon annan skriker order." },
        { "who": "elowen", "text": "Snälla, jag har inga pengar! Bara en karta, lite örter och en väldigt fin sång!" },
        { "who": "varn", "text": "Kartan räcker, prästinna. Mästaren betalar bra för vägen till sigillen. Ta henne, pojkar!" },
        { "who": "rowan", "text": "Det där är Varn, banditernas ledare. Han står på fortet i öster. Faller han skingras resten." },
        { "who": "aldric", "text": "Håll ut, fröken! Riddare på väg! …Så fort jag har vänt hästen åt rätt håll." },
        { "who": "gm", "text": "Elowen är en allierad (grön). Jag styr henne och hon får inte falla. Hon står på ett fort som skyddar och helar. Besegra Varn för att vinna – och se upp för tjuven, han är ute efter skattkistan i söder." }
      ],
      "p2_charge": [
        { "who": "varn", "text": "Vad står ni och gapar för? Anfall!" },
        { "who": "gm", "text": "Banditerna vid ruinen vaknar till liv. Det här blir stökigt." }
      ],
      "p2_victory": [
        { "who": "varn", "text": "Grr… Det här är inte över, plåtburk! Mästaren kommer att få sina sigill!" },
        { "who": "gm", "text": "Varn haltar in bland träden och försvinner. Banditerna skingras som löv i vinden." },
        { "who": "elowen", "text": "Tack, tack! Jag heter Elowen. Jag var på väg till marknaden i Oakhaven… tror jag. Är det här Oakhaven?" },
        { "who": "aldric", "text": "Nej. Men dit ska vi! Vad var det för karta han ville ha?" },
        { "who": "elowen", "text": "En stjärnkarta från mitt kloster. Den visar var de fem sigillen vilar. Får jag följa med er? Jag kan hela. Och sjunga!" },
        { "who": "rowan", "text": "Hon går vilse på tio minuter. Det är bäst att hon följer med." },
        { "who": "gm", "text": "Elowen, The Starsinger, ansluter till truppen! Så slutar prologen. Resten av kampanjen ritar jag fortfarande på – under tiden väntar truppen i Oakhaven." }
      ]
    }
  }
});
