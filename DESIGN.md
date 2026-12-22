# Forged · Design system

De volledige bron is het design system **Forged** (in Claude): https://claude.ai/artifact/YQuBdbGAi9rKFLyuqqUcgC
Lees bij twijfel daar de README en de richtlijn van de component. Dit bestand is de samenvatting voor wie in deze repo bouwt.

## Bestanden in deze repo

| Pad | Wat |
| --- | --- |
| `src/design-system/theme.ts` | alle tokens: `colors`, `typography`, `space`, `radius`, `icon`, `touch`, `layout` |
| `src/design-system/fonts.ts` | de Inter-bestanden voor `useFonts()` (pas importeren als de bestanden in `assets/fonts/` staan) |
| `assets/fonts/` | Inter (statische bestanden, zie `assets/fonts/README.md`) en de licentie `OFL.txt` |
| `assets/icon/` | app-icoon iOS, Android adaptive icon (voorgrond, achtergrond, monochroom), meldingsicoon |
| `assets/splash/` | het teken "Molten Glass" voor het opstartscherm |

`src/theme.ts` is het oude zwart-wit-thema van de wireframes. Zet schermen stap voor stap om naar `src/design-system/theme.ts`; als niets `src/theme.ts` nog gebruikt, kan het weg.

## Regels

1. **Nooit een waarde intypen.** Kleuren, tekstgroottes, marges en hoeken komen altijd uit `theme.ts`. Er komt later een licht thema met dezelfde namen.
2. **Native eerst.** Merk (kleuren, Inter, logo, toon) is gelijk op iOS en Android; vorm en gedrag volgen het platform: Apple Human Interface Guidelines op iOS, Material 3 op Android. Gebruik systeemcomponenten waar ze bestaan (native stack, NativeTabs, Switch, pickers, alerts, menu's) en geef ze alleen de merkkleur. Uitzondering: zoeken gebruikt `SearchField`, omdat de systeemzoekbalk een te vet icoon en te vette tekst heeft.
3. **Eén amber knop per scherm** (`colors.brandPrimary`, tekst `colors.onBrand`).
4. **Tekst:** Inter, één `fontFamily` per gewicht, nooit `fontWeight` op Inter. Cijfers met `fontVariant: ['tabular-nums']`.
5. **Iconen:** Lucide (`lucide-react-native`), altijd `strokeWidth={1}` met `absoluteStrokeWidth`. Groottes 24 / 20 / 16. Uitzondering: de tabbalk gebruikt systeemiconen (SF Symbols op iOS, Material Symbols op Android), net als andere elementen die het systeem tekent (terugpijl).
6. **Tikdoel:** minstens 44 × 44pt (iOS) en 48 × 48dp (Android); gebruik `hitSlop` als het element kleiner is.
7. **Status nooit alleen met kleur:** `success`, `warning`, `info`, `danger` altijd met icoon of tekst.
8. **Taal:** Nederlands en Engels, volgens het toestel. Getallen en datums volgen de taal (82,5 / 82.5).
9. **Eenheden:** kg standaard, lb instelbaar. Sla gewicht altijd op in kg.
10. **Thema:** voorlopig alleen donker.
11. **Nooit twee sheets over elkaar.** Een scherm dat zelf een sheet kan openen, is een gewone pagina met een terugpijl. Een sheet is er alleen voor een korte keuze, zoals de filters.

## iOS en Android in het kort

| | iOS | Android |
| --- | --- | --- |
| Knoppen | afgeronde rechthoek (`radius.md`), 17pt semibold | volledig rond (`radius.pill`), 14sp medium (`typography.labelLg`) |
| Afvinken | cirkel die zich vult | Material-checkbox |
| Lijsten | inset grouped, inspringende lijnen, chevron | geen lijnen, geen chevron |
| Tekstveld | label boven, veld in `surfaceRaised` | outlined field, label op de rand |
| Bovenbalk | grote titel die inklapt (native stack) | top app bar 64dp |
| Tabbalk | Liquid Glass (NativeTabs) | Material-navigatiebalk (NativeTabs) |
| Sheets en dialogen | systeem | `radius.xl` (28) |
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
