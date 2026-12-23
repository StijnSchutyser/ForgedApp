import qrcode from 'qrcode-generator';
import { useMemo } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';

import { colors, radius } from '../design-system/theme';

/** Light edge around the code, in modules; scanners need it to find the code. */
const QUIET = 3;
const FINDER = 7;
/** The logo covers this many modules in the middle. Level H can miss 30% of the code. */
const LOGO = 5;
/** Corner of a module. Modules touch each other: loose dots look nice, but some scanners miss them. */
const CORNER = 0.3;
const SIDE = 1 - CORNER * 2;
const ARC = `${CORNER} ${CORNER} 0 0 1`;

/**
 * A QR code in the Forged style: rounded modules in carbon on chalk, with the logo in the middle.
 * Dark on light, because many scanners can't read it the other way around.
 */
export default function QrCode({ text, size, label }: { text: string; size: number; label: string }) {
  const { count, modules } = useMemo(() => {
    const qr = qrcode(0, 'H');
    qr.addData(text, 'Alphanumeric');
    qr.make();
    const count = qr.getModuleCount();
    const inFinder = (row: number, col: number) =>
      (row < FINDER && (col < FINDER || col >= count - FINDER)) || (row >= count - FINDER && col < FINDER);
    const logoStart = (count - LOGO) / 2;
    const inLogo = (n: number) => n >= logoStart && n < logoStart + LOGO;

    let modules = '';
    for (let row = 0; row < count; row++) {
      for (let col = 0; col < count; col++) {
        if (!qr.isDark(row, col) || inFinder(row, col) || (inLogo(row) && inLogo(col))) continue;
        modules +=
          `M${col + CORNER} ${row}h${SIDE}a${ARC} ${CORNER} ${CORNER}v${SIDE}a${ARC} ${-CORNER} ${CORNER}` +
          `h${-SIDE}a${ARC} ${-CORNER} ${-CORNER}v${-SIDE}a${ARC} ${CORNER} ${-CORNER}`;
      }
    }
    return { count, modules };
  }, [text]);

  const total = count + QUIET * 2;
  const logo = (size / total) * (LOGO - 0.4);

  return (
    <View style={[styles.tile, { width: size, height: size }]} accessible accessibilityRole="image" accessibilityLabel={label}>
      <Svg width={size} height={size} viewBox={`${-QUIET} ${-QUIET} ${total} ${total}`}>
        <Path d={modules} fill={colors.surfaceCanvas} />
        {[
          [0, 0],
          [count - FINDER, 0],
          [0, count - FINDER],
        ].map(([x, y]) => (
          <Finder key={`${x},${y}`} x={x} y={y} />
        ))}
      </Svg>
      <View style={[styles.logo, { width: logo, height: logo, borderRadius: logo * 0.3 }]}>
        <Image
          source={require('../../assets/splash/forged-splash-mark.png')}
          // The mark is 1024 × 698; keep its proportions.
          style={{ width: logo * 0.8, height: (logo * 0.8 * 698) / 1024 }}
          accessibilityIgnoresInvertColors
          accessible={false}
        />
      </View>
    </View>
  );
}

/** One of the three corner squares a scanner looks for. */
function Finder({ x, y }: { x: number; y: number }) {
  return (
    <>
      <Rect x={x + 0.5} y={y + 0.5} width={6} height={6} rx={1.4} fill="none" stroke={colors.surfaceCanvas} strokeWidth={1} />
      <Rect x={x + 2} y={y + 2} width={3} height={3} rx={0.8} fill={colors.surfaceCanvas} />
    </>
  );
}

const styles = StyleSheet.create({
  tile: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.lg,
    overflow: 'hidden',
    backgroundColor: colors.textPrimary,
  },
  logo: { position: 'absolute', alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surfaceCanvas },
});
