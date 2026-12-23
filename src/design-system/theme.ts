/**
 * Forged — design tokens for React Native (Expo).
 * Generated from the Forged design system (tokens.json, version 4). Do not edit by hand:
 * change the design system and export again.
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
  /** Graphite. Kaarten en lijstrijen (een oefening, een set, een schema), en de achtergrond achter het logo. */
  surfaceCard: "#171918",
  /** Iron. Verhoogde vlakken: invoervelden, bottom sheets, actieve rij. */
  surfaceRaised: "#242825",
  /** Scale. Subtiele, decoratieve scheidingen tussen rijen. Haalt geen 3:1: niet voor randen van bedieningselementen. */
  borderDivider: "#363C37",
  /** Steel. Randen van invoervelden, checkboxen en secundaire knoppen. 3.7:1 op surface-card, 3.2:1 op surface-raised. */
  borderControl: "#6C766E",
  /** Chalk. Koppen, cijfers en essentiële tekst. 15.8:1 op surface-card. */
  textPrimary: "#F4F2EC",
  /** Ash. Ondersteunende tekst en beschrijvingen. 9.7:1 op surface-card. */
  textSecondary: "#B9C3BA",
  /** Cinder. Tijdstempels, eenheden (kg, reps) en stille labels. 6.3:1 op surface-card, 5.4:1 op surface-raised. */
  textMuted: "#929E94",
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
  /** Lichte rand rond kaarten en panelen, zodat ze loskomen van het canvas. Decoratief: niet voor bedieningselementen. */
  edge: "rgba(244, 242, 236, 0.1)",
  /** Doorschijnende ring rond een paneel dat op de gloed zweeft. */
  ring: "rgba(244, 242, 236, 0.16)",
  /** Donkere laag achter bottom sheets, dialogen en menu's op beide platformen. */
  scrim: "rgba(0, 0, 0, 0.6)",
} as const;

export const themes = { dark: darkColors } as const;
export type ThemeName = keyof typeof themes;

/** The active colours. For now always dark. */
export const colors = themes.dark;

/**
 * De gloed ("ember"): van carbon via gloeiend staal naar amber. Alleen gebruikt door Glow en
 * GradientFill, nooit los in een scherm. Lichte tekst staat alleen op de donkere bovenkant.
 */
export const gradients = {
  /** Van donker naar licht: de kleuren van het logo en de warme gloed. */
  ember: { carbon: "#101211", coal: "#351910", iron: "#AC481D", copper: "#CF681E", hot: "#F89F39", amber: "#FFB43F", gold: "#FFE3A3" },
  /** Vlakken van amber naar koper, van linksboven naar rechtsonder. Tekst en iconen erop: on-brand. */
  tile: ["#FFE3A3", "#FFB43F", "#F89F39"],
} as const;

/** Text styles. Sizes in pt (iOS) / sp (Android). */
export const typography = {
  /** Grote cijfers: gewicht, rusttimer, totaal volume. Medium, strak gespatieerd. Gebruik tabular figures zodat cijfers niet verspringen. */
  metric: { fontFamily: 'Inter-Display', fontSize: 48, lineHeight: 52, letterSpacing: -1.34, fontVariant: ['tabular-nums'] },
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
  /** Panelen op de gloed; Android-dialogen en -sheets. */
  xl: 28,
  /** Kaders rond de gloed zelf. */
  frame: 36,
  /** Chips, dagbolletjes, voortgangsbalken. */
  pill: 999,
} as const;

/** The two kinds of surface content sits on. Spread into a style; never rebuild one in a screen. */
export const surfaces = {
  /** Kaart op het canvas. */
  card: { borderRadius: radius.lg, borderWidth: 1, borderColor: colors.edge, backgroundColor: colors.surfaceCard },
  /** Paneel dat op de gloed zweeft (zie FloatingPanel). */
  panel: { borderRadius: radius.xl, backgroundColor: colors.surfaceCard },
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
  /** Gap between cards that belong together in order; Linked fills it with a neck. */
  linkGap: 12,
  /** Gap between sections. */
  sectionGap: 24,
} as const;

export type ColorToken = keyof typeof colors;
export type TypeStyle = keyof typeof typography;
