# Forged · Design system

De volledige bron is het design system **Forged** (in Claude): https://claude.ai/artifact/YQuBdbGAi9rKFLyuqqUcgC
Lees bij twijfel daar de README en de richtlijn van de component. Dit bestand is de samenvatting voor wie in deze repo bouwt.

## Bestanden in deze repo

| Pad | Wat |
| --- | --- |
| `src/design-system/theme.ts` | alle tokens: `colors`, `gradients`, `surfaces`, `typography`, `space`, `radius`, `icon`, `touch`, `layout` |
| `src/design-system/fonts.ts` | de Inter-bestanden voor `useFonts()` |
| `src/design-system/gradient.ts` | kleurverlopen: `linear()`, `stepColor()` voor vooruitgang, `personGradient()` voor een kleur per persoon |
| `src/design-system/navigation.tsx` | de achtergrond achter elk scherm en de doorschijnende bovenbalk |
| `assets/backdrop/` | de achtergronden (`page`, `home`, `rest`) en de bol van de rusttimer, als beeld met wat korrel zodat er geen strepen in het verloop komen |
| `assets/fonts/` | Inter (statische bestanden, zie `assets/fonts/README.md`) en de licentie `OFL.txt` |
| `assets/icon/` | app-icoon iOS, Android adaptive icon (voorgrond, achtergrond, monochroom), meldingsicoon |
| `assets/splash/` | het teken "Molten Glass" voor het opstartscherm |

## De stijl: matglas op een zachte gloed

Gekozen door Stijn op 2026-12-28, uit een reeks voorstellen: de matglazen kaarten en zwevende menubalk van het ene, de zachte achtergrond, de rusttimer en de overgang van roze naar amber van het andere. Hij is op iOS en Android gelijk. De basis van daarvoor (rustige koppen, tegels met een icoon, ruime hoeken) blijft.

| Wat | Hoe | Component |
| --- | --- | --- |
| Achtergrond | Bijna zwart met zachte vlekken lila, roze en koper, vooral aan de randen. Elk scherm krijgt hem vanzelf via `screenLayout`; zet er nooit zelf een kleur over. Een sheet is effen `surfaceCard` | `Backdrop` |
| Kaarten | Matglas: doorschijnend wit met een lichte rand. Zonder echte vervaging, want de achtergrond is zelf al zacht | `surfaces.card`, `surfaces.panel`, `FloatingPanel` |
| Vooruitgang | Van roze (begin) naar amber (doel): balken, stapjes, vinkjes, dagen van de week en de lijn van een grafiek | `gradients.progress`, `stepColor`, `StepMeter` |
| Rust | Een zachte bol van lila naar amber met de tijd erop, in een dunne ring | `Orb`, `RestRing` |
| Een workout starten | Een vol play-icoon van roze naar amber | `PlayIcon` |
| Personen | Elke klant en trainer houdt altijd hetzelfde gedempte verloop uit het palet (`personColors`), gekozen op basis van zijn id | `Avatar` met `seed` |
| Tegel met een icoon | Roze naar amber voor wat gekozen is of telt, anders `surfaceRaised` | `IconTile` |
| Superset of circuit | Een amberen lijn langs oefeningen die na elkaar zonder rust gaan | `BlockFrame` |
| Koppen | `metric`, `display` en `title` in Inter Medium met negatieve spatiëring, nooit vet | `typography` |
| Kleine labels in hoofdletters | `eyebrow`, boven een kleine lijst (regel 21) | `ListSection` |
| Ruime ronde hoeken | knop 16, kaart 24, paneel 28 | `radius` |

## Regels

