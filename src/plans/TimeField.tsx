import { useState } from 'react';

import NumberField from '../components/NumberField';
import { AMOUNT_LABEL, parseAmount, timeNumber, type AmountUnit } from '../exercises/amount';

type Props = {
  /** Name of the exercise, for screen readers. */
  name: string;
  unit: AmountUnit;
  style: object;
  seconds: number | null;
  onChange: (seconds: number | null) => void;
};

/** A time in seconds or minutes. Keeps the typed text, so "2," can become "2,5". */
export default function TimeField({ name, unit, style, seconds, onChange }: Props) {
  const [typed, setTyped] = useState('');
  const current = (parseAmount(typed, unit) ?? 0) === (seconds ?? 0);

  return (
    <NumberField
      style={style}
      label={`${name}, ${AMOUNT_LABEL[unit].toLowerCase()}`}
      value={current ? typed : seconds ? timeNumber(seconds, unit) : ''}
      placeholder="–"
      decimal={unit === 'minutes'}
      maxLength={unit === 'minutes' ? 5 : 4}
      onChangeText={(text) => {
        setTyped(text);
        onChange(parseAmount(text, unit));
      }}
    />
  );
}
