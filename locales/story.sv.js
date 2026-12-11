/* Svenska storytexter: inledningen, prologens strider och dialoger.
   Namn översätts aldrig (designbeslut fråga 10). Varje replik har en talare (who):
   gm = Spelledaren, ett hjälte-id eller ett fiende-id. Inledningens sidor har en
   bakgrundsscen (assets/scenes/<scene>.png), en rubrik och en text. Laddas efter sv.js. */
Object.assign(window.FOE.locales.sv, {
  "story": {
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
      }
    },
    "scenes": {
      "p1_intro": [
        { "who": "gm", "text": "Landsvägen mot Alderford slingrar sig genom stilla jordbruksbygd. Lite för stilla. En ensam riddare i buckig rustning rider fram och nynnar på en marschsång, lätt falskt." },
        { "who": "aldric", "text": "Sir Aldric av Oakhavens äventyrargille, på uppdrag! …Nåja. Jag ska leverera ett brev. Men det är ett väldigt viktigt brev." },
        { "who": "bandit", "text": "Se där, gubbar! En plåtburk på hästryggen. Den där rustningen är värd minst tio silver – om vi skrapar bort rosten." },
        { "who": "aldric", "text": "Rost? Det där är patina! Ädel, historisk patina!" },
        { "who": "gm", "text": "Ett tips från mig: välj Aldric och klicka på en blå ruta för att flytta honom. Röda rutor visar vad han kan anfalla. Svärd slår yxa, så banditerna biter knappt på honom – men akta dig för lansarna." }
      ],
      "p1_rowan": [
        { "who": "gm", "text": "En pil viner ut ur skogen i norr och borrar sig in i ett träd, ett fingerbredd från en bandits öra." },
        { "who": "rowan", "text": "Fyra mot en? Det är inget slagsmål, det är ett rån. Får jag jämna ut oddsen?" },
        { "who": "aldric", "text": "En mystisk bågskytt! Välkommen, vän – sikta på dem som inte är jag!" },
        { "who": "gm", "text": "Rowan strider som allierad (grön), och jag styr honom tills vidare. Bågar når inte fiender alldeles intill, så han håller avstånd. Klarar ni er båda kanske han följer med er." }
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
        { "who": "gm", "text": "Elowen är en allierad (grön). Jag styr henne och hon får inte falla. Hon står på ett fort som skyddar och helar. Besegra Varn för att vinna – och se upp för tjuven, han är ute efter skattkistan i söder." }
      ],
      "p2_charge": [
        { "who": "varn", "text": "Vad står ni och gapar för? Anfall!" },
        { "who": "gm", "text": "Banditerna vid ruinen vaknar till liv. Det här blir stökigt." }
      ],
      "p2_victory": [
        { "who": "varn", "text": "Grr… Nu räcker det! Vill du leka hjälte, plåtburk? Lek med det här då!" },
        { "who": "gm", "text": "Varn sätter två fingrar i munnen och visslar. Hovar dånar ur mörkret – en banditryttare stormar fram mellan stenarna." },
        { "who": "elowen", "text": "Vänta – nej! Släpp mig! Aldric! Rowan!" },
        { "who": "varn", "text": "Prästinnan kan vägen till sigillen bättre än någon karta. Mästaren kommer att bli förtjust. Kom och hämta henne, plåtburk – om du vågar!" },
        { "who": "gm", "text": "Innan någon hinner fram svingar ryttaren upp Elowen i sadeln och försvinner in i skogen, med Varn haltande efter." },
        { "who": "aldric", "text": "Efter dem! En riddare överger aldrig en dam i nöd! …Åt vilket håll red de?" },
        { "who": "rowan", "text": "Österut. Djupa spår, tung häst. De är på väg mot Blackfang Hollow – det gamla banditlägret uppe i bergen. Vi är där till natten." },
        { "who": "gm", "text": "Elowen har blivit kidnappad! Hämta andan och se över utrustningen – räddningen börjar så fort ni är redo." }
      ],
      "p3_intro": [
        { "who": "gm", "text": "Natten har fallit över Blackfang Hollow. Lägereldar fladdrar mellan tälten, och någonstans sjunger en bandit väldigt illa." },
        { "who": "varn", "text": "Dubbla vakten! Den där plåtburken är envis nog att följa efter oss ända hit." },
        { "who": "elowen", "text": "Han kommer. Och när han gör det kommer ni att ångra er. …Dessutom kliar de här repen väldigt mycket." },
        { "who": "rowan", "text": "Jag ser henne – fastbunden vid tältet i öster. En ryttare vaktar henne. Varn står vid gömstället." },
        { "who": "aldric", "text": "Då är planen följande: vi stormar in, befriar damen och besegrar skurken! …Helst i den ordningen." },
        { "who": "gm", "text": "Elowen är fånge. Avsluta turen med en hjälte precis bredvid henne så är hon fri – då strider hon vid er sida och helar. Det är natt, så bågar når en ruta kortare. Besegra Varn för att vinna, och när Elowen är fri får hon inte falla." }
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
