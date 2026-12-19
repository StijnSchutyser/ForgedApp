# Supabase-mails (Nederlands)

Supabase bewaart deze mails in het dashboard, niet in de app. Na een wijziging hier
moet je de mail opnieuw plakken in **Supabase → Authentication → Emails**.

Laat de stukken tussen `{{ }}` (zoals `{{ .ConfirmationURL }}`) staan: Supabase vult die zelf in.

## Standaardmails

| Tabblad in Supabase  | Onderwerp (Subject)                          | Bestand                  |
| -------------------- | -------------------------------------------- | ------------------------ |
| Confirm signup       | Bevestig je e-mailadres voor Forged          | `confirm-signup.html`    |
| Invite user          | Je bent uitgenodigd voor Forged              | `invite-user.html`       |
| Magic link           | Je inloglink voor Forged                     | `magic-link.html`        |
| Change email address | Bevestig je nieuwe e-mailadres voor Forged   | `change-email.html`      |
| Reset password       | Kies een nieuw wachtwoord voor Forged        | `reset-password.html`    |
| Reauthentication     | Je verificatiecode voor Forged               | `reauthentication.html`  |

## Beveiligingsmeldingen

Supabase verstuurt een beveiligingsmelding alleen als die melding aan staat voor het project.

| Melding in Supabase         | Onderwerp (Subject)                                         | Bestand                           |
| --------------------------- | ----------------------------------------------------------- | --------------------------------- |
| Password changed            | Je wachtwoord voor Forged is gewijzigd                      | `password-changed.html`           |
| Email address changed       | Het e-mailadres van je Forged-account is gewijzigd          | `email-changed-notification.html` |
| Phone number changed        | Het telefoonnummer van je Forged-account is gewijzigd       | `phone-changed.html`              |
| Sign-in method linked       | Nieuwe inlogmethode toegevoegd aan je Forged-account        | `identity-linked.html`            |
| Sign-in method removed      | Inlogmethode verwijderd van je Forged-account               | `identity-unlinked.html`          |
| Verification method added   | Nieuwe verificatiemethode toegevoegd aan je Forged-account  | `mfa-factor-enrolled.html`        |
| Verification method removed | Verificatiemethode verwijderd van je Forged-account         | `mfa-factor-unenrolled.html`      |
