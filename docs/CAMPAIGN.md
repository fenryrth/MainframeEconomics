# Kampagneprøve 1950–2050

`npm run campaign` kører seed 1950, 1951 og 1952 med og uden automatisk booking. F03 bruger 110 DKK pr. dag. Slutprøven bruger 90 DKK og det frivillige forbrugstilvalg. Seed forskyder første høst efter resten ved division med tre. Hver variant køres to gange. Prøven afstemmer dagligt penge, korn, mel, ejerbøger, biler og reservationer. Årstal, slutbeholdninger og målinger skrives i test-results.

## F03 · Før balancering

Alle seks par gentog samme sluttilstand. Ingen afstemningsfejl. Der var ingen aktive ture ved afslutning. Efterspørgslen standsede, da en husholdning skulle betale 650 DKK for et helt parti, mens selskaber opsparede pengene.

| Drift | Sidste fragt | Ture | Husholdninger | Gård | Nord | Ledige dage i træk | Gemte byte | Sekunder pr. kørselspar |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| Passiv | 6. januar 1953 | 275 | 590 | 9.760 | 2.000 | 35.788 | 498.324 | 47,30–50,31 |
| Automatisk | 6. februar 1951 | 67 | 600 | 3.160 | 7.290 | 36.488 | 121.885 | 11,62–11,99 |

Beløb i DKK. Slutresultaterne var ens for de tre seeds. Aalborg brugte 750 DKK på et parti til en salgspris på 650 ved maksimal fragt. Gårdens avance og Nord Freights bidrag blev i kasserne.

## F04 · Trinvis afprøvning

1. Den første optimering fjernede dybe kopier af hele journalen ved hver tur. Referencer indekseres, og bogførte kostpriser følger partierne. Gemningen medtager spillerens ordrer og tilstand, mens automatiske bilag genskabes ved indlæsning. Alle seks varianter gav samme resultater som i F03 og identiske genindlæste sluttilstande. Gemningerne fyldte 1.539 og 1.716 byte.
2. Gården betaler en månedlig medarbejderbonus af kontanter over 1.500 DKK. Den isolerede prøve med seed 1950 gav 121 leverancer i 2050 uden spillerordrer og 36 med automatisk drift. Det gav handel, men husholdningerne havde i sidste tilfælde kun 370 DKK ved afslutning, og Nord Freight opsparede 8.210 DKK.
3. Et nyt bud kan ikke overstige melprisen minus korn og mølleløn. Aalborg tilbyder højst 400 DKK efter åbningskontrakten. En isoleret prøve med seed 1950 gav 121 henholdsvis 48 ture i 2050 ved et rent omkostningsloft. Nord Freight fik ingen i sidste år, da lagrene pressede bidraget under minimum. Det konfigurerbare prisloft er derfor også begrænset til 400 DKK i Aalborg.
4. Den valgfrie månedlige udbetaling fra gældfri Nord Freight bevarer mindst 4.500 DKK i kassen. Hele udbyttet går fra Nord til spilleren, der køber tjenester hos husholdningerne for præcis dette beløb. Uden tilvalg er der ingen privat automatik. Ved 110 DKK i minimum gav prøven med tilvalg stadig ingen Nord-ture i 2050. Lager på 10 t sænker buddet i Odense til 300 DKK og giver 90 DKK pr. dag. Ved at sætte minimum til 90 DKK kunne Nord tage disse ture.

## Slutprøve for F04

Hvert af de tre seeds gav nedenstående tal. Første høstdato varierer kun lidt, så prøven dækker ikke tre forskellige økonomiske scenarier. Der var handel i hvert af årene 2041–2050. Alle gentagelser og indlæsninger gav identisk fuld tilstand. Ingen ture var åbne ved slutdatoen.

| Drift | Ture i alt | Ture 2041–2050 | Nord i 2050 | Maks. dage uden levering | Gemte byte | Journalposter | Sekunder pr. par inkl. indlæsning |
|---|---:|---:|---:|---:|---:|---:|---:|
| Passiv | 12.295 | 1.217 | 0 | 4 | 5.579 | 90.908 | 4,62–5,04 |
| Automatisk | 3.801 | 360 | 36 | 26 | 2.994 | 32.800 | 1,81–2,19 |

Den automatiske prøve har fortsat perioder med usolgt mel indtil næste måneds udbetaling. M viser manglende købekraft. Højere minimum, manglende udlodninger og opsparing hos ejeren kan reducere aktiviteten. Den fulde journal i hukommelsen er større end gemningen. Den passive sluttilstand fyldte ca. 20 MB som JSON.

## F07 · Kontrol fra ren installation

Alle seks varianter gentog F04-resultaterne med samme antal ture og samme størrelse på gemningerne. De tolv gennemspilninger havde ingen afstemningsfejl, og hver indlæst sluttilstand svarede til den oprindelige. Tiden pr. par inklusive indlæsning var 3,29–5,35 sekunder ved passiv drift og 2,03–2,36 sekunder med automatisk drift i testmiljøet med Node.js 24.22.3.
