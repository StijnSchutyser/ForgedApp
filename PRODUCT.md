# Forged · Product

<!-- impeccable:product-schema 1 -->

Voor wie Forged er is, wat het moet doen en wat nieuw werk moet bewaren. Hoe het eruitziet, staat in [`DESIGN.md`](DESIGN.md); open punten staan in [`TODO.md`](TODO.md).

_Opgesteld op 25 december 2026 uit de code en de keuzes van Stijn. Stukken met "(aanname)" zijn afgeleid en nog niet door Stijn bevestigd. Wat nog niet beslist is, staat bij "Nog open"._

## Platform

adaptive

## Product Purpose

Een Nederlandstalige app om krachttraining te plannen, te loggen en op te volgen, op iPhone en Android. Personal trainers volgen in dezelfde app hun klanten op. Tot de app in de stores staat, draait er ook een webversie op https://forgedapp.expo.app, die echt gebruikt wordt door Stijn en een klant.

## Users

**Wie traint.** Van beginner tot gevorderd, met een of meer doelen en een zelfgekozen aantal trainingsdagen per week. Gebruikt de app vooral in de gym: staand, tussen twee sets, met één hand en weinig aandacht (aanname). Wil weten wat er nu aan de beurt is, een set in een paar tikken noteren en zien dat het vooruitgaat.

**Wie een trainer heeft.** Zelfde app, met schema's van de trainer, een PAR-Q en intakeformulier als to-do en korte vragen vóór en na een workout. Moet altijd weten wat de trainer ziet.

**De personal trainer.** Volgt klanten ook buiten de gym op: wie vraagt aandacht, hoe verliep de laatste workout, welk schema komt er nu. Traint vaak zelf ook, en wisselt daarom in Profiel tussen klanten en eigen workouts.

## Capabilities and Constraints

1. Een workout starten en loggen, met sets, gewichten en een rusttimer.
2. Een schema maken of aanpassen, ook met supersets en circuits.
3. Zien of het vooruitgaat: weekdoel, streak, records en verloop per oefening.
4. Koppelen met een trainer via een QR-code, en die koppeling zelf weer stoppen.
5. Toen en nu naast elkaar zetten: de laatste 4 weken tegenover een vroegere periode van dezelfde persoon.
6. Als trainer: een rapport met die vergelijking en een eigen boodschap naar een klant sturen.
7. Als trainer: klanten opvolgen, schema's sturen en aanpassen, formulieren lezen.
8. Als trainer: afspraken inplannen, met of zonder klant. Een klant ziet de eigen afspraken op Home (Stijn, 30 december 2026).
9. De eigen gelogde workouts exporteren als csv-bestand, voor een periode naar keuze. Gebruikers moeten zelf aan de slag kunnen met hun gegevens (Stijn, 28 december 2026).

## Product Principles (aanname, afgeleid uit eerdere keuzes)

1. **De workout gaat voor.** Tijdens het trainen telt snelheid en leesbaarheid. Eén set is aan de beurt, de rest is rustig.
2. **Vraag alleen wat nodig is.** Lichaamsgegevens zijn optioneel, een naam vragen we alleen als Google of Apple die niet gaf, en de vragen rond een workout kan je overslaan.
3. **Beloof niets wat de app niet weet of kan.** Geen workout op een dag beloven, geen koppeling of taal tonen die nog niet werkt.
4. **De klant beslist wat gedeeld wordt.** Vooraf zeggen we wat een trainer ziet en mag. Een workout die niet gedeeld is, ziet een trainer nergens, ook niet in een telling.
5. **Terugzetten in plaats van vragen.** Een bevestiging is er alleen voor wat echt weg is.
6. **Aanmoedigen zonder te zeuren.** Een duwtje als het weekdoel in gevaar komt, geen lege motiverende zinnen.

## Brand Commitments

### Toon (aanname, afgeleid uit de teksten in de app)

Gewoon Nederlands zoals in Vlaanderen, met "je". Kort en concreet: een knop zegt wat er gebeurt, een fout zegt wat je kan doen. Geen vakjargon van de techniek en geen Engels waar een gewoon Nederlands woord bestaat; "workout", "set" en "reps" zijn wel gewoon.

### Wat vastligt

Deze keuzes zijn van Stijn. Een algemene designregel of een hulpmiddel is geen reden om ze te veranderen; stel het hooguit voor.

- **Stijl:** donkere achtergrond, matglazen kaarten op een zachte gloed van lila, roze en koper, amber voor de knop die telt. Inter in Regular en Medium, nooit vet. Iconen van 2px. De stijl is gelijk op iOS en Android, het gedrag volgt het platform.
- **Nooit twee sheets over elkaar**, en geen systeemmeldingen: bevestigen gaat met ons eigen paneel.
- **Medische inhoud** van de PAR-Q, de intake en het advies komt uit de documenten van Stijn en verandert niet zonder Stijn.
- **Oefeningen en vragen** houden hun `id`, want bewaarde gegevens gebruiken die.
- **Gegevens van klanten** zijn voor een trainer alleen bereikbaar via de functies in Supabase die de koppeling nakijken. De uitleg in `src/app/link-trainer.tsx` zegt altijd precies wat die delen.
- **Bestaande gebruikers:** de app is in gebruik. Een wijziging mag bewaarde workouts, schema's en antwoorden niet breken.

## Accessibility & Inclusion

Tikdoelen van minstens 44pt op iOS en 48dp op Android, status nooit alleen met kleur, en alles wat met een gebaar kan, kan ook met een knop. VoiceOver, TalkBack en grote systeemtekst zijn nog niet op een echt toestel getest.

### Inspiratie

LOPO, Hevy en Lyfta voor hoe trainen en loggen werkt; calendly.com voor de stijl.

### Nog niet, wel gepland

Pushmeldingen als de app dicht is, een betalend abonnement voor trainers, Apple Health en Strava, een widget (pas rond de lancering) en vertalingen.

## Positioning

De kracht van Forged is de eenvoudige en directe koppeling tussen klant en personal trainer: één scan, en de trainer kan de klant digitaal opvolgen. Voor wie alleen traint, is Forged voorlopig nog niet duidelijk anders dan andere apps (Stijn, 25 december 2026).

- **Hevy en Lyfta** werken goed, maar zijn te uitgebreid voor wie gewoon workouts wil bijhouden. Ze doen er bijvoorbeeld ook voeding bij en voelen snel overweldigend. Het design spreekt Stijn weinig aan.
- **LOPO** lijkt inhoudelijk sterk op Forged, maar oogt ingewikkelder. Design, UX en teksten voelen er door AI gemaakt; dat moet Forged vermijden.

Forged blijft dus eenvoudig. Een functie die niet helpt om te trainen of om een klant op te volgen, hoort er niet zomaar bij.

## Eerste lancering

Voor Stijn zelf, als personal trainer met enkele klanten. Forged vervangt de administratie en opvolging die nu op papier gebeuren.

- **Geslaagd als** Stijn klanten kan opvolgen zonder papier (aanname, afgeleid uit dit doel).
- **Bij een keuze** gaat wat de trainer en de klanten nu nodig hebben voor op functies voor een groot publiek (aanname).

## Nog open

- Wat Forged later bijzonder maakt voor wie zonder trainer traint.
- Prijs en voorwaarden van het abonnement voor trainers.
