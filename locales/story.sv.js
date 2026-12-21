/* Svenska storytexter: inledningen, prologens strider och dialoger.
   Namn översätts aldrig (designbeslut fråga 10). Varje replik har en talare (who):
   gm = Spelledaren, ett hjälte-id eller ett fiende-id. Inledningens sidor har en
   bakgrundsscen (assets/scenes/<scene>.png), en rubrik och en text. Laddas efter sv.js. */
Object.assign(window.FOE.locales.sv, {
  "story": {
    "epilogue": [{"scene": "ashen_wastes_scene", "title": "Det femte sigillet", "text": "När Osric Vane faller slocknar elden i sigillet, och stenen svalnar till en dov, trygg glöd. Askstormarna lägger sig en efter en. För första gången på månader syns stjärnorna över ödemarken."}, {"scene": "worldmap_eldoria", "title": "Eldoria andas", "text": "Fem sigill håller igen. Vägarna blir säkrare, odjuren drar sig tillbaka till bergen och banditerna till krogarna, där de berättar överdrivna historier om en trupp som inte gick att stoppa."}, {"scene": "bg_oakhaven", "title": "Gillet", "text": "I Oakhaven står folk i kö utanför Äventyrargillet. Liggaren fylls med nya namn, nya uppdrag och en och annan klagan på det läckande taket. Aldric lagar det. Nästan."}, {"scene": "tavern_oakhaven", "title": "Kvällen", "text": "På tavernan höjer truppen sina bägare. Aldric berättar historien om pumporna igen, och den här gången skrattar alla – till och med kungen, sägs det, när han får höra den."}, {"scene": "elderwoods_scene", "title": "Spelledaren", "text": "Så slutar sagan om de fem sigillen. Men Eldoria är stort: dungeonerna väntar, arenan har en mästartitel att försvara, och anslagstavlorna fylls varje morgon. Och ibland, en klar natt, faller en stjärna som inte landar. Tärningarna ligger kvar på bordet. Spela vidare när du vill."}],
    "credits": [{"scene": "title_menu", "title": "Fates of Eldoria", "text": "Ett taktiskt fantasy-rollspel med tärningar, fem sigill och en spelledare som aldrig tröttnar på pumpaskämt."}, {"scene": "guild_oakhaven", "title": "Skapat av", "text": "Idé, speldesign och konceptbilder: spelets skapare. Kod, texter och musiken (skriven i koden) gjordes steg för steg tillsammans med Claude från Anthropic."}, {"scene": "camp_scene", "title": "Tack", "text": "Tack för att du spelade. Tack till alla hjältar som föll i Classic, alla naturliga ettor och alla som läste spelguiden. Och tack till pumporna. De vet vad de gjorde."}],
    "chapters": {
      "1": {
        "name": "Sigillet i träsket",
        "text": "Elowens karta pekar mot ett gammalt helgon i träsket vid Whisperfen. Kultister i the Masters tjänst är redan på väg genom The Elderwoods."
      },
      "2": {
        "name": "Sigillet i berget",
        "text": "Passet till The Wild Peaks är öppet igen. Desertörer i the Masters sold belägrar dvärgarnas fäste, och något rör sig djupt under gruvorna."
      },
      "3": {
        "name": "Sigillet under gillet",
        "text": "Det tredje sigillet ligger närmare än någon trott: i The Green Realm, under truppens eget tak. Och någon i Highwatch säljer hemligheter."
      },
      "4": {
        "name": "Sigillet i oasen",
        "text": "Askstormarna har lagt sig och vägen in i The Ashen Wastes är fri. Där väntar wyvernryttare, Vael-Zars svarta portar och det fjärde sigillet."
      },
      "5": {
        "name": "Det sista sigillet",
        "text": "Osric Vane, the Master, har gått mot vulkanen för att bryta det sista sigillet. Det här är slutet på sagan – på ett eller annat sätt."
      }
    },
    "intro": [
      {
        "scene": "worldmap_eldoria",
        "title": "Eldoria",
        "text": "Eldoria är ett land av gröna dalar, vilda bergstoppar, uråldriga skogar och pyrande askländer. I trehundra år har det rått fred – tack vare de fem sigillen, uråldriga stenar som håller tillbaka mörkret under världen. Ingen minns längre exakt var de ligger. Det var hela poängen."
      },
      {
        "scene": "ashen_wastes_scene",
        "title": "Oron",
        "text": "Den här våren har något förändrats. Askstormar rullar in från ödemarken, odjur strövar där de aldrig strövat förut och vägarna kryllar av banditer. På krogarna viskar folk om en gestalt i huva som bara kallas Mästaren, som betalar i guld för gamla kartor – och för den som vet var sigillen är gömda."
      },
      {
        "scene": "bg_oakhaven",
        "title": "Oakhaven",
        "text": "I köpstaden Oakhaven ligger Äventyrargillet: en knarrande sal med läckande tak och en liggare full av uppdrag som ingen har tagit. Dess sista medlem i aktiv tjänst är Sir Aldric – en gång kapten för det kungliga gardet, tills en parad, en nervös häst och kungens prisbelönta pumpaodling satte stopp för karriären."
      },
      {
        "scene": "village_scene",
        "title": "Ett brev",
        "text": "I morse kom ett förseglat brev till fogden i Alderford, en by i utkanten av Elderwoods. Det bär gillets äldsta stämpel: BRÅDSKANDE. Aldric har putsat rustningen, sadlat hästen och gett sig av ensam – stolt, beslutsam och bara lite vilse."
      },
      {
        "scene": "elderwoods_scene",
        "title": "Spelledaren",
        "text": "Och det är här du kommer in. Jag är din spelledare: jag berättar historien, slår tärningarna och håller koll på reglerna. Dina val avgör vem som står kvar och vem som faller. Redo? Då börjar vi – på landsvägen mot Alderford."
      }
    ],
    "battles": {
      "arena": {
        "name": "Arenan: {rank}",
        "gm": "Publiken jublar när truppen kliver ut i sanden. Ingen dör här – den som faller ger upp och bärs ut."
      },
      "bounty": {
        "name": "Uppdrag: {name}",
        "gm": "Ett uppdrag från anslagstavlan. Belöningen väntar efter segern."
      },
      "c5_3": {
        "name": "Kapitel 5: Det femte sigillet",
        "gm": "Osric Vane står vid sigillet. Besegra the Master."
      },
      "c5_2": {
        "name": "Kapitel 5: De brinnande dynerna",
        "gm": "Håll ut medan förtrollningen bryts. Överlev sex rundor."
      },
      "c5_1": {
        "name": "Kapitel 5: Kraterns rand",
        "gm": "The Masters vakter står vid kratern. Besegra dem alla."
      },
      "c4_3": {
        "name": "Kapitel 4: Oasens sigill",
        "gm": "Sabra vaktar sigillet i oasen. Besegra Sabra."
      },
      "c4_2": {
        "name": "Kapitel 4: Obsidianporten",
        "gm": "Mörka magiker håller Vael-Zars port. Befria staden."
      },
      "c4_1": {
        "name": "Kapitel 4: Askvägen",
        "gm": "Wyvernryttare spärrar vägen. Besegra dem alla."
      },
      "c3_3": {
        "name": "Kapitel 3: Gillet under belägring",
        "gm": "Merrick vill åt sigillet under gillet. Besegra Merrick."
      },
      "c3_2": {
        "name": "Kapitel 3: Förräderiet i Highwatch",
        "gm": "Borggården är full av förrädare. Rensa den."
      },
      "c3_1": {
        "name": "Kapitel 3: Smugglarna vid bryggan",
        "gm": "Smugglare med stulna papper. Ta dem alla, och kistorna innan tjuvarna gör det."
      },
      "c2_3": {
        "name": "Kapitel 2: Städets helgedom",
        "gm": "Gorran står vid sigillet. Besegra Gorran."
      },
      "c2_2": {
        "name": "Kapitel 2: Djupporten",
        "gm": "Goblins och troll väller ut ur gruvan. Stoppa dem."
      },
      "c2_1": {
        "name": "Kapitel 2: Belägringen av Dravkhar",
        "gm": "Desertörer stormar dvärgarnas port. Driv bort dem."
      },
      "c1_3": {
        "name": "Kapitel 1: Det sjunkna helgonet",
        "gm": "Hessa vill spräcka sigillet. Besegra Hessa."
      },
      "c1_2": {
        "name": "Kapitel 1: Porten till Sylvanor",
        "gm": "Håll porten tills lyktorna tänds. Överlev fem rundor."
      },
      "c1_1": {
        "name": "Kapitel 1: Kustvägen",
        "gm": "Kultister överfaller en karavan. Besegra dem alla."
      },
      "dungeon_boss": {
        "name": "{place}: {boss}",
        "gm": "Dungeonens härskare. Fäll bossen så är våningen er."
      },
      "dungeon": {
        "name": "{place} – våning {floor}",
        "gm": "Fiender i gången. Fäll dem alla så är rummet ert."
      },
      "prologue_1": {
        "name": "Prolog I: Vägen till Alderford",
        "gm": "Ett litet bakhåll på landsvägen. Perfekt för att värma upp tärningarna."
      },
      "prologue_2": {
        "name": "Prolog II: Skogsruinen",
        "gm": "Skymningen faller över ruinen. Skydda prästinnan och fäll Varn."
      },
      "prologue_3": {
        "name": "Prolog III: Blackfang Hollow",
        "gm": "Natt över banditlägret. Befria Elowen och fäll Varn – den här gången på riktigt."
      },
      "ambush": {
        "name": "Bakhåll – {region}",
        "gm": "Stråtrövare på vägen! Fäll dem alla, så är vägen fri."
      }
    },
    "scenes": {
      "d_blackfang_intro": [{"who": "gm", "text": "Längst in i hålan brinner en lägereld. Runt den sitter banditer som räknar stulna mynt – och i mitten, på en tron av lådor, sitter en välbekant figur."}, {"who": "varn", "text": "Plåtburken! Igen! Vet du hur svårt det är att hitta nytt folk när alla har hört historien om pumporna?"}, {"who": "rowan", "text": "Tre dagar spårade jag dig förra gången. Den här gången tog det en eftermiddag.", "opt": true}, {"who": "aldric", "text": "Varn! Ge upp, så lovar jag att fängelset i Oakhaven har nästan torra filtar."}, {"who": "gm", "text": "Varn håller sig nära sin tron men kliver fram för att slå till. Hans livvakter skyddar honom. Fäll Varn för att vinna."}],
      "d_blackfang_victory": [{"who": "varn", "text": "Okej, okej! Jag ger mig! Säg till Mästaren att jag… nej, säg ingenting till Mästaren."}, {"who": "gm", "text": "Varn förs bunden till Oakhaven. Gillet får en belöning, fängelset en ny gäst och banditerna i The Green Realm en mycket lång semester."}],
      "event_nyx": [{"who": "nyx", "text": "Jag är Nyx. Jag har läst ert öde i natthimlen – varje strid, varje sigill, varje tärningskast."}, {"who": "aldric", "text": "Även det där med pumporna?"}, {"who": "nyx", "text": "Särskilt det. Stjärnorna sade att ni skulle falla vid det femte sigillet. Ni gjorde det inte."}, {"who": "nyx", "text": "Så nu vill jag se vad mer ni kan trotsa. Jag följer med."}, {"who": "gm", "text": "Nyx, Starfall, ansluter till truppen!"}],
      "bounty_soren_intro": [{"who": "gm", "text": "Corvin Rook står bland sina livvakter och räknar lådor med vapen. Ingen av dem märker skuggan som rör sig längs kanten av lägret."}, {"who": "aldric", "text": "Har ni också känslan av att vi inte är de enda som jagar honom?"}],
      "bounty_soren": [{"who": "gm", "text": "En man sitter plötsligt på en låda mitt bland fienderna och skalar ett äpple med en dolk."}, {"who": "soren", "text": "Ni tog er tid. Jag har följt Rook i tre veckor. Ni gör väsen, han tittar på er – och jag får jobba i lugn och ro."}, {"who": "gm", "text": "Soren, Shadowstep, strider som allierad."}],
      "bounty_soren_victory": [{"who": "soren", "text": "Bra jobbat. Högljutt, men bra. Belöningen är er – jag var aldrig här."}, {"who": "aldric", "text": "Du kunde följa med oss. Vi har gott om skuggor att röra dig i."}, {"who": "soren", "text": "…Har ni äpplen?"}, {"who": "gm", "text": "Soren, Shadowstep, ansluter till truppen!"}],
      "apothecary_mirella": [{"who": "gm", "text": "Mirella häller giftet i kitteln. Det fräser, ryker grönt och luktar värre än något truppen känt förut."}, {"who": "mirella", "text": "Hihi! Den bubblar åt rätt håll för en gångs skull. Vet ni vad det betyder?"}, {"who": "aldric", "text": "Att vi borde gå härifrån?"}, {"who": "mirella", "text": "Att jag är klar här! Lärlingen får sköta disken. Någon måste ju laga era sår när ni gör dumma saker – och det gör ni ofta."}, {"who": "gm", "text": "Mirella, The Bog Witch, ansluter till truppen!"}],
      "d_duskvault_recruit": [{"who": "gm", "text": "Bakom Morvaths tron står en bur av ben. I den sitter en man i en sliten svart kåpa och läser en bok."}, {"who": "malakor", "text": "Äntligen. Morvath har hållit mig här i tre år för att jag sade upp mig. Pensionsvillkoren i ondskans tjänst är fruktansvärda, ska ni veta."}, {"who": "aldric", "text": "Och vem är du?"}, {"who": "malakor", "text": "Malakor. Före detta kultledare. Numera… på väg att bli god. Jag kan inte lova att inga skelett vaknar när jag nyser."}, {"who": "elowen", "text": "Han ångrar sig. Jag kan höra det. Vi tar med honom."}, {"who": "gm", "text": "Malakor, The Repentant, ansluter till truppen!"}],
      "arena_zara_intro": [{"who": "gm", "text": "Längst upp på läktaren sitter en kvinna med en ros i håret och ett böjt svärd över knäna. Hon tittar inte på Kassim. Hon tittar på truppen."}, {"who": "zara", "text": "Kassim tog min titel när jag gick. Visa mig att ni förtjänar att ta den från honom."}],
      "arena_zara": [{"who": "gm", "text": "Publiken skriker. Kvinnan från läktaren hoppar ned i sanden och går långsamt fram till truppen."}, {"who": "zara", "text": "Jag är Zara. Jag var mästare här innan Kassim – och jag har letat länge efter någon som kan ge mig en riktig match."}, {"who": "aldric", "text": "Vi kan ta en match. Senare. Just nu räddar vi världen."}, {"who": "zara", "text": "Ännu bättre. Då får jag se er slåss mot något värdigt. Jag följer med."}, {"who": "gm", "text": "Zara, The Desert Rose, ansluter till truppen!"}],
      "c4_2_aurelia": [{"who": "gm", "text": "En ryttare i blank rustning bryter igenom gränderna med ett svärd som glöder som solen."}, {"who": "aurelia", "text": "Storebror! Jag hörde att du behövde hjälp. Igen."}, {"who": "aldric", "text": "Aurelia? Vad gör du här?"}, {"who": "aurelia", "text": "Räddar Eldoria. Och räknar. Jag ligger redan två före dig."}, {"who": "gm", "text": "Aurelia, The Sunblade, strider som allierad."}],
      "c4_3_thrainor": [{"who": "gm", "text": "Ett stridsrop ekar över sanden. En dvärg med en yxa nästan lika stor som han själv kliver ut bakom en dyn."}, {"who": "thrainor", "text": "Wyvernryttare! Ni stal min obsidian. Tre månaders arbete!"}, {"who": "aldric", "text": "Vi är inte wyvernryttare. Vi slåss mot dem."}, {"who": "thrainor", "text": "Bra. Då slåss vi tillsammans. Sedan tar jag tillbaka mina stenar."}, {"who": "gm", "text": "Thrainor, The Smith's Wrath, strider som allierad."}],
      "c5_3_victory": [
        {
          "who": "osric",
          "text": "Mörkret… lovade…"
        },
        {
          "who": "gm",
          "text": "Osric Vane faller, och den lila kåpan blir till aska. Altaret lyser vitt. Det femte sigillet håller – alla fem håller."
        },
        {
          "who": "aldric",
          "text": "Vi… vi gjorde det. Gillet räddade Eldoria. Det här ska stå i liggaren med stora bokstäver."
        },
        {
          "who": "elowen",
          "text": "Och kanske kan vi laga taket nu.",
          "opt": true
        },
        {
          "who": "gm",
          "text": "Men vulkanen mullrar. Något stort öppnade ett gult öga medan striden rasade: Ignis, draken, är vaken. Den som vågar vet var den bor."
        },
        {
          "who": "gm",
          "text": "De fem sigillen är räddade. Hela Eldoria är öppet, dungeonerna växer med er, och anslagstavlorna har alltid nya uppdrag. Tack för att ni spelade – sagan fortsätter så länge ni vill."
        }
      ],
      "c5_3_taunt": [
        {
          "who": "osric",
          "text": "Varje sigill ni räddade gjorde mig bara mer beslutsam."
        },
        {
          "who": "elowen",
          "text": "Och varje sigill gjorde oss starkare!",
          "opt": true
        }
      ],
      "c5_3_intro": [
        {
          "who": "gm",
          "text": "Vulkanens fot. Lavan lyser i sprickorna, och vid ett altare av svart sten står en gestalt i lila kåpa: Osric Vane, the Master."
        },
        {
          "who": "osric",
          "text": "Aldric. Fortfarande med hjälmen på, ser jag. Gillet har inte förändrats."
        },
        {
          "who": "aldric",
          "text": "Och ni har inte heller förändrats, gillesmästare. Ni är fortfarande skyldig oss tre månaders hyra."
        },
        {
          "who": "osric",
          "text": "Fem sigill håller mörkret under världen. Jag behöver bara bryta ett. Och mörkret betalar bättre än gillet någonsin gjorde."
        },
        {
          "who": "gm",
          "text": "Besegra Osric Vane. Var tredje tur kallar the Master fram kultister. Det här är finalen – lycka till."
        }
      ],
      "c5_2_victory": [
        {
          "who": "gm",
          "ifAlive": "morwen",
          "text": "Morwens tecken flammar upp, och förtrollningen brister med ett ljud som glas mot sten. Vägen till vulkanen är öppen."
        },
        {
          "who": "gm",
          "ifFallen": "morwen",
          "text": "Det sista tecknet flammar upp, och förtrollningen brister med ett ljud som glas mot sten. Morwens anteckningar höll ända till slutet. Vägen till vulkanen är öppen."
        },
        {
          "who": "morwen",
          "text": "Där. Gå nu och slå honom i huvudet. Artigt, om möjligt."
        },
        {
          "who": "gm",
          "text": "Nästa mål: vulkanen. Det femte sigillet."
        }
      ],
      "c5_2_storm": [
        {
          "who": "gm",
          "text": "Sanden virvlar upp. Fler fiender syns i stormen."
        }
      ],
      "c5_2_intro": [
        {
          "who": "gm",
          "ifAlive": "morwen",
          "text": "De brinnande dynerna, natt. Morwen ritar tecken i sanden, och från alla håll kommer the Masters tjänare."
        },
        {
          "who": "gm",
          "ifFallen": "morwen",
          "text": "De brinnande dynerna, natt. Med Morwens anteckningar som stöd ritar truppen hennes tecken i sanden, ett i taget. Från alla håll kommer the Masters tjänare."
        },
        {
          "who": "morwen",
          "text": "Sex rundor. Ge mig sex rundor, och prata inte med mig under tiden."
        },
        {
          "who": "gm",
          "text": "Överlev i sex rundor. Fienderna kommer från båda sidor. Besegrar ni alla innan dess vinner ni ändå."
        }
      ],
      "c5_1_victory": [
        {
          "who": "morwen",
          "text": "Osric har skyddat vägen till vulkanen med en förtrollning. Jag kan bryta den – om någon håller ryggen fri under tiden."
        },
        {
          "who": "gm",
          "text": "Morwen, The Ash Witch, ansluter till truppen! Nästa mål: dynerna vid handelsplatsen i norr."
        }
      ],
      "c5_1_more": [
        {
          "who": "gm",
          "text": "Fler vakter kliver ur askan."
        }
      ],
      "c5_1_intro": [
        {
          "who": "gm",
          "text": "Kraterns rand. Askan faller som snö, och vid lägerelden står en gammal kvinna med en enögd korp på axeln – omringad av the Masters vakter."
        },
        {
          "who": "morwen",
          "text": "Äntligen. Jag har väntat i en timme på att någon skulle rädda mig. Eller på att jag skulle tröttna och göra det själv."
        },
        {
          "who": "aldric",
          "text": "Frukta inte, min dam! Gillet är här!"
        },
        {
          "who": "morwen",
          "text": "Jag fruktar sällan. Men jag suckar ofta."
        },
        {
          "who": "gm",
          "text": "Morwen strider som allierad. Besegra alla fiender."
        }
      ],
      "c4_3_victory": [
        {
          "who": "sabra",
          "text": "För sent… Osric är redan vid eldberget… det femte…"
        },
        {
          "who": "gm",
          "text": "Stenen i oasen lyser klart. Det fjärde sigillet håller. Bland Sabras packning ligger ett Master Seal."
        },
        {
          "who": "gm",
          "text": "Ett sigill kvar, vid vulkanen. Nästa mål: lägerelden vid kraterns rand."
        },
        {
          "who": "thrainor",
          "text": "Min obsidian låg i Sabras packning. Smedjan kan vänta – ett sigill till ska vaktas, och jag har en yxa som behöver arbete."
        },
        {
          "who": "gm",
          "text": "Thrainor, The Smith's Wrath, ansluter till truppen!"
        }
      ],
      "c4_3_taunt": [
        {
          "who": "sabra",
          "text": "Upp i luften! Låt dem jaga skuggor!"
        }
      ],
      "c4_3_intro": [
        {
          "who": "gm",
          "text": "Oasen i Sunscorch glittrar i middagshettan. Mitt i vattnet syns en sten med samma tecken som i träsket, i berget och under gillet."
        },
        {
          "who": "sabra",
          "text": "Osric lovade mig himlen. Ni får bara sanden."
        },
        {
          "who": "aldric",
          "text": "Sand är underskattat. Den kommer in överallt. Särskilt i rustningar."
        },
        {
          "who": "gm",
          "text": "Besegra Sabra. Oasen går inte att vada genom – men wyvernerna flyger rakt över den."
        }
      ],
      "c4_2_victory": [
        {
          "who": "gm",
          "text": "Magikerna flyr, och Vael-Zars invånare vågar sig ut på gatorna igen. Staden öppnar sina portar för truppen."
        },
        {
          "who": "aldric",
          "text": "Var ligger det fjärde sigillet? Säg inte \"under vårt tak\" igen."
        },
        {
          "who": "gm",
          "text": "Under oasen i Sunscorch. Och där väntar Sabra, wyvernryttarnas drottning. Nästa mål: Sunscorch."
        },
        {
          "who": "aurelia",
          "text": "Fem sigill, säger ni? Då följer jag med till det sista. Någon måste ju hålla räkningen."
        },
        {
          "who": "gm",
          "text": "Aurelia, The Sunblade, ansluter till truppen!"
        }
      ],
      "c4_2_gate": [
        {
          "who": "gm",
          "text": "Fler fiender strömmar ut ur stadens gränder."
        }
      ],
      "c4_2_intro": [
        {
          "who": "gm",
          "text": "Vael-Zar, staden av svart obsidian. Månen glänser i murarna, och i porten står magiker i lila kåpor."
        },
        {
          "who": "dark_mage",
          "text": "Staden tillhör the Master nu. Vänd om, eller bli en del av muren."
        },
        {
          "who": "elowen",
          "text": "Mörkermagi. Ljuset biter hårt på dem – låt mig gå främst. Nåja, näst främst.",
          "opt": true
        },
        {
          "who": "gm",
          "text": "Besegra alla fiender. Magikerna vid portarna står kvar på sina poster."
        }
      ],
      "c4_1_victory": [
        {
          "who": "gm",
          "text": "De sista wyvernerna flyr mot horisonten. Vägen mot Vael-Zar är fri."
        },
        {
          "who": "vespera",
          "text": "Vael-Zars portar har varit stängda i en månad. Mörka magiker håller staden. Jag följer med."
        },
        {
          "who": "gm",
          "text": "Vespera, Nightwing, ansluter till truppen!"
        }
      ],
      "c4_1_wings": [
        {
          "who": "gm",
          "text": "Två ryttare till dyker ur solen – en från norr, en från söder."
        }
      ],
      "c4_1_intro": [
        {
          "who": "gm",
          "text": "Askvägen. Svart sand, gul himmel och vingar som skymmer solen. Wyvernryttare cirklar över karavanvägen."
        },
        {
          "who": "vespera",
          "text": "Sabras folk. De tar vägtull i blod. Onyx och jag har jagat dem i månader."
        },
        {
          "who": "aldric",
          "text": "En drake! …En liten drake. En wyvern. Är den snäll? Den ser snäll ut."
        },
        {
          "who": "gm",
          "text": "Vespera strider som allierad. Bågar är dubbelt farliga mot flygande fiender. Besegra alla."
        }
      ],
      "c3_3_victory": [
        {
          "who": "merrick",
          "text": "Ni förstår inte… Osric Vane… har alltid legat ett steg före…"
        },
        {
          "who": "aldric",
          "text": "Osric Vane? Gillesmästaren? Som försvann med gillets kassa för tjugo år sedan?"
        },
        {
          "who": "gm",
          "text": "Stenen under gillet lugnar sig. Det tredje sigillet håller. Och i söder har askstormarna lagt sig – vägen in i The Ashen Wastes är öppen."
        }
      ],
      "c3_3_wave": [
        {
          "who": "merrick",
          "text": "Flankera dem! Ingen får gå in i hallen!"
        }
      ],
      "c3_3_intro": [
        {
          "who": "gm",
          "text": "Skymning i Oakhaven. Merricks ryttare har omringat gillet. Golvet i den gamla hallen har spruckit upp – och därunder glöder en sten."
        },
        {
          "who": "merrick",
          "text": "Tjugo år har jag väntat. The Master lovade mig Highwatch, sedan Oakhaven, sedan allt."
        },
        {
          "who": "aldric",
          "text": "Det där är vårt golv! Vi skulle precis… nåja, vi skulle precis laga det!"
        },
        {
          "who": "gm",
          "text": "Besegra Merrick. Försvara gillet – förstärkningar kommer från norr och söder."
        }
      ],
      "c3_2_victory": [
        {
          "who": "gm",
          "text": "Borggården är fri. Men Merrick är borta – på väg mot Oakhaven med de bästa ryttarna."
        },
        {
          "who": "isolde",
          "text": "Mot gillet. Mot sigillet. Vi måste hinna före!"
        },
        {
          "who": "gm",
          "text": "Isolde, The Dusk Rider, ansluter till truppen! Nästa mål: Oakhaven."
        }
      ],
      "c3_2_alarm": [
        {
          "who": "sellsword",
          "text": "Larm! Väck vakten – den vi betalar, alltså!"
        }
      ],
      "c3_2_intro": [
        {
          "who": "gm",
          "text": "Highwatch, natt. Porten står öppen. Inne på borggården väntar desertörer och mörka magiker – och ingen vakt syns till."
        },
        {
          "who": "isolde",
          "text": "Merrick har sålt fästningen! Min familjs fästning! Cloudberry och jag tar tillbaka den. Med eller utan er."
        },
        {
          "who": "aldric",
          "text": "Med, självklart. Gillet tar alltid uppdrag som innehåller ordet \"fästning\"."
        },
        {
          "who": "gm",
          "text": "Isolde strider som allierad. Besegra alla fiender på borggården."
        }
      ],
      "c3_1_victory": [
        {
          "who": "gm",
          "text": "I lådorna ligger gillets gamla räkenskaper – och ett brev med Highwatchs vaxsigill: \"Porten öppnas vid månskiftet. M.\""
        },
        {
          "who": "rowan",
          "text": "M. Kommendanten i Highwatch heter Merrick.",
          "opt": true
        },
        {
          "who": "gm",
          "text": "Nästa mål: Highwatch."
        }
      ],
      "c3_1_boats": [
        {
          "who": "gm",
          "text": "Två båtar till lägger till vid bryggan. Smugglarna har förstärkning."
        }
      ],
      "c3_1_intro": [
        {
          "who": "gm",
          "text": "Regn över Alderford. Vid bryggan lastar smugglare av lådor märkta med gillets gamla sigill."
        },
        {
          "who": "aldric",
          "text": "Våra lådor! Våra… gamla, borttappade lådor! Vem har dem?"
        },
        {
          "who": "gm",
          "text": "Besegra alla smugglare. Två kistor står vid bryggorna – och tjuvarna springer efter dem. Regnet gör vind och vatten starkare."
        }
      ],
      "c2_3_victory": [
        {
          "who": "gorran",
          "text": "Guldet… kom från Oakhaven. Under ert eget tak… ligger det tredje…"
        },
        {
          "who": "gm",
          "text": "Släggan faller till marken. Runstenen glöder upp igen. Det andra sigillet håller."
        },
        {
          "who": "aldric",
          "text": "Under vårt tak? Gillets källare? Där förvarar vi ju bara… gamla stövlar och läckor."
        },
        {
          "who": "gm",
          "text": "I ruinerna hittar truppen ett Master Seal. Nästa kapitel tar er hem till The Green Realm."
        }
      ],
      "c2_3_taunt": [
        {
          "who": "gorran",
          "text": "Kom bara. Den här rustningen har tagit emot värre än en rostig riddare."
        }
      ],
      "c2_3_intro": [
        {
          "who": "gm",
          "text": "Gryning över Hammerfall. Vid Städets helgedom står krigsherren Gorran med en slägga höjd över runstenen."
        },
        {
          "who": "gorran",
          "text": "Ett slag till så spricker den. The Master betalar i guld – riktigt guld, med gillets stämpel på."
        },
        {
          "who": "aldric",
          "text": "Gillets stämpel? Det… det är omöjligt. Vi har inte haft guld sedan pumpafallet."
        },
        {
          "who": "gm",
          "text": "Besegra Gorran. Riddarna vid helgedomen står kvar på sina poster tills ni kommer nära."
        }
      ],
      "c2_2_victory": [
        {
          "who": "gm",
          "text": "Det blir tyst. Gruvarbetarna kommer fram ur sina gömställen och lovar truppen fri malm i ett år. Eller en vecka. De förhandlar fortfarande."
        },
        {
          "who": "elowen",
          "text": "Skakningarna kommer från Hammerfall. Sigillet där håller på att ge vika.",
          "opt": true
        },
        {
          "who": "gm",
          "text": "Irondeep öppnar sina portar för truppen. Nästa mål: Hammerfall."
        }
      ],
      "c2_2_mine": [
        {
          "who": "gm",
          "text": "Ett nytt dån från gruvan – fler varelser tumlar ut i snön."
        }
      ],
      "c2_2_intro": [
        {
          "who": "gm",
          "text": "Irondeep, natt. Marken darrar, och ur gruvans mun väller goblins, vargar och troll – på flykt från något längre ner."
        },
        {
          "who": "rowan",
          "text": "De flyr inte från oss. De flyr från berget.",
          "opt": true
        },
        {
          "who": "aldric",
          "text": "Då står vi i vägen för både dem och berget. Utmärkt. Precis som jag planerade."
        },
        {
          "who": "gm",
          "text": "Besegra alla fiender. Trollen läker varje tur tills eld eller magi träffar dem, och fler kryper ut ur gruvan."
        }
      ],
      "c2_1_victory": [
        {
          "who": "gm",
          "text": "Desertörerna drar sig tillbaka mot bergen. Dravkhars port öppnas med ett dån, och dvärgarna bjuder på öl i stora krus."
        },
        {
          "who": "brynja",
          "text": "Gorran tog armén mot Hammerfall – min by. Där står det gamla städet, helgedomen. Jag följer med er."
        },
        {
          "who": "gm",
          "text": "Brynja, The Shieldmaiden, ansluter till truppen! Dravkhar öppnar sina portar. Men först: något skakar gruvorna i Irondeep."
        }
      ],
      "c2_1_more": [
        {
          "who": "deserter_knight",
          "text": "Gorran betalar dubbelt till den som tar porten! Framåt!"
        },
        {
          "who": "gm",
          "text": "Fler ryttare galopperar fram genom snön."
        }
      ],
      "c2_1_intro": [
        {
          "who": "gm",
          "text": "Snön yr runt Dravkhar, dvärgarnas fäste. Vid porten står en armé av desertörer – och de är inte här för att handla."
        },
        {
          "who": "brynja",
          "text": "Ni där, i den bucklade rustningen! Ni ser ut att tåla ett slag. Ställ er bredvid mig."
        },
        {
          "who": "aldric",
          "text": "Patina, min dam. Det heter patina. Men ja – gärna!"
        },
        {
          "who": "gm",
          "text": "Brynja strider som allierad. Snöstormen gör det tungt för ryttare och rustade på öppen mark. Besegra alla fiender."
        }
      ],
      "c1_3_victory": [
        {
          "who": "hessa",
          "text": "Ett sigill… är bara ett av fem… Berget… minns…"
        },
        {
          "who": "gm",
          "text": "Hessa sjunker ihop vid altaret. Stenen slutar knaka, och ett svagt sken lägger sig över träsket. Det första sigillet håller."
        },
        {
          "who": "elowen",
          "text": "Kartan visar ett tecken till: ett städ, högt uppe i bergen.",
          "opt": true
        },
        {
          "who": "gm",
          "text": "Och goda nyheter från norr: dvärgarna har grävt sig igenom snön. Passet till The Wild Peaks är öppet!"
        }
      ],
      "c1_3_taunt": [
        {
          "who": "hessa",
          "text": "The Master har fem dörrar att knacka på. Ni kan inte stå vid alla."
        }
      ],
      "c1_3_intro": [
        {
          "who": "gm",
          "text": "Helgonet i Whisperfen har sjunkit halvvägs ner i dyn. Vid altaret står Hessa och läser högt ur en bok som inte borde finnas."
        },
        {
          "who": "hessa",
          "text": "Tre hundra år av tystnad. Hör ni hur sigillet knakar? Det är musik."
        },
        {
          "who": "aldric",
          "text": "Sluta läsa genast! I gillets namn! …Och i bibliotekets också, den där boken är säkert försenad."
        },
        {
          "who": "gm",
          "text": "Besegra Hessa för att rädda sigillet. Irrbloss och träskvarelser vaktar stigen – vattnet går inte att gå genom."
        }
      ],
      "c1_2_victory": [
        {
          "who": "gm",
          "text": "En efter en tänds lyktorna i trädkronorna. Kultisterna bländas och flyr skrikande ut i skogen."
        },
        {
          "who": "elowen",
          "text": "Systrarna säger att kultens ledare, Hessa, har gått mot helgonet i träsket. Mot sigillet!",
          "opt": true
        },
        {
          "who": "gm",
          "text": "Sylvanor öppnar sina portar för truppen: taverna, marknad, smedja och gille. Nästa mål: Whisperfen."
        }
      ],
      "c1_2_wave": [
        {
          "who": "dark_mage",
          "text": "Släck det sista ljuset! När Sylvanor är mörkt öppnar sigillet sig av sig självt!"
        },
        {
          "who": "gm",
          "text": "En ny våg bryter fram ur dimman. Håll linjen!"
        }
      ],
      "c1_2_intro": [
        {
          "who": "gm",
          "text": "Natt i Sylvanor. Trädtoppsstadens lyktor är släckta – någon har stulit oljan – och dimman kryper in mellan stammarna."
        },
        {
          "who": "elowen",
          "text": "Klostret! Systrarna behöver bara tid att tända lyktorna igen. Ljuset håller mörkret borta.",
          "opt": true
        },
        {
          "who": "aldric",
          "text": "Då ger vi dem tid. Ingen passerar den här porten. …Vilken port var det nu?"
        },
        {
          "who": "gm",
          "text": "Håll ut i fem rundor. Fienderna kommer i vågor från öster, och forten vid porten skyddar och helar. Besegrar ni alla innan dess vinner ni ändå."
        }
      ],
      "c1_1_victory": [
        {
          "who": "gm",
          "text": "Kultisterna flyr in i skogen. Karavanen är räddad, och handlarna bjuder på torkad fisk av ren tacksamhet."
        },
        {
          "who": "lyra",
          "text": "De pratade om Sylvanor. Att porten ska falla i natt. Jag följer med er dit."
        },
        {
          "who": "rowan",
          "text": "En spårare till. Bra. Då kan jag sluta låtsas att jag vet vart vi är på väg.",
          "opt": true
        },
        {
          "who": "gm",
          "text": "Lyra, The Mossbearer, ansluter till truppen!"
        },
        {
          "who": "gm",
          "text": "En budbärare från Oakhaven hinner ikapp er: Varn har synts vid Blackfang Hollow igen, med ett nytt band. Hålan är öppen – om ni vill avsluta det ni påbörjade."
        }
      ],
      "c1_1_more": [
        {
          "who": "cultist",
          "text": "Fler av oss! Låt inte riddaren nå vagnarna!"
        },
        {
          "who": "gm",
          "text": "Förstärkningar kliver fram från östra vägen."
        }
      ],
      "c1_1_intro": [
        {
          "who": "gm",
          "text": "Kustvägen mot Sylvanor. Havet brusar, måsarna skriker – och en karavan står i brand."
        },
        {
          "who": "elowen",
          "text": "Den där symbolen på kåporna… samma som på kartan de ville stjäla från mig!",
          "opt": true
        },
        {
          "who": "cultist",
          "text": "Sök igenom vagnarna! The Master vill ha varenda karta, varenda bok."
        },
        {
          "who": "lyra",
          "text": "Jag har legat i buskarna här i två dagar och väntat på det här. Ni kom lägligt."
        },
        {
          "who": "aldric",
          "text": "En dam i en buske! Gillet hälsar er välkommen. Siktar ni på dem som inte är jag?"
        },
        {
          "who": "gm",
          "text": "Lyra strider som allierad (grön). Besegra alla fiender – och se upp, en tjuv har ögonen på kistan vid vägen."
        }
      ],
      "d_ignis_victory": [
        {
          "who": "ignis",
          "text": "Imponerande… Vi ses igen… om tusen år."
        },
        {
          "who": "gm",
          "text": "Draken sjunker ihop i sin glödande bädd. Vulkanen suckar, och askan lägger sig."
        },
        {
          "who": "gm",
          "text": "Drakens hjärta slår nu i truppen: Drakhjärta. Eldmark bränner er aldrig mer."
        }
      ],
      "d_ignis_intro": [
        {
          "who": "gm",
          "text": "Vulkanens hjärta. Luften darrar av hetta, och på en bädd av guld och aska öppnar Ignis ett gult öga."
        },
        {
          "who": "ignis",
          "text": "Små varelser. I tusen år har ingen vågat väcka mig. Ni får äran att vara de första – och de sista."
        },
        {
          "who": "seraphina",
          "text": "Elden är min. Den kan inte vara din också.",
          "opt": true
        },
        {
          "who": "gm",
          "text": "Ignis flyger över allt, och elden från gapet når rutorna bakom målet. Ställ er inte på rad. Lycka till."
        }
      ],
      "d_spire_victory": [
        {
          "who": "obsidian_sorcerer",
          "text": "Mästaren… kommer att… få veta…"
        },
        {
          "who": "gm",
          "text": "Vharos glasbok splittras i tusen bitar. Spiran tystnar."
        },
        {
          "who": "gm",
          "text": "Det som stod i boken sitter kvar i truppens minne: Förbannelselära."
        }
      ],
      "d_spire_intro": [
        {
          "who": "gm",
          "text": "Högst upp i spiran står Vharos med en bok av svart glas. Varje ord som läses högt får väggarna att spricka."
        },
        {
          "who": "obsidian_sorcerer",
          "text": "Mästaren lovade mig att ni skulle komma. Mästaren lovade också att ni skulle vara fler."
        },
        {
          "who": "morwen",
          "text": "Obsidianmagi. Klumpigt, högljutt och onödigt. Jag älskar det.",
          "opt": true
        },
        {
          "who": "gm",
          "text": "Förbannelserna sprider sig till alla som står bredvid målet. Sprid ut truppen."
        }
      ],
      "d_duskvault_victory": [
        {
          "who": "duskvault_lich",
          "text": "Det här… är bara… ett avbrott…"
        },
        {
          "who": "gm",
          "text": "Morvath smulas till damm. De gröna lågorna slocknar, och skeletten faller ihop där de står."
        },
        {
          "who": "gm",
          "text": "Den som stod emot döden lär sig slå först: Vantage."
        }
      ],
      "d_duskvault_intro": [
        {
          "who": "gm",
          "text": "Kryptans djupaste sal. Ljusen brinner med grön låga, och på en tron av ben sitter Morvath."
        },
        {
          "who": "duskvault_lich",
          "text": "Levande. Hur förfriskande. Ni blir utmärkta tjänare när ni har slutat andas."
        },
        {
          "who": "malakor",
          "text": "Morvath. Jag läste dina böcker en gång. Jag ångrar det fortfarande.",
          "opt": true
        },
        {
          "who": "gm",
          "text": "Lichen står kvar på sin tron och väcker skelett var tredje tur. Var snabba."
        }
      ],
      "d_frostfall_victory": [
        {
          "who": "stone_colossus",
          "text": "Vakten… är… över."
        },
        {
          "who": "gm",
          "text": "Kolossen faller sönder i block av is och sten. Under den ligger en lans av silver, blank som på första dagen."
        },
        {
          "who": "gm",
          "text": "Runorna lämnar ett spår i truppens hud: Runhud."
        }
      ],
      "d_frostfall_intro": [
        {
          "who": "gm",
          "text": "I mitten av ruinen står en staty av sten och is, tre gånger så lång som en man. Runorna på den börjar lysa."
        },
        {
          "who": "stone_colossus",
          "text": "INGEN… PASSERAR… HRIMGARD."
        },
        {
          "who": "gm",
          "text": "Runskölden gör kolossen nästan omöjlig att skada med vapen. Magi bryter skölden – sedan biter stålet."
        }
      ],
      "d_mirewood_victory": [
        {
          "who": "gm",
          "text": "Huvudena sjunker ett efter ett ned i dyn. Dimman lättar, och fåglarna vågar sjunga igen."
        },
        {
          "who": "mirella",
          "text": "Tre flaskor hydragift! Det här räcker till… nej, det säger jag inte högt.",
          "opt": true
        },
        {
          "who": "gm",
          "text": "Hydrans list går vidare till truppen: Giftbett. Och någon har lämnat ett Master Seal i dyn."
        }
      ],
      "d_mirewood_intro": [
        {
          "who": "gm",
          "text": "Vattnet i Mirewood Deep är stilla. Alldeles för stilla. Sedan reser sig fem huvuden ur dyn, ett i taget."
        },
        {
          "who": "bog_hydra",
          "text": "Sssssss…"
        },
        {
          "who": "mirella",
          "text": "Mirewyrm! Jag har samlat gift från den i åratal – men aldrig från alla huvudena samtidigt.",
          "opt": true
        },
        {
          "who": "gm",
          "text": "Hydran biter två gånger och dess bett förgiftar. Den tål inte eld. Ta med motgift."
        }
      ],
      "d_irondeep_victory": [
        {
          "who": "troll_chieftain",
          "text": "Grukk… trött. Grukk sover nu. Ta malmen…"
        },
        {
          "who": "gm",
          "text": "Hövdingen rasar ihop över sin tron av vagnar. Gruvan blir tyst – för första gången på månader."
        },
        {
          "who": "bram",
          "text": "Det här ska firas. Jag har en tunna kvar någonstans!",
          "opt": true
        },
        {
          "who": "gm",
          "text": "Ni har lärt er något av trollets envishet: Trollblod."
        }
      ],
      "d_irondeep_intro": [
        {
          "who": "gm",
          "text": "Längst in i gruvan har någon byggt en tron av malmvagnar. På den sitter ett troll med en klubba stor som en ek."
        },
        {
          "who": "troll_chieftain",
          "text": "GRUKK äger gruvan nu. Små människor betalar tull. Tull är… allt."
        },
        {
          "who": "bram",
          "text": "Jag har rullat tunnor genom de här gångarna i tio år. Ingen tar ut tull på mina tunnor!",
          "opt": true
        },
        {
          "who": "gm",
          "text": "Trollets sår läker medan ni tittar. Magi och eld stoppar det – kom ihåg det."
        }
      ],
      "p1_intro": [
        { "who": "gm", "text": "Landsvägen mot Alderford slingrar sig genom stilla jordbruksbygd. Lite för stilla. En ensam riddare i buckig rustning rider fram och nynnar på en marschsång, lätt falskt." },
        { "who": "aldric", "text": "Sir Aldric av Oakhavens äventyrargille, på uppdrag! …Nåja. Jag ska leverera ett brev. Men det är ett väldigt viktigt brev." },
        { "who": "bandit", "text": "Se där, gubbar! En plåtburk på hästryggen. Den där rustningen är värd minst tio silver – om vi skrapar bort rosten." },
        { "who": "aldric", "text": "Rost? Det där är patina! Ädel, historisk patina!" }
      ],
      "p1_rowan": [
        { "who": "gm", "text": "En pil viner ut ur skogen i norr och borrar sig in i ett träd, ett fingerbredd från en bandits öra." },
        { "who": "rowan", "text": "Fyra mot en? Det är inget slagsmål, det är ett rån. Får jag jämna ut oddsen?" },
        { "who": "aldric", "text": "En mystisk bågskytt! Välkommen, vän – sikta på dem som inte är jag!" },
        { "who": "gm", "text": "Rowan (grön) är allierad – jag styr honom. Bågar kan inte skjuta på grannrutan, så han håller avstånd." }
      ],
      "p1_reinforce": [
        { "who": "bandit", "text": "Hörru! Vänta på mig! Jag skulle bara knyta skon!" },
        { "who": "gm", "text": "En bandit till rusar fram ur buskarna i sydöst. Han verkar ha försovit sig." }
      ],
      "p1_victory": [
        { "who": "gm", "text": "Den sista banditen flyr hals över huvud. Bågskytten sänker bågen och kliver fram ur skogsbrynet." },
        { "who": "rowan", "text": "Du slåss bra. Högljutt, men bra." },
        { "who": "aldric", "text": "Och du skjuter som vinden själv! Sir Aldric av Äventyrargillet. Och du är…?" },
        { "who": "rowan", "text": "Rowan. Jag har följt de här banditerna i tre dagar. De är bara fotfolk – deras ledare, Varn, ger order. Och någon betalar honom bra." },
        { "who": "aldric", "text": "Mästaren… Brevet varnar just för det här! Då rider vi tillsammans. Gillet välkomnar alltid nya medlemmar. Det bjuds på soppa." },
        { "who": "rowan", "text": "…Är soppan god?" },
        { "who": "aldric", "text": "Nej." },
        { "who": "rowan", "text": "Jag följer med ändå." },
        { "who": "gm", "text": "Rowan, The Wind Whisperer, ansluter till truppen!" }
      ],
      "p2_intro": [
        { "who": "gm", "text": "Rowans spår leder in i Elderwoods utkant, till en gammal ruin. Det börjar skymma. Någon sjunger mellan stenarna – och någon annan skriker order." },
        { "who": "elowen", "text": "Snälla, jag har inga pengar! Bara en karta, lite örter och en väldigt fin sång!" },
        { "who": "varn", "text": "Kartan räcker, prästinna. Mästaren betalar bra för vägen till sigillen. Ta henne, pojkar!" },
        { "who": "rowan", "text": "Det där är Varn, banditernas ledare. Han står på fortet i öster. Faller han skingras resten." },
        { "who": "aldric", "text": "Håll ut, fröken! Riddare på väg! …Så fort jag har vänt hästen åt rätt håll." },
        { "who": "gm", "text": "Mål: besegra Varn. Elowen (grön) styrs av mig och får inte falla – hennes fort skyddar och helar. Varn håller sig nära sitt fort men slår till mot den som kommer nära. Tjuven vill åt kistan i söder." }
      ],
      "p2_charge": [
        { "who": "varn", "text": "Vad står ni och gapar för? Anfall!" },
        { "who": "gm", "text": "Banditerna vid ruinen vaknar till liv. Det här blir stökigt." }
      ],
      "p2_victory": [
        { "who": "varn", "text": "Grr… Nu räcker det! Vill du leka hjälte, plåtburk? Lek med det här då!" },
        { "who": "gm", "text": "Varn sätter två fingrar i munnen och visslar. Hovar dånar ur mörkret – en banditryttare stormar fram mellan stenarna." },
        { "who": "elowen", "ifAlive": "rowan", "text": "Vänta – nej! Släpp mig! Aldric! Rowan!" },
        { "who": "elowen", "ifFallen": "rowan", "text": "Vänta – nej! Släpp mig! Aldric!" },
        { "who": "varn", "text": "Prästinnan kan vägen till sigillen bättre än någon karta. Mästaren kommer att bli förtjust. Kom och hämta henne, plåtburk – om du vågar!" },
        { "who": "gm", "text": "Innan någon hinner fram svingar ryttaren upp Elowen i sadeln och försvinner in i skogen, med Varn haltande efter." },
        { "who": "aldric", "text": "Efter dem! En riddare överger aldrig en dam i nöd! …Åt vilket håll red de?" },
        { "who": "rowan", "text": "Österut. Djupa spår, tung häst. De är på väg mot Blackfang Hollow – det gamla banditlägret uppe i bergen. Vi är där till natten." },
        { "who": "gm", "ifFallen": "rowan", "text": "Spåren i leran går österut: djupa, en tung häst. Ryttaren är på väg mot Blackfang Hollow – det gamla banditlägret uppe i bergen. Ni hinner dit till natten." },
        { "who": "gm", "text": "Elowen har blivit kidnappad! Hämta andan och se över utrustningen – räddningen börjar så fort ni är redo." }
      ],
      "p3_intro": [
        { "who": "gm", "text": "Natten har fallit över Blackfang Hollow. Lägereldar fladdrar mellan tälten, och någonstans sjunger en bandit väldigt illa." },
        { "who": "varn", "text": "Dubbla vakten! Den där plåtburken är envis nog att följa efter oss ända hit." },
        { "who": "elowen", "text": "Han kommer. Och när han gör det kommer ni att ångra er. …Dessutom kliar de här repen väldigt mycket." },
        { "who": "rowan", "text": "Jag ser henne – fastbunden vid tältet i öster. En ryttare vaktar henne. Varn står vid gömstället." },
        { "who": "aldric", "text": "Då är planen följande: vi stormar in, befriar damen och besegrar skurken! …Helst i den ordningen." },
        { "who": "gm", "text": "Mål: besegra Varn. Befria Elowen genom att avsluta en hjältes tur bredvid henne – sedan får hon inte falla. Natt: bågar når en ruta kortare." }
      ],
      "p3_taunt": [
        { "who": "bandit_rider", "text": "Ett steg till så får prästinnan göra en liten resa till Mästaren – utan er!" },
        { "who": "varn", "text": "Sluta prata och slåss! Tänd facklorna!" },
        { "who": "gm", "text": "Hela lägret vaknar. Nu blir det hett." }
      ],
      "p3_rescue": [
        { "who": "elowen", "text": "Ni kom! Jag visste det! Jag kan ha sagt det till banditerna ungefär fyrtio gånger." },
        { "who": "aldric", "text": "Min fröken! Är du skadad?" },
        { "who": "elowen", "text": "Bara min stolthet. Och mina handleder. Låt mig hjälpa till – jag kan hela!" },
        { "who": "gm", "text": "Elowen är fri och strider som allierad (grön). Skydda henne!" }
      ],
      "p3_victory": [
        { "who": "varn", "text": "Nej… inte igen! Mästaren kommer att… Mästaren kommer att…" },
        { "who": "gm", "text": "Varn backar, snubblar över en låda stulna pumpor och flyr ut i natten. Utan sin ledare skingras banditerna för vinden." },
        { "who": "elowen", "text": "Tack – allihop. Jag heter Elowen. Jag var på väg till marknaden i Oakhaven… tror jag. Är det här Oakhaven?" },
        { "who": "aldric", "text": "Nej. Men dit ska vi! Vad ville Varn med dig?" },
        { "who": "elowen", "text": "Mitt kloster har en stjärnkarta som visar var de fem sigillen vilar. Jag har sett den så många gånger att jag kan varje stjärna utantill." },
        { "who": "rowan", "text": "Då slutar Mästaren aldrig jaga henne. Hon är säkrast hos oss." },
        { "who": "elowen", "text": "Får jag följa med er? Jag kan hela. Och sjunga!" },
        { "who": "aldric", "text": "Då är du välkommen till Äventyrargillet! Det bjuds på soppa." },
        { "who": "gm", "text": "Elowen, The Starsinger, ansluter till truppen! Så slutar prologen. Resten av kampanjen ritar jag fortfarande på – under tiden väntar truppen i Oakhaven." }
      ]
    }
  }
});
