import { CameraView, useCameraPermissions } from 'expo-camera';
import * as Haptics from 'expo-haptics';
import * as Linking from 'expo-linking';
import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { ActivityIndicator, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import PrimaryButton from '../components/PrimaryButton';
import TextField, { FieldMessage } from '../components/TextField';
import { colors, layout, radius, space, surfaces, typography } from '../design-system/theme';
import { CODE_LENGTH, codeFromQr, parseCode } from '../pro/linkCode';
import { redeemLinkCode } from '../pro/proApi';
import { errorText } from '../lib/errors';

/** For the trainer: scan the QR code of a client, or type the code below it. */
export default function ScanClientScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [cameraFailed, setCameraFailed] = useState(false);
  const [typed, setTyped] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // The camera reports the same code many times a second; try each one only once.
  const lastScan = useRef<string | null>(null);

  async function link(code: string) {
    setBusy(true);
    setError(null);
    try {
      const id = await redeemLinkCode(code);
      if (Platform.OS === 'ios') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.replace({ pathname: '/client/[id]', params: { id } });
    } catch (e) {
      setError(errorText(e, 'Koppelen is niet gelukt. Probeer het opnieuw.'));
      setBusy(false);
    }
  }

  function onScan(data: string) {
    if (busy || data === lastScan.current) return;
    lastScan.current = data;
    const code = codeFromQr(data);
    if (code) link(code);
    else setError('Dit is geen QR-code van Forged. Vraag je klant om de code te openen via Profiel.');
  }

  function onSubmit() {
    const code = parseCode(typed);
    if (code) link(code);
    else setError(`De code heeft ${CODE_LENGTH} letters en cijfers. Kijk ze nog eens na.`);
  }

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView
        contentContainerStyle={styles.content}
        automaticallyAdjustKeyboardInsets
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.camera}>
          {!permission ? null : !permission.granted ? (
            <View style={styles.message}>
              <Text style={styles.body}>Forged heeft je camera nodig om de QR-code te scannen.</Text>
              <PrimaryButton
                label={permission.canAskAgain ? 'Camera toestaan' : 'Instellingen openen'}
                variant="secondary"
                onPress={() => (permission.canAskAgain ? requestPermission() : Linking.openSettings())}
              />
            </View>
          ) : cameraFailed ? (
            <View style={styles.message}>
              <Text style={styles.body}>De camera werkt niet op dit toestel. Vul hieronder de code in.</Text>
            </View>
          ) : (
            <>
              <CameraView
                style={StyleSheet.absoluteFill}
                barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
                onBarcodeScanned={({ data }) => onScan(data)}
                onMountError={() => setCameraFailed(true)}
              />
              <View style={styles.frame} pointerEvents="none" />
            </>
          )}
          {busy && (
            <View style={styles.busy}>
              <ActivityIndicator color={colors.textPrimary} />
            </View>
          )}
        </View>
        <Text style={styles.body}>
          Je klant opent in Forged Profiel en tikt op “Koppelen met je Personal Trainer”. Scan dan de QR-code.
        </Text>

        {error && <FieldMessage text={error} />}

        <View style={styles.form}>
          <TextField
            label="Lukt scannen niet? Vul de code in"
            placeholder="K7QF 2MXP"
            value={typed}
            onChangeText={setTyped}
            autoCapitalize="characters"
            autoCorrect={false}
            autoComplete="off"
            // Room for the space in the middle.
            maxLength={CODE_LENGTH + 1}
            returnKeyType="done"
            onSubmitEditing={onSubmit}
            editable={!busy}
          />
          <PrimaryButton label="Koppelen" onPress={onSubmit} disabled={!typed.trim() || busy} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surfaceCanvas },
  content: { padding: layout.screenMargin, gap: space[6] },
  camera: {
    ...surfaces.card,
    aspectRatio: 1,
    borderRadius: radius.frame,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  frame: {
    width: '64%',
    aspectRatio: 1,
    borderRadius: radius.xl,
    borderWidth: 3,
    borderColor: colors.brandPrimary,
  },
  busy: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.scrim,
  },
  message: { gap: space[4], padding: space[6], alignSelf: 'stretch' },
  body: { ...typography.body, color: colors.textSecondary, textAlign: 'center' },
  form: { gap: space[3] },
});
