# To do

Open punten voor Forged. Vink af met `[x]` wanneer iets klaar is.

## Nu

Weet je niet meer welke SQL al uitgevoerd is? Plak `supabase/check.sql` in Supabase → SQL Editor en klik op
Run. Je ziet dan per bestand of het in orde is.

- [ ] **SQL voor de planning uitvoeren.** Plak
      `supabase/migrations/20261230200000_trainer_appointments.sql` in Supabase → SQL Editor en klik op Run.
      Zonder deze stap werkt de rest van de app gewoon, maar kan de planning van een Personal Trainer niet laden en
      zien klanten geen afspraken.
- [x] **SQL voor schema's van klanten archiveren en verwijderen uitvoeren.** Plak
      `supabase/migrations/20261230180000_client_plan_archive.sql` in Supabase → SQL Editor en klik op Run.
      Zonder deze stap werkt de rest van de app gewoon, maar lukt archiveren en verwijderen niet.
- [ ] **SQL voor marges in schema's en Client's choice uitvoeren.** Plak
      `supabase/migrations/20261226180000_plan_ranges_and_choice.sql` in Supabase → SQL Editor en klik op Run,
      vóór je deze versie online zet. Zonder deze stap kunnen schema's niet opgeslagen worden.
- [x] **SQL voor antwoorden bij workouts uitvoeren.** Plak
      `supabase/migrations/20261226010000_workout_replies.sql` in Supabase → SQL Editor en klik op Run. Zonder
      deze stap werkt de rest van de app gewoon, maar ziet een Personal Trainer geen knop om te antwoorden.
- [x] **SQL voor signalen van klanten uitvoeren.** Plak
      `supabase/migrations/20261226000000_client_signals.sql` in Supabase → SQL Editor en klik op Run. Zonder
      deze stap werkt de rest van de app gewoon, maar ziet een trainer pijn, opmerkingen en een "ja" op de PAR-Q
      niet in de klantenlijst en krijgt die er geen melding van.
- [x] **SQL voor rapporten uitvoeren.** Plak
      `supabase/migrations/20261225220000_client_reports.sql` in Supabase → SQL Editor en klik op Run. Zonder
      deze stap werkt de rest van de app gewoon, maar kan een trainer geen rapporten sturen.
- [x] **SQL voor check-ins rond workouts uitvoeren.** Plak
      `supabase/migrations/20261225180000_workout_check_ins.sql` in Supabase → SQL Editor en klik op Run,
      vóór je deze versie online zet. Zonder deze stap kunnen klanten met een trainer hun workout niet
      bewaren.
- [x] **SQL voor de PAR-Q en het intakeformulier uitvoeren.** Plak
      `supabase/migrations/20261225000000_client_forms.sql` in Supabase → SQL Editor en klik op Run, na de
      SQL voor schema's sturen hieronder. Zonder deze stap werkt de rest van de app gewoon, maar krijgen
      klanten geen to-do's.
- [ ] **SQL voor schema's sturen naar klanten uitvoeren.** Plak
      `supabase/migrations/20261223040000_trainer_plans.sql` in Supabase → SQL Editor en klik op Run, na
      de SQL voor Forged voor professionals hieronder. Zonder deze stap kan een trainer geen schema's
      sturen of aanpassen, en ziet die enkel de laatste 30 workouts.
- [ ] **SQL voor Forged voor professionals uitvoeren.** Plak
      `supabase/migrations/20261223030000_professional_accounts.sql` in Supabase → SQL Editor en klik op
      Run. Zonder deze stap werkt de rest van de app gewoon, maar kan niemand een professioneel account
      starten of een QR-code tonen.
- [ ] **SQL voor lange cardio uitvoeren.** Plak `supabase/migrations/20261223020000_longer_cardio.sql` in
      Supabase → SQL Editor en klik op Run. Zonder deze stap kan een cardio-oefening in een schema
      hoogstens 166 minuten duren.
- [ ] **SQL voor de opties per oefening uitvoeren.** Plak
      `supabase/migrations/20261223010000_plan_exercise_options.sql` in Supabase → SQL Editor en klik
      op Run. Zonder deze stap kunnen schema's niet opgeslagen worden.
