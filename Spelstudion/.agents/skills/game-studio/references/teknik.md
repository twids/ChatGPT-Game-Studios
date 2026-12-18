# Bygga och ta över spel

## Befintligt projekt

Identifiera projektroten, lokala arbetsregler, motorversion, startpunkt, testkommando och berörda sparformat. Leta efter användarens pågående ändringar. Utgå från manifest, dokumentation och verkliga filer, även när de avviker från ett äldre projektkort. Beskriv en relevant konflikt och vad som kan verifieras utan att påverka arbetet. Gör ingen migrering bara för att ett annat arbetssätt verkar smidigare.

Vid ett rent övertagande, inventera först utan att ändra spelet. Kontrollera start och tester när det ingår och kan ske säkert. Leverera en karta över flödet från inmatning till spelregel till synligt resultat, en konkret risk och en rekommenderad första ändring. Om endast en skärmbild eller beskrivning finns, ange vad den faktiskt visar och vilket minsta ytterligare underlag som behövs.

## Teknikval och kontrollpunkter

Välj motor med hänsyn till målplattform, kamera, fysik, arbetsflöde för material, teamets kunskaper och hur snabbt hypotesen kan prövas. Vid versionsberoende frågor, kontrollera projektets version och relevant officiell dokumentation. Utgå från de verktyg som verkligen finns.

| Miljö | Börja med | Typisk kontroll |
| --- | --- | --- |
| Webb | Läs befintliga byggskript. För ett litet fristående försök kan HTML, CSS och JavaScript samlas i en fil eller använda lokala resurser. | Prova den utlovade startmetoden med rätt säkerhetsmodell. Filöppning, lokal server och publicerad sökväg kan fungera olika. |
| Godot | Läs project.godot, startscen, inmatningskarta och scenberoenden. Följ projektets språk och motorversion. | Ladda relevant scen och huvudflöde. Prova signaler, paus och export med rätt mallar om de finns. |
| Unity | Läs ProjectSettings/ProjectVersion.txt, Packages/manifest.json, scener och aktivt inmatningssystem. Bevara kopplingen mellan resurser och deras .meta-filer. | Skilj tester i redigeraren från körning i Play Mode och spelarpaket på målenheten. |
| Unreal | Läs .uproject, modulberoenden, standardkarta, vald speltyp och gränsen mellan C++ och Blueprints. | Skilj kompilering, körning i redigeraren och export. Redovisa redigerarsteg som återstår för binära resurser. |
| Annan motor | Följ projektets dokumenterade start-, test- och exportväg. | Börja med det minsta redan fungerande exemplet i användarens projekt. |

## Första spelbara versionen

- Bygg en hel sekvens med start, handling, begriplig respons, ett förändrat val och möjlighet att fortsätta eller försöka igen. Lägg tid på den känsla som briefen ska prova. Anpassa sekvensen för öppna spel.
- Låt reglerna äga speltillståndet. Håll inmatning och presentation separerbara där det gör en viktig regel lätt att prova. Håll justerbara värden samlade med enheter. Introducera generella system först när en riktig användning motiverar det.
- Välj tidssteg som passar rörelse och fysik. Kontrollera låg och hög bildfrekvens, lång paus, fokusförlust och att inmatning släpps vid avbrott. Undvik att skapa dubbla lyssnare, klockor eller ljud vid omstart.
- För webben, mappa pekarens position från visningsyta till spelyta efter skalning. Anpassa text och mål så att de fungerar på berörda skärmar. Aktivera ljud efter spelarens interaktion. Om dubbelklick utlovas, undvik beroenden som kräver en server och testa direkt från den levererade kopian.
- Spara versionsnummer med beständiga data om formatet kan ändras. Pröva tomt och äldre sparläge på en kopia. Skydda användarens riktiga sparfiler.

## Reproducerbara förlopp

När slump påverkar resultatet, dokumentera startvärde, versionsnummer, konfiguration, inmatning och tidpunkter. Håll kosmetisk slump åtskild om den kan störa spelreglerna. Jämför meningsfulla tillstånd vid samma kontrollpunkter och beskriv första avvikelsen. Om motorn inte är deterministisk, jämför relevanta intervall över flera körningar och redovisa spridning.

## När arbetet växer

Ta med ett fungerande referensförlopp från prototypen. Flytta en gräns åt gången, exempelvis regler ur presentationskod. Kör om förloppet före nästa flytt. Vid ett svårt teknikbeslut, skriv en kort beslutsnotis med begränsning, alternativ, valt skäl, konsekvens, bevis och vad som skulle få oss att ändra beslutet. Vid prestandaproblem, mät samma scen och utrustning före och efter. Skilj processor, grafik, minne och laddning där verktygen tillåter det.
