# Mainframe Economics

```text
┌─ MAINFRAME ECONOMICS ────────────────────────── TERMINAL_01 ─┐
│  01 JAN 1950                                      PAUSED     │
│                                                              │
│  One truck. Two contracts. A century of business decisions.  │
│                                                              │
│  [1] AARHUS → ODENSE     2 DAYS      DKK 230 NET             │
│  [2] AARHUS → AALBORG    3 DAYS      DKK 300 NET             │
└────────────────────────── BUILD CAPITAL. SHAPE HISTORY. ─────┘
```

Hvilken tur vælger du, hvis næste kontrakt kommer om to dage? I Mainframe Economics begynder du som privat ejer af et lille fragtfirma. Senere kan du bruge udbytte til at købe aktier i den mølle, der betaler dig for at køre korn.

En økonomisimulator i realtid fra 1950 til og med 2050. Du styrer tiden og virksomhederne fra en grøn DOS-inspireret skærm med mus, tastatur, vinduer og grafer.

Skærmen ovenfor er et regneeksempel. Se [aktuel status](STATUS.md) for implementering og seneste test.

## Start spillet

Brug Node.js 24 LTS med npm. Kør følgende i projektmappen, og åbn den lokale adresse, som Vite viser.

```sh
npm ci
npm run dev
```

Kør `npm run check` for typekontrol, test og produktionsbyg. Du kan også køre `npm run typecheck`, `npm test` og `npm run build` hver for sig.

## Spil den første fragt

1. Vælg **[1] NEW SIMULATION**. Uret står på pause 1. januar 1950. Din privatkonto og Nord Freights kasse er adskilt.
2. Vælg Odense eller Aalborg med klik, tal eller piletaster og Enter. Sammenlign bidrag pr. dag med turens samlede bidrag. Escape lukker vinduet uden booking.
3. Bekræft med Enter eller klik. Lønnen trækkes nu. Tryk mellemrum for at køre eller pause, og brug +/− eller hastighedsknapperne til at skifte tempo.
4. Læs kvitteringen efter ankomst. Fra start giver Odense 2.230 DKK i firmaet den 3. januar og Aalborg 2.300 DKK den 4. januar. Du har stadig 5.000 DKK privat.

Tryk S for at gemme i denne browser. Escape går tilbage til menuen uden automatisk gemning. Vælg **[2] RESUME SESSION** for at fortsætte på pause. Et nyt spil overskriver først en eksisterende gemning, når du bekræfter det. F2 eller et klik på kommandoprompten i menuen slår CRT-striber til og fra.

Tryk A for Nord Freights månedsoversigt. Brug venstre og højre pil til at bladre og åbn en postering for at se bilaget. Løn bogføres ved afgang og fragtbetaling ved ankomst.

Regnskabsvinduet sætter spillet på pause. I indeværende måned kan Nord Freight optage ét lån på 1.000 DKK hos banken, der starter med 10.000 DKK. Der betales ti månedlige afdrag på 100 DKK plus 1 % af planlagt restgæld, afrundet til nærmeste øre. Forfald falder på lånedagen i måneden eller sidste dag i korte måneder. Ubetalte ydelser vises som restancer og kan betales ældst først uden ekstra gebyr.

Åbn DEALER under A for at købe forhandlerens bil til 2.500 DKK. Den kan finansieres med lån og egne penge. Ved booking kan du vælge mellem de to biler. Hver bil kræver penge til chaufførens løn ved afgang.

Måneden afsluttes ved overgangen til den næste måned. Begge biler har en startværdi på 2.500 DKK og afskrives lineært til 250 DKK over 60 måneder fra og med købsmåneden. En eventuel øredifference tages i sidste måned. Resultatet medtager påløbne renter og afskrivninger. Afdrag påvirker gæld og likviditet.

Ved restance kan du sælge en ledig bil til forhandleren for 80 % af bogført værdi, afrundet ned til hele øre. Forhandleren starter med 5.000 DKK. Ved tre ubetalte månedsydelser stopper nye ordrer. Efter aktive ture er afsluttet, sælges bilerne, banken får betaling op til sit tilgodehavende, og ejeren modtager resten. Et eventuelt banktab vises særskilt og flytter ingen penge.

### Marked og konkurrence

Tryk M for at se møllernes lagre, de seneste betalinger og faktiske fragtbud i de sidste 30 dage. Åbn ALL BIDS for dato og beløb pr. bud. Vinduet viser et øjebliksbillede. Uret fortsætter, hvis du ikke har sat det på pause.

WEST FROM er første dato, hvor West Freight kan tage turen. Fristen er tre dage fra opslag. Ved lige bud vælger West det først offentliggjorte af de mest rentable pr. dag. Gården har 1.000 DKK og høster højst ét parti pr. tre dage. West har 2.000 DKK og én bil. Husholdningerne ejer alle 100 aktier i West.