1. **Nooit een waarde intypen.** Kleuren, tekstgroottes, marges en hoeken komen altijd uit `theme.ts`. Er komt later een licht thema met dezelfde namen.
2. **Native eerst.** Merk (kleuren, achtergrond, Inter, logo, toon) is gelijk op iOS en Android; vormen en hoeken ook. Gedrag en systeemonderdelen volgen het platform: Apple Human Interface Guidelines op iOS, Material 3 op Android. Gebruik systeemcomponenten waar ze bestaan (native stack, NativeTabs, Switch, pickers) en geef ze alleen de merkkleur. Uitzondering: zoeken gebruikt `SearchField`, zodat icoon en tekst bij de rest van de app passen.
3. **Eén amber knop per scherm** (`colors.brandPrimary`, tekst `colors.onBrand`). Andere knoppen zijn een omlijning (`secondary`) of alleen tekst (`plain`), in `textPrimary`.
4. **Tekst:** Inter Regular en Medium, nooit vetter. Eén `fontFamily` per gewicht, nooit `fontWeight` op Inter. Cijfers met `fontVariant: ['tabular-nums']`.
5. **Iconen:** Lucide (`lucide-react-native`), altijd `strokeWidth={2}` met `absoluteStrokeWidth`. Groottes 24 / 20 / 16. Uitzondering: de tabbalk gebruikt systeemiconen (SF Symbols op iOS, Material Symbols op Android), net als andere elementen die het systeem tekent (terugpijl).
6. **Tikdoel:** minstens 44 × 44pt (iOS) en 48 × 48dp (Android); gebruik `hitSlop` als het element kleiner is.
7. **Status nooit alleen met kleur:** `success`, `warning`, `info`, `danger` altijd met icoon of tekst.
8. **Taal:** voorlopig alleen Nederlands, ook in foutmeldingen (`src/lib/errors.ts` vertaalt ze). Getallen en datums op zijn Nederlands (82,5). Een workout heet overal "workout", niet "training" of "sessie". De trainer heet overal "Personal Trainer", met hoofdletters, niet "trainer" (keuzes van Stijn).
9. **Eenheden:** kg standaard, lb instelbaar. Sla gewicht altijd op in kg.
10. **Thema:** voorlopig alleen donker.
11. **Nooit twee sheets over elkaar.** Een scherm dat zelf een sheet kan openen, is een gewone pagina met een terugpijl. Een sheet is er alleen voor een korte keuze, zoals de filters. Heeft een sheet een kruisje, dan staat dat rechtsboven, in een `GlassIconButton`.
12. **De achtergrond blijft achtergrond.** `home` (iets meer kleur) is voor de momenten die tellen: inloggen, onboarding, ontgrendelen, Home en het eindscherm van een workout. De rusttimer heeft `rest`, al de rest `page`. Voeg er in een scherm geen tweede gloed aan toe.
13. **Leesbaarheid gaat voor sfeer.** Tekst haalt overal een contrast van 4,5 op 1, ook op het lichtste stuk van de achtergrond en op glas. Op de bol en op amber of roze is tekst donker (`onBrand`). Wat over andere inhoud ligt, zoals een balk die blijft staan, is effen (`surfaceFloat`), want door glas zou die inhoud heen schijnen.
14. **Vlakken** komen uit `surfaces.card` en `surfaces.panel`; bouw ze niet na in een scherm. Een gekozen kaart heeft een amberen rand helemaal rond: zet naast `borderColor` ook `borderTopColor`, want glas heeft een eigen kleur voor de bovenrand.
15. **Bevestigen en kiezen** gaat met `openActionSheet` (`src/components/ActionSheet.tsx`), nooit met `Alert.alert`. De knop zegt wat er gebeurt ("Schema verwijderen", niet "OK") en de onderste knop verandert niets ("Bewaren"). `danger`, de volle rode knop, staat alleen hier. Open hem nooit vanuit een scherm dat zelf een sheet is (regel 11).
16. **Terugzetten in plaats van vragen.** Een oefening of set verwijderen gebeurt meteen, met een balk "Zet terug" (`useUndo` in `src/components/UndoBar.tsx`). Een bevestiging is er alleen voor wat echt weg is, zoals een schema of een workout.
17. **Velden** hebben altijd een zichtbare rand (`borderControl`), en een fout kleurt de rand rood met de uitleg eronder.
18. **Uitleg bij een pagina** staat bovenaan in `PageIntro`: icoon, titel en één of twee zinnen, zoals in de instellingen van iOS. De bovenbalk blijft dan zonder titel.
19. **Een lange lijst krijgt een eigen pagina.** Toon er enkele en een rij met het aantal in een `badge` die de rest opent; klap ze niet open op dezelfde plek.
20. **Een waarde in een rij blijft op één lijn** als het een naam of e-mailadres is (`oneLine`, met drie puntjes). Voor een keuze van meerdere dingen toont `badge` het aantal.
21. **Twee stijlen voor titels in een scherm.** `SectionHeading` (of `ListSection` met `large`) voor de hoofdgroepen van een scherm met inhoud. Het kleine label van `ListSection` voor lijstjes met gegevens of instellingen, zoals Profiel, en voor een onderverdeling onder een hoofdgroep. Gebruik op één niveau nooit allebei.

## iOS en Android in het kort

