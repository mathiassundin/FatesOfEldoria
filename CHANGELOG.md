# Ändringslogg

Alla större ändringar i Fates of Eldoria, nyast först. Detaljerna och skälen står i [docs/designbeslut.md](docs/designbeslut.md) (avsnitt 3.17 för 0.11–1.0.0).

## 1.0.0 – 2026-12-17

Första hela versionen: storyn går att spela från prologen till epilogen, alla hjältar går att få tag på och alla föremål går att hitta.

- **Balanspass:** hela storykurvan har simulerats i båda stridslägena med en trupp på stridens nivå. Med en försiktig Aldric vinner spelets egen AI 50–100 % av striderna i Tactical. De svåraste (omkring 50 %) är några av kapitlens sista strider och de två sista striderna vid vulkanen, som de ska vara. Inga värden ändrades.
- **Speltest (Tactical, Classic):**
  - **Blackfang Hollow** är en liten dungeon (2 våningar, nivå 2–4) med Varn som boss och skillen Banditknep. Den öppnar efter kapitel 1:s första strid och visas låst med en förklaring innan dess.
  - **Fienderna:** vakter vaknar när truppen kommer inom räckhåll och väcker vakterna runt sig. Bossar går upp till två rutor från sin post för att anfalla.
  - **Permadöd:** en gäst som faller (t.ex. Rowan i första striden) drar sig tillbaka och ansluter ändå. En hjälte som dött i Classic kan inte rekryteras igen och har inga repliker. Tre scener fick alternativa repliker.
  - **Butiken:** tydligare värden, jämförelse per hjälte med + och −, varning och en fråga när ingen i truppen kan använda varan.
  - **Kortare texter** i stridstipsen, spelguiden och prologen.
  - **Mångfald:** tio hjältar har nya porträtt, sprites och bios: Rowan, Kaelen, Durnik, Isolde, Faelar, Seraphina, Brynja, Pip, Soren och Caelum. Nu finns fler hudtoner, hårtyper, åldrar och kroppsformer, och några hjältar har synliga särdrag som en protes, en hörapparat och ett blixtärr. Fiender kan ha flera bilder: Bandit, Legosoldat, Tjuvskytt, Ficktjuv, Banditryttare, Häxmagiker, Kultist, Mörk magiker, Desertör, Sandplundrare, Wyvernplundrare, Gladiator, Gropkämpe, Arenans bågskytt, Arenans lansbärare, Arenans eldmagiker, Handelsmannen (eskorten), Skelettkrigaren, Skelettbågskytten och alla monster (grottgoblin, troll, vargarna, kärrlurare, irrbloss, trädjätte, stengolem och askimp) har två varianter var (arenans fighters med eget porträtt per variant, och varje variant har en egen pixelfigur som reserv) som turas om, så original och variant står i samma strid.
  - **Mindre lagg:** världskartan och tärningsslaget ritar om mycket mindre (glöden och rutten belastar inte längre kartan, och figuren glider utan att layouten räknas om). I striden ligger marken och markeringarna på en egen canvas, och en musrörelse över rutorna gör ungefär hälften så mycket arbete som förut.
  - **Vägen till huvuduppdraget:** storyns mål har alltid en namnskylt i guld och en glödande ring. En guldprickad rutt leder dit från truppen. På smala skärmar pekar en pil vid kartans kant mot målet när det ligger utanför bild, och målrutan visar hur många etapper det är kvar.
  - **Bara händerna:** en hjälte vars vapen gått sönder kan fortfarande anfalla, med händerna. Skadan är liten (halva STR, ingen Mt), träffen är lägre, det blir ingen crit och räckvidden är 1. Enhetskortet visar att hjälten är obeväpnad, och märket över fienderna som går att anfalla och ikonen på Anfall-knappen är en knuten näve i stället för svärd.
  - **Bildladdningen:** bilderna som visas laddas först och packas upp i förväg. Strid, karta, stad, läger och dungeon visas först när deras bilder är klara (en kort laddningsridå, högst 4 s). Därför byts kodgrafiken inte längre mot bilderna mitt i, och första ritningen rycker inte.
