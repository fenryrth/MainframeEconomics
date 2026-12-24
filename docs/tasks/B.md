# B · To tilbud, én lastbil

Brug [første fragt](../ECONOMY.md#første-fragt) som fælles testgrundlag. Hold produktion og konkurrenter ude af dette scenarie.

### B01
**Opret startverdenen.** Opret de fem aktører, firmaets ejerbog, bilen og de to partier med stabile ID'er. Vis privat og selskab separat i arbejdsområdet.

**Tjek** · To nye spil deler ingen objekter. Kontrollér 20.000 DKK, 20.000 kg, 100 aktier og én bil.

### B02
**Flyt og reservér penge.** Følg [grundreglerne](../ECONOMY.md#grundregler). Implementér betaling, reservation og indfrielse med reference.

**Tjek** · En reservation på 350 af 4.000 efterlader 3.650 disponible. Afvis overtræk og dobbelt indfrielse uden delændringer. Kontantsummen er konstant.

### B03
**Tilføj to fragttilbud.** Bind tilbud til bestemte partier og møller. Beregn bidrag og bidrag pr. dag ét sted.

**Tjek** · Kontrollér 230/115 og 300/100. Afvis nul dage og for stor last. Visninger må ikke ændre verdenen.

### B04
**Book en tur.** Kontrollér rettigheder, disponibel betaling, løn, sted, last og bil. Gennemfør afgang som én handling med slutdato.

**Tjek** · Sammenhold med afgangskolonnen. Prøv konkurrerende bookinger, forkert ejer og manglende penge. Hele tilstanden forbliver uændret ved fejl.

### B05
**Afslut turen på rette dato.** Brug kalenderen. Aflevér partiet, afregn én gang, frigiv bil og gem kvittering.

**Tjek** · Kør begge ruter hver for sig, også en ekstra dag. Kontrollér slutbeløb, lager, ejer og bil mod eksemplet.

### B06
**Lad spilleren vælge.** Brug [arbejdsskærmen](../DESIGN.md#arbejdsskærm). Åbn detaljer med pris, løn, turens varighed, bidrag og saldi. Bekræft, annullér og vis optaget bil samt ankomstdato.

**Tjek** · Afbryd på pause uden ændringer. Book med mus og tastatur i hver sit spil. Ingen dobbeltordre ved hurtigt dobbeltklik.

### B07
**Vis resultatet og beskyt demoen.** Vis kvittering med betalingsparter, last og bidrag. Tilføj en lille browserprøve med fx Playwright. Dokumentér hvordan AI’en kører den.

**Tjek** · Start nyt spil, book Odense, kør til ankomst og læs 2.230 DKK i firmaet og 5.000 privat. Test også Aalborg manuelt. Kør samlet kontrol. Beskriv de spilbare trin i README.

Fortsæt med [C01](C.md#c01).
