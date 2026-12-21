# To do

Open punten voor Forged. Vink af met `[x]` wanneer iets klaar is.

## Nu

- [ ] **Mailtemplates in Supabase plakken.** Plak elke template uit `supabase/templates/` in
      Supabase → Authentication → Emails, met het onderwerp uit `supabase/templates/README.md`.
      Zet daar ook de beveiligingsmeldingen aan die je wil versturen.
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
- [ ] **Website met privacybeleid** op een eigen domein. Nodig voor de App Store en voor Google.
- [ ] **Google brand verification**, zodat Google-login "Forged" toont in plaats van het
      Supabase-adres. Vraagt een eigen domein, homepagina en privacybeleid.
- [ ] **Apple Developer-account** (99 dollar per jaar) en Apple-login instellen in Supabase.

## Later

- [ ] **Development build** maken om echte Face ID te testen en over te stappen op de native
      Google-knop.
- [ ] **Opstartscherm controleren** in een development build (Expo Go toont zijn eigen
      opstartscherm).
- [ ] **Vertalingen** toevoegen. De taalkeuze wordt al bewaard, maar de app is enkel Nederlands.
- [ ] **Koppeling met Apple Health** (en Health Connect op Android).
- [ ] **Uitloggen tijdens de onboarding** mogelijk maken.
