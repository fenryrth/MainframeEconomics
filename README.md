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

Version 0.1.0 kan spilles frem til 31. december 2050. Se [seneste test](STATUS.md) og [resultater fra kampagneprøven](docs/CAMPAIGN.md).

## Start spillet

**Har du Mainframe-Economics.html**, så åbn filen i en moderne browser. Den indeholder hele spillet. Tryk Enter eller klik på startskærmen.

**Fra kildekoden** skal du bruge Node.js 24 LTS med npm. Kør kommandoerne i projektmappen, og åbn den lokale adresse, som Vite viser.

```sh
npm ci
npm run dev
```

Brug `npm run offline` for at bygge `dist/Mainframe-Economics.html` selv.

| Tast | Funktion |
| --- | --- |
| 1 i menuen | Ny kampagne på pause |
| 2 i menuen | Fortsæt gemt spil på pause eller åbn slutrapporten |
| 3 i menuen | Vælg kampagne eller fragtøvelse med de to åbningskontrakter |
| 4 i menuen | Indstil CRT-striber og blinkende markør. F2 i menuen skifter også striber |
| Mellemrum, + og − | Kør, sæt på pause eller skift hastighed mellem 1×, 4× og 16×. Ved 1× varer en dag to sekunder |
| A, M og P | Åbn firmaets regnskab, markedet eller din private portefølje |
| S | Gem manuelt. Vent på SAVED og datoen |
| Escape | Luk vinduet eller gå tilbage til menuen uden at gemme |

## Spil den første fragt

1. Vælg **[1] NEW SIMULATION**. Uret står på pause 1. januar 1950. Din privatkonto og Nord Freights kasse er adskilt.
2. Vælg Odense eller Aalborg med klik, tal eller piletaster og Enter. Sammenlign bidrag pr. dag med turens samlede bidrag. Escape lukker vinduet uden booking.
3. Bekræft med Enter eller klik. Lønnen trækkes nu. Tryk mellemrum for at køre eller pause, og brug +/− eller hastighedsknapperne til at skifte tempo.
4. Læs kvitteringen efter ankomst. Fra start giver Odense 2.230 DKK i firmaet den 3. januar og Aalborg 2.300 DKK den 4. januar. Du har stadig 5.000 DKK privat.

## Finansier en lastbil

Start en ny kampagne på pause. Tryk A, åbn **TRUCK LOAN** og vælg **ACCEPT LOAN FOR NORD FREIGHT**. Åbn derefter **DEALER · TRUCK 02** og køb bilen. Nu har Nord Freight to biler, 500 DKK i kassen og 1.000 DKK i gæld. Privatkontoen er urørt. Tryk Escape, og vælg en kontrakt til hver bil, inden du starter uret.

Tryk A for Nord Freights månedsoversigt. Brug venstre og højre pil til at bladre og åbn en postering for at se bilaget. Løn bogføres ved afgang og fragtbetaling ved ankomst.

Regnskabsvinduet sætter spillet på pause. Nord Freight kan optage ét lån på 1.000 DKK pr. kampagne. Tilbuddet vises i den aktuelle måned. Banken starter med 10.000 DKK. Der betales ti månedlige afdrag på 100 DKK plus 1 % af planlagt restgæld, afrundet til nærmeste øre. Forfald falder på lånedagen i måneden eller sidste dag i korte måneder. Ubetalte ydelser vises som restancer og kan betales ældst først uden ekstra gebyr.

Den ekstra 10-tonsbil koster 2.500 DKK. Fra 1. januar 1951 kan forhandleren også sælge en 15-tonsbil til 3.250 DKK. Hver bil kræver penge til chaufførens løn ved afgang.

Måneden afsluttes ved overgangen til den næste måned. De to 10-tonsbiler har en startværdi på 2.500 DKK hver og afskrives lineært til 250 DKK over 60 måneder fra og med købsmåneden. En eventuel øredifference tages i sidste måned. Resultatet medtager påløbne renter og afskrivninger. Afdrag påvirker gæld og likviditet.

Ved restance kan du sælge en ledig bil til forhandleren for 80 % af bogført værdi, afrundet ned til hele øre. Forhandleren starter med 5.000 DKK. Ved tre ubetalte månedsydelser stopper nye ordrer. Efter aktive ture er afsluttet, sælges bilerne, banken får betaling op til sit tilgodehavende, og ejeren modtager resten. Et eventuelt banktab vises særskilt og flytter ingen penge.

## Marked og konkurrence

Tryk M for at se møllernes lagre, de seneste betalinger og faktiske fragtbud i de sidste 30 dage. Åbn ALL BIDS for dato og beløb pr. bud. Vinduet viser et øjebliksbillede. Uret fortsætter, hvis du ikke har sat det på pause.

WEST FROM er første dato, hvor West Freight kan tage turen. Fristen er tre dage fra opslag. Ved lige bud vælger West det først offentliggjorte af de mest rentable pr. dag. Gården har 1.000 DKK og høster højst ét parti pr. tre dage. West har 2.000 DKK og én bil. Husholdningerne ejer alle 100 aktier i West.

Efter åbningskontrakterne kan Aalborg højst betale 400 DKK for fragt. Møllen skal også betale 200 DKK for korn og 50 DKK i mølleløn for at sælge mel til 650 DKK. Ved månedsskiftet udbetaler West kontanter over startkapitalen til ejerne i hele øre pr. aktie. Gården betaler en medarbejderbonus af beløbet over 1.500 DKK.

### Automatisk drift

