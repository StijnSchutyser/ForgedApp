import { router } from 'expo-router';

import ProAccountContent from '../pro/ProAccountContent';

/** The professional account, opened from the user's own profile. */
export default function ProAccountScreen() {
  return <ProAccountContent onStopped={() => router.back()} />;
}