Kleuren, vormen, hoeken en tekststijlen zijn op beide platformen gelijk. Alleen gedrag en systeemonderdelen verschillen:

| | iOS | Android |
| --- | --- | --- |
| Knoppen | 50pt hoog, wordt lichter bij indrukken | 56dp hoog, met ripple |
| Afvinken | cirkel die zich vult | Material-checkbox |
| Tekstveld | 48pt hoog, wisknop tijdens het typen | 56dp hoog |
| Bovenbalk | grote titel die inklapt (native stack) | top app bar 64dp |
| Tabbalk | Liquid Glass (NativeTabs) | Material-navigatiebalk (NativeTabs) |
| Sheets met een eigen scherm (filters) | systeem | systeem |
| Haptiek | UIFeedbackGenerator | HapticFeedback |

## Componenten (specificaties in het design system)

Button, Stepper, SetRow, ExerciseCard, RestTimer, Checklist, TextField, ListRow, TopBar, TabBar, Screen.

Tabs (via `NativeTabs`, `tintColor={colors.brandPrimary}`):

| Tab | iOS `sf` (normaal / gekozen) | Android `md` |
| --- | --- | --- |
| Home | `house` / `house.fill` | `home` |
| Schema's | `list.bullet.clipboard` / `list.bullet.clipboard.fill` | `assignment` |
| Voortgang | `chart.line.uptrend.xyaxis` | `show_chart` |
| Profiel | `person` / `person.fill` | `person` |

In een browser bestaat geen tabbalk van het systeem. Daar tekent `_layout.web.tsx` een zwevende balk van matglas; `useTabBarRoom()` houdt er onderaan elk tabscherm plaats voor vrij.

Beide kanten van de app gebruiken dezelfde tabbalk (`src/app/(tabs)/_layout.tsx`). Aan de professionele kant staan er drie tabs: Klanten, Planning en Profiel. Wisselen gaat met `AccountSwitch`, bovenaan Profiel. Wie wisselt, blijft op Profiel; enkel de gegevens en de andere tabs veranderen.

| Tab | iOS `sf` (normaal / gekozen) | Android `md` |
| --- | --- | --- |
| Klanten | `person.2` / `person.2.fill` | `group` |
| Planning | `calendar` | `calendar_month` |

De rusttimer (`src/rest/`) start na elke afgevinkte set, en bij een superset of circuit na de ronde. Hij opent groot (`src/app/workout/rest.tsx`, naar het voorbeeld van Stijn in Figma) en kan klein (`RestBar`, onderaan de workout); de volgende keer opent hij zoals de gebruiker hem het laatst had. De knoppen doen 30 seconden, zoals in het voorbeeld, en niet 15 zoals in het design system. De ring loopt van lila naar amber en wordt groen, met vinkje en tekst, als de rust voorbij is. Als de rust voorbij is, zeggen de timer, de melding en het Dynamic Island dat het tijd is om aan de slag te gaan, telkens met "+30 s" en "Sluiten" (in de grote timer heet dat "Verder"). Op een iPhone met iOS 26 of hoger gaat dan het grote alarm van iOS af, zoals bij de Klok-app (keuze van Stijn); op een oudere iOS of zonder toestemming voor alarmen komt er een gewone melding. Bij de eerste rust vraagt een paneel om dat aan te zetten. Buiten de app: `RestActivity.tsx` (Dynamic Island) en `modules/rest-timer` (alarm op iPhone, melding op Android).

Home (`NextWorkoutCard`) toont de volgende workout: het schema dat nog nooit of het langst geleden gedaan is (`src/plans/nextPlan.ts`). Beloof er niets wat de app niet weet, zoals een planning per dag.

In een lopende workout is één set aan de beurt (`CurrentSet`): grote velden en de amberen knop "Set 3 klaar". Andere oefeningen zijn ingeklapt tot één regel. "Afronden" staat bovenaan als tekst en wordt pas de amberen knop als alle sets klaar zijn. Daarna komt het eindscherm (`src/app/workout/done.tsx`) met records en het weekdoel. Op de andere tabs staat boven de tabbalk een smalle balk om terug te gaan (`WithWorkoutBar`); op Home niet, want daar staat de workout al bovenaan.

De velden van die set zijn groot en wit, ook als het getal van het schema of de vorige keer komt: "klaar" neemt het over. De knoppen − en + ernaast doen 2,5 kg (5 lb), 1 rep, 5 seconden of 1 minuut, zodat het zonder toetsenbord kan. Tijdens de rust staat bij de volgende set ook het gewicht en het aantal reps, om alvast de juiste schijven te nemen.

