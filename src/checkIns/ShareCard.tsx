import { Platform, StyleSheet, Switch, Text, View } from 'react-native';

import Avatar from '../components/Avatar';
import { colors, space, surfaces, typography } from '../design-system/theme';
import type { Trainer } from '../pro/types';
import { trainerName } from './trainers';

const LABEL = 'Workout delen met Personal Trainer';

type Props = { trainers: Trainer[]; shared: boolean; onChange: (shared: boolean) => void };

/** Who the trainer is, and whether they may see this workout with its answers. */
export default function ShareCard({ trainers, shared, onChange }: Props) {
  return (
    <View style={styles.card}>
      {trainers.map((trainer) => (
        <View key={trainer.trainer_id} style={styles.row} accessible>
          <Avatar uri={trainer.avatar_url} name={trainerName(trainer)} seed={trainer.trainer_id} size={48} />
          <View style={styles.text}>
            <Text style={styles.name}>{trainerName(trainer)}</Text>
            <Text style={styles.detail}>Personal Trainer</Text>
          </View>
        </View>
      ))}
      <View style={styles.divider} />
      <View style={styles.row}>
        <Text style={[styles.label, styles.text]}>{LABEL}</Text>
        <Switch
          value={shared}
          onValueChange={onChange}
          trackColor={{ true: colors.brandPrimary, false: colors.surfaceRaised }}
          thumbColor={Platform.OS === 'ios' ? undefined : colors.textPrimary}
          // The web version draws its own switch, with a green thumb unless told otherwise.
          {...(Platform.OS === 'web' && { activeThumbColor: colors.textPrimary })}
          ios_backgroundColor={colors.surfaceRaised}
          accessibilityLabel={LABEL}
        />
      </View>
      <Text style={styles.detail}>
        {shared
          ? 'Je sets, gewichten en antwoorden zijn zichtbaar voor je Personal Trainer.'
          : 'Je Personal Trainer ziet deze workout en je antwoorden niet. Voor jezelf telt hij gewoon mee.'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { ...surfaces.card, padding: space[4], gap: space[3] },
  row: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
  text: { flex: 1 },
  name: { ...typography.headline, color: colors.textPrimary },
  label: { ...typography.body, color: colors.textPrimary },
  detail: { ...typography.caption, color: colors.textMuted },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: colors.borderDivider },
});
