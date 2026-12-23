import { router } from 'expo-router';
import { ChartLine, ClipboardList, QrCode, ShieldCheck, type LucideIcon } from 'lucide-react-native';
import { useState } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAuth } from '../auth/AuthProvider';
import IconTile from '../components/IconTile';
import { Badge } from '../components/List';
import PrimaryButton from '../components/PrimaryButton';
import { FieldMessage } from '../components/TextField';
import { colors, layout, space, typography } from '../design-system/theme';
import { usePro } from '../pro/ProProvider';

const FEATURES: { icon: LucideIcon; title: string; body: string; soon?: boolean }[] = [
  {
    icon: ChartLine,
    title: 'Volg elke workout',
    body: 'Zie wat je klanten trainen: hun sets, gewichten en weekdoel.',
  },
  {
    icon: QrCode,
    title: 'Koppel met één scan',
    body: 'Scan de QR-code van je klant en open meteen het profiel, met lichaamsgegevens en schema’s.',
  },
  {
    icon: ClipboardList,
    title: 'Stuur schema’s digitaal',
    body: 'Maak een schema en zet het klaar in de app van je klant.',
    soon: true,
  },
  {
    icon: ShieldCheck,
    title: 'Je eigen workouts blijven apart',
    body: 'Wissel in je profiel tussen je klanten en je eigen training.',
  },
];

/** The sheet needs this long to slide away; iOS can't change the screens underneath it before that. */
const SHEET_CLOSE_MS = 400;

/** Bottom sheet: what Forged does for personal trainers. Opened from the login screen and from Profiel. */
export default function ProInfoSheet() {
  const { session } = useAuth();
  const { start, switchTo, setWantsPro } = usePro();
  const { bottom } = useSafeAreaInsets();
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function begin() {
    if (!session) {
      // The login screen takes it from here; the professional account starts after signing in.
      setWantsPro(true);
      router.back();
      return;
    }
    setStarting(true);
    setError(null);
    try {
      await start();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Er ging iets mis. Probeer het opnieuw.');
      setStarting(false);
      return;
    }
    router.back();
    setTimeout(() => switchTo('pro'), SHEET_CLOSE_MS);
  }

  return (
    <View style={[styles.sheet, { paddingBottom: Platform.OS === 'ios' ? space[4] : bottom + space[4] }]}>
      <View style={styles.text}>
        <Text style={styles.title} accessibilityRole="header">
          Forged voor professionals
        </Text>
        <Text style={styles.body}>Voor personal trainers die hun klanten ook buiten de gym willen opvolgen.</Text>
      </View>

      <View style={styles.features}>
        {FEATURES.map(({ icon, title, body, soon }) => (
          <View key={title} style={styles.feature} accessible>
            <IconTile icon={icon} />
            <View style={styles.featureText}>
              <View style={styles.featureTitle}>
                <Text style={styles.featureName}>{title}</Text>
                {soon && <Badge label="Binnenkort" />}
              </View>
              <Text style={styles.featureBody}>{body}</Text>
            </View>
          </View>
        ))}
      </View>

      <View style={styles.actions}>
        {error && <FieldMessage text={error} />}
        <PrimaryButton label="Professioneel account starten" onPress={begin} loading={starting} />
        <PrimaryButton label="Niet nu" variant="plain" onPress={() => router.back()} disabled={starting} />
      </View>
    </View>
  );
}

// No flex: 1 here: the sheet measures its content to know its height.
const styles = StyleSheet.create({
  sheet: { padding: layout.screenMargin, paddingTop: space[8], gap: space[6], backgroundColor: colors.surfaceCard },
  text: { gap: space[2] },
  title: { ...typography.title, color: colors.textPrimary, textAlign: 'center' },
  body: { ...typography.body, color: colors.textSecondary, textAlign: 'center' },
  features: { gap: space[4] },
  feature: { flexDirection: 'row', gap: space[3] },
  featureText: { flex: 1, gap: space[1] },
  featureTitle: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: space[2] },
  featureName: { ...typography.headline, color: colors.textPrimary },
  featureBody: { ...typography.body, color: colors.textSecondary },
  actions: { gap: space[2] },
});
