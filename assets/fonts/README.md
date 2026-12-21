# Lettertype: Inter

Zet hier de vijf statische Inter-bestanden uit de Inter-download (map `static/`):

| Bestand | Gebruikt voor |
| --- | --- |
| `Inter_18pt-Regular.ttf` | `body`, `caption` |
| `Inter_18pt-Medium.ttf` | `label`, `label-lg`, Android-knoppen |
| `Inter_18pt-SemiBold.ttf` | `headline`, iOS-knoppen |
| `Inter_24pt-SemiBold.ttf` | `title` |
| `Inter_28pt-Bold.ttf` | `display`, `metric` |

`src/design-system/fonts.ts` laadt ze (met `useFonts` uit `expo-font`). Zolang de bestanden ontbreken, mag niets `fonts.ts` importeren: de bundel faalt dan. `theme.ts` kan wel altijd gebruikt worden.

Licentie: SIL Open Font License 1.1 (`OFL.txt`). Laat dit bestand bij de lettertypes staan.
