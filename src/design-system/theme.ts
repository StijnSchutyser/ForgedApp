/**
 * Forged — design tokens for React Native (Expo).
 * Started from the Forged design system (tokens.json, version 4). The colours, gradients and surfaces of
 * the frosted style (2026-12-28) were changed here first; the design system still has to follow.
 *
 * Usage:
 *   import { colors, gradients, surfaces, typography, space, radius, icon, touch, layout } from '../design-system/theme';
 *   <Text style={[typography.body, { color: colors.textPrimary }]}>…</Text>
 *
 * Fonts: load the four static Inter files from ./fonts.ts with expo-font before rendering.
 * Never set fontWeight on Inter: the weight comes from the fontFamily.
 */

/**
 * Colours per theme. Only dark exists for now; a light theme comes later with the same keys.
 * Always read colours through `colors` (or useColors() later), never hard-code a value.
 */
export const darkColors = {
  /** Carbon. App-achtergrond van elk scherm, en tekst op amber. */
  surfaceCanvas: "#101211",
  /** Graphite. Dichte vlakken: bottom sheets, dialogen en de tabbalk op Android. Kaarten in een scherm zijn matglas: `surfaces.card`. */
  surfaceCard: "#1A191B",
  /** Matglas op een kaart of op de achtergrond: invoervelden, icoontegels, badges, ingedrukte rij. Doorschijnend. */
  surfaceRaised: "rgba(255, 246, 244, 0.1)",
  /** Iron. Dicht vlak dat boven andere inhoud ligt: de set die aan de beurt is, een versleepte rij, een balk over een lijst. */
  surfaceFloat: "#262325",
  /** Subtiele, decoratieve scheidingen tussen rijen. Haalt geen 3:1: niet voor randen van bedieningselementen. */
  borderDivider: "rgba(255, 244, 240, 0.13)",
  /** Steel. Randen van invoervelden, checkboxen en secundaire knoppen. Minstens 3:1 op een kaart. */
  borderControl: "#8A8482",
  /** Chalk. Koppen, cijfers en essentiële tekst. 15.8:1 op surface-card. */
  textPrimary: "#F4F2EC",
  /** Ash. Ondersteunende tekst en beschrijvingen. 10.5:1 op surface-card. */
  textSecondary: "#CBC8C6",
  /** Cinder. Tijdstempels, eenheden (kg, reps) en stille labels. 7.3:1 op surface-card. */
  textMuted: "#ABA7A6",
  /** Billet Amber. Primaire acties en geselecteerde staten: één amber knop per scherm. Tekst erop: on-brand. */
  brandPrimary: "#FFB43F",
  /** Hot Copper. Ingedrukte primaire actie. */
  brandPressed: "#F89F39",
  /** Pale Gold. Focusring bij toetsenbordnavigatie en kleine highlights. */
  brandFocus: "#FFE3A3",
  /** Tekst en iconen op brand-primary (10.6:1) en brand-pressed (9.0:1). Nooit lichte tekst op amber. (= surface-canvas) */
  onBrand: "#101211",
  /** Verwijderen, fouten en waarschuwingen (niet in de brand kit). Altijd met een icoon of tekst, want het ligt qua tint dicht bij amber. 6.3:1 op surface-card. Tekst erop: on-status. */
  danger: "#FF6B5B",
  /** Gelukt en voltooid: workout afgerond, opgeslagen, checklist compleet. Altijd met icoon of tekst. 9.5:1 op surface-card; tekst erop: on-status. */
  success: "#4CD4A0",
  /** Let op, maar niet fout: rusttijd voorbij, zwaarder dan vorige keer zonder opwarming. Altijd met icoon of tekst. 11.9:1 op surface-card; tekst erop: on-status. */
  warning: "#F2D24B",
  /** Neutrale info en tips, bv. een notitie van je personal trainer. Altijd met icoon of tekst. 8.2:1 op surface-card; tekst erop: on-status. */
  info: "#6CB6FF",
  /** Tekst en iconen op een vlak in success, warning, info of danger (minstens 6.7:1). (= surface-canvas) */
  onStatus: "#101211",
  /** Achtergrond van uitgeschakelde knoppen en velden (Material 3: 12% van de tekstkleur; ook gebruikt op iOS). */
  disabledFill: "rgba(244, 242, 236, 0.12)",
  /** Tekst en iconen van uitgeschakelde elementen (38%). Uitgezonderd van de contrastnorm, maar nooit voor iets dat bruikbaar is. */
  disabledContent: "rgba(244, 242, 236, 0.38)",
  /** Dunne lichte rand rond matglas. Decoratief: niet voor bedieningselementen. */
  edge: "rgba(255, 244, 240, 0.12)",
  /** De bovenrand van matglas, waar het licht op valt. */
  edgeLight: "rgba(255, 244, 240, 0.24)",
  /** Zwevende tabbalk van de webversie, met vervaging erachter. */
  glassBar: "rgba(34, 30, 33, 0.72)",
  /** Rand van de kleurenbol achter de rusttimer. */
  shine: "rgba(255, 255, 255, 0.35)",
  /** Het deel van een voortgangsbalk of ring dat nog leeg is. */
  ring: "rgba(244, 242, 236, 0.16)",
  /** Donkere laag achter bottom sheets, dialogen en menu's op beide platformen. */
  scrim: "rgba(0, 0, 0, 0.6)",
} as const;

