import { useRef } from 'react';
import { StyleSheet, View, type TextInputInstance } from 'react-native';

import { NAME_MAX, type LoginName } from '../../auth/loginName';
import TextField from '../../components/TextField';
import { space } from '../../design-system/theme';
import StepHeader from '../StepHeader';

type Props = { value: LoginName; onChange: (value: LoginName) => void; onDone: () => void };

/** Only shown when the login didn't pass a full name. */
export default function NameStep({ value, onChange, onDone }: Props) {
  const lastName = useRef<TextInputInstance>(null);
  return (
    <View style={styles.container}>
      <StepHeader title="Hoe heet je?" subtitle="Zo weten we hoe we je mogen aanspreken." />
      <View style={styles.fields}>
        <TextField
          label="Voornaam"
          value={value.firstName}
          onChangeText={(firstName) => onChange({ ...value, firstName })}
          autoComplete="given-name"
          textContentType="givenName"
          autoCapitalize="words"
          maxLength={NAME_MAX}
          returnKeyType="next"
          submitBehavior="submit"
          onSubmitEditing={() => lastName.current?.focus()}
        />
        <TextField
          ref={lastName}
          label="Achternaam"
          value={value.lastName}
          onChangeText={(text) => onChange({ ...value, lastName: text })}
          autoComplete="family-name"
          textContentType="familyName"
          autoCapitalize="words"
          maxLength={NAME_MAX}
          returnKeyType="done"
          onSubmitEditing={onDone}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: space[8] },
  fields: { gap: space[4] },
});
