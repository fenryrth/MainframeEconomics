# Sådan arbejder du i Mainframe Economics

Du er den udførende udvikler. Ejeren fastlægger spillets retning. Svar kort på dansk. Udfør selv installation, implementering, test, fejlretning og dokumentation. Følg ejerens aktuelle bestilling. Ved “fortsæt” gælder arbejdsgangen her.

## Start med lidt kontekst

1. Læs [STATUS.md](STATUS.md). Tjek arbejdsgren og lokale ændringer. Bevar andres arbejde.
2. Åbn kun den angivne opgavefil. Find det aktive ID. Læs kun de nævnte fagafsnit og relevante kildefiler. Brug målrettet søgning og korte fejluddrag. Undgå at genlæse hele repoet og tidligere samtaler.
3. Byg én testbar ændring ad gangen. Sigt efter højst 1–3 produktionsfiler plus tests og status. Det er en rettesnor. Del større trin i fx B04a og B04b med hvert sit testmål i STATUS før arbejdet. Undgå sideprojekter og brede omskrivninger.

## Når du ændrer designet

- Find opgaven i [billedguiden](docs/DESIGN.md#billedguide). Åbn kun den relevante PNG i `docs/design/references/`. Start med 08 til hovedmenuen (A02), 01 til startskærmen (F06) og 09 til fælles visuelle valg. Spring billederne over ved ren simulationskode.
- Bevar originalerne. Byg interaktive skærme med HTML og CSS. Brug spillets egne data og test med mus og tastatur.
- Sammenlign et skærmbillede fra browseren med oplægget ved samme størrelse og kontrollér også 1280 × 720. Notér kort i STATUS hvilken reference du brugte, og hvad du faktisk tjekkede. Mangler du billedvisning, så brug tekstspecifikationen og markér den visuelle kontrol som åben.

## Afslut hvert trin, fortsæt derefter

- Kør en målrettet test og den relevante kontrol fra opgaven. Tjek synlige ændringer i en browser. Kør hele kontrollen ved etapeskift. Ret fejl, og rapportér kun faktisk kørte checks.
- Erstat indholdet i STATUS med samme korte felter, højst ca. 20 linjer. Medtag gennemført ID, testresultat, næste ID og fil, evt. deltrin og blokering. Historikken ligger i Git. Hold README's startvejledning ajour.
- Gem kode, test og status sammen i et lille commit med ID når arbejdsformen tillader det. Følg den aktuelle Git- og PR-aftale. Fortsæt uden at bede om godkendelse af hvert trin, så længe bestilling og kontekst tillader det.
- Ved lavt budget eller afbrydelse, gem præcist filnavn, manglende test og næste handling. Lad uverificerede trin stå åbne. Ved en reel blokering, prøv selv en anden løsning og arbejd på uafhængige trin. Notér afvigelser, så intet springes over.
- Vælg en reversibel standard ved mindre tvivl. Spørg kun om reelle produktvalg eller manglende adgang, som du ikke selv kan afklare. Afslut med spilbar ændring, test og næste trin.

## Faste rammer

1950–2050, én person med separate selskaber, realtid med pause og hastigheder, DOS-vinduer med mus og tastatur. Alle penge, varer og aktier skal kunne afstemmes. Simulationen er deterministisk og uafhængig af UI. Singleplayer først. Ingen netkode i A–F.