export const themes = { dark: darkColors } as const;
export type ThemeName = keyof typeof themes;

/** The active colours. For now always dark. */
export const colors = themes.dark;

/** Kleurverlopen, altijd van koel naar warm. Gebruik ze via src/design-system/gradient.ts. */
export const gradients = {
  /** Voortgang: van roze naar amber. Voor wat gedaan is: sets, dagen, balken, de lijn van een grafiek. */
  progress: ["#F59DB4", "#FF9F7A", "#FFB43F"],
  /** De ring van de rusttimer. */
  rest: ["#A99BF5", "#F59DB4", "#FFC56B"],
  /** Icoontegels en de gekozen staaf in een grafiek. Tekst en iconen erop: on-brand. */
  tile: ["#F7ACBB", "#FFA682", "#FFC065"],
  /** Vulling van matglas: linksboven iets lichter. */
  glass: ["rgba(255, 246, 244, 0.105)", "rgba(255, 246, 244, 0.055)"],
} as const;

/** De kleuren waaruit elke persoon een eigen gedempt verloop krijgt (zie `personGradient`). */
export const personColors = {
  lila: "#A99BF5",
  roos: "#F59DB4",
  perzik: "#FF9F7A",
  amber: "#FFB43F",
  koper: "#E8702A",
  pruim: "#964878",
} as const;

/** Text styles. Sizes in pt (iOS) / sp (Android). */
export const typography = {
  /** Grote cijfers: gewicht, totaal volume. Medium, strak gespatieerd. Gebruik tabular figures zodat cijfers niet verspringen. */
  metric: { fontFamily: 'Inter-Display', fontSize: 48, lineHeight: 52, letterSpacing: -1.34, fontVariant: ['tabular-nums'] },
  /** De tijd in de grote rusttimer. */
  timer: { fontFamily: 'Inter-Display', fontSize: 72, lineHeight: 78, letterSpacing: -2.6, fontVariant: ['tabular-nums'] },
  /** Schermtitel bovenaan: groot, medium en strak gespatieerd. */
  display: { fontFamily: 'Inter-Display', fontSize: 34, lineHeight: 38, letterSpacing: -0.95 },
  /** Titel van een sectie, paneel of kaart. */
  title: { fontFamily: 'Inter-Title', fontSize: 22, lineHeight: 27, letterSpacing: -0.5 },
  /** Nadruk in lijsten en knoplabels op beide platformen. */
  headline: { fontFamily: 'Inter-Medium', fontSize: 17, lineHeight: 24, letterSpacing: -0.17 },
  /** Lopende tekst: notities, uitleg van de trainer, checklist-items. */
  body: { fontFamily: 'Inter-Regular', fontSize: 15, lineHeight: 22, letterSpacing: 0 },
  /** Kleine tekstknoppen en tabs. */
  labelLg: { fontFamily: 'Inter-Medium', fontSize: 14, lineHeight: 20, letterSpacing: 0.1 },
  /** Labels bij velden, tabs, chips en eenheden. */
  label: { fontFamily: 'Inter-Medium', fontSize: 13, lineHeight: 18, letterSpacing: 0.13 },
  /** Klein label in hoofdletters boven een titel of groep. */
  eyebrow: { fontFamily: 'Inter-Medium', fontSize: 11, lineHeight: 16, letterSpacing: 0.99, textTransform: 'uppercase' },
  /** Kleine meta-informatie, in text-secondary of text-muted. */
  caption: { fontFamily: 'Inter-Regular', fontSize: 12, lineHeight: 16, letterSpacing: 0 },
} as const;

