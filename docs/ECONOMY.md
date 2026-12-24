# Økonomi med kontroltal

## Grundregler

- Regn i hele øre, aktier og vareenheder. For korn er enheden kg. Brug sikre heltal og afvis overløb. Formatering sker i UI. Brug heltalsrenter i basispoint med dokumenteret afrunding.
- Startbalancen er en eksplicit liste. Efter start har hver betaling en debitor og en modtager. Reserverede beløb indgår kun én gang. En ny markedsværdi er ingen kontantbetaling. Et lån flytter eksisterende penge fra en bank.
- Hvert parti har ejer og sted. Optæl også partier på lastbiler. Slutmængde pr. vare er start plus registreret produktion minus registreret forbrug og tab. En opskrift beskriver input, output og eventuelt svind. Afstem pr. vare, da korn godt kan blive til mel.
- Valider alle dele før en handel. Enten sker hele handlingen eller intet. Afvis negativt beløb, utilstrækkelig dækning, dobbelt ordre og ejerskab uden rettigheder. Bogfør reference, dato, type, beløb eller antal og parter, så en kvittering kan forklares.
- Husholdninger må være én samlet aktør. Ingen uendelig kunde eller automatisk genopfyldning af tomme konti. Tid og fragt er ydelser. Indtil brændstof bliver en selvstændig vare, er turens omkostning en aftalt løn til chaufføren.

## Første fragt

Frossent testscenarie på 1. januar 1950. Beløb i tabellerne er DKK. Senere aktører får egne åbningsbalancer i udvidede scenarier.

| Aktør | Start | Ved afgang til Odense | Ved ankomst 3. januar |
| --- | ---: | ---: | ---: |
| Spiller privat | 5.000 | 5.000 | 5.000 |
| Nord Freight | 2.000 | 1.880 | 2.230 |
| Odense Mølle | 4.000 | 4.000 | 3.650 |
| Aalborg Mølle | 4.000 | 4.000 | 4.000 |
| Husholdninger | 5.000 | 5.120 | 5.120 |
| **Samlet** | **20.000** | **20.000** | **20.000** |

Spilleren ejer alle 100 aktier i Nord Freight. Firmaet har én ledig lastbil i Aarhus med plads til 10.000 kg. Begge møller ejer hver sit parti på 10.000 kg korn på lager i Aarhus. De udbyder hver én rundtur. Simpel abstraktion i prototypen · levering og bilens retur til Aarhus sker samlet på slutdatoen.

| Destination | Dage | Fragtbetaling | Løn ved start | Bidrag | Bidrag pr. dag |
| --- | ---: | ---: | ---: | ---: | ---: |
| Odense | 2 | 350 | 120 | 230 | 115 |
| Aalborg | 3 | 500 | 200 | 300 | 100 |

1. Spiller vælger Odense. Reservér 350 på møllens egen konto. Disponibelt er nu 3.650. Flyt de 10.000 kg fra lager til bilen uden ejerskifte. Betal lønnen til husholdningerne. Lås bil, parti og tilbud i én handling.
2. Efter én dag er 10.000 kg på vej og 10.000 kg i Aarhus. Begge ture kan ikke bruge samme bil. Afvis også en ny ordre på det samme parti.
3. Efter to dage flyttes partiet til Odense. Udløs reservationen som én betaling til Nord Freight. Bil er ledig. Et ekstra dagstrin må ikke betale igen. Privatkontoen har stadig 5.000.
4. Afprøv Aalborg fra frisk start. Den 4. januar har firmaet 2.300, Aalborg 3.500 og husholdningerne 5.200. Samlet stadig 20.000 og 20.000 kg.

## Kredsløb

Udvid først efter første fragt. Hold ovenstående test isoleret. En gård i Aarhus producerer korn i registrerede høstpartier mod løn. Møller køber eksisterende korn på gården, bestiller fragt og omdanner leveret korn til mel. Husholdninger køber og forbruger faktisk mel fra lager. Start med 10.000 kg korn til 10.000 kg mel og intet svind. Sæt tal i scenariedata, også for nye aktørers startmidler.

Et eksempel i DKK pr. parti gør kredsløbet målbart. Gård betaler 180 i høstløn og sælger for 200. Odense betaler 350 i fragt og 50 i mølleløn. Husholdninger køber melet for 650. Firmaerne beholder 20 + 230 + 50 = 300. Husholdningerne bruger netto 300. Når husholdningerne ejer selskaber, kan betalte udbytter føre midler tilbage. Følg opsparing, pris og købekraft over tid. Ved stilstand, vis årsagen og justér adfærd eller omkostninger. Ingen skjult pengeindsprøjtning.

Sæt første fragtbud ud fra mangel i forhold til ønsket lager. Begræns buddet til en konfigureret prisramme og fri likviditet. Vis spilleren ændringen og årsagen. Konkurrenter bruger samme regler og betaler samme typer omkostninger.

## Finansiering og ejere

- Kontantbeholdning, resultat og formue er forskellige mål. Ved køb af en bil flyttes kontanter til sælger, bilen får ny ejer og en bogført værdi. Periodens afskrivning påvirker resultat og bogført værdi uden kontantbetaling.
- Lån på 1.000 DKK ved 1 % pr. måned giver banken et tilgodehavende og firmaet en gæld på 1.000. Første ydelse på 110 består af 10 i rente og 100 i afdrag. Restgæld 900. Kun renten er en omkostning. Forfald uden dækning registreres én gang som restance.
- Udstedte aktier svarer altid til summen af beholdninger. Køb af 10 aktier til 12 DKK flytter 120 fra køber til sælger og 10 aktier den anden vej. Udsteders kasse er uændret ved handel mellem ejere. Ingen handel uden modpart.
- Udbytte på 1 DKK pr. aktie for 100 aktier koster virksomheden 100. To ejere med 60 og 40 får 60 og 40. Afvis manglende frie midler. Kontrol kræver strengt over halvdelen i første version. Kontrol giver adgang til ledelsesbeslutninger, aldrig direkte adgang til kassen som privatperson.
