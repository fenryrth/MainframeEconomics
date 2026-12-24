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
