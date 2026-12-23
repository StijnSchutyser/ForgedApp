import * as ImagePicker from 'expo-image-picker';
import { Camera } from 'lucide-react-native';
import { useState } from 'react';

import { useAuth } from '../auth/AuthProvider';
import { openActionSheet } from '../components/ActionSheet';
import { removeAvatar, uploadAvatar } from './profileApi';
import { useProfile } from './ProfileProvider';

/** iOS can't show the photo library while the action sheet is still going away. */
const SHEET_GONE_MS = 100;

/** Adding, changing and deleting the profile photo. Uses an action sheet, so not for screens that are a sheet. */
export function useProfilePhoto() {
  const { session } = useAuth();
  const { profile, refresh } = useProfile();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const userId = session?.user.id;

  async function run(action: () => Promise<void>, failed: string) {
    setBusy(true);
    setError(null);
    try {
      await action();
      await refresh();
    } catch {
      setError(failed);
    } finally {
      setBusy(false);
    }
  }

  async function pick() {
    if (!userId) return;
    setError(null);
    let result: ImagePicker.ImagePickerResult;
    try {
      result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.7,
      });
    } catch {
      setError('Je foto’s openen is niet gelukt. Probeer het opnieuw.');
      return;
    }
    if (result.canceled) return;
    const asset = result.assets[0];
    await run(
      () => uploadAvatar(userId, asset.uri, asset.mimeType ?? 'image/jpeg'),
      'Je foto bewaren is niet gelukt. Probeer het opnieuw.',
    );
  }

  /** Without a photo the library opens right away; otherwise first ask: another one, or none. */
  function change() {
    if (!userId || busy) return;
    if (!profile?.avatar_url) {
      pick();
      return;
    }
    openActionSheet({
      icon: Camera,
      title: 'Profielfoto',
      actions: [
        { label: 'Andere foto kiezen', onPress: () => setTimeout(pick, SHEET_GONE_MS) },
        {
          label: 'Foto verwijderen',
          variant: 'destructive',
          onPress: () => run(() => removeAvatar(userId), 'Je foto verwijderen is niet gelukt. Probeer het opnieuw.'),
        },
      ],
    });
  }

  return { change, busy, error };
}
