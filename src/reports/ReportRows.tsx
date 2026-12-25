import { ListRow, ListSection } from '../components/List';
import { headline } from '../progress/text';
import { dateText } from '../workouts/format';
import type { Report } from './types';

type Props = {
  reports: Report[];
  /** What a row is called: who sent it, or the date for who sent them all. */
  label?: (report: Report) => string;
  onOpen: (reportId: string) => void;
  /** Shows only the newest ones, with a row that opens the rest. */
  limit?: number;
  onAll?: () => void;
};

export default function ReportRows({ reports, label, onOpen, limit = reports.length, onAll }: Props) {
  return (
    <ListSection>
      {reports.slice(0, limit).map((report) => {
        const date = dateText(new Date(report.created_at));
        const result = headline(report.content.comparison);
        return (
          <ListRow
            key={report.id}
            label={label ? label(report) : date}
            detail={label ? `${date} · ${result}` : result}
            accessibilityHint="Opent het rapport"
            onPress={() => onOpen(report.id)}
          />
        );
      })}
      {reports.length > limit && <ListRow label="Alle rapporten" badge={String(reports.length)} onPress={onAll} />}
    </ListSection>
  );
}
