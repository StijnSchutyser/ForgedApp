import OnboardingFlow from '../onboarding/OnboardingFlow';
import { useProfile } from '../profile/ProfileProvider';

export default function OnboardingRoute() {
  const { refresh } = useProfile();
  // After saving, refresh loads the profile; the root layout then switches to the tabs.
  return <OnboardingFlow onFinished={refresh} />;
}
