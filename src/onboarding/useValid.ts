import { useState } from 'react';

/** Keeps track of several fields: tells whether all of them can be used. */
export function useValid(onValid: (valid: boolean) => void) {
  const [invalid, setInvalid] = useState<string[]>([]);
  return (field: string) => (valid: boolean) => {
    const next = [...invalid.filter((f) => f !== field), ...(valid ? [] : [field])];
    setInvalid(next);
    onValid(next.length === 0);
  };
}
