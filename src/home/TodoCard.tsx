import { router, useFocusEffect } from 'expo-router';
import { Check } from 'lucide-react-native';
import { useCallback, useState } from 'react';

import IconTile from '../components/IconTile';
import { ListRow, ListSection } from '../components/List';
import { colors } from '../design-system/theme';
import { readFormDraft } from '../forms/formDraft';
import { trainerNames, useForms } from '../forms/FormsProvider';
import { FORM_KEYS, FORMS, type FormKey } from '../forms/questions';

/** What the user's trainer is waiting for. Gone once everything is done. */
export default function TodoCard({ userId }: { userId: string }) {
  const { todos, trainers } = useForms();
  const [started, setStarted] = useState<FormKey[]>([]);

  // Home stays open behind the form, so look again on every visit.
  useFocusEffect(
    useCallback(() => {
      setStarted(FORM_KEYS.filter((key) => readFormDraft(userId, key)));
    }, [userId]),
  );

  if (!todos?.length) return null;

  return (
    <ListSection title={`Te doen voor ${trainerNames(trainers)}`}>
      {FORM_KEYS.map((key) => {
        const form = FORMS[key];
        const done = !todos.includes(key);
        return (
          <ListRow
            key={key}
            label={done ? form.title : `Vul ${form.inText} in`}
            detail={done ? 'Klaar' : started.includes(key) ? 'Ga verder waar je gestopt was' : form.detail}
            leading={
              <IconTile icon={done ? Check : form.icon} tone={done ? 'neutral' : 'ember'} color={done ? colors.success : undefined} />
            }
            accessibilityHint={done ? 'Opent je antwoorden' : 'Opent het formulier'}
            onPress={() => router.push({ pathname: '/form/[form]', params: { form: key } })}
          />
        );
      })}
    </ListSection>
  );
}
