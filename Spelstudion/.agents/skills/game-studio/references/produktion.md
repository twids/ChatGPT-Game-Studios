# Produktion och ändringar

## Välj arbetssätt

| Arbetssätt | Använd när | Lagom underlag |
| --- | --- | --- |
| Snabbt | En fråga, ett experiment eller en liten ändring | Mål, avgränsning, ett avgörande prov och kvarvarande osäkerhet. |
| Standard | Ett spel utvecklas under flera pass | Kort brief, prioriterad arbetslista, verifiering per viktigt krav och ett aktuellt projektkort. |
| Fördjupat | Flera beroenden, svårt teknikval eller skarp utgåva | Lägg till berörda systemspecifikationer, beslutsnotiser, ansvar, testmatris och kriterier för att gå vidare. |

Välj minsta användbara form när användaren inte har valt. Graden av dokumentation ändrar aldrig vad användaren beställt.

## Nästa steg

1. Saknas en riktning? Fråga efter den eller utforska alternativ när det efterfrågas.
2. Finns en idé men en oklar spelhandling? Beskriv det återkommande valet och hur vi kan prova det.
3. Finns en brief utan spelbar version? Föreslå det kortaste spelbara förloppet. Bygg vid bygguppdrag.
4. Finns ett bygge utan bevis? Kontrollera start, huvudhandling och återgång före nya system.
5. Finns speltest? Skilj återkommande problem från enstaka önskemål. Välj den ändring som mest påverkar spelarens mål.
6. Närmar sig leverans? Ta bort blockerande fel, granska paketet och frys omfattningen i samråd med användaren.

Svara på ”vad gör vi nu?” med ett rekommenderat steg, ett skäl och ett sätt att veta när det är klart. Om projektet är okänt, ta reda på nuläget först.

## Från mål till arbetslista

Ordna arbetet efter spelarvärde, beroenden, risk och kostnad. Varje milstolpe ska kunna demonstreras. Fördela en funktion tvärs över berörda discipliner så att den går att pröva. Dela en stor funktion vid ett spelbart delresultat.

**Arbetskort**

- ID och önskat resultat för spelaren.
- Nuläge och vad ändringen ska bevara.
- Omfattning, gräns och nödvändiga beroenden.
- Ett eller flera kriterier i formen givet ett läge, när en handling sker, då syns ett bestämt utfall.
- Kontroll av huvudfallet, ett gränsfall och relevant gammalt beteende.
- Status, återstående hinder och länk eller sökväg till bevis.

Markera arbete som föreslaget, pågående, blockerat eller verifierat utifrån nuläget. Skilj implementation från godkännande av spelkänslan. Om tid eller budget efterfrågas, ange intervall med antaganden och vad som behöver mätas för att minska osäkerheten.

## Ändra utan att tappa tidigare arbete

Läs vad spelaren vill ha mer av, vad som måste bevaras och vad som ska undvikas. Vid oklar återkoppling, skilj problemet från den föreslagna lösningen. Formulera en hypotes som kan visa sig fel. Före en riskfylld ändring, använd en identifierbar version eller skapa en separat, avgränsad kopia av berörda filer. Skriv inte över osparat arbete. Dokumentera hur man går tillbaka.

Gör ändringen, prova samma situation och redovisa skillnaden. Om en ny inställning behövs, ange standardvärde, enhet, intervall och återställning. Håll utvecklarreglage utanför en publik byggversion om de inte är avsedda för spelaren.

## Skär ned eller fördjupa

När omfattningen blir för stor, gruppera i måste finnas, kan förenklas, kan vänta och kan tas bort. Ange spelarens förlust, sparat arbete och följdberoenden för varje större nedskärning. Rekommendera en version som bevarar kärnan. Ett förslag att skära ned ger ingen rätt att radera innehåll.

Välj fördjupning först när en tydlig svaghet är känd. Avgränsa till ett system, jämför samma förlopp och uppdatera bara de delar av design, kod, test och projektkort som påverkats.