"Vorige keer" is de laatste keer in hetzelfde schema; stond de oefening daar nog niet in, dan de laatste keer in eender welke workout (`previousSets` in `src/workouts/stats.ts`). Op de pagina van een schema staan alle sets van toen op één regel, het gewicht één keer zolang het gelijk blijft: "60 kg × 8, 8 · 65 kg × 6". Die regel is wit, wat gevraagd wordt blijft grijs.

Een lijst (`ListSection`) heeft op elk platform een dunne lijn tussen de rijen. Een rij met een pijltje opent iets, een rij zonder is alleen om te lezen.

Een schema openen toont een rustige leespagina (`PlanDetails`) met "Start" onderaan; bewerken is een eigen pagina. Van volgorde wisselen kan door een oefening vast te houden en te slepen (`SortableList`), ook binnen een superset, én met pijltjes (`PartOrder`): iets wat enkel met een gebaar kan, bestaat niet. Tijdens het slepen toont dat onderdeel enkel de titels.

Reps, tijd en rust kunnen vast zijn of van–tot (`src/plans/targets.ts`). Bij een rust van 1–3 minuten telt de timer af vanaf 3 minuten en zegt hij na 1 minuut "Je mag al verder"; het signaal komt pas op het einde. Een oefening met `canCountSteps` (de farmer's walk) kan ook in stappen. Stappen en tijd worden nooit met elkaar vergeleken, ook niet voor een record. Een oefening met `canAddWeight` (farmer's walk, slee, plank met gewicht, grip) heeft naast tijd of stappen ook een veld voor het gewicht. Leeg laten mag. Een keer met en een keer zonder gewicht worden ook niet vergeleken.

"Client's choice" (`Plan.client_choice`, onderdeel `choice`) kan enkel een Personal Trainer toevoegen, in een schema voor een klant. De klant kiest er zelf oefeningen op de leespagina van het schema, en die blijven bewaard.

Een oefening in de tijd (`ExerciseProgress`) is één vloeiende lijn van 2px van roze naar amber, met een kleine punt op het einde. De lijn gaat door elk punt en nooit hoger of lager dan de cijfers. De lijst eronder zegt dezelfde getallen.

Toen en nu (`src/progress/`) zet de laatste 4 weken naast 4 vroegere weken van dezelfde persoon, voor de gebruiker zelf en voor hun trainer. Per oefening twee staven op een eigen schaal: grijs voor toen, roze naar amber voor nu, altijd met de getallen erbij. Achteruitgang staat er rustig bij, in `textMuted` met een pijl omlaag en nooit in `danger`. Totalen naast elkaar worden vanaf tienduizend kort geschreven, "13,0 ton" (`shortVolumes`), want op het web krimpt tekst niet mee.

Voortgang begint met wat sterker werd, dan de drie nieuwste records met een rij "Alle records" naar een eigen pagina, en onderaan pas het volume. Voor een klant ziet de Personal Trainer hetzelfde.

Een voorbije workout (`WorkoutDetails`) toont één compacte kaart per oefening, met het doel uit het schema erboven. Dat doel wordt sinds 26 december 2026 mee bewaard (`target`); bij oudere workouts staat er geen, en dat raden we niet.

Een Personal Trainer kan bij elke gedeelde workout één kort antwoord schrijven, aanpassen of weghalen (`src/replies/`). De klant leest het bovenaan die workout en krijgt een melding, zonder de tekst zelf.

Een rapport (`src/reports/`) is die vergelijking met een boodschap van de trainer. De cijfers worden bewaard zoals ze op dat moment zijn, dus verander nooit wat een sleutel in `ReportContent` betekent. Pijn en opmerkingen uit de check-ins ziet alleen de trainer, bij het maken; ze gaan niet mee in het rapport.

De klantenlijst begint met "Vraagt aandacht" (icoon en tekst in `warning`): eerst wie pijn meldde, op de PAR-Q een vraag met ja beantwoordde of een opmerking schreef, dan wie een week of langer geen workout deed. Een melding van een klant gaat uit die groep zodra de trainer het profiel opent (`src/pro/signals.ts`, per toestel onthouden). Op dat profiel staat alles van de laatste twee weken bovenaan bij "Let op", met daaronder de laatste workout. In een melding van de app staat nooit wat er precies gezegd is, want die kan op het vergrendelscherm komen.