- **Spelguiden** har fått artiklar om stavarnas sorter, hjältarna med egna uppdrag, ädelstenar och sällsynta varor, vad som händer efter storyn och om bestiariet och krönikan.
- **Fyra nya rykten** i tavernan leder mot hjältarna med egna uppdrag, och Duskvault-ryktet har fått en ledtråd.
- **Bestiariet och krönikan** följer med en exporterad sparfil och slås ihop vid import. De kan nollställas under Inställningar → Sparfil.
- **Tydligare tur i Tactical:** hotförhandsvisningen är lila i stället för röd, så den syns mot fiendernas röda räckvidd. Efter en handling väljs ingen hjälte automatiskt längre. Avslutar man turen med hjältar kvar markeras de på kartan och i trupplistan, och namnen framhävs i frågan. Med Nej ligger markeringen kvar och den närmaste väljs.
- Versionsnumret står i spelets hörn och i den installerade appens cache (`foe-v1.0.0`).

## 0.13 – Epilog, eftertexter, bestiarium och krönika

- **Epilog:** fem helskärmssidor efter den sista striden. Den spelas en gång. Äldre sparfiler där storyn redan är klar får den nästa gång världskartan öppnas.
- **Eftertexter:** efter epilogen och från huvudmenyn (*Eftertexter*).
- **Bestiarium** i spelguiden: alla 40 fiender. En fiende fylls i när truppen möter den, med porträtt, klass, element, nivå, vapen och hur många som fällts. Bestiariet gäller alla äventyr.
- **Ödets krönika** i spelguiden: 19 prestationer, från första segern till hela bestiariet. När en prestation låses upp visas en notis, som också läses upp. Krönikan gäller alla äventyr.

## 0.12 – Byte och föremålskällor

- **Ädelstenar** (rubin, safir, smaragd, diamant) finns nu:
  - i bossarnas belöningar, även när en dungeon klaras igen;
  - i dungeonernas kistor och låsta dörrar;
  - på världskartans naturliga 20.
- **Lokala varor** i städerna:
  - Dravkhar: plåtrustningar.
  - Irondeep: Sliten plåt och Restore.
  - Sylvanor: Radiance, Physic och Restore.
  - Vael-Zar: Bolt Storm och Rescue.
- **Basaren** säljer även Holy Ray, Bolt Storm och Plåtrustning.
- **Bättre dungeonkistor:**
  - Drycken följer dungeonens nivå: läkedryck, sedan stor läkedryck, sedan elixir.
  - Kistorna kan gömma sällsynt utrustning, till exempel Holy Ray i Duskvault och Warp i Obsidian Spire.

## 0.11 – Hjältarnas uppdrag och stavarna

- Sju hjältar som inte gick att få tag på har fått egna uppdrag:
  - **Aurelia** ansluter i Vael-Zar.
  - **Thrainor** ansluter i Sunscorch.
  - **Zara** ansluter när Kassim besegras i arenan.
  - **Malakor** ansluter när Duskvault klaras.
  - **Mirella** ansluter när hennes stora brygd är klar, i apoteket i Whisperfen.
  - **Soren** ansluter genom en särskild affisch i Highwatch.
  - **Nyx** ansluter genom en hemlig händelse.

  Var och en har en egen scen. Äldre sparfiler får de hjältar vars strider redan är klarade.
- **Stavarna:**
  - **Restore** botar gift och bedövning.
  - **Rescue** drar en kamrat i skydd.
  - **Warp** flyttar en kamrat till en vald ruta. Vid bordet får kamraten agera direkt efter.

## 0.10 och tidigare

Steg 1–11 i byggordningen, se *Status* i [README.md](README.md):

- grunden;
- speldatan;
- stridsmotorn och prologen;
- världskartan;
- Oakhaven;
- lägret;
- krogspelen;
- dungeonerna och Paragon;
- storyn och sidouppdragen;
- byarnas tjänster;
- Table Mode;
- musiken;
- dryckerna, receptboken och banden.
