# Teknisk startpunkt

Arbejdsvalg som AI’en kan justere, hvis en reel begrænsning dukker op. Dokumentér større ændringer kort her.

## Værktøjer

Browser, TypeScript i strict mode, Vite, almindelig HTML og CSS, npm med låsefil og Vitest. Vælg kompatible stabile versioner og dokumentér den valgte Node LTS. Ingen server krævet til spildata. Brug npm-scripts til dev, test (enkelt kørsel), typecheck, build og check (de tre kontroller samlet). Første test må gerne kontrollere en lille synlig versionsstreng. Undgå tomme mapper til fremtidige funktioner.

## Grænser

- **src/sim/** ejer verdenen, kommandoer og regler. Ingen DOM, netværk, filsystem, vægur eller tilfældighed uden gemt seed. Brug entydige ID'er og stabil rækkefølge. Samme start, kommandoer og antal dage skal give samme resultat.
- **src/ui/** viser afledte data i vinduer, tabeller og grafer. Send handlinger med aktør, selskab og relevante ID'er til simulationen. Den validerer ejerskab og dækning igen. UI skriver aldrig direkte i beholdninger.
- **src/app/** styrer browserur, input og senere lagring. Brug en enkelt lokal instans. En ny renderer eller eventuel server skal senere kunne kalde de samme spilleregler. Ingen netværksprotokol endnu.
- **src/data/** rummer justerbare startværdier. Hold testscenariet stabilt ved siden af kampagnedata, når de afviger. Placér små tests nær reglerne.

## Tid

Start pauset 1950-01-01. En hel simuleret dag pr. trin. 1× er som udgangspunkt én dag pr. to sekunder. 4× og 16× ændrer antal trin, aldrig udfald. Brug en akkumulator i browserlaget og en kalender med skudår uden lokale tidszoner. Pause og skjult fane må ikke give efterfølgende indhentning. Spilleren kan give ordrer på pause.

Udfør validerede ordrer straks i rækkefølge på aktuel dato. Et dagstrin går til næste dato, afvikler ankomster én gang, derefter produktion, forbrug, nye tilbud og konkurrenter, til sidst forfald og rapportering. Tilføj først de enkelte faser, når opgaven kræver dem. Luk perioden efter sidste dags handlinger. Stop inden 2051. En tur accepteret 1. januar med varighed to dage er fremme 3. januar.

## Gem og indlæs

Et versioneret lokalt dataformat med kalender, seed og generatorposition, ID-tællere, ejerskab, konti, lager, kontrakter, biler, gæld og ordrehistorik i det omfang de findes. Gem kun nødvendige historiske summer og åbne poster. Gem mellem handlinger. Gendan på pause. Validér version, referencer og økonomi inden udskiftning. Behold nuværende spil ved ugyldige data. Udvid format og rundturstest sammen med hvert nyt system. Afvis nyere ukendte formater tydeligt. Ved formatbrud skal tidligere understøttede filer migreres eller afvises med vejledning.

## Kontrol

Efter opsætning skal et rent checkout kunne køre `npm ci` og `npm run check`. Brug fokuserede Vitest-tests undervejs. Hold eksempler på almindelig drift og afviste handlinger. Sammenlign uafbrudt kørsel med gem og genoptag ved samme dato. Indfør en kort automatiseret browsertest ved første fragtdemo. Kontrollér synlige ændringer ved de to størrelser i designmanualen. Hold lange kampagnetests særskilt fra hurtige kontroller og skriv den målte køretid ved aflevering.
