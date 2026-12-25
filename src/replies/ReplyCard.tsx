import { StyleSheet, Text, View } from 'react-native';

import SectionHeading from '../components/SectionHeading';
import { colors, space, surfaces, typography } from '../design-system/theme';
import { dateText } from '../workouts/format';
import type { Reply } from './types';

/** What a trainer wrote back on a workout, as the client and the trainer read it. */
export default function ReplyCard({ title, reply }: { title: string; reply: Reply }) {
  return (
    <View style={styles.section}>
      <SectionHeading>{title}</SectionHeading>
      <View style={styles.card}>
        <Text style={styles.message} selectable>
          {reply.message}
        </Text>
        <Text style={styles.date}>{dateText(new Date(reply.sent_at))}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: space[3] },
  card: { ...surfaces.card, padding: space[4], gap: space[2] },
  message: { ...typography.body, color: colors.textPrimary },
  date: { ...typography.caption, color: colors.textMuted },
});