Planning (`src/planning/`) is de agenda van de Personal Trainer, per dag, week of maand. Een afspraak is met een gekoppelde klant (in de kleur van die klant) of zonder klant, met een eigen titel (neutraal). De dag en de week tonen altijd 7 tot 21 uur, en meer als er vroeger of later iets staat. Overlappen mag, met een waarschuwing. Tikken op een leeg uur doet hetzelfde als de plusknop. Een afspraak eindigt ten laatste om middernacht. De klant ziet de volgende afspraak op Home (`AppointmentCard`) en alles wat nog komt op een eigen pagina (`my-planning`), enkel om te lezen: wanneer en met wie, nooit de notitie. Dat regelt `my_appointments()` in Supabase.

QR-codes komen uit `src/pro/QrCode.tsx`: carbon op chalk, afgeronde blokjes, het logo in het midden. Draai de kleuren niet om en maak de blokjes niet losser of het logo groter, want dan lezen sommige scanners de code niet meer.

Klanten van een trainer krijgen vragen vóór en na hun workout (`src/checkIns/`), telkens over te slaan. Na de workout staan er eerst alleen vragen die de trainer moet weten: hoe het ging, hoe zwaar het was en of er pijn was. De rest zit achter "Meer vertellen of iets vragen". Het zijn geen aparte schermen maar fasen van de lopende workout (`Draft.phase`), zodat "Verder gaan" altijd op de juiste plek opent. Een workout die de klant niet deelt, krijgt een trainer nergens te zien of geteld: dat regelen `client_details()` en `my_clients()` in Supabase.

Een schema maken of aanpassen gebeurt altijd in `src/plans/PlanEditor.tsx`, voor je eigen schema's en voor die van een klant. Het toont Krachttraining en de onderdelen met oefeningen; de rest zit achter "Onderdeel toevoegen", en de tags zijn dichtgeklapt. Wat een trainer ziet en mag aanpassen, staat voor de klant in `src/app/link-trainer.tsx`; hou die lijst gelijk met de SQL-functies `client_details()`, `client_forms_of()`, `save_client_plan()`, `archive_client_plan()`, `delete_client_plan()`, `send_client_report()` en `reply_to_workout()`.

Een Personal Trainer kan een schema van een klant archiveren of verwijderen, via de knop met drie puntjes rechtsboven in het bewerkscherm. Een gearchiveerd schema (`Plan.archived_at`) ziet alleen de trainer nog, onderaan de schema's van die klant, en kan teruggezet worden. De database zelf verbergt het voor de klant. Verwijderen is definitief voor allebei en vraagt altijd een bevestiging met de naam van het schema en van de klant.

Wie voor het eerst zelf een schema maakt, krijgt bovenaan de vraag of er hulp nodig is (`src/plans/PlanGuide.tsx`). De uitleg heeft vier stappen en staat telkens naast het deel van het scherm waarover het gaat; niets wordt afgedekt en alles blijft bruikbaar. Schema's van een Personal Trainer tellen niet mee, en in een schema voor een klant verschijnt de vraag nooit. Na weigeren, stoppen of opslaan komt ze niet terug.

De PAR-Q en het intakeformulier staan in `src/forms/questions.ts`, het medische advies bij de PAR-Q in `src/forms/parqAdvice.ts`. De vragen en het advies komen uit de documenten van Stijn: verander de medische inhoud niet op eigen houtje, en verander nooit een `id`, want bewaarde antwoorden gebruiken die. Een formulier invullen gebeurt in delen, met één kaart per vraag.

Het profiel, de schema's en de workouts blijven op het toestel bewaard (`src/lib/saved.ts`), zodat de app zonder internet opent en een workout kan starten. Bij uitloggen verdwijnt die kopie. Lukt het laden niet en is er niets bewaard, toon dan altijd een uitleg met "Opnieuw proberen", nooit een spinner zonder einde.

Gegevens exporteren (`src/app/settings/export.tsx`, `src/export/`) maakt een csv-bestand met één rij per set, voor een periode die de gebruiker kiest. Puntkomma's en decimale komma's, zodat Excel met Nederlandse instellingen het meteen goed opent; gewicht in de eenheid van de gebruiker. Verander of verplaats bestaande kolommen niet zomaar, want mensen rekenen er zelf mee verder. De antwoorden uit de check-ins gaan niet mee. Een periode kiezen gebeurt met `DateRangePicker`: eerst de begindag, dan de einddag, in dezelfde kalender op elk platform.