- [ ] **SQL voor het weekdoel uitvoeren.** Plak `supabase/migrations/20261223000000_weekly_goal.sql` in
      Supabase → SQL Editor en klik op Run. Zonder deze kolom kan de onboarding niet opslaan.
- [x] **SQL voor sets en reps uitvoeren.** Plak `supabase/migrations/20261222050000_plan_exercise_targets.sql`
      in Supabase → SQL Editor en klik op Run. Zonder deze stap kunnen schema's niet opgeslagen worden.
- [ ] **SQL voor workouts uitvoeren.** Plak `supabase/migrations/20261222040000_workouts.sql` in
      Supabase → SQL Editor en klik op Run. Zonder deze tabel kunnen workouts niet bewaard worden.
- [x] **SQL voor oefeningen in schema's uitvoeren.** Plak
      `supabase/migrations/20261222030000_workout_plan_exercises.sql` in Supabase → SQL Editor en klik
      op Run. Doe dit vóór je deze versie gebruikt: zonder deze tabel laden je schema's niet.
- [x] **SQL voor schema's uitvoeren.** Plak `supabase/migrations/20261222020000_workout_plans.sql`
      in Supabase → SQL Editor en klik op Run. Zonder deze tabel kunnen schema's niet bewaard worden.
- [x] **SQL voor niveauverhoging uitvoeren.** Plak `supabase/migrations/20261222010000_experience_progress.sql`
      in Supabase → SQL Editor en klik op Run. Zonder deze kolommen kan de onboarding niet opslaan.
- [x] **SQL voor ervaringsniveau uitvoeren.** Plak `supabase/migrations/20261222000000_training_experience.sql`
      in Supabase → SQL Editor en klik op Run. Zonder deze kolom kan de onboarding niet opslaan.
- [ ] **Webversie toelaten in Supabase.** Voeg `https://forgedapp.expo.app/**` toe bij Authentication → URL
      Configuration → Redirect URLs. Zonder deze stap werken inloggen met Google en de links in mails niet op
      https://forgedapp.expo.app. Na de lancering in de stores mag de webversie weer offline.
- [ ] **Site URL in Supabase nakijken** (Authentication → URL Configuration). Die staat standaard op
      `http://localhost:3000`; links in oudere mails komen daar terecht.
- [ ] **Controleren dat "Confirm email" aan staat** (Authentication → Providers → Email), als je dat
      tijdens het testen had uitgezet.

## Voor de lancering

- [x] **Account verwijderen in de app.** De App Store verplicht dat gebruikers hun account zelf in de
      app kunnen verwijderen.
- [ ] **Supportadres kiezen** en toevoegen aan de beveiligingsmelding "Email address changed" en aan
      de instellingen in de app.
- [ ] **Eigen mailservice (SMTP)** instellen in Supabase, bijvoorbeeld Resend of Postmark. De
      ingebouwde mailservice verstuurt maar een paar mails per uur en niet naar elk adres.
- [ ] **Nederlandse mails in Supabase plakken.** Kan pas na een eigen domein en een eigen mailservice
      (het punt hierboven): Supabase laat nieuwe gratis projecten de mailteksten anders niet aanpassen.
      Plak dan elke template uit `supabase/templates/` in Supabase → Authentication → Emails, met het
      onderwerp uit `supabase/templates/README.md`. Zet daar ook de beveiligingsmeldingen aan die je
      wil versturen. Stappen: https://claude.ai/artifact/QCUEr7rYekJ552TvWN9cA1
- [ ] **Website met privacybeleid** op een eigen domein. Nodig voor de App Store en voor Google.
- [ ] **Google brand verification**, zodat Google-login "Forged" toont in plaats van het
      Supabase-adres. Vraagt een eigen domein, homepagina en privacybeleid.
- [ ] **Apple Developer-account** (99 dollar per jaar) en Apple-login instellen in Supabase. Zet
      dan ook `usesAppleSignIn` in `app.json` op `true`. Dat staat nu uit, want anders vraagt
      `npx expo run:ios` ook voor de simulator een certificaat van Apple.

## Later

