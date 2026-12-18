# Test, speltest och leverans

## Kontrollera ett bygge

Fastställ vilken version, startmetod, plattform och vilka filer som faktiskt går att kontrollera. Välj prov efter risken. En granskning av kod kan stödja ett påstående om struktur men räcker inte för att bevisa hur ett spel ser ut eller beter sig vid körning.

| Område | Exempel på prov | Spara som belägg |
| --- | --- | --- |
| Start | Starta rent från den levererade kopian. Kontrollera fel, saknade resurser och första interaktion. | Version, miljö, startmetod och observerat resultat. |
| Regler | Följ en giltig handling, ett gränsfall och en otillåten handling. | Ingångsvärden, förväntat och faktiskt tillstånd. |
| Förlopp | Prova mål eller avslut, misslyckande om tillämpligt, paus och flera omstarter. | Steg eller händelselogg och vad som nollställs. |
| Presentation | Granska faktisk bild vid relevanta storlekar. Kontrollera överlapp, kontrast, fokus, beskärning och synlig respons. | Skärmbild eller konkret visuell observation med bildstorlek. |
| Styrning | Prova relevanta enheter, snabb upprepning, fokusbyte och alternativa styrsätt. | Enhet, handling, synligt resultat och kvarstående hinder. |
| Beständighet | Prova nytt läge, återupptagning och felaktigt eller äldre data på en kopia. | Formatversion och återhämtning. |
| Stabilitet | Upprepa ett känt förlopp, följ resursåtgång och leta efter dubbla händelser och avbrott. | Varaktighet, antal försök och faktisk mätning. |

För varje viktigt krav, ange krav-ID, metod, förväntat utfall, observerat utfall, belägg och status. Använd **godkänt**, **underkänt**, **ej testat** eller **ej tillämpligt**. Förklara de två sista. Redovisa ett misslyckat försök även om ett senare omprov lyckas. Nämn vad som har ändrats. Skilj mellan upptäckta fel och funktioner som saknas. Om verktyg eller åtkomst saknas, lämna ett konkret manuellt prov.

## Speltest med människor

Definiera vad ni vill lära er och en neutral uppgift som inte avslöjar lösningen. Notera var spelaren tvekar, vad personen gör, hur lång tid det tar om det mäts och vad personen själv uppger. Håll observation, citat, tolkning och åtgärdsförslag åtskilda. Ange antal deltagare och version. Hitta inte på spelare, citat eller siffror. Vid avsaknad av deltagare, ge ett upplägg och märk att mänskligt speltest återstår.

Fråga efter försöket vad spelaren trodde skulle hända och vad som var svårt att förstå. Välj en förändring och planera ett jämförbart omprov. En åsikt från en person kan vara värdefull utan att beskriva hela målgruppen.

## Felkort och prioritering

Namnge felet efter det synliga problemet. Anteckna version, miljö, startläge, kortaste steg, förväntat och faktiskt utfall, frekvens, konsekvens och möjlig tillfällig väg runt. Skilj bekräftad orsak från hypotes. Prioritera förlust av data, krasch och stopp i huvudflödet, därefter allvarliga spelhinder, därefter mindre fel. Återskapa felet, prova rättningen och kör ett närliggande fall som ska fortsätta fungera.

## Leveransbeslut

1. Namnge mål, plattform och exakt version. Jämför innehållet med det ni faktiskt lovat.
2. Granska vilka filer, beroenden, användningsvillkor, krediter, språk och inställningar som följer med. Håll arbetsmaterial, testdata, hemligheter och personliga sparfiler utanför paketet.
3. Vid paketeringsuppdrag, skapa en ny lokal kopia. Packa upp den i en tom mapp och testa den utlovade startvägen, minst en verklig handling och avslut eller omstart där det är relevant. Ange om enheten eller målsystemet inte kunde provas.
4. Redovisa **klar för angivet prov**, **avvakta** eller **otillräckligt underlag** med skäl, kända problem och hur man återgår till föregående version. Ett fungerande lokalt prov är ett begränsat besked.
5. Skriv ändringsnotiser utifrån verifierade skillnader. Separera nyheter, rättningar och kvarstående fel. Håll språk och ton anpassade till mottagaren. Extern publicering är ett separat beslut.
