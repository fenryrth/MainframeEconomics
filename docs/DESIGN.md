# Visuel reference · Terminal 01

De otte oplæg fra ejeren er beskrevet her, så skærmene kan bygges uden chatten. Mål er aflæst omtrentligt. Originalbillederne er ikke filer i denne mappe. Farvekoderne er fra designarket.

## Farver og skrift

| Navn | Hex | Anvendelse |
| --- | --- | --- |
| Terminal Black | `#040C08` | Hele fladen, tekst i valgt række |
| CRT Green | `#64EE9A` | Tekst, aktiv ramme, markør, valgt rækkes baggrund |
| Dark Phosphor | `#205C39` | Delestreger, diskrete rammer, dæmpede kurver |
| Amber | `#D5CD8E` | Underoverskrifter, enheder og opmærksomhed |
| System Alert | `#F15B50` | Fejl og kritiske beløb, ledsaget af tekst eller tegn |

DejaVu Sans Mono som førstevalg, derefter lokal monospace. Normal vægt til data, fed til titler. Tal står i faste kolonner, højrestillet med synlige enheder. Brug mørkegrøn til streger, aldrig som eneste farve på vigtig tekst. Flade paneler, skarpe hjørner, tynde vandrette linjer. Diskrete vandrette CRT-striber bag teksten med ca. 16 px mellemrum på originalbredden 1600 px. Gør effekten valgfri. Respektér reduceret bevægelse. Undgå sløring, kraftig glød og runde kort.

## Identitet og ikoner

1. **Startskærm, 1600 × 1160** · Fire åbne grønne hjørner 45 px fra kanten. Centrer SYSTEM ONLINE, dobbelt M med én understregning, MAINFRAME i fed, ECONOMICS med stor bogstavafstand og grøn blokmarkør. Under en tynd streg står GLOBAL ECONOMIC SIMULATION i ravgul og THE MARKET AWAITS YOUR COMMAND. i grøn. Spring over med klik, Enter eller Escape.
2. **Bred signatur, 1600 × 620** · MAINFRAME over ECONOMICS, ravgul markør til højre. Under en streg står BUILD CAPITAL. SHAPE HISTORY.
3. **Fritstående ordmærke, 1600 × 432** · Samme to linjer og ravgul markør uden slogan og baggrundsmønster.
4. **Standardikon** · Grønt M på sort med to grønne understregninger.
5. **Omvendt ikon** · Sort symbol og streger på grøn flade.
6. **Fritstående ikon** · Grønt symbol og streger uden baggrundsflade.
7. **Menu** · Se målene nedenfor.
8. **Designark** · Samler ovenstående, farver, skrift og en ekstra ravgul ikonvariant på sort.

Mærkets geometri på 1024 × 1024. Brug rette linjer, spejling om x = 512 og flade ender. Forbind punkterne i hver række og luk omridset. Punkter er angivet som x,y.

```text
Ydre M   82,676  82,82  261,82  512,410  763,82  942,82  942,676
         881,676  881,143  794,143  512,512  230,143  143,143  143,676
Indre M  205,676  205,227  512,625  819,227  819,676  758,676
         758,407  512,727  266,407  266,676
Streger  x 113–911, y 778–840 og 891–953
```

## Hovedmenu

Reference 1600 × 1360. Brug proportioner, så hele menuen også kan nås på en lavere skærm. Forkort først opstartsloggen og de store tomme mellemrum. Menutekst og knapper skal forblive læselige.

```text
MAINFRAME ECONOMICS v0.1.0                         TERMINAL_01
──────────────────────────────────────────────────────────────
 Initializing economic kernel...... OK
 Loading industrial sectors........ OK
 Loading global financial markets.. OK
 Initializing corporate entities... OK
 Activating simulation engine...... OK

                        MAINFRAME
                      E C O N O M I C S
                  GLOBAL ECONOMIC SIMULATION

                   [1] NEW SIMULATION
                   [2] RESUME SESSION
                   [3] WORLD SCENARIOS
                   [4] SYSTEM CONFIGURATION
                   [5] EXIT MAINFRAME
──────────────────────────────────────────────────────────────
 MAINFRAME:\> █                                    SYSTEM READY
```

- Ca. 40 px sidemargen. Linjer ved y = 104 og 1216. Log til venstre. Vis kun faktiske initialiseringer og den aktuelle version.
- Ordmærke centreret i y = 436–740. MAINFRAME fylder ca. 54 % af bredden. Menuens fem venstrestillede rækker starter ved y = 816 og er 824 × 72 px. Den valgte række er en ubrudt grøn bjælke med sort tekst.
- Tal, piletaster, Enter og klik. Vis tastaturfokus. Ufærdige valg vises med forklaring og kan ikke aktiveres. EXIT vender til startskærmen. Kommandoprompten er et statussymbol i første version.

## Arbejdsskærm

Forslag til den del, som ligger efter ejerens menubillede. Bevar top- og bundlinje. Her vises et eksempel, før nogen tur er valgt.

```text
01 JAN 1950     || PAUSED    [1x] [4x] [16x]      PRIVATE  5,000 DKK
────────────────────────────────────────────────────────────────────
NORD FREIGHT      CASH  2,000 DKK       TRUCK 01   AVAILABLE   10 t
┌─ CONTRACTS ─────────────────────────────────────────────────────┐
│ TO          CARGO    DAYS    FEE    COST    NET    NET/DAY  DKK │
│ ODENSE      10 t        2    350     120    230        115      │
│ AALBORG     10 t        3    500     200    300        100      │
└─────────────────────────────────────────────────────────────────┘
[Enter] REVIEW      [Esc] BACK       [Space] PAUSE/PLAY     [±] SPEED
```

Åbn vilkår i et vindue med bekræftelse og annullering. Escape går ét niveau tilbage og returnerer fokus. Vis altid hvem der handler. Giv grafer enhed, dato, tekstværdi og adgang til tallene. Hurtigtaster må ikke overtage skrivefelter eller udløse to handlinger fra en fokuseret knap. Tjek 1280 × 720 og 1600 × 1360 med mus og tastatur.
