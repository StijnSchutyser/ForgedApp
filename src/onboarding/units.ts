// Values are always stored in metric; these helpers convert for display.
const CM_PER_INCH = 2.54;
const LB_PER_KG = 2.20462;

export const roundTo = (value: number, decimals: number) => {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
};

export const cmToInches = (cm: number) => Math.round(cm / CM_PER_INCH);
export const inchesToCm = (inches: number) => roundTo(inches * CM_PER_INCH, 1);
export const kgToLb = (kg: number) => Math.round(kg * LB_PER_KG);
export const lbToKg = (lb: number) => roundTo(lb / LB_PER_KG, 1);

/** 68 -> 5'8" */
export const formatFeetInches = (inches: number) => `${Math.floor(inches / 12)}'${inches % 12}"`;

/** 72 -> "72,0" (Dutch decimal comma) */
export const formatKg = (kg: number) => kg.toFixed(1).replace('.', ',');