- [ ] **Intakeformulier korter laten beginnen.** Het heeft 67 vragen in 8 delen, zonder verschil tussen nodig en
      handig. Stijn duidt aan wat nodig is voor de eerste workout; de rest kan een klant later invullen. Verander
      nooit een `id` van een vraag (punt 14 uit de designkritiek van 25 december 2026).
- [ ] **Rijen met "Binnenkort" verbergen** tot ze werken: Apple Health en Strava in Instellingen, Betaalmethode en
      Facturen in het professionele account (punt 15 uit de designkritiek).
- [ ] **Widget van de app maken** voor het beginscherm van de telefoon. Pas beginnen wanneer de app klaar
      is voor een eerste lancering. Bepaal dan eerst wat de widget toont.
- [ ] **Abonnement voor professionals.** Nu is een professioneel account gratis en meteen actief. Bepaal
      prijs en voorwaarden, en koppel de betaling aan `pro_accounts.plan` en `has_pro_access()` in Supabase.
      De plek voor betaalmethode en facturen staat al klaar in het beheer.
- [ ] **Gym van een klant.** De voorlopige "Victory Gym" is weggehaald. Bepaal waar
      de gym vandaan komt: van de klant, de trainer of de gym zelf.
- [ ] **Meldingen als de app dicht is.** Een klant krijgt nu een melding van een nieuw schema of een to-do, en
      een trainer van een ingevuld formulier, zodra Forged open is of opnieuw geopend wordt. Echte pushmeldingen vragen een Apple Developer-account, een
      development build en een stukje server in Supabase.
- [ ] **QR-code scannen testen** met twee echte telefoons. De simulator heeft geen camera; daar kan je de
      code intypen.
- [ ] **Bibliotheek met oefeningen nakijken.** De eerste lijst staat in `src/exercises/library.ts`. Namen
      aanpassen en oefeningen toevoegen mag altijd; verander nooit een `id`, want bewaarde schema's
      gebruiken die.
- [ ] **Development build** maken om echte Face ID te testen en over te stappen op de native
      Google-knop.
- [ ] **Opstartscherm controleren** in een development build (Expo Go toont zijn eigen
      opstartscherm).
- [ ] **Vertalingen** toevoegen. De app is enkel Nederlands; de taalkeuze is weggehaald tot er een vertaling is.
- [x] **Rusttimer** tussen sets, volgens het design system.
- [ ] **Rusttimer buiten de app testen** in een eigen versie van Forged: `npx expo run:ios` voor het Dynamic
      Island en het vergrendelscherm, `npx expo run:android` voor de aftellende melding. In Expo Go werkt de
      timer in de app wel, maar daar komt er buiten de app enkel een melding als de rust voorbij is.
      Ook nog te proberen: de knoppen "+30 s" en "Sluiten" als de rust voorbij is, terwijl een andere app open is.
- [ ] **Groot alarm testen op een echte iPhone** met iOS 26 of hoger: de vraag om toestemming, het geluid, met de
      iPhone op stil en vergrendeld. De simulator van iOS 27 weigert alarmen en toont dus de gewone melding.
- [ ] **Bundle ID vastleggen.** Nu staat er voorlopig `com.stijnschutyser.forged` in `app.json` (iOS en
      Android). Na de eerste publicatie in de App Store of Play Store kan dat niet meer veranderen.
- [ ] **Doelen per oefening** in een schema (aantal sets, reps en gewicht), zodat een workout daarmee
      begint.
- [ ] **Koppeling met Apple Health** (en Health Connect op Android). Vraagt een development build. Het
      officiële Apple Health-icoon mag pas gebruikt worden als lid van het Apple Developer Program.
- [ ] **Koppeling met Strava.** Vraagt een app-registratie bij Strava, een Strava-abonnement voor de
      ontwikkelaar en een stukje server in Supabase. Gebruik dan de officiële knop
      "Connect with Strava".
- [ ] **Nudge om apps te koppelen** op Home, Profiel of bij de meldingen, zodra een koppeling werkt. De
      stap "Apps koppelen" is daarom uit de onboarding gehaald.
- [ ] **Uitloggen tijdens de onboarding** mogelijk maken.
