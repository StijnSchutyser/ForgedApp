import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors, space, typography } from '../design-system/theme';
import NumberField from './NumberField';
import { FieldMessage } from './TextField';

type Props = {
  label: string;
  /** null = not given. */
  value: number | null;
  min: number;
  max: number;
  decimal?: boolean;
  /** After the field: "jaar". */
  unit: string;
  /** hero: big and centred, above a ruler. row: label left, field right. */
  look: 'hero' | 'row';
  onChange: (value: number | null) => void;
  /** Tells whether what is typed can be used. While it can't, the value stays what it was. */
  onValid: (valid: boolean) => void;
};

const show = (value: number | null) => (value === null ? '' : String(value).replace('.', ','));

/** A number about someone's body, to type. It follows the value when that changes elsewhere, such as on a ruler. */
export default function TypedNumber({ label, value, min, max, decimal, unit, look, onChange, onValid }: Props) {
  const [typed, setTyped] = useState({ text: show(value), value });
  const [left, setLeft] = useState(false);
  if (typed.value !== value) setTyped({ text: show(value), value });

  const parse = (text: string) => {
    const number = Number(text.replace(',', '.'));
    return text !== '' && number >= min && number <= max ? number : null;
  };
  const invalid = typed.text !== '' && parse(typed.text) === null;

  function type(text: string) {
    const next = parse(text);
    const usable = text === '' || next !== null;
    setLeft(false);
    setTyped({ text, value: usable ? next : value });
    onValid(usable);
    if (usable && next !== value) onChange(next);
  }

  return (
    <Measure label={label} look={look} error={left && invalid ? `Vul een getal in van ${min} tot ${max}.` : null}>
      <NumberField
        style={look === 'hero' ? styles.heroField : styles.rowField}
        size={look === 'hero' ? 'hero' : 'normal'}
        label={`${label} in ${unit}`}
        value={typed.text}
        placeholder="–"
        decimal={decimal}
        maxLength={decimal ? 5 : 3}
        onChangeText={type}
        onBlur={() => setLeft(true)}
      />
      <Text style={styles.unit}>{unit}</Text>
    </Measure>
  );
}

type FeetProps = Omit<Props, 'decimal' | 'unit'>;

const parts = (inches: number | null) =>
  inches === null ? { feet: '', inches: '' } : { feet: String(Math.floor(inches / 12)), inches: String(inches % 12) };

/** A height in feet and inches. The value, min and max are in inches. */
export function TypedFeet({ label, value, min, max, look, onChange, onValid }: FeetProps) {
  const [typed, setTyped] = useState({ ...parts(value), value });
  const [left, setLeft] = useState(false);
  if (typed.value !== value) setTyped({ ...parts(value), value });

  const parse = (text: { feet: string; inches: string }) => {
    const total = Number(text.feet) * 12 + Number(text.inches);
    return text.feet !== '' && Number(text.inches) < 12 && total >= min && total <= max ? total : null;
  };
  const isEmpty = (text: { feet: string; inches: string }) => text.feet === '' && text.inches === '';
  const invalid = !isEmpty(typed) && parse(typed) === null;

  function type(change: Partial<{ feet: string; inches: string }>) {
    const text = { feet: typed.feet, inches: typed.inches, ...change };
    const next = parse(text);
    const usable = isEmpty(text) || next !== null;
    setLeft(false);
    setTyped({ ...text, value: usable ? next : value });
    onValid(usable);
    if (usable && next !== value) onChange(next);
  }

  const field = { size: look === 'hero' ? ('hero' as const) : ('normal' as const), style: styles.rowField, placeholder: '–' };
  return (
    <Measure
      label={label}
      look={look}
      error={left && invalid ? `Vul een lengte in van ${Math.floor(min / 12)} tot ${Math.floor(max / 12)} voet, en 0 tot 11 duim.` : null}
    >
      <NumberField
        {...field}
        label={`${label}, voet`}
        value={typed.feet}
        maxLength={1}
        onChangeText={(feet) => type({ feet })}
        onBlur={() => setLeft(true)}
      />
      <Text style={styles.unit}>ft</Text>
      <NumberField
        {...field}
        label={`${label}, duim`}
        value={typed.inches}
        maxLength={2}
        onChangeText={(inches) => type({ inches })}
        onBlur={() => setLeft(true)}
      />
      <Text style={styles.unit}>in</Text>
    </Measure>
  );
}

type MeasureProps = { label: string; look: Props['look']; error: string | null; children: React.ReactNode };

function Measure({ label, look, error, children }: MeasureProps) {
  return (
    <View style={styles.measure}>
      <View style={[styles.line, look === 'hero' && styles.centred]}>
        {look === 'row' && <Text style={styles.label}>{label}</Text>}
        {children}
      </View>
      {error && <FieldMessage text={error} />}
    </View>
  );
}

const styles = StyleSheet.create({
  measure: { gap: space[2] },
  line: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: space[2] },
  centred: { justifyContent: 'center' },
  label: { ...typography.body, flexGrow: 1, color: colors.textPrimary },
  heroField: { width: space[12] * 3 },
  rowField: { width: space[12] + space[8] },
  unit: { ...typography.body, minWidth: space[8], color: colors.textSecondary },
});
