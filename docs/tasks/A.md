# A · Fra tomt repo til et ur, der går

Tag ét ID ad gangen. Teksten efter **Tjek** er kriteriet for at gå videre.

### A01
**Gør projektet kørbart.** Læs [Værktøjer](../TECH.md#værktøjer). Opret kun den minimale app med synligt spilnavn og version, låsefil, scripts og en lille test. Ignorér lokale afhængigheder, builds og testoutput. Skriv de faktiske startkommandoer i README. Vent med tema og simulation.

**Tjek** · Ren installation, samlet kontrol og start i browser. Titlen er synlig, konsollen fejlfri. Skriv kommandoer og resultat i STATUS.

### A02
**Byg menuen.** Brug [farverne](../DESIGN.md#farver-og-skrift) og [hovedmenuen](../DESIGN.md#hovedmenu). Lav en tilgængelig terminal med fem menupunkter. NEW åbner et arbejdsområde med tilbageknap. EXIT viser en enkel titelflade. Andre valg viser hvorfor de er låst.

**Tjek** · Tast 1 og klik giver samme resultat. Escape returnerer fokus. Prøv begge skærmstørrelser. Intet valg kræver en mus.

### A03
**Byg kalenderen isoleret.** Brug [Tid](../TECH.md#tid). Ét kald flytter én dag. Ingen browser eller hastighedsknapper her.

**Tjek** · Årsskifte, 28. februar 1950, skuddag i 2000, slutdato 2050 og gentaget identisk kørsel.

### A04
**Kobl uret til arbejdsområdet.** Vis dato og tydelig PAUSED. Tilføj klik, Space og hastighed med +/−. Brug [Tid](../TECH.md#tid).

**Tjek** · Test med kontrolleret tidskilde. Otte sekunder fra start ved 1× giver 5. januar. To sekunder ved 4× giver samme dato. Pause, skjult fane og retur fra menu giver ingen ekstra trin eller dobbelte timere. Kør samlet kontrol.

Fortsæt med [B01](B.md#b01).
