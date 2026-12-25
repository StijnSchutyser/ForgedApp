# Webversie van Forged

Dezelfde app, maar dan in de browser: om te testen zolang Forged nog niet in de App Store en Play Store staat.
Alles wat enkel voor het web is, staat hier:

| Pad | Wat |
| --- | --- |
| `metro.config.js` | kiest op het web de vervangers hieronder; iPhone en Android merken er niets van |
| `web/` | vervangers voor pakketten die in een browser niet werken |
| `src/web/` en bestanden met `.web.tsx` | de tabbalk, terugkomen na inloggen met Google, het geluid na je rust, het scherm aan houden, openen zonder internet |
| `public/` | de pagina zelf, naam en iconen voor op het beginscherm, en `sw.js`, dat de app op het toestel bewaart |

**Op je Mac bekijken:** `npx expo start --web`

**Een nieuwe versie online zetten** (op https://forgedapp.expo.app, in het Expo-account van Stijn):
`npx expo export --platform web` en daarna `npx eas-cli@latest deploy --prod`. Doe dit op de Mac waar `.env.local`
met de Supabase-gegevens staat. Een merge naar main zet niets online.

**Supabase:** `https://forgedapp.expo.app/**` moet bij Authentication → URL Configuration → Redirect URLs staan,
anders werken inloggen met Google en de links in mails niet.

**Zonder internet:** `public/sw.js` bewaart de bestanden van de app na de eerste keer openen. Met internet komt de
pagina altijd van de server, dus een nieuwe versie staat er bij de volgende keer openen.

**Kan niet op het web:** Dynamic Island, een alarm of melding als het scherm uit is, en Face ID.