Åbn **AUTO** under A for hver bil. Angiv mindste bidrag pr. dag og vælg **ENABLE**. Bilen vælger blandt ledige ture ved næste dagsskifte. **OFF** stopper automatikken. Ved restance stopper automatisk booking. Ved 110 DKK kvalificerer kun Odense sig fra start. Med 90 DKK kan bilen også tage Odense, når fragtbuddet er faldet til 300 DKK.

**PAY & SPEND** er slået fra som standard. Hvis du har valgt det på mindst én af firmaets aktive bookingregler, kan gældfri Nord Freight ved månedsskiftet udlodde frie kontanter over 4.500 DKK i hele øre pr. aktie. Du bruger automatisk det modtagne beløb på tjenester hos husholdningerne. Reglen gælder hele firmaet. Høje minimumskrav og lav købekraft kan give lange perioder uden fragt. Se [kampagneprøven](docs/CAMPAIGN.md).

## Køb dig til kontrol over en mølle

Start en kampagne. Tryk P og vælg **BUY ODENSE** og **CONFIRM BUY**. Luk med Escape, start uret med mellemrum og tryk P igen efter et dagsskifte. Gentag, indtil du har købt seks poster på hver ti aktier. Ved 60 % kan du åbne **MANAGE COMPANY**, vælge **ODENSE** og sætte **MAX FREIGHT** til fx 290 DKK. Brug **APPLY TO NEW BIDS**. Eksisterende kontrakter ændres ikke. Sælg ti aktier med **SELL ODENSE** for at se, hvad der sker ved 50 %.

### Privat handel og priser

Tryk P for at åbne porteføljen på pause. Hver mølle har 100 aktier. Husholdningerne har fra start 60 i hver. Gården har de øvrige 40 i Odense og forhandleren de øvrige 40 i Aalborg. Ordren gælder syv dage. BUY og SELL er set fra din privatkonto. En åben ordre låser aktier eller penge hos modparten.

Startkorn er indskudt uden registreret købspris. Møllernes lagerværdi består af betalt korn, fragt og mølleløn pr. parti. Ved salg flyttes kostprisen til resultatet. Investorens vejledende pris i øre er mindst 100 og ellers 1.200 plus akkumuleret resultat i øre divideret med 200 plus frie kontanter efter gæld og fradrag af 400.000 øre divideret med 1.000. Begge tillæg afrundes ned. Møllerne har endnu ingen låneadgang. Kun gennemførte handler giver en kurs. P/E kræver en handel og positivt resultat over 365 hele dage.

Over 50 % giver ledelsesret. Ved 50 % mister du den igen. Du kan beslutte udbytte i øre pr. aktie for de selskaber, du kontrollerer. Udbytte prøves mod frie midler og optjent overskud ved beslutning og næste dag, hvor de aktuelle ejere betales. Møller uden spillerflertal bevarer deres startkapital og udbetaler højst en fjerdedel af opsparet overskud ved månedsskiftet.

NET WORTH viser privat formue. Åbn linjen for at se sidste handelsdato eller en værdi baseret på bogført egenkapital. Et selskabs kontanter tæller kun via din ejerandel. Ved negativ egenkapital regnes Nord Freight til nul.

## Kampagnens afslutning og begrænsninger

- Den 31. december 2050 stopper uret. Slutrapporten viser privat formue, ejerandele, gæld, udbytte og en tidslinje. S gemmer slutspillet, og 1 starter forfra. Ture med ankomst efter slutdagen afvises.
- Du har én lokal gemmeplads til kampagne og øvelse tilsammen. Spillet spørger før en ny session erstatter din gemning. Skærmvalg gemmes separat. Der er ingen automatisk gemning eller synkronisering.
- Brug samme browserprofil og adresse hver gang. Browseren kan blokere lokal lagring for en HTML-fil, eller en flyttet fil kan miste adgang til gemningen. Brug i så fald den lokale server fra starten. Ved SAVE FAILED er den nye tilstand ikke gemt.
- Tidlige kampagneformater fra udviklingsgrenen kræver den tilsvarende spilversion. Indlæsning genskaber og kontrollerer historikken, så lange kampagner tager længere tid at åbne.
- Udgaven er til én spiller med mus og tastatur. Den modellerer én varekæde med to møller. Der er ingen netkode. Terminalen er på engelsk. Browserprøven dækker Chromium ved 1280 × 720 og 1600 × 1360.

## Kontrol fra en ren installation

Kør `npm ci`, og kør derefter følgende.

| Kommando | Hvad kontrolleres |
| --- | --- |
| `npm run check` | TypeScript, alle enhedstest og produktionsbyg |
| `npm run browser` | Produktionsbyg i Chromium, indstillinger, fragt, gemning, finansiering, aktieflertal og slutrapport. Playwright leverer den samlede HTML-fil til en browser uden netadgang |
| `npm run campaign` | Tre startværdier med passiv og automatisk drift. Hver variant køres to gange med daglig afstemning og genindlæsning. Resultater gemmes i `test-results/` |

Installér Chromium til Playwright med `npx playwright install chromium` før browserprøven, eller brug en lokal installation med fx `CHROMIUM_PATH=/usr/bin/chromium npm run browser` på Linux.

## Start en kodende AI

Giv en kodende AI med skriveadgang til repoet denne besked. Den samme besked virker efter en afbrydelse.

> Fortsæt Mainframe Economics efter AGENTS.md og STATUS.md. Implementér og test det næste lille trin. Gem fremdriften efter hvert trin, og fortsæt automatisk med de næste, så længe der er plads. Træf selv tekniske valg. Fortæl mig på dansk, hvad jeg kan prøve.

Du bestemmer spillets retning. AI’en står for opsætning, kode, test, fejlfinding og dokumentation. Efter F07 vælger du den næste udvidelse.

## Spillets etaper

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