/** Spacing scale in pt / dp. space[4] = 16. */
export const space = {
  /** Tussen een cijfer en zijn eenheid; tussen icoon en label. */
  1: 4,
  /** Tussen elementen binnen een rij of chip-groep. */
  2: 8,
  /** Tussen knoppen naast elkaar; verticale binnenmarge van lijstrijen. */
  3: 12,
  /** Binnenmarge van kaarten en schermranden (iOS 16pt, Android 16dp). */
  4: 16,
  /** Tussen secties op een scherm; binnenmarge van dialogen en sheets. */
  6: 24,
  /** Grote witruimte: boven een schermtitel, rond de rusttimer. */
  8: 32,
  /** Zeer grote witruimte, bv. rond lege staten. */
  12: 48,
} as const;

/** Corner radius in pt / dp. The same on iOS and Android: the shapes belong to the brand. */
export const radius = {
  /** Kleinste hoek: staven in een grafiek, Material-checkbox. */
  xs: 4,
  /** Invoervelden, filters, icoontegels, badges. */
  sm: 12,
  /** Knoppen. */
  md: 16,
  /** Kaarten en lijsten. */
  lg: 24,
  /** Panelen; Android-dialogen en -sheets. */
  xl: 28,
  /** Beeldkaders en sheets. */
  frame: 36,
  /** Chips, dagbolletjes, voortgangsbalken. */
  pill: 999,
} as const;

const glass = {
  borderWidth: 1,
  borderColor: colors.edge,
  borderTopColor: colors.edgeLight,
  backgroundImage: `linear-gradient(160deg, ${gradients.glass.join(', ')})`,
} as const;

/**
 * Frosted glass, the surface content sits on. Spread into a style; never rebuild one in a screen.
 * The backdrop behind it is already soft, so it needs no real blur, which costs battery in a list.
 */
export const surfaces = {
  /** Kaart op de achtergrond. */
  card: { borderRadius: radius.lg, ...glass },
  /** Het belangrijkste paneel van een scherm. */
  panel: { borderRadius: radius.xl, ...glass },
} as const;

/** Lucide icons: always strokeWidth 2 with absoluteStrokeWidth. */
export const icon = {
  strokeWidth: 2,
  absoluteStrokeWidth: true,
  /** Navigation, lists. */
  size: 24,
  /** Inside buttons and fields. */
  sizeInline: 20,
  /** Badges, checkbox check. */
  sizeSmall: 16,
} as const;

/** Minimum touch targets. */
export const touch = {
  ios: 44,
  android: 48,
} as const;

/** Layout of a screen. */
export const layout = {
  /** Margin to the screen edge (left and right). */
  screenMargin: 16,
  /** Gap between cards in a list. */
  cardGap: 16,
  /** Gap between cards that belong together in order. */
  linkGap: 12,
  /** Gap between sections. */
  sectionGap: 24,
} as const;

export type ColorToken = keyof typeof colors;
export type TypeStyle = keyof typeof typography;
