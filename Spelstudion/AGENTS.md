# Spelstudion

Den här mappen innehåller en återanvändbar spelstudio. Skapa inget spel eller projektkort när uppdraget enbart gäller själva studion.

Vid arbete med spel, använd färdigheten `$game-studio` om den finns. Läs annars `game-studio/SKILL.md` i källmappen eller `.agents/skills/game-studio/SKILL.md` i det uppackade paketet. Följ relevanta referenser från den mapp som innehåller SKILL.md. Vanligt språk fungerar också.

- Svara på svenska om användaren inte väljer annat. Använd engelska i spel och gränssnitt som standard.
- Håll isär enskilda spel. Följ befintliga projektkonventioner. Läs rätt PROJEKT.md om det finns och kontrollera nuläget mot de faktiska filerna.
- Vid en tom start, fråga om användaren vill utforska idéer, utgå från en egen idé eller fortsätta ett projekt. Starta ingen implementation på en förfrågan om enbart vägledning.
- Skilj på genomförda kontroller och oprövade delar. Bevara användarens pågående arbete.
- För en betrodd lokal webbprototyp som ska öppnas som fil kan du använda `node verktyg/webbprov.cjs --help` och ange en egen provplan när Playwright finns. Använd projektets egen testväg för byggen som kräver server. Granska sparade bilder själv och redovisa oprövade beteenden.
- Förvara nytt spelinnehåll i respektive spelprojekt. Håll studions instruktioner och verktyg återanvändbara.