I en prøve uden spillerordrer gik handlen i stå efter 26 leverancer, da husholdningerne havde 580 DKK til et parti mel på 650 DKK. Ved månedsskiftet udbetaler West derfor kontanter over startkapitalen til ejerne i hele øre pr. aktie. Med denne regel gav prøven 29 leverancer og én aktiv tur efter 90 dage. Den afstemmer kontanter, korn og mel dagligt. Længere kampagner kan stadig ramme lav købekraft.

Gemninger fra fragtprøven understøttes. Tidlige kampagneformater fra udviklingsgrenen kræver den tilsvarende spilversion. En ugyldig gemning overskrives kun ved bekræftelse.

### Browserprøve

Efter `npm ci` kan du køre `npx playwright install chromium` og derefter `npm run browser`. Med en lokal Chromium kan du i stedet køre `CHROMIUM_PATH=/usr/bin/chromium npm run browser` på Linux. Prøven bygger appen, starter en midlertidig lokal server og tester Odense ved begge skærmstørrelser med styret tid.

## Start en kodende AI

Giv en kodende AI med skriveadgang til repoet denne besked. Den samme besked virker efter en afbrydelse.

> Fortsæt Mainframe Economics efter AGENTS.md og STATUS.md. Implementér og test det næste lille trin. Gem fremdriften efter hvert trin, og fortsæt automatisk med de næste, så længe der er plads. Træf selv tekniske valg. Fortæl mig på dansk, hvad jeg kan prøve.

Du bestemmer spillets retning. AI’en står for opsætning, kode, test, fejlfinding og dokumentation. Hvis du vil se et bestemt resultat først, kan du tilføje fx “Stop efter første gennemførte fragt”.

## Hvad bliver spilbart?

| Etape | Det kan du gøre |
| --- | --- |
| [A · Terminal](docs/tasks/A.md) | Starte spillet, navigere med mus eller tastatur og styre tiden |
| [B · Første fragt](docs/tasks/B.md) | Vælge en kontrakt, følge lasten og se, hvem der betalte hvad |
| [C · Marked](docs/tasks/C.md) | Konkurrere om gentagne leverancer og gemme midt på en tur |
| [D · Virksomhed](docs/tasks/D.md) | Læse regnskaber, finansiere en lastbil og håndtere gæld |
| [E · Børs](docs/tasks/E.md) | Handle med andre ejere, få udbytte og opnå kontrol |
| [F · Kampagne](docs/tasks/F.md) | Spille frem til 2050 og se konsekvenserne af sine valg |

Læs [spillets retning](docs/GAME.md), [designmanualen](docs/DESIGN.md), [økonomien med tal](docs/ECONOMY.md) eller [teknik og test](docs/TECH.md) efter behov.

[GNU Affero General Public License v3](LICENSE)

## Privat handel og priser

Tryk P for at åbne porteføljen på pause. Hver mølle har 100 aktier. Husholdningerne har fra start 60 i hver. Gården har de øvrige 40 i Odense og forhandleren de øvrige 40 i Aalborg. Ordren gælder syv dage. BUY og SELL er set fra din privatkonto. En åben ordre låser aktier eller penge hos modparten.

Startkorn er indskudt uden registreret købspris. Møllernes lagerværdi består af betalt korn, fragt og mølleløn pr. parti. Ved salg flyttes kostprisen til resultatet. Investorens vejledende pris i øre er mindst 100 og ellers 1.200 plus akkumuleret resultat i øre divideret med 200 plus frie kontanter efter gæld og fradrag af 400.000 øre divideret med 1.000. Begge tillæg afrundes ned. Møllerne har endnu ingen låneadgang. Kun gennemførte handler giver en kurs. P/E kræver en handel og positivt resultat over 365 hele dage.

Køb seks gange ti aktier i den samme mølle på forskellige dage for at få flertal. Under MANAGE COMPANY kan du vælge mellem de selskaber, du kontrollerer. Her kan du sætte loftet for nye fragtbud eller beslutte et udbytte i øre pr. aktie. Over 50 % giver kontrol. Ved 50 % mister du ledelsesretten igen. Udbytte prøves mod frie midler og optjent overskud ved beslutning og næste dag, hvor de aktuelle ejere betales. Møller uden spillerflertal bevarer deres startkapital og udbetaler højst en fjerdedel af opsparet overskud ved månedsskiftet.

NET WORTH viser privat formue. Åbn linjen for at se sidste handelsdato eller en værdi baseret på bogført egenkapital. Et selskabs kontanter tæller kun via din ejerandel. Ved negativ egenkapital regnes Nord Freight til nul.
