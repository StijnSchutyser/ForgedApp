# Supabase-mails (Nederlands)

Supabase bewaart deze mails in het dashboard, niet in de app. Na een wijziging hier
moet je de mail opnieuw plakken in **Supabase → Authentication → Emails**.

| Tabblad in Supabase  | Onderwerp (Subject)                          | Bestand                  |
| -------------------- | -------------------------------------------- | ------------------------ |
| Confirm signup       | Bevestig je e-mailadres voor Forged          | `confirm-signup.html`    |
| Invite user          | Je bent uitgenodigd voor Forged              | `invite-user.html`       |
| Magic link           | Je inloglink voor Forged                     | `magic-link.html`        |
| Change email address | Bevestig je nieuwe e-mailadres voor Forged   | `change-email.html`      |
| Reset password       | Kies een nieuw wachtwoord voor Forged        | `reset-password.html`    |
| Reauthentication     | Je verificatiecode voor Forged               | `reauthentication.html`  |

Laat de stukken tussen `{{ }}` (zoals `{{ .ConfirmationURL }}`) staan: Supabase vult die zelf in.
