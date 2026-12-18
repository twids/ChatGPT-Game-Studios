# Spelstudion

Öppna **[STARTA.html](STARTA.html)** i en webbläsare. Välj ett uppdrag, klicka på **Kopiera uppdrag** och klistra in texten i ChatGPT. Första valet **Starta studion** fungerar utan spelidé. Startsidan använder inga externa bibliotek och behöver ingen server eller API-nyckel. Själva samtalet sker i ChatGPT eller Codex.

Studion är en återanvändbar mall. Inget spel, ingen teknik och ingen genre har valts. Samtalet förs som standard på svenska. Text i spelet är på engelska om du inte ber om ett annat språk.

**Vill du använda en enda fil?** Bifoga [Studiohandbok.txt](ChatGPT/Studiohandbok.txt) i ChatGPT och skriv ”Använd Studiohandbok.txt. Starta studion.” Hela instruktionen och uppdragskatalogen ingår.

## Tre sätt att använda studion

| När du vill | Gör så här |
| --- | --- |
| Prova direkt | Behåll **Vanlig ChatGPT-chatt** på arbetsbordet. Grundregler och relevant metodstöd följer med uppdraget. |
| Arbeta med samma spel under flera pass | Skapa ett [ChatGPT-projekt](https://help.openai.com/en/articles/10169521-projects-in-chatgpt) per spel. Klistra in [Projektinstruktioner.txt](ChatGPT/Projektinstruktioner.txt) under projektets instruktioner. Lägg till [Studiohandbok.txt](ChatGPT/Studiohandbok.txt) som projektkälla. Välj **Projekt med studion** på arbetsbordet eller skriv direkt i projektet. |
| Arbeta i en projektmapp i Codex | Öppna den uppackade mappen Spelstudion. För ett befintligt projekt kan du i stället packa upp [game-studio.zip](game-studio.zip) i projektets `.agents/skills/` så att `.agents/skills/game-studio/SKILL.md` finns. Behåll övriga instruktioner och färdigheter. Välj `$game-studio` när den visas. [OpenAI om färdigheter](https://learn.chatgpt.com/docs/build-skills). |

Om ditt ChatGPT-konto tillåter uppladdning av färdigheter kan du även prova **Plugins → Skills → Add → Upload from your computer** med enbart [game-studio.zip](game-studio.zip). Kontrollera att färdigheten blir tillgänglig och välj den i chatten. Kontots funktioner och arbetsytans inställningar avgör vad du kan använda. [OpenAI om Skills i ChatGPT](https://help.openai.com/en/articles/20001066-skills-in-chatgpt).

## Skriv som vanligt

- ”Starta studion.”
- ”Visa vilka uppdrag studion har för design och test.”
- ”Gör en spelbrief av mina anteckningar. Vänta med kod.”
- ”Läs projektkortet och välj ett enda nästa steg. Förklara hur vi vet att det är klart.”
- ”Granska vad som faktiskt har testats och lämna över ett komplett projektkort.”

Uppdragen är vanliga meddelanden. Du kan kombinera dem eller formulera ett eget. De 17 specialistrollerna ger perspektiv som samma assistent kan använda. Vad som går att bygga, köra och granska beror på vilka verktyg och filer som finns i samtalet.

## Från en chatt till nästa

1. Be om **Lämna över projektet** i slutet av ett pass.
2. Kopiera Markdown-blocket till **Projektkort → Klistra in kort**. Kontrollera uppgifterna och spara PROJEKT.md i respektive spels mapp.
3. Öppna kortet på startsidan nästa gång. Granska texten som följer med under **Visa text**. Bifoga även relevanta spelfiler om assistenten behöver se eller köra spelet.

Startsidan håller utkast i den öppna fliken. Spara det du vill behålla innan du stänger den. Håll olika spel i separata flikar och mappar. Ett projektkort beskriver ett läge och innehåller ingen säkerhetskopia av spelet. Kopiera bara uppgifter du vill dela.

## Valfritt prov av framtida webbspel

I Codex kan du be studion att ”göra ett webbprov, granska bilderna och jämföra utfallet med spelbriefen”. Verktyget i det fullständiga paketet öppnar en betrodd lokal HTML-fil i en separat webbläsarsession utan nätåtkomst. Det kräver Node.js, Playwright och en Chromium-baserad webbläsare. För projekt som kräver server, använd projektets egna tester.

```text
node verktyg/webbprov.cjs --help
node verktyg/webbprov.cjs index.html prov-01
node verktyg/webbprov.cjs index.html prov-02 prov.json
```

Byt ut index.html mot den framtida startfilen och ange en ny resultatmapp per försök. Utan provplan kontrolleras bara inläsning, fel och möjlighet att ta en bild. Med en egen provplan kan verktyget utföra klick, tangenttryckningar och kontroller av synliga element och text. Se `--help` för filformat. Rapporten och bilderna sparas lokalt. En skickad knapptryckning bevisar inte att spelet reagerade. Kontrollera bilder och spelregler separat. Läs rapporten innan du delar den eftersom spelets felmeddelanden kan innehålla lokala uppgifter.

## Anpassning och kontroll

Handboken, färdigheten och startsidan byggs från samma underlag. I källmappen finns färdigheten under `game-studio/`. I det uppackade paketet finns den under `.agents/skills/game-studio/`. Redigera motsvarande SKILL.md, avsnitten i references eller uppgiftslistan i `verktyg/uppdrag.json`. Katalogen `references/uppdrag.md`, HTML-filen, ChatGPT-filerna och zip-paketen skapas på nytt vid bygge.

Följande kommandon behövs bara vid vidareutveckling av studion. Använd Python 3.9 eller senare. Webbtestet använder dessutom Node.js, Playwright och en Chromium-baserad webbläsare.

```text
python verktyg/bygg.py
python verktyg/kontroll.py
node verktyg/webbtest.cjs
```

Bygget packar en bestämd lista med studiofiler. Det tar aldrig med spelfiler, lokala projektkort eller annan projektdata automatiskt.

## Förlaga

Inspirerad av arbetsflödet i [Donchitos/Claude-Code-Game-Studios](https://github.com/Donchitos/Claude-Code-Game-Studios). Den här svenska studion har egna instruktioner, en egen startsida och ett portabelt projektkort. Den kör inga Claude-specifika kommandon, bakgrundsprocesser eller Git-hookar.
